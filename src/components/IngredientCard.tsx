// INCI Analyzer - Ingredient Card Component
// Individual ingredient display with category emojis and click-to-detail

import { useState } from "react";
import type { AnalysisResult } from "../utils/analyzeIngredients";
import { BENEFIT_META } from "../data/ingredients";
import Modal from "./Modal";

interface IngredientCardProps {
  token: string;
  match?: AnalysisResult["items"][0]["match"];
  position: number;
}

// Severity → emoji + label mapping
const SEVERITY_META: Record<
  string,
  { emoji: string; label: string; color: string }
> = {
  harmful: { emoji: "⚠️", label: "Haitallinen", color: "text-rose-600 bg-rose-50 border-rose-200" },
  allergen: { emoji: "🤧", label: "Allergeeni", color: "text-orange-600 bg-orange-50 border-orange-200" },
  fragrance: { emoji: "🌸", label: "Tuoksuaine", color: "text-purple-600 bg-purple-50 border-purple-200" },
  alcohol: { emoji: "🍸", label: "Alkoholi", color: "text-amber-600 bg-amber-50 border-amber-200" },
  silicone: { emoji: "✨", label: "Silikoni", color: "text-sky-600 bg-sky-50 border-sky-200" },
  comedogenic: { emoji: "🔴", label: "Komedogeeninen", color: "text-red-600 bg-red-50 border-red-200" },
  animal: { emoji: "🐾", label: "Eläinperäinen", color: "text-brown-600 bg-brown-50 border-brown-200" },
  pregnancy: { emoji: "🤰", label: "Vältä raskauden aikana", color: "text-pink-600 bg-pink-50 border-pink-200" },
  note: { emoji: "ℹ️", label: "Huomioitava", color: "text-gray-600 bg-gray-50 border-gray-200" },
};

export default function IngredientCard({
  token,
  match,
  position,
}: IngredientCardProps) {
  const [modalOpen, setModalOpen] = useState(false);

  if (!match) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-gray-400 w-6">
            #{position}
          </span>
          <span className="text-sm text-gray-400 italic">{token}</span>
          <span className="ml-auto rounded bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-400">
            Tuntematon
          </span>
        </div>
      </div>
    );
  }

  const { info, fuzzy } = match;
  const hasRisk = info.weight > 0;

  return (
    <>
      <button
        onClick={() => setModalOpen(true)}
        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-left shadow-sm transition-all hover:shadow-md hover:border-gray-300 active:scale-[0.99]"
      >
        <div className="flex items-start gap-2">
          {/* Position */}
          <span className="mt-0.5 text-xs font-medium text-gray-400 w-6 shrink-0">
            #{position}
          </span>

          <div className="flex-1 min-w-0">
            {/* Name */}
            <div className="flex items-center gap-1.5">
              {fuzzy && (
                <span className="text-xs text-amber-500 font-medium">~</span>
              )}
              <span className="text-sm font-semibold text-gray-900 truncate">
                {info.name}
              </span>
              {hasRisk && (
                <span
                  className={`ml-auto shrink-0 text-xs font-bold ${
                    info.weight >= 7
                      ? "text-rose-500"
                      : info.weight >= 4
                        ? "text-amber-500"
                        : "text-gray-500"
                  }`}
                >
                  {info.weight}/10
                </span>
              )}
            </div>

            {/* Raw token */}
            {token.toLowerCase() !== info.name.toLowerCase() && (
              <p className="mt-0.5 text-xs text-gray-400 truncate">{token}</p>
            )}

            {/* Categories */}
            <div className="mt-1.5 flex flex-wrap gap-1">
              {info.categories.map((cat) => {
                const meta = SEVERITY_META[cat] ?? {
                  emoji: "📋",
                  label: cat,
                  color: "text-gray-600 bg-gray-50 border-gray-200",
                };
                return cat !== "note" ? (
                  <span
                    key={cat}
                    className={`inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 text-[10px] font-medium ${meta.color}`}
                  >
                    <span>{meta.emoji}</span>
                    <span>{meta.label}</span>
                  </span>
                ) : null;
              })}
            </div>

            {/* Benefits */}
            {info.benefits && info.benefits.length > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-1">
                {info.benefits.map((b) => {
                  const meta = BENEFIT_META[b];
                  return (
                    <span
                      key={b}
                      className="inline-flex items-center gap-0.5 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700"
                    >
                      <span>{meta.emoji}</span>
                      <span>{meta.label}</span>
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </button>

      {/* Detail Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={info.name}
      >
        <div className="space-y-4">
          {/* Categories */}
          <div className="flex flex-wrap gap-1.5">
            {info.categories.map((cat) => {
              const meta = SEVERITY_META[cat] ?? {
                emoji: "📋",
                label: cat,
                color: "text-gray-600 bg-gray-50 border-gray-200",
              };
              return (
                <span
                  key={cat}
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium ${meta.color}`}
                >
                  <span>{meta.emoji}</span>
                  <span>{meta.label}</span>
                </span>
              );
            })}
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
              Kuvaus
            </h3>
            <p className="text-sm text-gray-700 leading-relaxed">
              {info.description}
            </p>
          </div>

          {/* Function */}
          {info.function && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
                Tehtävä
              </h3>
              <p className="text-sm text-gray-700">{info.function}</p>
            </div>
          )}

          {/* Source */}
          {info.source && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
                Lähde
              </h3>
              <p className="text-sm text-gray-700">{info.source}</p>
            </div>
          )}

          {/* Common In */}
          {info.commonIn && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
                Tyypilliset tuotteet
              </h3>
              <p className="text-sm text-gray-700">{info.commonIn}</p>
            </div>
          )}

          {/* Risk weight */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
              Riskipisteet
            </h3>
            <div className="flex items-center gap-2">
              <div className="h-2 flex-1 rounded-full bg-gray-200 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    info.weight >= 7
                      ? "bg-rose-500"
                      : info.weight >= 4
                        ? "bg-amber-400"
                        : "bg-emerald-400"
                  }`}
                  style={{ width: `${info.weight * 10}%` }}
                />
              </div>
              <span className="text-sm font-bold text-gray-700">
                {info.weight}/10
              </span>
            </div>
          </div>

          {/* Alternatives */}
          {info.alternatives && info.alternatives.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
                Vaihtoehtoja
              </h3>
              <div className="flex flex-wrap gap-1">
                {info.alternatives.map((alt) => (
                  <span
                    key={alt}
                    className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs text-emerald-700"
                  >
                    {alt}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Details */}
          {info.details && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
                Lisätietoa
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {info.details}
              </p>
            </div>
          )}

          {/* Benefits */}
          {info.benefits && info.benefits.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
                Hyödyt
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {info.benefits.map((b) => {
                  const meta = BENEFIT_META[b];
                  return (
                    <span
                      key={b}
                      className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700"
                    >
                      <span>{meta.emoji}</span>
                      <span>{meta.label}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}