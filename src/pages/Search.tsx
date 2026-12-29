import { useEffect, useMemo, useState } from "react";
import GoogleSearchButton from "@/components/GoogleSearchButton";
import { filterProducts } from "@/utils/filterProducts";
import { Check, Loader2, Search as SearchIcon } from "lucide-react";
import { parseSmartSearch, ParsedQuery } from "@/utils/parseSmartSearch";
import { searchProducts, getByBarcode, OBFProduct } from "@/utils/obfApi";
import Chips from "@/components/Chips";
import AnalyzerView from "@/components/AnalyzerView";
import { CUSTOM_PROFILE_ID, PRESET_PROFILES, searchFilters, useProfiles } from "@/store/useProfiles";
import { usePreferences, FilterMap } from "@/store/usePreferences";
import { useInventory } from "@/hooks/useInventory";
import { toast } from "sonner";
import { get as idbGet, set as idbSet } from "idb-keyval";

const HISTORY_KEY = "ks3-search-history";

/** What the search leaves out, by category. */
const EXCLUDED_LABELS: Partial<Record<keyof FilterMap, string>> = {
  allergen: "allergeeneja",
  fragrance: "hajusteita",
  alcohol: "kuivattavia alkoholeja",
  silicone: "silikoneja",
  animal: "eläinperäisiä aineita",
  comedogenic: "ihohuokosia tukkivia aineita",
  pregnancy: "raskausriskiaineita",
};

const NO_FILTERS: FilterMap = {
  harmful: false,
  allergen: false,
  fragrance: false,
  alcohol: false,
  silicone: false,
  comedogenic: false,
  animal: false,
  pregnancy: false,
  note: false,
};

