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
  try {
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    const products = (data.products ?? []) as OBFProduct[];
    return products;
  } catch {
    return [];
  }
}

export async function getByBarcode(code: string): Promise<OBFProduct | null> {
  try {
    const res = await fetch(`${BASE}/api/v2/product/${encodeURIComponent(code)}.json`);
    if (!res.ok) return null;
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
          .filter(([k]) => k.startsWith("ingredients_text_") && typeof p[k] === "string" && (p[k] as string).trim())
          .map(([, v]) => v as string)[0] ||
        "";
    }
    return p as OBFProduct;
  } catch {
    return null;
  }
}
