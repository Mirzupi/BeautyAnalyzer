// INCI Analyzer - INCI Text Analysis View
// Textarea for pasting INCI lists with auto-analysis via useMemo
// All UI in Finnish, comments in English

import { useState, useMemo, useRef, useEffect } from "react";
import SummaryCard from "../components/SummaryCard";
import IngredientCard from "../components/IngredientCard";
import { analyzeIngredients } from "../utils/analyzeIngredients";
import { useProfiles } from "../stores/useProfiles";
import { useFavorites } from "../stores/useFavorites";
import { Sparkles, Bookmark, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function TextInput() {
  const [text, setText] = useState("");
  const resultRef = useRef<HTMLDivElement>(null);
  const { getActiveFilters } = useProfiles();
  const { addProduct } = useFavorites();

  // Auto-analysis via useMemo — runs when text or filters change
  const analysis = useMemo(() => {
    if (!text.trim()) return null;
    const filters = getActiveFilters();
    return analyzeIngredients(text, filters);
  }, [text, getActiveFilters]);

  // Scroll to results when analysis is ready
  useEffect(() => {
    if (analysis && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [analysis]);

  const handleSave = () => {
    if (!analysis) return;
    const firstIngredient = analysis.items.find((i) => i.match);
    addProduct({
      id: crypto.randomUUID(),
      brand: "",
      name: firstIngredient?.match?.info.name ?? "INCI-analyysi",
      category: "",
      analysis,
      rating: 0,
      createdAt: new Date().toISOString(),
    });
    toast.success("Analyysi tallennettu suosikkeihin!");
  };

  const handleClear = () => {
    setText("");
  };

  return (
    <div className="space-y-4">
      {/* Input area */}
      <div className="relative">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder='Liitä INCI-lista tähän, esim:&#10;Aqua, Glycerin, Cetearyl Alcohol, Dimethicone...'
          rows={6}
          className="w-full rounded-xl border border-emerald-200 bg-white p-4 pr-10 text-sm leading-relaxed text-gray-800 placeholder:text-gray-400 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100 resize-none shadow-sm"
        />
        {text && (
          <button
            onClick={handleClear}
            className="absolute top-3 right-3 rounded-full p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            title="Tyhjennä"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Hint when empty */}
      {!text.trim() && (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <Sparkles className="h-8 w-8 text-emerald-300" />
          <p className="text-sm text-gray-400 max-w-xs">
            Liitä yllä olevaan kenttään kosmetiikkatuotteen INCI-ainesosaluettelo
            saadaksesi analyysin
          </p>
        </div>
      )}

      {/* Analysis results */}
      {analysis && (
        <div ref={resultRef} className="space-y-3">
          {/* Summary Card */}
          <SummaryCard result={analysis} />

          {/* Save button */}
          <button
            onClick={handleSave}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white py-3 text-sm font-medium text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300 transition-all shadow-sm"
          >
            <Bookmark className="h-4 w-4" />
            <span>Tallenna suosikkeihin</span>
          </button>

          {/* Ingredient list */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 px-1">
              Ainesosat ({analysis.found}/{analysis.total} tunnistettu
              {analysis.unknown > 0 && `, ${analysis.unknown} tuntematonta`})
            </h3>
            {analysis.items.map((item, idx) => (
              <IngredientCard
                key={`${item.token}-${idx}`}
                token={item.token}
                match={item.match}
                position={item.position}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
