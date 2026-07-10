import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface FavoriteItem {
  id: string
  name: string
  brand?: string
  inci: string
  score: number
  image?: string
  profileId: string
  createdAt: number
  category?: string
  size?: string
  barcode?: string
  userRating?: number
  userNotes?: string
  ingredientCount?: number
  findingCount?: number
}

interface FavoritesState {
  items: FavoriteItem[]
  add: (item: FavoriteItem) => void
  remove: (id: string) => void
  clear: () => void
  getById: (id: string) => FavoriteItem | undefined
}

export const useFavorites = create<FavoritesState>()(
  persist(
    (set, get) => ({
      items: [],

      add: (item) => {
        set((state) => ({
          items: [item, ...state.items.filter((i) => i.id !== item.id)],
        }))
      },

      remove: (id) => {
        set((state) => ({
          items: state.items.filter((i) => i.id !== id),
        }))
      },

      clear: () => {
        set({ items: [] })
      },

      getById: (id) => {
        return get().items.find((i) => i.id === id)
      },
    }),
    { name: 'inci-favorites' }
  )
)
