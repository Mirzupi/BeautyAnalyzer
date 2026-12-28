import { useState } from "react";
import { X, Star } from "lucide-react";
import { ProductCategory, FavoriteItem } from "@/store/useFavorites";
import { AnalysisResult } from "@/utils/analyzeIngredients";
import { BENEFIT_META } from "@/data/ingredients";

// Ryhmäotsikot select-elementtiä varten
const CATEGORY_OPTIONS: Array<{ label: string; group?: true }> = [
  { label: "── Kasvojenhoito ──", group: true },
  { label: "Kasvovoide (päivä)" },
  { label: "Kasvovoide (yö)" },
  { label: "Seerumi" },
  { label: "Silmänympärysvoide" },
  { label: "Kasvovesi / Toner" },
  { label: "Esanssi" },
  { label: "Kasvokuorinta" },
  { label: "Kasvonaamio" },
  { label: "Puhdistustuote" },
  { label: "Meikkinpoistotuote" },
  { label: "Misellivesi" },
  { label: "Aurinkosuoja (kasvot)" },
  { label: "Huulirasva / Huulihoito" },
  { label: "Primer / Meikinalusta" },
  { label: "── Meikki ──", group: true },
  { label: "Meikkivoide / Foundation" },
  { label: "BB-voide / CC-voide" },
  { label: "Peiteväri / Concealer" },
  { label: "Puuteri" },
  { label: "Poskipuna / Blush" },
  { label: "Korostusväri / Highlighter" },
  { label: "Kontuuri" },
  { label: "Ripsiväri" },
  { label: "Luomiväri / Eyeshadow" },
  { label: "Silmärajauskynä / Eyeliner" },
  { label: "Kulmaväri / Kulmageeli" },
  { label: "Huulipuna" },
  { label: "Huulikiilto" },
  { label: "Huuliviiva" },
  { label: "Setting spray" },
  { label: "── Kehonhoito ──", group: true },
  { label: "Kehonvoide" },
  { label: "Käsivoide" },
  { label: "Jalkavoide" },
  { label: "Vartalokuorinta" },
  { label: "Aurinkosuoja (vartalo)" },
  { label: "Itserusketustuote" },
  { label: "Deodorantti / Antiperspirantti" },
  { label: "── Hiustenhoito ──", group: true },
  { label: "Shampoo" },
  { label: "Hoitoaine" },
  { label: "Hiusnaamio" },
  { label: "Hiusöljy" },
  { label: "Stylingtuote" },
  { label: "Kuivashampoo" },
  { label: "Hiusväri" },
  { label: "── Kynnet ──", group: true },
  { label: "Kynsilakka" },
  { label: "Kynsienhoito" },
  { label: "── Tuoksut ──", group: true },
  { label: "Parfyymi / Hajuvesi" },
  { label: "Koloñenvesi / EDT" },
  { label: "── Muut ──", group: true },
  { label: "Parranhoitotuote" },
  { label: "Intiimituote" },
  { label: "Muu" },
];

const GOLD = "linear-gradient(135deg,#A07830,#E8C96A,#F5E090,#C8A040,#8A6420)";

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (item: FavoriteItem) => void;
  result: AnalysisResult;
  inci: string;
  initialName?: string;
  initialBrand?: string;
  initialBarcode?: string;
  image?: string;
  profileId: string;
}

