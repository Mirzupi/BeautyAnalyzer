// INCI Analyzer - Tabs Component
// Navigation tabs for the analysis view

import { useState } from "react";
import { FileText, Camera, Barcode, Search } from "lucide-react";

export type TabId = "text" | "camera" | "barcode" | "search";

interface TabConfig {
  id: TabId;
  label: string;
  icon: typeof FileText;
}

const TABS: TabConfig[] = [
  { id: "text", label: "INCI-teksti", icon: FileText },
  { id: "camera", label: "Kamera", icon: Camera },
  { id: "barcode", label: "Viivakoodi", icon: Barcode },
  { id: "search", label: "Haku", icon: Search },
];

interface TabsProps {
  activeTab?: TabId;
  onTabChange?: (tab: TabId) => void;
}

export default function Tabs({ activeTab: controlledTab, onTabChange }: TabsProps) {
  const [internalTab, setInternalTab] = useState<TabId>("text");
  const activeTab = controlledTab ?? internalTab;

  const handleTabChange = (tabId: TabId) => {
    if (onTabChange) {
      onTabChange(tabId);
    } else {
      setInternalTab(tabId);
    }
  };

  return (
    <div className="flex gap-1 rounded-xl bg-gray-100 p-1">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab.id)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
              isActive
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <Icon className="h-4 w-4" />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}