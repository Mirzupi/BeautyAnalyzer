// INCI Analyzer - Barcode Scanner View
// Enter barcode number to look up product via Open Beauty Facts
// All UI in Finnish

import { useState } from "react";
import SummaryCard from "../components/SummaryCard";
import IngredientCard from "../components/IngredientCard";
import { getByBarcode, type OBFProduct } from "../utils/obfApi";
import { analyzeIngredients } from "../utils/analyzeIngredients";
import { useProfiles } from "../stores/useProfiles";
import { Barcode, Loader2, AlertCircle, Search, Package } from "lucide-react";

export default function BarcodeScanner() {
  const [barcode, setBarcode] = useState("");
  const [product, setProduct] = useState<OBFProduct | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const { getActiveFilters } = useProfiles();

  const handleSearch = async () => {
    const cleanCode = barcode.trim();
    if (!cleanCode) return;

    setLoading(true);
    setError("");
    setProduct(null);
    setSearched(true);

    try {
      const result = await getByBarcode(cleanCode);

      if (!result) {
        setError("Tuotetta ei löytynyt tällä viivakoodilla.");
        return;
      }

      setProduct(result);
    } catch (err) {
      setError("Haku epäonnistui. Tarkista verkkoyhteys ja yritä uudelleen.");
    } finally {
      setLoading(false);
    }
  };

  const inciText =
    product?.ingredients_text_fi ||
    product?.ingredients_text_en ||
    product?.ingredients_text ||
    "";

  const analysis = inciText
    ? analyzeIngredients(inciText, getActiveFilters())
    : null;

  return (
    <div className="space-y-4">
      {/* Barcode input */}
      <div className="flex gap-2">
        <input
          type="text"
          value={barcode}
          onChange={(e) => setBarcode(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearch();
          }}
          placeholder="Syötä viivakoodi (EAN / UPC)..."
          inputMode="numeric"
          className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 placeholder:text-gray-400 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
        />
        <button
          onClick={handleSearch}
          disabled={loading || !barcode.trim()}
          className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Search className="h-4 w-4" />
          )}
          <span className="hidden sm:inline">Hae</span>
        </button>
      </div>

      {/* Processing */}
      {loading && (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
          <p className="text-sm text-gray-500">Haetaan tuotetta...</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Product found */}
      {product && !loading && (
        <div className="space-y-4">
          {/* Product info card */}
          <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
            <div className="flex gap-4 p-4">
              {/* Product image */}
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                {product.image_front_small_url ? (
                  <img
                    src={product.image_front_small_url}
                    alt={product.product_name ?? "Tuote"}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-gray-300">
                    <Package className="h-8 w-8" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h2 className="text-base font-bold text-gray-900 truncate">
                  {product.product_name ?? "Tuntematon tuote"}
                </h2>
                {product.brands && (
                  <p className="text-sm text-gray-500 mt-0.5">{product.brands}</p>
                )}
                {product.quantity && (
                  <p className="text-xs text-gray-400 mt-1">
                    {product.quantity}
                  </p>
                )}
                {product.categories_tags && product.categories_tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {product.categories_tags.slice(0, 3).map((cat) => (
                      <span
                        key={cat}
                        className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-600"
                      >
                        {cat.replace("en:", "")}
                      </span>
                    ))}
                  </div>
                )}
                <p className="text-xs text-gray-400 mt-1">
                  Viivakoodi: {product.code}
                </p>
              </div>
            </div>
          </div>

          {/* INCI text */}
          {inciText && (
            <div className="rounded-xl bg-white border border-gray-200 p-4 shadow-sm">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
                INCI-lista
              </h3>
              <p className="text-xs text-gray-600 whitespace-pre-wrap leading-relaxed max-h-32 overflow-y-auto">
                {inciText}
              </p>
            </div>
          )}

          {/* Analysis */}
          {analysis && (
            <div className="space-y-3">
              <SummaryCard result={analysis} />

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

          {/* No INCI */}
          {!inciText && (
            <div className="flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                Tuotteella ei ole INCI-tietoja Open Beauty Facts -tietokannassa
              </span>
            </div>
          )}
        </div>
      )}

      {/* Initial state */}
      {!searched && !loading && (
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <Barcode className="h-10 w-10 text-emerald-300" />
          <p className="text-sm text-gray-500 max-w-xs">
            Syötä tuotteen viivakoodi yllä olevaan kenttään hakeaksesi
            tuotetiedot ja INCI-analyysin
          </p>
        </div>
      )}
    </div>
  );
}
