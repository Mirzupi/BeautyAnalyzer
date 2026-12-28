export interface OBFProduct {
  code: string;
  product_name?: string;
  brands?: string;
  ingredients_text?: string;
  image_url?: string;
  image_front_url?: string;
}

const BASE = "https://world.openbeautyfacts.org";

const PRODUCT_FIELDS = "code,product_name,brands,ingredients_text,image_front_url,image_url";

export async function searchProducts(query: string, page = 1): Promise<OBFProduct[]> {
  if (!query.trim()) return [];
  const url = `${BASE}/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=24&page=${page}&fields=${PRODUCT_FIELDS}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Open Beauty Facts: ${res.status}`);
  const data = await res.json();
  return (data.products ?? []) as OBFProduct[];
}

/** Returns null when the product doesn't exist and throws when the lookup fails. */
export async function getByBarcode(code: string): Promise<OBFProduct | null> {
  const res = await fetch(`${BASE}/api/v2/product/${encodeURIComponent(code)}.json`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Open Beauty Facts: ${res.status}`);
  const data = await res.json();
  if (data.status !== 1) return null;

  const p = data.product;
  // OBF may store ingredients in a language-specific field; normalise to ingredients_text
  if (!p.ingredients_text) {
    p.ingredients_text =
      p.ingredients_text_en ||
      p.ingredients_text_fr ||
      p.ingredients_text_fi ||
      p.ingredients_text_de ||
      Object.entries(p)
        .filter(([k, v]) => k.startsWith("ingredients_text_") && typeof v === "string" && v.trim())
        .map(([, v]) => v as string)[0] ||
      "";
  }
  return p as OBFProduct;
}
