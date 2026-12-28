import { LucideIcon } from "lucide-react";

export interface TabItem {
  id: string;
  label: string;
  icon: LucideIcon;
}

interface Props {
  tabs: TabItem[];
  active: string;
  onChange: (id: string) => void;
}

const GOLD = "linear-gradient(135deg,#A07830,#E8C96A,#F5E090,#C8A040,#8A6420)";
const MINT = "#E8F4EE";

export default function Tabs({ tabs, active, onChange }: Props) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}>
      {tabs.map((t) => {
        const Icon = t.icon;
        const isActive = t.id === active;
        return (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            style={{
              display: "flex", flexDirection: "column", alignItems: "center",
              gap: 5, padding: "14px 10px 13px",
              borderRadius: 18, background: "none",
              border: "none", cursor: "pointer",
              transition: "all 0.2s",
              position: "relative",
              boxShadow: isActive ? "0 2px 12px rgba(196,151,62,0.15)" : "none",
            }}
          >
            {/* border */}
            <div style={{
              position: "absolute", inset: -1.5, borderRadius: 19.5,
              background: isActive ? GOLD : "rgba(0,0,0,0.1)",
              zIndex: 0,
            }} />
            {/* fill */}
            <div style={{
              position: "absolute", inset: 0, borderRadius: 18,
              background: MINT,
              zIndex: 1,
            }} />
            <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", alignItems: "center", gap: 7 }}>
              <Icon size={26} strokeWidth={1.4} color={isActive ? "#A07830" : "#444"} />
              <span style={{
                fontSize: 13, fontWeight: 500,
                color: isActive ? "#1a1a1a" : "#333",
                fontFamily: "'DM Sans', sans-serif",
              }}>
                {t.label}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
