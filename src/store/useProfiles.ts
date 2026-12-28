import { create } from "zustand";
import { persist } from "zustand/middleware";
import { FilterMap, DEFAULT_FILTERS } from "./usePreferences";
import type { ActiveAttrs } from "@/utils/filterOBFResults";
import type { Severity } from "@/data/ingredients";

export interface Profile {
  id: string;
  name: string;
  /**
   * Categories highlighted in the analyzer view (used for ingredient scoring).
   * Tightly focused on the profile's primary concern. Multiple profiles can
   * be combined — see `mergeProfileEffects`.
   */
  filters: FilterMap;
  /**
   * Attributes used to filter products from Open Beauty Facts search results.
   * Empty for "Custom" — user filters explicitly via search keywords.
   */
  searchAttributes: ActiveAttrs;
}

/**
 * Builder for focused profile FilterMaps. Defaults all categories to off,
 * always keeps `note` (beneficial highlights) on, then enables only the
 * categories explicitly passed in.
 */
function focusedFilters(active: Partial<FilterMap>): FilterMap {
  return {
    harmful: false,
    allergen: false,
    fragrance: false,
    alcohol: false,
    silicone: false,
    comedogenic: false,
    animal: false,
    pregnancy: false,
    note: true, // always show beneficial ingredient highlights
    ...active,
  };
}

export const PRESET_PROFILES: Profile[] = [
  {
    id: "custom",
    name: "Omat asetukset",
    // The "Omat asetukset" profile uses broader defaults so users who don't
    // pick a focused preset still see the most common concerns. Tweak the
    // individual category toggles in Asetukset.
    filters: DEFAULT_FILTERS,
    searchAttributes: {},
  },
  {
    id: "sensitive",
    name: "Herkkä iho",
    filters: focusedFilters({ harmful: true, allergen: true, fragrance: true, alcohol: true }),
    searchAttributes: { fragrance: true, allergen: true, alcohol: true },
  },
  {
    id: "pregnancy",
    name: "Raskaus",
    filters: focusedFilters({ harmful: true, pregnancy: true, fragrance: true }),
    searchAttributes: { pregnancy: true, fragrance: true },
  },
  {
    id: "vegan",
    name: "Vegaani",
    filters: focusedFilters({ harmful: true, animal: true }),
    searchAttributes: { vegan: true },
  },
  {
    id: "acne",
    name: "Akne",
    filters: focusedFilters({ harmful: true, comedogenic: true, silicone: true, alcohol: true }),
    searchAttributes: { comedogenic: true, silicone: true, alcohol: true },
  },
];

/**
 * Compute the merged FilterMap and ActiveAttrs from a set of active profile
 * IDs. Any flag enabled in any selected profile is enabled in the result.
 *
 * If the active set is empty, falls back to the Custom defaults so the app
 * always has a reasonable baseline (e.g. fresh install before any toggle).
 */
export function mergeProfileEffects(activeIds: string[]): {
  filters: FilterMap;
  searchAttributes: ActiveAttrs;
} {
  const profiles = activeIds
    .map((id) => PRESET_PROFILES.find((p) => p.id === id))
    .filter((p): p is Profile => !!p);

  if (profiles.length === 0) {
    const custom = PRESET_PROFILES.find((p) => p.id === "custom");
    return {
      filters: custom?.filters ?? DEFAULT_FILTERS,
      searchAttributes: {},
    };
  }

  const filters: FilterMap = focusedFilters({});
  const searchAttributes: ActiveAttrs = {};
  for (const p of profiles) {
    for (const k of Object.keys(p.filters) as Severity[]) {
      if (p.filters[k]) filters[k] = true;
    }
    for (const k of Object.keys(p.searchAttributes) as (keyof ActiveAttrs)[]) {
      if (p.searchAttributes[k]) searchAttributes[k] = true;
    }
  }
  return { filters, searchAttributes };
}

interface State {
  /**
   * IDs of currently active profiles. Multiple profiles can be combined,
   * with the exception of "custom" which is exclusive: selecting Custom
   * deselects all others, and selecting any preset deselects Custom.
   */
  activeProfileIds: string[];
  /** Toggle a profile's active state, enforcing the Custom exclusivity rule. */
  toggleProfile: (id: string) => void;
  /** Replace the active set with a single profile. */
  setActiveProfile: (id: string) => void;
  /** Whether a profile is currently active. */
  isActive: (id: string) => boolean;
}

export const useProfiles = create<State>()(
  persist(
    (set, get) => ({
      activeProfileIds: ["custom"],

      isActive: (id) => get().activeProfileIds.includes(id),

      toggleProfile: (id) =>
        set((s) => {
          const isOn = s.activeProfileIds.includes(id);

          if (id === "custom") {
            // Custom is exclusive: turning it on clears everything else;
            // turning it off leaves the set empty (analyzer falls back to
            // Custom defaults via mergeProfileEffects).
            return { activeProfileIds: isOn ? [] : ["custom"] };
          }

          // Other preset: toggle, and remove Custom if present so Custom
          // never coexists with focused presets.
          const without = s.activeProfileIds.filter((x) => x !== id && x !== "custom");
          return {
            activeProfileIds: isOn ? without : [...without, id],
          };
        }),

      setActiveProfile: (id) => set({ activeProfileIds: [id] }),
    }),
    {
      name: "ks3-profiles",
      version: 1,
      migrate: (persisted, version) => {
        // v0 used a single `activeProfileId: string`. Migrate to array.
        if (version === 0 && persisted && typeof persisted === "object") {
          const old = persisted as { activeProfileId?: string };
          return {
            activeProfileIds: old.activeProfileId ? [old.activeProfileId] : ["custom"],
          };
        }
        return persisted as State;
      },
    }
  )
);
