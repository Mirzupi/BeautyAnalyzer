import { useState } from "react";
import { Barcode, Loader2, Camera as CameraIcon, ScanLine } from "lucide-react";
import { fetchOBFProduct, isNativeBarcodeAvailable, scanBarcode } from "@/utils/barcode";
import AnalyzerView from "@/components/AnalyzerView";
import { toast } from "sonner";

interface ProductData {
  name: string;
  brand?: string;
  inci: string;
  image?: string;
}

export default function BarcodeScannerPage() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ProductData | null>(null);
  const [missingInci, setMissingInci] = useState(false);
  const [useOcr, setUseOcr] = useState(false);

  const isNative = isNativeBarcodeAvailable();

  const lookupCode = async (rawCode: string) => {
    if (!rawCode.trim()) return;
    setLoading(true);
    setData(null);
    setMissingInci(false);
    setUseOcr(false);
    try {
      const p = await fetchOBFProduct(rawCode);
      if (!p) {
        toast.error("Tuotetta ei löytynyt");
        return;
      }
      const product: ProductData = {
        name: p.product_name || "Tuote",
        brand: p.brands,
        inci: p.ingredients_text || "",
        image: p.image_front_url || p.image_url,
      };
      setData(product);
      if (!product.inci) {
        setMissingInci(true);
        toast("Ainesosalista puuttuu", { icon: "📸" });
      }
    } catch {
      toast.error("Haku epäonnistui");
    } finally {
      setLoading(false);
    }
  };

  const scanNative = async () => {
    try {
      const content = await scanBarcode();
      if (!content) {
        toast.error("Skannaus peruttu tai oikeus evätty");
        return;
      }
      setCode(content);
      await lookupCode(content);
    } catch {
      toast.error("Skannaus epäonnistui");
    }
  };

  if (useOcr && data) {
    return (
      <div className="space-y-4">
        <button onClick={() => setUseOcr(false)} className="text-sm text-primary-dark font-medium">
          ← Takaisin
        </button>
        <div className="glass-card p-4">
          <p className="text-sm font-medium mb-2">Liitä INCI-lista käsin</p>
          <p className="text-xs text-muted-foreground">
            Tuotteelle "{data.name}" ei löytynyt ainesosalistaa. Vaihda Kamera-välilehdelle skannataksesi pakkauksen tai liitä alle.
          </p>
        </div>
        <AnalyzerView initialText="" productName={data.name} brand={data.brand} image={data.image} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl mint-gradient flex items-center justify-center shadow-soft">
            <Barcode className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h2 className="font-semibold">Viivakoodi</h2>
            <p className="text-xs text-muted-foreground">
              {isNative ? "Skannaa tai syötä koodi" : "Syötä EAN/UPC manuaalisesti"}
            </p>
          </div>
        </div>

        {isNative && (
          <button
            onClick={scanNative}
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground font-medium shadow-soft disabled:opacity-50"
          >
            <ScanLine className="w-4 h-4" /> Skannaa viivakoodi
          </button>
        )}

        <div className="flex gap-2">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && lookupCode(code)}
            placeholder="EAN-koodi…"
            className="flex-1 p-3 rounded-xl bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            onClick={() => lookupCode(code)}
            disabled={loading}
            className="px-5 rounded-xl bg-primary text-primary-foreground font-medium shadow-soft disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Hae"}
          </button>
        </div>
      </div>

      {data && (
        <>
          <div className="glass-card p-4 flex gap-3 items-center">
            {data.image && <img src={data.image} alt={data.name} className="w-16 h-16 rounded-xl object-cover" />}
            <div className="min-w-0 flex-1">
              <p className="font-semibold truncate">{data.name}</p>
              {data.brand && <p className="text-xs text-muted-foreground truncate">{data.brand}</p>}
            </div>
          </div>

          {missingInci ? (
            <div className="glass-card p-4 text-center space-y-3">
              <p className="text-sm">Ainesosalistaa ei löytynyt tästä tuotteesta.</p>
              <button
                onClick={() => setUseOcr(true)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-primary-foreground font-medium shadow-soft"
              >
                <CameraIcon className="w-4 h-4" /> Skannaa pakkaus OCR:llä
              </button>
            </div>
          ) : (
            <AnalyzerView initialText={data.inci} productName={data.name} brand={data.brand} image={data.image} />
          )}
        </>
      )}
    </div>
  );
}
