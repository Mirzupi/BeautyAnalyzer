import { useEffect, useMemo, useRef, useState } from "react";
import SummaryCard from "@/components/SummaryCard";
import IngredientCard from "@/components/IngredientCard";
import Modal from "@/components/Modal";
import SaveProductModal from "@/components/SaveProductModal";
import { analyzeIngredients, AnalyzedIngredient, displayName } from "@/utils/analyzeIngredients";
import { useInventory } from "@/hooks/useInventory";
import { usePreferences } from "@/store/usePreferences";
import { useActiveFilters } from "@/store/useProfiles";
import { useFavorites, FavoriteItem } from "@/store/useFavorites";
import { SEVERITY_META, BENEFIT_META } from "@/data/ingredients";
import { Heart } from "lucide-react";
import { toast } from "sonner";

const GOLD = "linear-gradient(135deg,#A07830,#E8C96A,#F5E090,#C8A040,#8A6420)";

function MintButton({ children, style, onClick, disabled, alwaysGold }: {
  children: React.ReactNode;
  style?: React.CSSProperties;
  onClick?: () => void;
  disabled?: boolean;
  alwaysGold?: boolean;
}) {
  const [active, setActive] = useState(false);
  const showGold = alwaysGold || active;
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseDown={() => setActive(true)}
      onMouseUp={() => setActive(false)}
      onMouseLeave={() => setActive(false)}
      style={{
        padding: "11px 18px", borderRadius: 12,
        border: "none", background: "none",
        fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 500,
        cursor: disabled ? "default" : "pointer",
        display: "flex", alignItems: "center",
        position: "relative",
        ...style,
      }}
    >
      <div style={{
        position: "absolute", inset: -1.5, borderRadius: 13.5,
        background: showGold ? GOLD : "rgba(0,0,0,0.1)",
        zIndex: 0, transition: "background 0.15s",
      }} />
      <div style={{
        position: "absolute", inset: 0, borderRadius: 12,
        background: "#E8F4EE", zIndex: 1,
      }} />
      <span style={{ position: "relative", zIndex: 2, display: "flex", alignItems: "center", gap: 8, color: "#1a1a1a" }}>
        {children}
      </span>
    </button>
  );
}

interface Props {
  initialText?: string;
  productName?: string;
  brand?: string;
  image?: string;
}

