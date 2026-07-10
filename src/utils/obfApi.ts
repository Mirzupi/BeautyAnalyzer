// INCI Analyzer - Open Beauty Facts API Integration
// Free public API - no API key required
// Base URL: https://world.openbeautyfacts.org

const BASE = "https://world.openbeautyfacts.org";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface OBFProduct {
  code: string;
  product_name?: string;
  brands?: string;
  ingredients_text?: string;
  ingredients_text_fi?: string;
  ingredients_text_en?: string;
  image_front_url?: string;
  image_front_small_url?: string;
  categories_tags?: string[];
  quantity?: string;
}

export interface OBFSearchResult {
  products: OBFProduct[];
  count: number;
  page: number;
  page_count: number;
}

// ─── Search products by name ────────────────────────────────────────────────

/**
 * Search Open Beauty Facts for products matching a query string.
 *
 * @param query - Search term (e.g. "moisturizer", "sunscreen")
 * @param page - Page number (default: 1, 24 results per page)
 * @returns Search result with products, count, and pagination info
 */
export async function searchProducts(
  query: string,
  page = 1
): Promise<OBFSearchResult> {
  const url = `${BASE}/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=24&page=${page}&fields=code,product_name,brands,ingredients_text,ingredients_text_fi,ingredients_text_en,image_front_url,image_front_small_url,categories_tags,quantity`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`OBF search failed: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();

  return {
    products: data.products ?? [],
    count: data.count ?? 0,
    page: data.page ?? page,
    page_count: data.page_count ?? 0,
  };
}

// ─── Get product by barcode ─────────────────────────────────────────────────

/**
 * Look up a product by its barcode (EAN / UPC).
 *
 * @param code - Barcode number as a string
 * @returns The product if found, or null if not found / invalid
 */
export async function getByBarcode(code: string): Promise<OBFProduct | null> {
  const url = `${BASE}/api/v2/product/${code}.json`;

  const response = await fetch(url);
  if (!response.ok) {
    return null;
  }

  const data = await response.json();

  // Open Beauty Facts returns status: 1 for found, 0 for not found
  if (data.status !== 1) {
    return null;
  }

  const product = data.product as OBFProduct;
  return product;
}