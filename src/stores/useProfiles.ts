// INCI Analyzer - Profile Store
// Manages active filter profiles for ingredient analysis

import { create } from "zustand";
import type { Severity } from "../data/ingredients";

export interface Profile {
  id: string;
  label: string;
  emoji: string;
  filters: Severity[];
}

export const PROFILES: Profile[] = [
  {
    id: "herkkä",
    label: "Herkkä iho",
    emoji: "🌸",
    filters: ["allergen", "fragrance", "alcohol"],
  },
  {
    id: "akne",
    label: "Akne",
    emoji: "🎯",
    filters: ["comedogenic", "alcohol"],
  },
  {
    id: "raskaus",
    label: "Raskaus",
    emoji: "🤰",
    filters: ["pregnancy"],
  },
  {
    id: "vegaani",
    label: "Vegaani",
    emoji: "🌱",
    filters: ["animal"],
  },
  {
    id: "kuiva",
    label: "Kuiva",
    emoji: "💧",
    filters: ["alcohol", "silicone"],
  },
  {
    id: "kaikki",
    label: "Kaikki",
    emoji: "⚙️",
    filters: ["harmful", "allergen", "fragrance", "alcohol", "silicone", "comedogenic", "animal", "pregnancy"],
  },
];

interface ProfileState {
  activeProfiles: string[];
  toggleProfile: (id: string) => void;
  isActive: (id: string) => boolean;
  getActiveFilters: () => Set<Severity>;
}

export const useProfiles = create<ProfileState>((set, get) => ({
  activeProfiles: [],

  toggleProfile: (id: string) => {
    set((state) => {
      // "Kaikki" is exclusive — activating it clears others
      if (id === "kaikki") {
        return state.activeProfiles.includes("kaikki")
          ? { activeProfiles: [] }
          : { activeProfiles: ["kaikki"] };
      }

      // If "Kaikki" is active, deactivate it first
      let updated = state.activeProfiles.filter((p) => p !== "kaikki");

      // Toggle the profile
      if (updated.includes(id)) {
        updated = updated.filter((p) => p !== id);
      } else {
        updated = [...updated, id];
      }

      return { activeProfiles: updated };
    });
  },

  isActive: (id: string) => {
    return get().activeProfiles.includes(id);
  },

  getActiveFilters: () => {
    const { activeProfiles } = get();
    const filters = new Set<Severity>();

    for (const profileId of activeProfiles) {
      const profile = PROFILES.find((p) => p.id === profileId);
      if (profile) {
        for (const f of profile.filters) {
          filters.add(f);
        }
      }
    }

    return filters;
  },
}));