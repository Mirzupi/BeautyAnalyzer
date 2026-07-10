// INCI Analyzer - Save Product Modal Component
// Bottom-sheet modal for saving analyzed products to favorites

import { useState, useEffect } from "react";
import { X, Star } from "lucide-react";
import { toast } from "sonner";
import type { AnalysisResult } from "../utils/analyzeIngredients";
import { BENEFIT_META } from "../data/ingredients";
import { useFavorites, type SavedProduct } from "../stores/useFavorites";

interface SaveProductModalProps {
  open: boolean;
  onClose: () => void;
  analysis: AnalysisResult;
}

const CATEGORIES = [
  { group: "Kasvohoito", items: ["Kosteusvoide", "Seerumi", "Puhdistustuote", "Kasvovesi", "Silmänympärysvoide", "Kasvonaamio"] },
  { group: "Vartalonhoito", items: ["Kehonvoide", "Käsivoide", "Aurinkosuoja", "Deodorantti"] },
  { group: "Hiustenhoito", items: ["Shampoo", "Hoitoaine", "Hiusnaamio"] },
  { group: "Meikki", items: ["Meikkivoide", "Huulipuna", "Ripsiväri", "Luomiväri", "Kynsilakka", "Meikkipohja"] },
];

export default function SaveProductModal({
  open,
  onClose,
  analysis,
}: SaveProductModalProps) {
  const { addProduct } = useFavorites();

  const [brand, setBrand] = useState("");
  const [productName, setProductName] = useState("");
  const [category, setCategory] = useState("");
  const [size, setSize] = useState("");
  const [barcode, setBarcode] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [notes, setNotes] = useState("");

  // Reset form when opening
  useEffect(() => {
    if (open) {
      setBrand("");
      setProductName("");
      setCategory("");
      setSize("");
      setBarcode("");
      setRating(0);
      setHoverRating(0);
      setNotes("");
    }
  }, [open]);

  const handleSave = () => {
    if (!productName.trim()) {
      toast.error("Anna tuotteen nimi");
      return;
    }

    const saved: SavedProduct = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      brand: brand.trim(),
      name: productName.trim(),
      category: category || "Muu",
      barcode: barcode.trim() || undefined,
      size: size.trim() || undefined,
      rating,
      notes: notes.trim() || undefined,
      analysis,
      createdAt: new Date().toISOString(),
    };

    addProduct(saved);
    toast.success("Tuote tallennettu suosikkeihin! 🎉");
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Bottom sheet */}
      <div className="relative z-10 w-full max-w-lg rounded-t-2xl sm:rounded-2xl bg-white shadow-xl max-h-[90vh] overflow-y-auto">
        {/* Handle bar (mobile) */}
        <div className="flex justify-center pt-2 pb-1 sm:hidden">
          <div className="h-1.5 w-10 rounded-full bg-gray-300" />
        </div>

        {/* Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-3">
          <h2 className="text-lg font-semibold text-gray-900">
            Tallenna tuote
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-5">
          {/* Analysis summary */}
          <div className="rounded-xl bg-[#E8F4EE] p-4 border border-emerald-100">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-full font-bold text-lg ${
                  analysis.level === "good"
                    ? "bg-emerald-100 text-emerald-700"
                    : analysis.level === "ok"
                      ? "bg-amber-100 text-amber-700"
                      : "bg-rose-100 text-rose-700"
                }`}
              >
                {analysis.score}
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-800">
                  Pisteytys: {analysis.score}/100
                </p>
                <p className="text-xs text-gray-500">
                  {analysis.flaggedCount} huomioitavaa · {analysis.benefitCount} hyötyä
                </p>
                {analysis.benefits.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {analysis.benefits.slice(0, 4).map((b) => (
                      <span key={b.benefit} className="text-xs">
                        {BENEFIT_META[b.benefit].emoji}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Form fields */}
          <div className="space-y-4">
            {/* Brand */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                Merkki
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Esim. LV, Lumene, The Ordinary"
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 outline-none transition-colors"
              />
            </div>

            {/* Product name */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                Tuotteen nimi <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="Esim. Kosteusvoide normaalille iholle"
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 outline-none transition-colors"
              />
            </div>

            {/* Category (grouped select) */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                Kategoria
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 outline-none transition-colors bg-white"
              >
                <option value="">Valitse kategoria</option>
                {CATEGORIES.map((group) => (
                  <optgroup key={group.group} label={group.group}>
                    {group.items.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </optgroup>
                ))}
                <option value="Muu">Muu</option>
              </select>
            </div>

            {/* Size + Barcode row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  Koko
                </label>
                <input
                  type="text"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  placeholder="Esim. 50ml"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  Viivakoodi
                </label>
                <input
                  type="text"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  placeholder="EAN-koodi"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 outline-none transition-colors"
                />
              </div>
            </div>

            {/* Rating (5 stars) */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                Oma arvosana
              </label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-0.5 transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        star <= (hoverRating || rating)
                          ? "fill-amber-400 text-amber-400"
                          : "text-gray-300"
                      }`}
                    />
                  </button>
                ))}
                {rating > 0 && (
                  <span className="ml-2 text-xs text-gray-500">
                    {rating === 1
                      ? "Huono"
                      : rating === 2
                        ? "Kohtalainen"
                        : rating === 3
                          ? "Hyvä"
                          : rating === 4
                            ? "Erittäin hyvä"
                            : "Erinomainen"}
                  </span>
                )}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                Muistiinpanot
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Omat muistiinpanot tuotteesta..."
                rows={3}
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 outline-none transition-colors resize-none"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={onClose}
              className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Peruuta
            </button>
            <button
              onClick={handleSave}
              className="flex-1 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-600 transition-colors shadow-sm"
            >
              Tallenna
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}