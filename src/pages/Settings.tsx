import { useState } from "react";
import { usePreferences } from "@/store/usePreferences";
import { SEVERITY_META, Severity } from "@/data/ingredients";
import { Plus, X } from "lucide-react";

export default function Settings() {
  const { filters, setFilter, customAllergens, addCustomAllergen, removeCustomAllergen } = usePreferences();
  const [input, setInput] = useState("");

  const keys = Object.keys(filters) as Severity[];

  return (
    <div className="space-y-4">
      <div className="glass-card p-4 space-y-1">
        <h3 className="font-semibold mb-2">Suodattimet</h3>
        {keys.map((k) => (
          <label key={k} className="flex items-center justify-between py-2.5 border-b last:border-b-0 border-border/60">
            <div className="flex items-center gap-3">
              <span className="text-lg">{SEVERITY_META[k].emoji}</span>
              <span className="text-sm font-medium">{SEVERITY_META[k].label}</span>
            </div>
            <button
              role="switch"
              aria-checked={filters[k]}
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
            placeholder="Lisää ainesosa…"
            className="flex-1 p-2.5 rounded-xl bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            onClick={() => {
              if (input.trim()) {
                addCustomAllergen(input);
                setInput("");
              }
            }}
            className="px-4 rounded-xl bg-primary text-primary-foreground font-medium shadow-soft flex items-center"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {customAllergens.map((a) => (
            <span key={a} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-secondary text-xs font-medium">
              {a}
              <button onClick={() => removeCustomAllergen(a)} className="opacity-60 hover:opacity-100">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
          {!customAllergens.length && <p className="text-xs text-muted-foreground">Ei omia allergeenejä</p>}
        </div>
      </div>
    </div>
  );
}
