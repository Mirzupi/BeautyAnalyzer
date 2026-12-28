import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Severity } from "@/data/ingredients";

export type FilterMap = Record<Severity, boolean>;

export const DEFAULT_FILTERS: FilterMap = {
  harmful: true,
  allergen: true,
  fragrance: true,
  alcohol: false,
  silicone: false,
  comedogenic: false,
  animal: false,
  pregnancy: false,
  note: true,
};

interface State {
  /** The user's own choices, used by the "Omat asetukset" profile. */
  filters: FilterMap;
  customAllergens: string[];
  setFilter: (k: Severity, v: boolean) => void;
  addCustomAllergen: (a: string) => void;
  removeCustomAllergen: (a: string) => void;
}

export const usePreferences = create<State>()(
  persist(
    (set) => ({
      filters: DEFAULT_FILTERS,
      customAllergens: [],
      setFilter: (k, v) => set((s) => ({ filters: { ...s.filters, [k]: v } })),
      addCustomAllergen: (a) =>
        set((s) => ({ customAllergens: Array.from(new Set([...s.customAllergens, a.trim()])).filter(Boolean) })),
      removeCustomAllergen: (a) => set((s) => ({ customAllergens: s.customAllergens.filter((x) => x !== a) })),
    }),
    {
      name: "ks3-preferences",
      version: 1,
      migrate: (persisted, version) => {
        // Before v1 every profile change overwrote `filters`, so the stored
        // value may belong to a preset profile instead of the user.
        const old = persisted as State;
        return version === 0 ? { ...old, filters: DEFAULT_FILTERS } : old;
      },
    }
  )
);
