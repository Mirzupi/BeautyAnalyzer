// INCI Analyzer - Camera OCR View
// Upload image, run OCR with Tesseract.js, extract INCI list
// All UI in Finnish

import { useState, useRef } from "react";
import SummaryCard from "../components/SummaryCard";
import IngredientCard from "../components/IngredientCard";
import { useProfiles } from "../stores/useProfiles";
import { analyzeIngredients } from "../utils/analyzeIngredients";
import { Upload, Image as ImageIcon, Loader2, AlertCircle, ScanLine } from "lucide-react";
import { toast } from "sonner";

export default function CameraOCR() {
  const [image, setImage] = useState<string | null>(null);
  const [rawText, setRawText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { getActiveFilters } = useProfiles();

  // We import Tesseract dynamically to avoid bundle size issues
  const runOCR = async (imageDataUrl: string) => {
    setProcessing(true);
    setError("");
    setRawText("");

    try {
      // Dynamically import Tesseract.js
      const Tesseract = await import("tesseract.js");

      // Convert data URL to a format tesseract can process
      const { data } = await Tesseract.recognize(imageDataUrl, "fin+eng", {
        logger: (m: any) => {
          if (m.status === "recognizing text") {
            // Could show progress
          }
        },
      });

      const text = data.text;
      setRawText(text);

      if (!text.trim()) {
        toast.error("Tekstiä ei tunnistettu kuvasta");
      }
    } catch (err) {
      setError("OCR-käsittely epäonnistui. Tarkista kuvan laatu ja yritä uudelleen.");
      toast.error("OCR-käsittely epäonnistui");
    } finally {
      setProcessing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError("Kuva on liian suuri. Valitse enintään 10 MB kuva.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setImage(dataUrl);
      runOCR(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleReset = () => {
    setImage(null);
    setRawText("");
    setError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Extract INCI text: find "Ingredients:" / "Ainesosat:" section
  const extractInci = (text: string): string => {
    const patterns = [
      /(?:Ingredients|Ainesosat|Sisältää|INCI)[:：]\s*([\s\S]*?)(?:\n\s*\n|$)/i,
      /(?:Ingredients|Ainesosat|INCI)[:：]([\s\S]*)/i,
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match && match[1].trim()) {
        return match[1].trim();
      }
    }

    // If no pattern found, return the whole text (it might just be the INCI list)
    return text.trim();
  };

  const inciText = rawText ? extractInci(rawText) : "";
  const analysis = inciText ? analyzeIngredients(inciText, getActiveFilters()) : null;

  return (
    <div className="space-y-4">
      {/* Upload area */}
      {!image && (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-emerald-200 bg-white/80 px-6 py-10 text-center hover:border-emerald-400 hover:bg-emerald-50/50 transition-all"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
            <ImageIcon className="h-7 w-7 text-emerald-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">
              Valitse kuva INCI-listasta
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Ota kuva tuotteen ainesosaluettelosta
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-medium text-white">
            <Upload className="h-3.5 w-3.5" />
            <span>Valitse kuva</span>
          </span>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Image preview */}
      {image && (
        <div className="relative rounded-xl overflow-hidden border border-gray-200 bg-white shadow-sm">
          <img
            src={image}
            alt="INCI-lista"
            className="w-full max-h-64 object-contain"
          />
          <button
            onClick={handleReset}
            className="absolute top-2 right-2 rounded-full bg-black/50 px-3 py-1 text-xs text-white hover:bg-black/70 transition-colors"
          >
            Vaihda kuva
          </button>
        </div>
      )}

      {/* Processing state */}
      {processing && (
        <div className="flex flex-col items-center gap-2 py-6 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
          <p className="text-sm text-gray-600">Käsitellään kuvaa OCR:llä...</p>
          <p className="text-xs text-gray-400">
            Tämä voi kestää hetken riippuen kuvan koosta
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Raw OCR text */}
      {rawText && !processing && (
        <div className="rounded-xl bg-white border border-gray-200 p-4 shadow-sm">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
            OCR-tunnistettu teksti
          </h3>
          <p className="text-xs text-gray-600 whitespace-pre-wrap leading-relaxed max-h-32 overflow-y-auto">
            {rawText}
          </p>
        </div>
      )}

      {/* Analysis results */}
      {analysis && !processing && (
        <div className="space-y-3">
          {analysis.items.filter((i) => i.match).length > 0 && (
            <>
              <SummaryCard result={analysis} />
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 px-1">
                  Tunnistetut ainesosat ({analysis.found}/{analysis.total})
                </h3>
                {analysis.items
                  .filter((i) => i.match)
                  .map((item, idx) => (
                    <IngredientCard
                      key={`${item.token}-${idx}`}
                      token={item.token}
                      match={item.match}
                      position={item.position}
                    />
                  ))}
              </div>
            </>
          )}

          {/* Unknown items */}
          {analysis.items.filter((i) => !i.match).length > 0 && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-amber-600 mb-2">
                Tunnistamattomat ({analysis.unknown})
              </h3>
              <div className="flex flex-wrap gap-1">
                {analysis.items
                  .filter((i) => !i.match)
                  .map((item, idx) => (
                    <span
                      key={idx}
                      className="rounded bg-white/80 px-2 py-0.5 text-xs text-gray-600 border border-amber-100"
                    >
                      {item.token}
                    </span>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Initial state */}
      {!image && !processing && (
        <div className="flex items-center gap-2 rounded-xl bg-gray-50 border border-gray-200 px-4 py-3">
          <ScanLine className="h-4 w-4 text-gray-400 shrink-0" />
          <p className="text-xs text-gray-500">
            OCR käyttää Tesseract.js-kirjastoa. Käsittely tapahtuu selaimessasi,
            mitään tietoja ei lähetetä palvelimelle.
          </p>
        </div>
      )}
    </div>
  );
}
