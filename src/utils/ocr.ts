import { createWorker, PSM } from "tesseract.js";
import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";
import { Capacitor } from "@capacitor/core";

export type OCRSource = File | Blob | string;

/**
 * Capture an image from the native camera (Capacitor) and return a data URL.
 * Returns null if the user cancelled.
 * On the web, callers should use the file <input> fallback instead.
 */
export async function captureImage(): Promise<string | null> {
  if (!Capacitor.isNativePlatform()) {
    throw new Error("Native camera not available on web — use file picker fallback");
  }
  const photo = await Camera.getPhoto({
    quality: 90,
    allowEditing: false,
    resultType: CameraResultType.DataUrl,
    source: CameraSource.Camera,
  });
  return photo.dataUrl ?? null;
}

/**
 * Preprocess an image to make INCI text more legible to Tesseract:
 *   - convert to grayscale (eliminates colour noise)
 *   - boost contrast (printed labels often have low contrast)
 *   - upscale small images (Tesseract works best around 300 DPI / 1500–3000 px)
 *
 * Runs entirely on the client via canvas. Returns a data URL ready to feed
 * into `runOCR`.
 */
async function preprocessImage(source: File | Blob | string): Promise<string> {
  const img = new Image();
  img.crossOrigin = "anonymous";
  const objectUrl =
    typeof source === "string" ? source : URL.createObjectURL(source);
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Image load failed"));
    img.src = objectUrl;
  });

  // Upscale small images so Tesseract has more pixels to work with
  const minDim = 1600;
  const scale = Math.max(1, minDim / Math.min(img.width, img.height));
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return typeof source === "string" ? source : objectUrl;

  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h);
  const px = data.data;

  // Grayscale + contrast boost (simple S-curve around mid-grey)
  const contrast = 1.4; // 1.0 = no change, >1 = more contrast
  for (let i = 0; i < px.length; i += 4) {
    // Luma-weighted grayscale
    const gray = px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114;
    // Center around 128, scale, clip
    let v = (gray - 128) * contrast + 128;
    v = v < 0 ? 0 : v > 255 ? 255 : v;
    px[i] = px[i + 1] = px[i + 2] = v;
  }
  ctx.putImageData(data, 0, 0);

  if (typeof source !== "string") URL.revokeObjectURL(objectUrl);
  return canvas.toDataURL("image/png");
}

/**
 * Try to isolate the actual INCI-looking section from raw OCR output.
 *
 * Cosmetic packaging usually wraps the ingredient list in headers like
 * "Ingredients:" / "Ainesosat:" / "Inhaltsstoffe:" / "Ingrédients:". We
 * keep everything from the first such header (or first comma-rich line)
 * to the end. Falls back to the raw text if nothing matches.
 */
function extractInciSection(raw: string): string {
  if (!raw) return raw;

  const headerRe =
    /(ingredients?|ingrédients?|ainesosat|aines[öo]sat|innehåll|inneh[åa]ller|inhaltsstoffe|composition|inci|sostanze|ingredienti)\s*[:.\-]/i;
  const match = raw.match(headerRe);
  if (match && typeof match.index === "number") {
    return raw.slice(match.index + match[0].length).trim();
  }

  // No header — try to find the first line that looks like an INCI list
  // (contains multiple commas, mostly Latin letters).
  const lines = raw.split(/\n+/);
  const startIdx = lines.findIndex((l) => {
    const commas = (l.match(/,/g) || []).length;
    const letters = (l.match(/[a-zA-Z]/g) || []).length;
    return commas >= 3 && letters > 20;
  });
  if (startIdx >= 0) return lines.slice(startIdx).join(" ").trim();

  return raw.trim();
}

/**
 * Clean up common OCR noise in the recognised text:
 *   - merge soft line-breaks inside the comma-separated list
 *   - collapse repeated whitespace
 *   - drop obvious garbage characters
 */
function cleanInciText(text: string): string {
  return text
    .replace(/[|]/g, "I") // common OCR confusion
    .replace(/\s*-\s*\n\s*/g, "") // hyphenation across lines
    .replace(/\n+/g, " ") // line breaks → spaces (INCI is comma-separated)
    .replace(/\s{2,}/g, " ")
    .replace(/\s*,\s*/g, ", ") // normalise comma spacing
    .replace(/[^\w\s,;:./()'\-+*&%åäöÅÄÖ]/g, "") // drop weird symbols
    .trim();
}

/**
 * Singleton Tesseract worker — created once and reused across OCR calls.
 * This avoids re-downloading the language packs (eng + fin + swe) on every
 * photo the user takes. The worker is initialised lazily on first use.
 *
 * The cached worker does NOT carry a progress callback; the caller's
 * `onProgress` is wired per-call via a wrapper logger set before recognize().
 */
let _workerInstance: Awaited<ReturnType<typeof createWorker>> | null = null;
let _workerReady: Promise<Awaited<ReturnType<typeof createWorker>>> | null = null;

async function getWorker(): Promise<Awaited<ReturnType<typeof createWorker>>> {
  if (_workerInstance) return _workerInstance;
  if (_workerReady) return _workerReady;

  _workerReady = (async () => {
    const w = await createWorker(["eng", "fin", "swe"], 1);
    await w.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK });
    _workerInstance = w;
    return w;
  })();

  return _workerReady;
}

/**
 * Run Tesseract OCR on an image source.
 *
 * Improvements over a naive call:
 *   - Singleton worker — language packs are loaded only once per session
 *   - multi-language (eng + fin + swe) so headers in any of those languages
 *     are recognised and the final section extraction works
 *   - PSM 6 ("Assume a single uniform block of text") — best for INCI lists
 *   - image preprocessing for sharper text
 *   - post-processing to extract the INCI section and clean OCR noise
 */
export async function runOCR(
  source: OCRSource,
  onProgress?: (p: number) => void
): Promise<string> {
  // 1. Preprocess the image (skipped on string sources that come from native
  //    camera — those are already a high-quality data URL we trust).
  let prepared: OCRSource = source;
  try {
    prepared = await preprocessImage(source);
  } catch {
    // If preprocessing fails for any reason, just use the original.
  }

  // 2. Get (or lazily create) the singleton worker.
  const worker = await getWorker();

  // Wire the progress callback for this specific call via the logger parameter.
  // Tesseract.js v5 supports setParameters but not per-recognize logger;
  // we set it on the worker before each call and reset after.
  if (onProgress) {
    // @ts-expect-error — internal logger property; not in public types but stable
    worker.logger = (m: { status: string; progress: number }) => {
      if (m.status === "recognizing text") onProgress(m.progress);
    };
  }

  // 3. Run recognition and post-process.
  const { data } = await worker.recognize(prepared as string);
  const section = extractInciSection(data.text);
  return cleanInciText(section);
}

/** @deprecated Use runOCR. Kept for backward compatibility. */
export const ocrImage = runOCR;
