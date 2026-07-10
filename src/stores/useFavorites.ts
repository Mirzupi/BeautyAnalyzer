// INCI Analyzer - Favorites Store
// Manages user's saved favorite products

import { create } from "zustand";
import type { AnalysisResult } from "../utils/analyzeIngredients";

export interface SavedProduct {
  id: string;
  brand: string;
  name: string;
  category: string;
  barcode?: string;
  size?: string;
  rating: number; // 1-5
  notes?: string;
  analysis: AnalysisResult;
  createdAt: string;
}

interface FavoritesState {
  products: SavedProduct[];
  addProduct: (product: SavedProduct) => void;
  removeProduct: (id: string) => void;
  getCount: () => number;
}

export const useFavorites = create<FavoritesState>((set, get) => ({
  products: [],

  addProduct: (product: SavedProduct) => {
    set((state) => ({
      products: [product, ...state.products],
    }));
  },

  removeProduct: (id: string) => {
    set((state) => ({
      products: state.products.filter((p) => p.id !== id),
    }));
  },

  getCount: () => {
    return get().products.length;
  },
}));