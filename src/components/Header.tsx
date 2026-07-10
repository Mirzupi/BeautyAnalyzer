// INCI Analyzer - Header Component
// App header with logo, favorites badge, responsive mobile-first

import { Heart, Sparkles } from "lucide-react";
import { useFavorites } from "../stores/useFavorites";

export default function Header() {
  const favoritesCount = 0; // Will be connected to useFavorites store when built

  return (
    <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 shadow-sm">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold text-gray-900">
            INCI Analyzer
          </span>
        </div>

        {/* Favorites Badge */}
        <button className="relative flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 hover:text-rose-500 transition-colors shadow-sm">
          <Heart className="h-4 w-4" />
          <span className="font-medium">Suosikit</span>
          {favoritesCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-md">
              {favoritesCount > 99 ? "99+" : favoritesCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}