// INCI Analyzer - Product Search View
// Search Open Beauty Facts by Finnish query
// Results sorted by score, paginated
// All UI in Finnish

import { useState, useCallback } from "react";
import ProductCard from "../components/ProductCard";
import ProfileSelector from "../components/ProfileSelector";
import { translateQuery } from "../utils/finToEn";
import { searchProducts, type OBFProduct } from "../utils/obfApi";
import { analyzeIngredients } from "../utils/analyzeIngredients";
import { useProfiles } from "../stores/useProfiles";
import { Search as SearchIcon, Loader2, AlertCircle } from "lucide-react";

interface ProductResult {
  product: OBFProduct;
  score: number;
  analysis: ReturnType<typeof analyzeIngredients>;
}

const PAGE_SIZE = 12;

export default function Search() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ProductResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [searched, setSearched] = useState(false);
  const { getActiveFilters } = useProfiles();

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError("");
    setSearched(true);
    setPage(1);

    try {
      const translated = translateQuery(query);
      const data = await searchProducts(translated, 1);

      const activeFilters = getActiveFilters();
      const processed: ProductResult[] = data.products
        .filter((p) => p.ingredients_text || p.ingredients_text_en || p.ingredients_text_fi)
        .map((p) => {
          const inci = p.ingredients_text_fi || p.ingredients_text_en || p.ingredients_text || "";
          const analysis = analyzeIngredients(inci, activeFilters);
          return { product: p, score: analysis.score, analysis };
        })
        .sort((a, b) => b.score - a.score);

      setResults(processed);
      setTotalResults(data.count);
    } catch (err) {
      setError("Haku epäonnistui. Tarkista verkkoyhteys ja yritä uudelleen.");
    } finally {
      setLoading(false);
    }
  }, [query, getActiveFilters]);

  const handlePageChange = async (newPage: number) => {
    setLoading(true);
    setError("");

    try {
      const translated = translateQuery(query);
      const data = await searchProducts(translated, newPage);

      const activeFilters = getActiveFilters();
      const processed: ProductResult[] = data.products
        .filter((p) => p.ingredients_text || p.ingredients_text_en || p.ingredients_text_fi)
        .map((p) => {
          const inci = p.ingredients_text_fi || p.ingredients_text_en || p.ingredients_text || "";
          const analysis = analyzeIngredients(inci, activeFilters);
          return { product: p, score: analysis.score, analysis };
        })
        .sort((a, b) => b.score - a.score);

      setResults(processed);
      setPage(newPage);
    } catch (err) {
      setError("Sivun vaihto epäonnistui.");
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(totalResults / PAGE_SIZE);

  return (
    <div className="space-y-4">
      {/* Search input */}
      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearch();
          }}
          placeholder="Hae tuotteita... (esim. kosteusvoide)"
          className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 placeholder:text-gray-400 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
        />
        <button
          onClick={handleSearch}
          disabled={loading || !query.trim()}
          className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <SearchIcon className="h-4 w-4" />
          )}
          <span className="hidden sm:inline">Hae</span>
        </button>
      </div>

      {/* Profile selector */}
      <ProfileSelector />

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <>
          <p className="text-xs text-gray-500">
            {totalResults > 0
              ? `Löydettiin ${totalResults} tuotetta, näytetään parhaat`
              : `Näytetään ${results.length} tuotetta`}
          </p>

          <div className="space-y-3">
            {results.map((r) => (
              <ProductCard
                key={r.product.code}
                productName={r.product.product_name ?? "Tuntematon tuote"}
                brand={r.product.brands}
                imageUrl={r.product.image_front_small_url}
                analysis={r.analysis}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                let pageNum: number;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (page <= 3) {
                  pageNum = i + 1;
                } else if (page >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = page - 2 + i;
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    disabled={loading}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium transition-colors ${
                      page === pageNum
                        ? "bg-emerald-600 text-white"
                        : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* No results after search */}
      {searched && !loading && results.length === 0 && !error && (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <SearchIcon className="h-8 w-8 text-gray-300" />
          <p className="text-sm text-gray-500">Ei tuloksia haulla "{query}"</p>
          <p className="text-xs text-gray-400">
            Kokeile eri hakusanoilla tai tarkista kirjoitusasu
          </p>
        </div>
      )}

      {/* Initial state */}
      {!searched && !loading && (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <SearchIcon className="h-8 w-8 text-emerald-300" />
          <p className="text-sm text-gray-400">
            Hae kosmetiikkatuotteita Open Beauty Facts -tietokannasta
          </p>
        </div>
      )}
    </div>
  );
}
