import { useState } from "react";
import { usePreferences } from "@/store/usePreferences";
import { SEVERITY_META, Severity } from "@/data/ingredients";
import { lookupOwnAllergen, tokenizeInci } from "@/utils/analyzeIngredients";
import { useInventory } from "@/hooks/useInventory";
import { Check, Plus, X } from "lucide-react";

export default function Settings() {
  const { filters, setFilter, customAllergens, addCustomAllergen, removeCustomAllergen } = usePreferences();
  const [input, setInput] = useState("");

  const add = () => {
    tokenizeInci(input).forEach(addCustomAllergen);
    setInput("");
  };

  const replace = (entry: string, name: string) => {
    removeCustomAllergen(entry);
    addCustomAllergen(name);
  };

  const keys = Object.keys(filters) as Severity[];

  return (
    <div className="space-y-4">
      <div className="glass-card p-4 space-y-1">
        <h3 className="font-semibold">Suodattimet</h3>
        <p className="text-xs text-muted-foreground pb-2">
          Käytössä, kun profiilina on Omat asetukset. Muilla profiileilla on omat suodattimensa.
        </p>
        {keys.map((k) => (
          <label key={k} className="flex items-center justify-between py-2.5 border-b last:border-b-0 border-border/60">
            <div className="flex items-center gap-3">
              <span className="text-lg">{SEVERITY_META[k].emoji}</span>
              <span className="text-sm font-medium">{SEVERITY_META[k].label}</span>
            </div>
            <button
              role="switch"
              aria-checked={filters[k]}
              aria-label={SEVERITY_META[k].label}
              onClick={() => setFilter(k, !filters[k])}
              className={`relative w-11 h-6 rounded-full transition-colors ${filters[k] ? "bg-primary" : "bg-muted"}`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-card shadow transition-transform ${
                  filters[k] ? "translate-x-5" : ""
                }`}
              />
            </button>
          </label>
        ))}
      </div>

      <div className="glass-card p-4 space-y-3">
        <h3 className="font-semibold">Omat allergeenit</h3>
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
            aria-label="Oma allergeeni"
            placeholder="esim. Niacinamide tai niasiiniamidi"
            className="flex-1 min-w-0 p-2.5 rounded-xl bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            onClick={add}
            aria-label="Lisää allergeeni"
            className="px-4 rounded-xl bg-primary text-primary-foreground font-medium shadow-soft flex items-center"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        {customAllergens.length > 0 ? (
          <ul className="space-y-2">
            {customAllergens.map((a) => (
              <OwnAllergen
                key={a}
                entry={a}
                onRemove={() => removeCustomAllergen(a)}
                onReplace={(name) => replace(a, name)}
              />
            ))}
          </ul>
        ) : (
          <p className="text-xs text-muted-foreground">Ei omia allergeeneja</p>
        )}
      </div>
    </div>
  );
}

interface OwnAllergenProps {
  entry: string;
  onRemove: () => void;
  onReplace: (name: string) => void;
}

/** One entry of the list, with what the analyser understood it to mean. */
function OwnAllergen({ entry, onRemove, onReplace }: OwnAllergenProps) {
  const { info, suggestions } = lookupOwnAllergen(entry, useInventory());
  const sameName = info?.name.toLowerCase() === entry.toLowerCase();

  return (
    <li
      className={`rounded-xl border px-3 py-2 ${
        info ? "border-primary/30 bg-primary-light/40" : "border-warning/40 bg-warning/10"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium break-words min-w-0">{entry}</span>
        <button onClick={onRemove} aria-label={`Poista ${entry}`} className="p-1 opacity-60 hover:opacity-100">
          <X className="w-4 h-4" />
        </button>
      </div>
      {info ? (
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <Check className="w-3 h-3 shrink-0" aria-hidden />
          {sameName ? "Tunnistettu" : `Tunnistettu: ${info.name}`}
        </p>
      ) : (
        <div className="space-y-2">
          <p className="text-xs">
            Ei tunnistettu. Hälytys tulee vain, jos tuotteen listassa lukee täsmälleen näin.
          </p>
          {suggestions.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span>Tarkoititko:</span>
              {suggestions.map((name) => (
                <button
                  key={name}
                  onClick={() => onReplace(name)}
                  className="px-3 py-1 rounded-full border border-primary/40 bg-card font-medium"
                >
                  {name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </li>
  );
}