export default function Search() {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  // Everything the last search returned, before the profile's rules.
  const [found, setFound] = useState<{ products: OBFProduct[]; attributes: ParsedQuery["attributes"] } | null>(null);
  const [bannerVisible, setBannerVisible] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [selected, setSelected] = useState<OBFProduct | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const activeProfileId = useProfiles((s) => s.activeProfileId);
  const setActiveProfile = useProfiles((s) => s.setActiveProfile);
  const customAllergens = usePreferences((s) => s.customAllergens);
  const inventory = useInventory();

  // "Omat asetukset" highlights so many categories by default that it would
  // hide most products, so there only the query and own allergens count.
  const profileFilters =
    activeProfileId === CUSTOM_PROFILE_ID ? NO_FILTERS : searchFilters(activeProfileId);

  const parsed = useMemo(() => parseSmartSearch(q), [q]);
  // Filtered here rather than when searching, so that the list follows the
  // profile. Keywords in the query add to the profile's own rules.
  const filterInfo = useMemo(
    () =>
      found &&
      filterProducts(
        found.products,
        { ...profileFilters, ...found.attributes },
        customAllergens,
        inventory
      ),
    [found, profileFilters, customAllergens, inventory]
  );
  const results = filterInfo?.products ?? [];

  useEffect(() => {
    idbGet<string[]>(HISTORY_KEY).then((h) => setHistory(h ?? []));
  }, []);

  // Auto-dismiss the filter banner after 3s with fade-out.
  useEffect(() => {
    if (!filterInfo || filterInfo.removed === 0) return;
    setBannerVisible(true);
    const hide = setTimeout(() => setBannerVisible(false), 3000);
    return () => clearTimeout(hide);
  }, [filterInfo]);

  // What will be left out: the profile's categories and the query's keywords.
  const effectiveFilters = { ...profileFilters, ...parsed.attributes };
  const excluded = (Object.keys(EXCLUDED_LABELS) as (keyof FilterMap)[])
    .filter((k) => effectiveFilters[k])
    .map((k) => EXCLUDED_LABELS[k]!);
  if (customAllergens.length > 0) excluded.push("omia allergeenejasi");

  const runSearch = async () => {
    if (!q.trim()) return;
    setLoading(true);
    setSelected(null);
    try {
      // Use the parsed/translated query so Finnish category words like
      // "hoitoaine" or "kasvovoide" are sent to OBF as "conditioner" / "face cream".
      const products = await searchProducts(parsed.searchQuery || q);
      setFound({ products, attributes: parsed.attributes });

      const newHistory = [q, ...history.filter((h) => h !== q)].slice(0, 10);
      setHistory(newHistory);
      await idbSet(HISTORY_KEY, newHistory);

      // Switch to the profile the query suggests, but never away from one the
      // user has chosen.
      if (parsed.suggestedProfile && activeProfileId === CUSTOM_PROFILE_ID) {
        const p = PRESET_PROFILES.find((x) => x.name === parsed.suggestedProfile);
        if (p) setActiveProfile(p.id);
      }
    } catch {
      setFound(null);
      toast.error("Haku epäonnistui. Tarkista verkkoyhteys ja yritä uudelleen.");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Open a product's detail view. The OBF search endpoint sometimes omits
   * `ingredients_text`, so when it's missing we fetch the full product record
   * by barcode to ensure the INCI list is shown in the analyzer view.
   */
  const selectProduct = async (p: OBFProduct) => {
    setSelected(p);
    if (p.ingredients_text && p.ingredients_text.trim()) return;

    setLoadingDetails(true);
    try {
      const full = await getByBarcode(p.code);
      if (full) {
        // Merge so we keep image/name from the search hit if the full record
        // is missing them, but prefer the full record's INCI text.
        setSelected({ ...p, ...full });
      }
    } catch {
      toast.error("Ainesosalistan haku epäonnistui");
    } finally {
      setLoadingDetails(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="glass-card p-4 space-y-3">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && runSearch()}
              placeholder="esim. ACO hajusteeton"
              className="w-full pl-10 p-3 rounded-xl bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <button
            onClick={runSearch}
            disabled={loading}
            className="px-5 rounded-xl bg-primary text-primary-foreground font-medium shadow-soft disabled:opacity-50 flex items-center"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Hae"}
          </button>
        </div>
        {excluded.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">Haku jättää pois tuotteet, joissa on tunnettuja</p>
            <Chips items={excluded} variant="primary" />
          </div>
        )}
        {parsed.suggestedProfile && (
          <p className="text-xs text-muted-foreground">
            Ehdotettu profiili: <span className="font-medium text-primary-dark">{parsed.suggestedProfile}</span>
          </p>
        )}
        {history.length > 0 && !results.length && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">Viimeisimmät haut</p>
            <Chips items={history} onSelect={setQ} />
          </div>
        )}
      </div>

      {filterInfo && filterInfo.removed > 0 && !selected && bannerVisible && (
        <div
          className="flex items-center gap-2 rounded-xl bg-primary-light/60 border border-primary/30 px-4 py-2 text-xs text-primary-dark animate-fade-in"
          role="status"
        >
          <Check className="w-4 h-4 shrink-0 text-primary-dark" />
          <span>
            Näytetään {filterInfo.kept} tuotetta, {filterInfo.removed} jätettiin pois
          </span>
        </div>
      )}

      {selected ? (
        <>
          <button onClick={() => setSelected(null)} className="text-sm text-primary-dark font-medium">
            ← Takaisin tuloksiin
          </button>
          {loadingDetails && !selected.ingredients_text ? (
            <div className="glass-card p-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" />
              Haetaan ainesosalistaa…
            </div>
          ) : !selected.ingredients_text ? (
            <div className="glass-card p-4 space-y-3">
              <p className="text-sm font-medium">Ainesosalistaa ei löytynyt</p>
              <p className="text-xs text-muted-foreground">
                Open Beauty Facts -tietokannassa ei ole ainesosalistaa tälle tuotteelle.
                Voit hakea INCI-listan Googlesta ja liittää sen alla olevaan kenttään.
              </p>
              <GoogleSearchButton brand={selected.brands} product={selected.product_name} />
              <AnalyzerView
                key={selected.code}
                initialText=""
                productName={selected.product_name}
                brand={selected.brands}
                image={selected.image_front_url || selected.image_url}
              />
            </div>
          ) : (
            <AnalyzerView
              key={selected.code}
              initialText={selected.ingredients_text}
              productName={selected.product_name}
              brand={selected.brands}
              image={selected.image_front_url || selected.image_url}
            />
          )}
        </>
      ) : (
        <div className="grid grid-cols-1 gap-2">
          {filterInfo && !loading && results.length === 0 && (
            <p className="glass-card p-6 text-center text-sm">
              {filterInfo.total > 0
                ? "Kaikissa löydetyissä tuotteissa oli jotain, mitä haku jättää pois. Kokeile toista hakusanaa tai profiilia."
                : "Tuotteita ei löytynyt. Kokeile toista hakusanaa."}
            </p>
          )}
          {results.map((p) => {
            const inci = p.ingredients_text?.trim();
            return (
              <button
                key={p.code}
                onClick={() => selectProduct(p)}
                className="glass-card p-3 flex flex-col gap-2 text-left hover:shadow-soft transition-all"
              >
                <div className="flex gap-3 items-center w-full">
                  {p.image_front_url || p.image_url ? (
                    <img src={p.image_front_url || p.image_url} alt="" className="w-14 h-14 rounded-xl object-cover" />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-muted" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm truncate">{p.product_name || "Nimetön"}</p>
                    <p className="text-xs text-muted-foreground truncate">{p.brands}</p>
                  </div>
                </div>
                {inci ? (
                  <p className="text-xs text-muted-foreground line-clamp-2 break-words leading-snug w-full">
                    <span className="font-medium text-foreground">INCI: </span>
                    {inci}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground italic w-full">
                    Ainesosalista ei saatavilla — klikkaa hakeaksesi
                  </p>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
