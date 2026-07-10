// INCI Analyzer - Favorites View
// List of saved products from useFavorites store
// All UI in Finnish

import { useState } from "react";
import { useFavorites } from "../stores/useFavorites";
import SummaryCard from "../components/SummaryCard";
import IngredientCard from "../components/IngredientCard";
import { Heart, Trash2, ArrowLeft } from "lucide-react";
import type { SavedProduct } from "../stores/useFavorites";

export default function Favorites() {
  const { products, removeProduct } = useFavorites();
  const [selected, setSelected] = useState<SavedProduct | null>(null);

  if (selected) {
    return (
      <div className="space-y-4">
        <button
          onClick={() => setSelected(null)}
          className="flex items-center gap-1.5 text-sm font-medium text-emerald-600 hover:text-emerald-700 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Takaisin suosikkeihin</span>
        </button>

        <div className="rounded-xl bg-white px-4 py-3 shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">{selected.name}</h2>
          {selected.brand && (
            <p className="text-sm text-gray-500">{selected.brand}</p>
          )}
          {selected.category && (
            <span className="mt-1 inline-block rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
              {selected.category}
            </span>
          )}
        </div>

        <SummaryCard result={selected.analysis} />

        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 px-1">
            Ainesosat ({selected.analysis.found}/{selected.analysis.total} tunnistettu)
          </h3>
          {selected.analysis.items.map((item, idx) => (
            <IngredientCard
              key={`${item.token}-${idx}`}
              token={item.token}
              match={item.match}
              position={item.position}
            />
          ))}
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <Heart className="h-10 w-10 text-rose-300" />
        <h2 className="text-lg font-semibold text-gray-700">
          Ei tallennettuja tuotteita
        </h2>
        <p className="text-sm text-gray-400 max-w-xs">
          Analysoi INCI-lista Analyysi-välilehdellä ja tallenna se suosikkeihin
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-bold text-gray-900">
        Tallennetut tuotteet ({products.length})
      </h2>

      {products.map((product) => (
        <div
          key={product.id}
          className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden"
        >
          <button
            onClick={() => setSelected(product)}
            className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-gray-900 truncate">
                  {product.name}
                </h3>
                {product.brand && (
                  <p className="text-xs text-gray-500 mt-0.5">{product.brand}</p>
                )}
                {product.category && (
                  <span className="mt-1 inline-block rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600">
                    {product.category}
                  </span>
                )}
              </div>

              {/* Score badge */}
              <div className="flex items-center gap-2 ml-3">
                <span
                  className={`text-xs font-bold px-2 py-1 rounded-full ${
                    product.analysis.score >= 80
                      ? "bg-emerald-50 text-emerald-700"
                      : product.analysis.score >= 55
                        ? "bg-amber-50 text-amber-700"
                        : "bg-rose-50 text-rose-700"
                  }`}
                >
                  {product.analysis.score}/100
                </span>
              </div>
            </div>
          </button>

          <button
            onClick={() => {
              removeProduct(product.id);
            }}
            className="flex w-full items-center justify-center gap-1.5 border-t border-gray-100 bg-gray-50 py-2 text-xs font-medium text-gray-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Poista</span>
          </button>
        </div>
      ))}
    </div>
  );
}
