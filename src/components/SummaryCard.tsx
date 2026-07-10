// INCI Analyzer - Summary Card Component
// Analysis result summary with score, level, and benefits

import type { AnalysisResult } from "../utils/analyzeIngredients";
import { BENEFIT_META } from "../data/ingredients";

interface SummaryCardProps {
  result: AnalysisResult;
}

export default function SummaryCard({ result }: SummaryCardProps) {
  const { score, level, flaggedCount, benefitCount, benefits } = result;

  // Score color based on level
  const scoreColors = {
    good: {
      text: "text-emerald-700",
      ring: "ring-emerald-300",
      bg: "bg-emerald-50",
      label: "Hyvä",
      labelColor: "text-emerald-600",
    },
    ok: {
      text: "text-amber-700",
      ring: "ring-amber-300",
      bg: "bg-amber-50",
      label: "Ok",
      labelColor: "text-amber-600",
    },
    bad: {
      text: "text-rose-700",
      ring: "ring-rose-300",
      bg: "bg-rose-50",
      label: "Huono",
      labelColor: "text-rose-600",
    },
  }[level];

  return (
    <div className="relative overflow-hidden rounded-2xl bg-[#E8F4EE] p-5 shadow-sm">
      {/* Gradient border accent */}
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-300" />

      <div className="flex items-start gap-5">
        {/* Score circle */}
        <div className="flex shrink-0 flex-col items-center">
          <div
            className={`flex h-20 w-20 items-center justify-center rounded-full ${scoreColors.bg} ring-2 ${scoreColors.ring}`}
          >
            <span className={`text-3xl font-bold ${scoreColors.text}`}>
              {score}
            </span>
          </div>
          <span
            className={`mt-1 text-xs font-semibold uppercase tracking-wide ${scoreColors.labelColor}`}
          >
            {scoreColors.label}
          </span>
        </div>

        {/* Stats */}
        <div className="flex-1 space-y-2 pt-1">
          {/* Flagged count */}
          <div className="flex items-center gap-2">
            <span className="text-lg">⚠️</span>
            <span className="text-sm text-gray-700">
              <strong className="font-semibold">{flaggedCount}</strong>{" "}
              huomioitavaa ainesosaa
            </span>
          </div>

          {/* Benefit count */}
          <div className="flex items-center gap-2">
            <span className="text-lg">✅</span>
            <span className="text-sm text-gray-700">
              <strong className="font-semibold">{benefitCount}</strong>{" "}
              hyötykategoriaa tunnistettu
            </span>
          </div>

          {/* Found / total */}
          <div className="flex items-center gap-2">
            <span className="text-lg">🔍</span>
            <span className="text-sm text-gray-700">
              <strong className="font-semibold">{result.found}</strong> /{" "}
              {result.total} ainesosaa tunnistettu
              {result.unknown > 0 && (
                <span className="text-gray-500">
                  {" "}
                  ({result.unknown} tuntematonta)
                </span>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Benefits list */}
      {benefits.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {benefits.map((b) => {
            const meta = BENEFIT_META[b.benefit];
            return (
              <span
                key={b.benefit}
                className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-gray-700 shadow-sm border border-gray-100"
              >
                <span>{meta.emoji}</span>
                <span>{meta.label}</span>
                <span className="ml-0.5 text-gray-400">×{b.count}</span>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}