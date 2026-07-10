// INCI Analyzer - Main Page
// Shell layout with bottom navigation — Analyysi, Suosikit, Asetukset
// All UI in Finnish, comments in English

import { useState } from "react";
import Header from "../components/Header";
import Tabs from "../components/Tabs";
import type { TabId } from "../components/Tabs";
import TextInput from "./TextInput";
import Favorites from "./Favorites";
import Settings from "./Settings";
import CameraOCR from "./CameraOCR";
import BarcodeScanner from "./BarcodeScanner";
import Search from "./Search";
import { ScanLine, Heart, Settings as SettingsIcon } from "lucide-react";

type BottomTab = "analyysi" | "suosikit" | "asetukset";

const BOTTOM_TABS: { id: BottomTab; label: string; icon: typeof ScanLine }[] = [
  { id: "analyysi", label: "Analyysi", icon: ScanLine },
  { id: "suosikit", label: "Suosikit", icon: Heart },
  { id: "asetukset", label: "Asetukset", icon: SettingsIcon },
];

export default function Index() {
  const [bottomTab, setBottomTab] = useState<BottomTab>("analyysi");
  const [activeTab, setActiveTab] = useState<TabId>("text");

  return (
    <div className="min-h-screen bg-[hsl(145,40%,95%)] pb-20">
      <Header />

      <main className="mx-auto max-w-2xl px-4 pt-4 pb-6">
        {bottomTab === "analyysi" && (
          <div className="space-y-4">
            {/* Tabs for sub-views */}
            <Tabs activeTab={activeTab} onTabChange={setActiveTab} />

            {/* Sub-view content */}
            {activeTab === "text" && <TextInput />}
            {activeTab === "camera" && <CameraOCR />}
            {activeTab === "barcode" && <BarcodeScanner />}
            {activeTab === "search" && <Search />}
          </div>
        )}

        {bottomTab === "suosikit" && <Favorites />}
        {bottomTab === "asetukset" && <Settings />}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-2xl items-center justify-around py-2">
          {BOTTOM_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = bottomTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setBottomTab(tab.id)}
                className={`flex flex-col items-center gap-0.5 px-6 py-1 transition-colors ${
                  isActive
                    ? "text-emerald-600"
                    : "text-gray-400 hover:text-gray-600"
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${isActive ? "fill-emerald-100" : ""}`}
                />
                <span className="text-[10px] font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
