import { create } from "zustand";
import { persist } from "zustand/middleware";

export const PRODUCT_CATEGORIES = [
  // ── Kasvojenhoito ──────────────────────────────
  "Kasvovoide (päivä)",
  "Kasvovoide (yö)",
  "Seerumi",
  "Silmänympärysvoide",
  "Kasvovesi / Toner",
  "Esanssi",
  "Kasvokuorinta",
  "Kasvonaamio",
  "Puhdistustuote",
  "Meikkinpoistotuote",
  "Misellivesi",
  "Aurinkosuoja (kasvot)",
  "Huulirasva / Huulihoito",
  "Primer / Meikinalusta",
  // ── Meikki ─────────────────────────────────────
  "Meikkivoide / Foundation",
  "BB-voide / CC-voide",
  "Peiteväri / Concealer",
  "Puuteri",
  "Poskipuna / Blush",
  "Korostusväri / Highlighter",
  "Kontuuri",
  "Ripsiväri",
  "Luomiväri / Eyeshadow",
  "Silmärajauskynä / Eyeliner",
  "Kulmaväri / Kulmageeli",
  "Huulipuna",
  "Huulikiilto",
  "Huuliviiva",
  "Setting spray",
  // ── Kehonhoito ─────────────────────────────────
  "Kehonvoide",
  "Käsivoide",
  "Jalkavoide",
  "Vartalokuorinta",
  "Aurinkosuoja (vartalo)",
  "Itserusketustuote",
  "Deodorantti / Antiperspirantti",
  // ── Hiustenhoito ───────────────────────────────
  "Shampoo",
  "Hoitoaine",
  "Hiusnaamio",
  "Hiusöljy",
  "Stylingtuote",
  "Kuivashampoo",
  "Hiusväri",
  // ── Kynnet ─────────────────────────────────────
  "Kynsilakka",
  "Kynsienhoito",
  // ── Tuoksut ────────────────────────────────────
  "Parfyymi / Hajuvesi",
  "Koloñenvesi / EDT",
  // ── Muut ───────────────────────────────────────
  "Parranhoitotuote",
  "Intiimituote",
  "Muu",
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export interface FavoriteItem {
  id: string;
  name: string;
  brand?: string;
  inci: string;
  score: number;
  image?: string;
  profileId: string;
  createdAt: number;
  // --- Tuotetietokanta-kentät ---
  category?: ProductCategory;
  size?: string;
  barcode?: string;
  userRating?: number;
  userNotes?: string;
  // --- Analyysin tulokset ---
  ingredientCount?: number;
  findingCount?: number;
  flaggedIngredients?: string[];
  detectedBenefits?: string[];
}

interface State {
  items: FavoriteItem[];
  // Yhteensopivuus vanhan API:n kanssa — load ei tee enää mitään (persist hoitaa)
  loaded: boolean;
  load: () => void;
  add: (item: FavoriteItem) => void;
  remove: (id: string) => void;
  clear: () => void;
}

export const useFavorites = create<State>()(
  persist(
    (set, get) => ({
      items: [],
      loaded: true, // persist lataa automaattisesti — ei tarvita erillistä load-kutsua
      load: () => {}, // stub — ei tee mitään, persist hoitaa
      add: (item) => {
        const items = [item, ...get().items.filter((i) => i.id !== item.id)];
        set({ items });
      },
      remove: (id) => {
        set({ items: get().items.filter((i) => i.id !== id) });
      },
      clear: () => {
        set({ items: [] });
      },
    }),
    {
      name: "ks3-favorites", // localStorage-avain
    }
  )
);