export default function AnalyzerView({ initialText = "", productName, brand, image }: Props) {
  const [text, setText] = useState(initialText);
  const [selected, setSelected] = useState<AnalyzedIngredient | null>(null);
  const filters = useActiveFilters();
  const customAllergens = usePreferences((s) => s.customAllergens);
  const inventory = useInventory();
  const addFav = useFavorites((s) => s.add);
  const resultsRef = useRef<HTMLDivElement>(null);

  const result = useMemo(() => analyzeIngredients(text, filters, customAllergens, inventory), [text, filters, customAllergens, inventory]);

  // Scroll to the results when a whole list appears at once (paste, OCR,
  // product search), but not while the user is typing one name at a time.
  const previousCount = useRef(0);
  useEffect(() => {
    const count = result.ingredients.length;
    if (count - previousCount.current >= 3) {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    previousCount.current = count;
  }, [result.ingredients.length]);

  const [saveModalOpen, setSaveModalOpen] = useState(false);

  const handleSave = (item: FavoriteItem) => {
    try {
      addFav(item); // synkroninen nyt
      toast.success(`${item.name} tallennettu suosikkeihin!`);
    } catch (err) {
      console.error("Save failed:", err);
      toast.error("Tallennus epäonnistui");
    }
  };

  return (
    <div className="space-y-4">
      {/* Main card — mint bg, gold border */}
      <div style={{
        background: "#E8F4EE", borderRadius: 20, padding: "20px 20px 28px",
        position: "relative", border: "none",
        boxShadow: "0 3px 20px rgba(196,151,62,0.08)",
      }}>
        {/* gold border */}
        <div style={{
          position: "absolute", inset: -1.5, borderRadius: 21.5,
          background: "linear-gradient(135deg,#A07830,#E8C96A,#F5E090,#C8A040,#8A6420)",
          zIndex: 0, opacity: 0.8,
        }} />
        <div style={{
          position: "absolute", inset: 0, borderRadius: 20,
          background: "#E8F4EE", zIndex: 1,
        }} />

        <div style={{ position: "relative", zIndex: 2 }}>
          {/* Gold label */}
          <div style={{ marginBottom: 12 }}>
            <span style={{
              fontSize: 10, letterSpacing: "2.2px", textTransform: "uppercase", fontWeight: 600,
              background: "linear-gradient(90deg,#A07830,#C8A040,#8A6420)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
            }}>
              INCI-ainesosalista
            </span>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            aria-label="INCI-ainesosalista"
            placeholder={"Liitä tähän ainesosalista, esim:\nAqua, Glycerin, Parfum, Limonene..."}
            style={{
              width: "100%", minHeight: 120,
              background: "rgba(255,255,255,0.9)",
              border: "1px solid rgba(196,151,62,0.18)",
              borderRadius: 12, padding: "14px 15px",
              color: "#1E1E1E", fontFamily: "'DM Sans', sans-serif",
              fontSize: 13.5, lineHeight: 1.65, resize: "none", outline: "none",
              transition: "border-color 0.2s, box-shadow 0.2s",
              fontStyle: "italic",
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "#C4973E";
              e.target.style.boxShadow = "0 0 0 3px rgba(196,151,62,0.1)";
              e.target.style.background = "#fff";
              e.target.style.fontStyle = "normal";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "rgba(196,151,62,0.18)";
              e.target.style.boxShadow = "none";
              e.target.style.background = "rgba(255,255,255,0.9)";
              if (!e.target.value) e.target.style.fontStyle = "italic";
            }}
          />

          {/* Status row: analyysin tila + napit */}
          <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
            {text.trim() ? (
              <span style={{
                flex: "1 1 180px", fontSize: 12, color: "#3F6F3F", fontFamily: "'DM Sans', sans-serif",
                display: "flex", alignItems: "center", gap: 5,
              }}>
                ✓ {result.recognised}/{result.ingredients.length} ainesosaa tunnistettu
              </span>
            ) : (
              <span style={{
                flex: "1 1 180px", fontSize: 12, color: "#666", fontFamily: "'DM Sans', sans-serif",
              }}>
                Liitä INCI-lista yllä → analyysi käynnistyy automaattisesti
              </span>
            )}
            <MintButton onClick={() => setText("")} style={{ flexShrink: 0 }}>
              Tyhjennä
            </MintButton>
            <MintButton
              onClick={() => setSaveModalOpen(true)}
              disabled={!text.trim()}
              style={{ flexShrink: 0, opacity: text.trim() ? 1 : 0.8, justifyContent: "center", gap: 8 }}
              alwaysGold
            >
              <Heart size={16} color="#A07830" />
              Tallenna suosikiksi
            </MintButton>
          </div>
        </div>
      </div>

      {result.ingredients.length > 0 && (
        <div ref={resultsRef} className="space-y-4 scroll-mt-40">
          <SummaryCard result={result} />

          {result.findings.length > 0 && (
            <section className="space-y-2">
              <h3 className="font-semibold text-sm px-1">Huomioitavat ({result.findings.length})</h3>
              <div className="grid gap-2">
                {result.findings.map((item, i) => (
                  <IngredientCard key={i} item={item} onClick={() => setSelected(item)} />
                ))}
              </div>
            </section>
          )}

          <section className="space-y-2">
            <h3 className="font-semibold text-sm px-1">Kaikki ainesosat ({result.ingredients.length})</h3>
            <div className="grid gap-2">
              {result.ingredients.map((item, i) => (
                <IngredientCard key={i} item={item} onClick={() => setSelected(item)} />
              ))}
            </div>
          </section>
        </div>
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected ? displayName(selected) : undefined}>
        {selected?.match ? (
          <div className="space-y-4">
            {/* Lyhyt kuvaus + kategoriat — aina näkyvissä */}
            <p className="text-sm leading-relaxed">{selected.match.description}</p>
            <div className="flex flex-wrap gap-2">
              {selected.match.categories.map((c) => (
                <span key={c} className="text-xs px-3 py-1 rounded-full bg-secondary inline-flex items-center gap-1">
                  <span>{SEVERITY_META[c].emoji}</span>
                  {SEVERITY_META[c].label}
                </span>
              ))}
            </div>

            {/* Edut — positiiviset ominaisuudet (UV-suoja, antioksidantti…) */}
            {selected.match.benefits && selected.match.benefits.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selected.match.benefits.map((b) => (
                  <span
                    key={b}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary-light/60 border border-primary/30 text-primary-dark text-xs font-medium"
                  >
                    <span>{BENEFIT_META[b].emoji}</span>
                    {BENEFIT_META[b].label}
                  </span>
                ))}
              </div>
            )}

            {/* Pidempi opetuskuvaus jos saatavilla */}
            {selected.match.details && (
              <div className="rounded-xl bg-muted/50 p-3">
                <p className="text-sm leading-relaxed">{selected.match.details}</p>
              </div>
            )}

            {/* Strukturoidut faktat — näytetään vain ne joille on dataa */}
            {(selected.match.function || selected.match.source || selected.match.commonIn) && (
              <dl className="grid grid-cols-1 gap-2 text-sm">
                {selected.match.function && (
                  <div className="flex gap-2">
                    <dt className="font-medium text-muted-foreground shrink-0 w-28">Toiminta:</dt>
                    <dd>{selected.match.function}</dd>
                  </div>
                )}
                {selected.match.source && (
                  <div className="flex gap-2">
                    <dt className="font-medium text-muted-foreground shrink-0 w-28">Lähde:</dt>
                    <dd>{selected.match.source}</dd>
                  </div>
                )}
                {selected.match.commonIn && (
                  <div className="flex gap-2">
                    <dt className="font-medium text-muted-foreground shrink-0 w-28">Yleistä:</dt>
                    <dd>{selected.match.commonIn}</dd>
                  </div>
                )}
              </dl>
            )}

            {/* Vaihtoehdot */}
            {selected.match.alternatives && selected.match.alternatives.length > 0 && (
              <div className="space-y-1">
                <p className="text-sm font-medium">Vaihtoehtoja:</p>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-0.5">
                  {selected.match.alternatives.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="text-xs text-muted-foreground pt-1 border-t border-border">
              {selected.match.unassessed
                ? "Aine löytyy EU:n virallisesta ainesosaluettelosta, mutta sen riskejä ei ole arvioitu tässä sovelluksessa."
                : `Painoarvo: ${selected.match.weight}/10`}
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Ainetta ei löytynyt sovelluksen tietokannasta eikä EU:n luettelosta. Nimessä voi olla kirjoitusvirhe.</p>
        )}
      </Modal>

      <SaveProductModal
        open={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
        onSave={handleSave}
        result={result}
        inci={text}
        initialName={productName}
        initialBrand={brand}
        image={image}
        profileId="current"
      />
    </div>
  );
}
