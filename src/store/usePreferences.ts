import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Severity } from '../data/ingredients'

const DEFAULT_FILTERS: Record<Severity, boolean> = {
  harmful: true,
  allergen: true,
  fragrance: true,
  alcohol: false,
  silicone: false,
  comedogenic: false,
  animal: false,
  pregnancy: false,
  note: true,
}

interface PreferencesState {
  filters: Record<Severity, boolean>
  customAllergens: string[]
  toggleFilter: (severity: Severity) => void
  addCustomAllergen: (name: string) => void
  removeCustomAllergen: (name: string) => void
  getActiveSeverities: () => Set<Severity>
}

export const usePreferences = create<PreferencesState>()(
  persist(
    (set, get) => ({
      filters: { ...DEFAULT_FILTERS },
      customAllergens: [],

      toggleFilter: (severity) => {
        set((state) => ({
          filters: { ...state.filters, [severity]: !state.filters[severity] },
        }))
      },

      addCustomAllergen: (name) => {
        const trimmed = name.trim().toLowerCase()
        if (!trimmed) return
        set((state) => ({
          customAllergens: state.customAllergens.includes(trimmed)
            ? state.customAllergens
            : [...state.customAllergens, trimmed],
        }))
      },

      removeCustomAllergen: (name) => {
        set((state) => ({
          customAllergens: state.customAllergens.filter((a) => a !== name),
        }))
      },

      getActiveSeverities: () => {
        const { filters } = get()
        const active = new Set<Severity>()
        for (const [key, value] of Object.entries(filters)) {
          if (value) active.add(key as Severity)
        }
        return active
      },
    }),
    { name: 'inci-preferences' }
  )
)