export default function SaveProductModal({
  open, onClose, onSave,
  result, inci,
  initialName = "", initialBrand = "", initialBarcode = "",
  image, profileId,
}: Props) {
  const [name, setName] = useState(initialName);
  const [brand, setBrand] = useState(initialBrand);
  const [category, setCategory] = useState<ProductCategory | "">("");
  const [size, setSize] = useState("");
  const [barcode, setBarcode] = useState(initialBarcode);
  const [userNotes, setUserNotes] = useState("");
  const [userRating, setUserRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  if (!open) return null;

  const handleSave = () => {
    const item: FavoriteItem = {
      id: crypto.randomUUID(),
      name: name.trim() || "Tuntematon tuote",
      brand: brand.trim() || undefined,
      inci,
      score: result.score,
      image,
      profileId,
      createdAt: Date.now(),
      category: category || undefined,
      size: size.trim() || undefined,
      barcode: barcode.trim() || undefined,
      userRating: userRating || undefined,
      userNotes: userNotes.trim() || undefined,
      ingredientCount: result.ingredients.length,
      findingCount: result.findings.length,
      flaggedIngredients: result.findings.map((f) => f.match?.name ?? f.raw).filter(Boolean),
      detectedBenefits: result.benefits.map((b) => BENEFIT_META[b.benefit]?.label ?? b.benefit).filter(Boolean),
    };
    onSave(item);
    onClose();
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "10px 12px",
    borderRadius: 10, border: "1px solid rgba(196,151,62,0.25)",
    background: "rgba(255,255,255,0.9)", fontFamily: "'DM Sans', sans-serif",
    fontSize: 13.5, color: "#1E1E1E", outline: "none",
  };

  const labelStyle: React.CSSProperties = {
    fontSize: 11, fontWeight: 600, letterSpacing: "1.5px",
    textTransform: "uppercase", color: "#888", marginBottom: 4, display: "block",
  };

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 100,
        background: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)",
        display: "flex", alignItems: "flex-end", justifyContent: "center",
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div style={{
        width: "100%", maxWidth: 720,
        background: "#fff", borderRadius: "24px 24px 0 0",
        padding: "0 0 40px",
        maxHeight: "90vh", overflowY: "auto",
      }}>
        {/* Gold top bar */}
        <div style={{ height: 3, borderRadius: "24px 24px 0 0", background: GOLD }} />

        <div style={{ padding: "20px 24px 0" }}>
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <span style={{
              fontSize: 10, letterSpacing: "2px", textTransform: "uppercase", fontWeight: 700,
              background: "linear-gradient(90deg,#A07830,#C8A040)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>
              Tallenna omiin suosikkeihin
            </span>
            <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", padding: 4 }}>
              <X size={18} color="#999" />
            </button>
          </div>

          {/* Analyysituloksen yhteenveto */}
          <div style={{
            background: "#E8F4EE", borderRadius: 14, padding: "12px 16px",
            marginBottom: 20, display: "flex", gap: 16, alignItems: "center",
          }}>
            {image && <img src={image} alt="" style={{ width: 48, height: 48, borderRadius: 10, objectFit: "cover" }} />}
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a1a" }}>
                Pisteet: {result.score}/100 · {result.ingredients.length} ainesosaa
              </div>
              <div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>
                {result.findings.length > 0
                  ? `${result.findings.length} huomioitavaa ainesosaa`
                  : "Ei huomioitavia ainesosia"}
                {result.benefits.length > 0 && ` · ${result.benefits.length} etua havaittu`}
              </div>
            </div>
          </div>

          {/* Lomake */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={labelStyle}>Merkki</label>
                <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="esim. Vichy" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Tuotteen nimi</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="esim. Mineral 89" style={inputStyle} />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={labelStyle}>Kategoria</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ProductCategory | "")}
                  style={{ ...inputStyle, appearance: "none", cursor: "pointer" }}
                >
                  <option value="">Valitse...</option>
                  {CATEGORY_OPTIONS.map((opt, i) =>
                    opt.group ? (
                      <option key={i} disabled style={{ color: "#aaa", fontStyle: "italic" }}>
                        {opt.label}
                      </option>
                    ) : (
                      <option key={opt.label} value={opt.label}>{opt.label}</option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Koko</label>
                <input value={size} onChange={(e) => setSize(e.target.value)} placeholder="esim. 50 ml" style={inputStyle} />
              </div>
            </div>

            <div>
              <label style={labelStyle}>Viivakoodi (EAN)</label>
              <input value={barcode} onChange={(e) => setBarcode(e.target.value)} placeholder="esim. 3337875797207" style={inputStyle} inputMode="numeric" />
            </div>

            <div>
              <label style={labelStyle}>Oma arvosana</label>
              <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setUserRating(star === userRating ? 0 : star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    style={{ background: "none", border: "none", cursor: "pointer", padding: 2 }}
                  >
                    <Star
                      size={28}
                      fill={(hoverRating || userRating) >= star ? "#C8A040" : "none"}
                      stroke={(hoverRating || userRating) >= star ? "#C8A040" : "#ccc"}
                      strokeWidth={1.5}
                    />
                  </button>
                ))}
                {userRating > 0 && (
                  <span style={{ fontSize: 12, color: "#999", alignSelf: "center", marginLeft: 4 }}>{userRating}/5</span>
                )}
              </div>
            </div>

            <div>
              <label style={labelStyle}>Omat muistiinpanot</label>
              <textarea
                value={userNotes}
                onChange={(e) => setUserNotes(e.target.value)}
                placeholder="esim. Sopii hyvin kuivalle iholle talvella..."
                rows={3}
                style={{ ...inputStyle, resize: "none", lineHeight: 1.6 }}
              />
            </div>

            <button
              onClick={handleSave}
              style={{
                width: "100%", padding: "14px", borderRadius: 14,
                border: "none", cursor: "pointer",
                background: GOLD, color: "#fff",
                fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 600,
                letterSpacing: "0.5px", marginTop: 4,
              }}
            >
              Tallenna omiin suosikkeihin
            </button>

          </div>
        </div>
      </div>
    </div>
  );
}
