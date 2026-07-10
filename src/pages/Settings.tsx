// INCI Analyzer - Settings View
// Filter toggles, custom allergens, profile selection
// All UI in Finnish

import { useState } from "react";
import { usePreferences } from "../store/usePreferences";
import ProfileSelector from "../components/ProfileSelector";
import type { Severity } from "../data/ingredients";
import { Plus, X } from "lucide-react";

const SEVERITY_LABELS: Record<Severity, { label: string; emoji: string }> = {
  harmful: { label: "Haitalliset aineet", emoji: "⚠️" },
  allergen: { label: "Allergeenit", emoji: "🤧" },
  fragrance: { label: "Tuoksuaineet", emoji: "🌸" },
  alcohol: { label: "Alkoholit", emoji: "🍸" },
  silicone: { label: "Silikonit", emoji: "✨" },
  comedogenic: { label: "Komedogeeniset", emoji: "🔴" },
  animal: { label: "Eläinperäiset", emoji: "🐾" },
  pregnancy: { label: "Raskauden riskit", emoji: "🤰" },
  note: { label: "Huomioitavat", emoji: "ℹ️" },
};

export default function Settings() {
  const { filters, toggleFilter, customAllergens, addCustomAllergen, removeCustomAllergen } =
    usePreferences();
  const [newAllergen, setNewAllergen] = useState("");

  const handleAddAllergen = () => {
    if (!newAllergen.trim()) return;
    addCustomAllergen(newAllergen.trim());
    setNewAllergen("");
  };

  return (
    <div className="space-y-6">
      {/* Page title */}
      <div>
        <h2 className="text-lg font-bold text-gray-900">Asetukset</h2>
        <p className="text-sm text-gray-500 mt-0.5">
          Mukauta analyysin suodattimia ja allergeeneja
        </p>
      </div>

      {/* Profiles */}
      <section>
        <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
          Profiilit
        </h3>
        <p className="text-xs text-gray-400 mb-3">
          Valitse profiili, joka määrittää mitä ainesosia analyysissä korostetaan
        </p>
        <ProfileSelector />
      </section>

      {/* Severity filters */}
      <section>
        <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
          Suodattimet
        </h3>
        <p className="text-xs text-gray-400 mb-3">
          Valitse mitä kategorioita analyysi huomioi
        </p>
        <div className="space-y-1">
          {(Object.keys(SEVERITY_LABELS) as Severity[]).map((key) => {
            const meta = SEVERITY_LABELS[key];
            return (
              <div
                key={key}
                className="flex items-center justify-between rounded-xl bg-white px-4 py-3 border border-gray-100 shadow-sm"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-base">{meta.emoji}</span>
                  <span className="text-sm font-medium text-gray-700">
                    {meta.label}
                  </span>
                </div>
                <button
                  onClick={() => toggleFilter(key)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    filters[key] ? "bg-emerald-500" : "bg-gray-200"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
                      filters[key] ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Custom allergens */}
      <section>
        <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
          Omat allergeenit
        </h3>
        <p className="text-xs text-gray-400 mb-3">
          Lisää omia allergeeneja, jotka analyysi huomioi erikseen
        </p>

        {/* Add new allergen */}
        <div className="flex gap-2">
          <input
            type="text"
            value={newAllergen}
            onChange={(e) => setNewAllergen(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAddAllergen();
            }}
            placeholder="esim. Propylene Glycol"
            className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 placeholder:text-gray-400 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
          />
          <button
            onClick={handleAddAllergen}
            disabled={!newAllergen.trim()}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Lisää</span>
          </button>
        </div>

        {/* Allergen tags */}
        {customAllergens.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {customAllergens.map((allergen) => (
              <span
                key={allergen}
                className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-medium text-orange-700"
              >
                <span>{allergen}</span>
                <button
                  onClick={() => removeCustomAllergen(allergen)}
                  className="rounded-full p-0.5 hover:bg-orange-200 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        {customAllergens.length === 0 && (
          <p className="text-xs text-gray-400 mt-2">
            Ei vielä omia allergeeneja
          </p>
        )}
      </section>
    </div>
  );
}
