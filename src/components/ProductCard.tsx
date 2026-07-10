// INCI Analyzer - Product Card Component
// Product card for search/scan results with compatibility score

import { useState } from "react";
import { ExternalLink, AlertTriangle, Check } from "lucide-react";
import type { AnalysisResult } from "../utils/analyzeIngredients";

interface ProductCardProps {
  imageUrl?: string;
  productName: string;
  brand?: string;
  analysis: AnalysisResult;
  profileMatch?: boolean;
  affiliateUrl?: string;
}

export default function ProductCard({
  imageUrl,
  productName,
  brand,
  analysis,
  profileMatch = false,
  affiliateUrl,
}: ProductCardProps) {
  const { score, level, flaggedCount } = analysis;

  const scoreColors = {
    good: { bar: "bg-emerald-500", text: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200" },
    ok: { bar: "bg-amber-400", text: "text-amber-700", bg: "bg-amber-50", border: "border-amber-200" },
    bad: { bar: "bg-rose-500", text: "text-rose-700", bg: "bg-rose-50", border: "border-rose-200" },
  }[level];

  return (
    <div className={`overflow-hidden rounded-xl border ${scoreColors.border} bg-white shadow-sm`}>
      <div className="flex gap-4 p-4">
        {/* Product image */}
        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-gray-100">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={productName}
              className="h-full w-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "";
              }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-gray-300">
              <span className="text-2xl">🧴</span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-900 truncate">
            {productName}
          </h3>
          {brand && (
            <p className="text-xs text-gray-500 mt-0.5">{brand}</p>
          )}

          {/* Score bar */}
          <div className="mt-2">
            <div className="flex items-center justify-between mb-1">
              <span className={`text-xs font-bold ${scoreColors.text}`}>
                {score}/100
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-gray-200 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${scoreColors.bar}`}
                style={{ width: `${score}%` }}
              />
            </div>
          </div>

          {/* Flags */}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {flaggedCount > 0 && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-600">
                <AlertTriangle className="h-3 w-3" />
                {flaggedCount} huomioitavaa
              </span>
            )}
            {profileMatch && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                <Check className="h-3 w-3" />
                Sopii profiiliin
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Affiliate link */}
      {affiliateUrl && (
        <a
          href={affiliateUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 border-t border-gray-100 bg-gray-50 py-2.5 text-xs font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-800 transition-colors"
        >
          <span>Katso tuote →</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      )}
    </div>
  );
}