import { useState } from "react";
import { Type, Camera, Barcode, Search as SearchIcon, BarChart2, Heart, Settings as SettingsIcon } from "lucide-react";
import Header from "@/components/Header";
import ProfileSelector from "@/components/ProfileSelector";
import Tabs from "@/components/Tabs";
import TextInput from "./TextInput";
import CameraOCR from "./CameraOCR";
import BarcodeScanner from "./BarcodeScanner";
import Search from "./Search";
import Favorites from "./Favorites";
import Settings from "./Settings";
import { useFavorites } from "@/store/useFavorites";

const TABS = [
  { id: "text", label: "INCI", icon: Type },
  { id: "camera", label: "Kamera", icon: Camera },
  { id: "barcode", label: "Koodi", icon: Barcode },
  { id: "search", label: "Haku", icon: SearchIcon },
];

const GOLD = "linear-gradient(135deg,#A07830,#E8C96A,#F5E090,#C8A040)";
const MINT = "hsl(145 40% 95%)";

export default function Index() {
  const [tab, setTab] = useState("text");
  const [view, setView] = useState<"main" | "favorites" | "settings">("main");
  const favCount = useFavorites((s) => s.items.length);

  return (
    <div style={{ background: "#fff", minHeight: "100vh" }}>
      <Header />

      <main className="px-5 pt-6 pb-32 sm:px-8 sm:pt-10" style={{ maxWidth: 720, margin: "0 auto", width: "100%", display: "flex", flexDirection: "column", gap: 12 }}>
        <ProfileSelector />

        {view === "main" && (
          <>
            <Tabs tabs={TABS} active={tab} onChange={setTab} />
            <div>
              {tab === "text" && <TextInput />}
              {tab === "camera" && <CameraOCR />}
              {tab === "barcode" && <BarcodeScanner />}
              {tab === "search" && <Search />}
            </div>
          </>
        )}
        {view === "favorites" && <Favorites />}
        {view === "settings" && <Settings />}
      </main>

      {/* Bottom nav */}
      <nav style={{
        position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
        width: "100%", maxWidth: 720,
        background: "rgba(255,255,255,0.96)", backdropFilter: "blur(16px)",
        display: "flex", paddingBottom: 24, paddingTop: 10,
        zIndex: 30,
      }}>
        {/* Gold top line */}
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, height: 1,
          background: "linear-gradient(90deg,transparent,#A07830,#E8C96A,#F5E090,#E8C96A,#A07830,transparent)",
          opacity: 0.7,
        }} />

        {[
          { id: "main", label: "Analyysi", icon: BarChart2 },
          { id: "favorites", label: "Suosikit", icon: Heart },
          { id: "settings", label: "Asetukset", icon: SettingsIcon },
        ].map((v) => {
          const Icon = v.icon;
          const active = view === v.id;
          return (
            <button
              key={v.id}
              onClick={() => setView(v.id as typeof view)}
              style={{
                flex: 1, display: "flex", flexDirection: "column", alignItems: "center",
                gap: 5, background: "none", border: "none", cursor: "pointer",
                color: active ? "#B08030" : "#333",
                fontFamily: "'DM Sans', sans-serif",
                transition: "color 0.2s",
              }}
            >
              <div style={{ width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                <Icon size={22} strokeWidth={1.4} style={{ stroke: active ? "#A07830" : "#555" }} />
                {v.id === "favorites" && favCount > 0 && (
                  <span style={{
                    position: "absolute", top: 4, right: 4,
                    background: "#A07830", color: "#fff",
                    fontSize: 9, fontWeight: 700, lineHeight: 1,
                    borderRadius: 999, padding: "2px 4px",
                    minWidth: 14, textAlign: "center",
                  }}>
                    {favCount}
                  </span>
                )}
              </div>
              <span style={{ fontSize: 10, fontWeight: 500, letterSpacing: 0.2 }}>{v.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
