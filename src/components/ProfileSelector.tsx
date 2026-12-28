import { useState } from "react";
import { PRESET_PROFILES, useProfiles, mergeProfileEffects } from "@/store/useProfiles";
import { usePreferences } from "@/store/usePreferences";
import CustomFiltersModal from "./CustomFiltersModal";

const CUSTOM_ID = "custom";
const GOLD = "linear-gradient(135deg,#A07830,#E8C96A,#F5E090,#C8A040)";
const MINT = "#E8F4EE";

export default function ProfileSelector() {
  const activeProfileIds = useProfiles((s) => s.activeProfileIds);
  const toggleProfile = useProfiles((s) => s.toggleProfile);
  const setFilters = usePreferences((s) => s.setFilters);
  const [customModalOpen, setCustomModalOpen] = useState(false);

  const onProfileClick = (id: string) => {
    if (id === CUSTOM_ID) {
      if (!activeProfileIds.includes(CUSTOM_ID)) {
        toggleProfile(CUSTOM_ID);
        const next = useProfiles.getState().activeProfileIds;
        setFilters(mergeProfileEffects(next).filters);
      }
      setCustomModalOpen(true);
      return;
    }
    toggleProfile(id);
    const next = useProfiles.getState().activeProfileIds;
    setFilters(mergeProfileEffects(next).filters);
  };

  return (
    <>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, padding: "4px 2px 4px 2px" }}>
        {PRESET_PROFILES.map((p) => {
          const active = activeProfileIds.includes(p.id);
          return (
            <button
              key={p.id}
              onClick={() => onProfileClick(p.id)}
              aria-pressed={active}
              style={{
                flex: "1 1 auto",
                padding: "8px 14px",
                whiteSpace: "nowrap",
                borderRadius: 100,
                fontSize: 12.5,
                fontWeight: 500,
                fontFamily: "'DM Sans', sans-serif",
                cursor: "pointer",
                transition: "all 0.2s",
                position: "relative",
                border: "none",
                background: "none",
                color: active ? "#1E1E1E" : "#333",
              }}
            >
              {/* border layer */}
              <div style={{
                position: "absolute", inset: -1.5, borderRadius: 102,
                background: active ? GOLD : "rgba(0,0,0,0.1)",
                zIndex: 0,
              }} />
              {/* fill layer */}
              <div style={{
                position: "absolute", inset: 0, borderRadius: 100,
                background: MINT,
                zIndex: 1,
              }} />
              <span style={{ position: "relative", zIndex: 2 }}>{p.name}</span>
            </button>
          );
        })}
      </div>
      <CustomFiltersModal open={customModalOpen} onClose={() => setCustomModalOpen(false)} />
    </>
  );
}
