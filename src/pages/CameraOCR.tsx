import { useRef, useState } from "react";
import { Camera as CameraIcon, Loader2, Upload, RotateCcw } from "lucide-react";
import { Capacitor } from "@capacitor/core";
import { captureImage, runOCR } from "@/utils/ocr";
import AnalyzerView from "@/components/AnalyzerView";
import { toast } from "sonner";

export default function CameraOCR() {
  const [image, setImage] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [editText, setEditText] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [analyze, setAnalyze] = useState(false);

  // Native camera: Capacitor app on Android/iOS.
  // Web fallback: a hidden <input type="file" capture="environment"> which
  // mobile browsers honour by opening the OS camera directly.
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const isNative = Capacitor.isNativePlatform();

  const processImage = async (src: File | Blob | string) => {
    setLoading(true);
    setProgress(0);
    setAnalyze(false);
    try {
      const result = await runOCR(src, setProgress);
      setText(result);
      setEditText(result);
      toast.success("Teksti tunnistettu");
    } catch (e) {
      console.error(e);
      toast.error("OCR epäonnistui — kokeile selkeämpää kuvaa");
    } finally {
      setLoading(false);
    }
  };

  const takePhoto = async () => {
    if (isNative) {
      // Capacitor native camera (Android/iOS app builds)
      try {
        const dataUrl = await captureImage();
        if (dataUrl) {
          setImage(dataUrl);
          await processImage(dataUrl);
        }
      } catch {
        toast.error("Kameran avaaminen epäonnistui");
      }
      return;
    }
    // Web/PWA: trigger the hidden file input with capture="environment".
    // On mobile browsers this opens the OS camera; on desktop the user
    // gets a regular file picker (works as a graceful fallback).
    cameraInputRef.current?.click();
  };

  const onFile = async (file: File) => {
    const url = URL.createObjectURL(file);
    setImage(url);
    await processImage(file);
  };

  const reset = () => {
    setImage(null);
    setText("");
    setEditText("");
    setAnalyze(false);
  };

  return (
    <div className="space-y-4">
      <div className="glass-card p-6 text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-2xl mint-gradient flex items-center justify-center shadow-soft">
          <CameraIcon className="w-7 h-7 text-primary-foreground" />
        </div>
        <div>
          <h2 className="font-semibold">Skannaa ainesosaluettelo</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {isNative ? "Ota kuva kameralla" : "Ota kuva tai valitse galleriasta"}
          </p>
          <ul className="text-xs text-muted-foreground mt-3 text-left mx-auto max-w-xs space-y-0.5">
            <li>• Rajaa kuva tiukasti INCI-listan ympärille</li>
            <li>• Pidä kamera vakaalla, vältä varjoja</li>
            <li>• Hyvä valaistus, kohtisuoraan tekstiin</li>
            <li>• Jos lista on kaareva pinnalla, ota osissa</li>
          </ul>
        </div>

        {!image && (
          <div className="flex flex-col gap-2">
            <button
              onClick={takePhoto}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary text-primary-foreground font-medium shadow-soft disabled:opacity-50"
            >
              <CameraIcon className="w-4 h-4" /> Ota kuva
            </button>
            {/* Hidden camera input — triggered by takePhoto() on web. The
                `capture="environment"` attribute hints to mobile browsers
                to open the rear-facing camera directly. */}
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
            />
            <label className="block">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
              />
              <span className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-border font-medium cursor-pointer w-full">
                <Upload className="w-4 h-4" /> Valitse kuva
              </span>
            </label>
          </div>
        )}

        {image && (
          <div className="space-y-3">
            <img src={image} alt="Kuva" className="rounded-2xl w-full max-h-64 object-contain bg-muted" />
            {loading && (
              <p className="text-sm text-muted-foreground inline-flex items-center gap-2 justify-center">
                <Loader2 className="w-4 h-4 animate-spin" /> Luetaan tekstiä… {Math.round(progress * 100)}%
              </p>
            )}
            <button onClick={reset} className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <RotateCcw className="w-3 h-3" /> Ota uusi kuva
            </button>
          </div>
        )}
      </div>

      {text && !analyze && (
        <div className="glass-card p-4 space-y-3">
          <label className="text-sm font-medium">Tunnistettu teksti (muokkaa tarvittaessa)</label>
          <textarea
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            rows={6}
            className="w-full p-3 rounded-xl bg-background border border-input text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            onClick={() => setAnalyze(true)}
            disabled={!editText.trim()}
            className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-medium shadow-soft disabled:opacity-50"
          >
            Analysoi ainesosat
          </button>
        </div>
      )}

      {analyze && <AnalyzerView initialText={editText} />}
    </div>
  );
}
