import { create } from "zustand";
import { persist } from "zustand/middleware";
import { FilterMap, DEFAULT_FILTERS, usePreferences } from "./usePreferences";
import type { Severity } from "@/data/ingredients";

export interface Profile {
  id: string;
  name: string;
  /** Categories the analysis highlights in this profile. */
  filters: FilterMap;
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
  },
  {
    id: "sensitive",
    name: "Herkkä iho",
    filters: focusedFilters({ harmful: true, allergen: true, fragrance: true, alcohol: true }),
  },
  {
    id: "pregnancy",
    name: "Raskaus",
    filters: focusedFilters({ harmful: true, pregnancy: true, fragrance: true }),
  },
  {
    id: "vegan",
    name: "Vegaani",
    filters: focusedFilters({ harmful: true, animal: true }),
  },
  {
    id: "acne",
    name: "Akne",
    filters: focusedFilters({ harmful: true, comedogenic: true, silicone: true, alcohol: true }),
  },
];

export const CUSTOM_PROFILE_ID = "custom";

export const getProfile = (id: string): Profile =>
  PRESET_PROFILES.find((p) => p.id === id) ?? PRESET_PROFILES[0];

const SEARCH_FILTERS = new Map(
  PRESET_PROFILES.map((p) => [p.id, { ...p.filters, harmful: false }])
);

/**
 * Categories that make the product search leave a product out: the profile's
 * own concern. "Harmful" only gives a warning in the analysis, because it
 * would hide a third of the products from someone who only looks for vegan ones.
 */
export const searchFilters = (id: string): FilterMap =>
  SEARCH_FILTERS.get(id) ?? SEARCH_FILTERS.get(CUSTOM_PROFILE_ID)!;

interface State {
  /** One profile is active at a time: choosing another one replaces it. */
  activeProfileId: string;
  setActiveProfile: (id: string) => void;
}

export const useProfiles = create<State>()(
  persist(
    (set) => ({
      activeProfileId: CUSTOM_PROFILE_ID,
      setActiveProfile: (id) => set({ activeProfileId: id }),
    }),
    {
      name: "ks3-profiles",
      version: 2,
      migrate: (persisted, version) => {
        // v1 combined several profiles in an array. Keep the latest choice.
        if (version === 1) {
          const old = persisted as { activeProfileIds?: string[] };
          return { activeProfileId: old.activeProfileIds?.at(-1) ?? CUSTOM_PROFILE_ID } as State;
        }
        return persisted as State;
      },
    }
  )
);

/**
 * The categories the analysis looks at right now: the fixed ones of a preset
 * profile, or the user's own choices in "Omat asetukset". Always derived, so
 * that the result can't lag behind the selected profile.
 */
export function useActiveFilters(): FilterMap {
  const activeProfileId = useProfiles((s) => s.activeProfileId);
  const ownFilters = usePreferences((s) => s.filters);
  return activeProfileId === CUSTOM_PROFILE_ID ? ownFilters : getProfile(activeProfileId).filters;
}
