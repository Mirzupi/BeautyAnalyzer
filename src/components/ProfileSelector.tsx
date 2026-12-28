import { useState } from "react";
import { CUSTOM_PROFILE_ID, PRESET_PROFILES, useProfiles } from "@/store/useProfiles";
import CustomFiltersModal from "./CustomFiltersModal";

const GOLD = "linear-gradient(135deg,#A07830,#E8C96A,#F5E090,#C8A040)";
const MINT = "#E8F4EE";

export default function ProfileSelector() {
  const activeProfileId = useProfiles((s) => s.activeProfileId);
  const setActiveProfile = useProfiles((s) => s.setActiveProfile);
  const [customModalOpen, setCustomModalOpen] = useState(false);

  const onProfileClick = (id: string) => {
    setActiveProfile(id);
    if (id === CUSTOM_PROFILE_ID) setCustomModalOpen(true);
  };

  return (
    <>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, padding: "4px 2px 4px 2px" }}>
        {PRESET_PROFILES.map((p) => {
          const active = activeProfileId === p.id;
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
