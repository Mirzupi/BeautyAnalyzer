// INCI Analyzer - Profile Selector Component
// Selectable profile chips for filtering ingredient analysis

import { PROFILES, useProfiles } from "../stores/useProfiles";

export default function ProfileSelector() {
  const { activeProfiles, toggleProfile } = useProfiles();

  return (
    <div className="flex flex-wrap gap-2">
      {PROFILES.map((profile) => {
        const isActive = activeProfiles.includes(profile.id);
        const isKaikki = profile.id === "kaikki";

        return (
          <button
            key={profile.id}
            onClick={() => toggleProfile(profile.id)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all ${
              isActive
                ? isKaikki
                  ? "border-gray-800 bg-gray-800 text-white shadow-sm"
                  : "border-emerald-300 bg-emerald-50 text-emerald-700 shadow-sm"
                : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50"
            }`}
          >
            <span className="text-base">{profile.emoji}</span>
            <span>{profile.label}</span>
          </button>
        );
      })}
    </div>
  );
}