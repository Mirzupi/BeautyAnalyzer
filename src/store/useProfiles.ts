import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Severity } from '../data/ingredients'

export interface Profile {
  label: string
  emoji: string
  penalize: Severity[]
}

export const PROFILES: Record<string, Profile> = {
  custom: { label: 'Kaikki huomiot', emoji: '⚙️', penalize: ['harmful', 'allergen', 'fragrance', 'note', 'pregnancy'] },
  sensitive: { label: 'Herkkä iho', emoji: '🌸', penalize: ['harmful', 'allergen', 'fragrance', 'alcohol'] },
  pregnancy: { label: 'Raskaus', emoji: '🤰', penalize: ['harmful', 'pregnancy', 'fragrance'] },
  vegan: { label: 'Vegaani', emoji: '🌱', penalize: ['harmful', 'animal'] },
  acne: { label: 'Akne / rasvoittuva', emoji: '🎯', penalize: ['harmful', 'comedogenic', 'silicone', 'alcohol'] },
  dry: { label: 'Kuiva iho', emoji: '💧', penalize: ['harmful', 'alcohol', 'fragrance'] },
}

interface ProfilesState {
  activeProfiles: string[]
  toggleProfile: (id: string) => void
  isProfileActive: (id: string) => boolean
  getActivePenalties: () => Severity[]
}

export const useProfiles = create<ProfilesState>()(
  persist(
    (set, get) => ({
      activeProfiles: ['custom'],

      toggleProfile: (id) => {
        const { activeProfiles } = get()
        const isActive = activeProfiles.includes(id)

        if (id === 'custom') {
          // Custom is exclusive — activating it deactivates all others
          set({ activeProfiles: isActive ? [] : ['custom'] })
          return
        }

        if (isActive) {
          // Deactivate
          const newActive = activeProfiles.filter((p) => p !== id)
          // If nothing is active, default to custom
          set({ activeProfiles: newActive.length === 0 ? ['custom'] : newActive })
        } else {
          // Activate — remove custom if it's active
          const withoutCustom = activeProfiles.filter((p) => p !== 'custom')
          set({ activeProfiles: [...withoutCustom, id] })
        }
      },

      isProfileActive: (id) => {
        return get().activeProfiles.includes(id)
      },

      getActivePenalties: () => {
        const { activeProfiles } = get()
        const penalties = new Set<Severity>()
        for (const id of activeProfiles) {
          const profile = PROFILES[id]
          if (profile) {
            for (const s of profile.penalize) {
              penalties.add(s)
            }
          }
        }
        return Array.from(penalties)
      },
    }),
    { name: 'inci-profiles' }
  )
)
