import { OBFProduct } from "./obfApi";

export interface ActiveAttrs {
  fragrance?: boolean;
  alcohol?: boolean;
  silicone?: boolean;
  vegan?: boolean;
  comedogenic?: boolean;
  pregnancy?: boolean;
  allergen?: boolean;
}

/**
 * Forbidden ingredient terms per active filter.
 * Lowercase, matched as substrings against the INCI text.
 * Easy to extend: just add new keys/terms.
 */
export const FORBIDDEN_TERMS: Record<keyof ActiveAttrs, string[]> = {
  fragrance: [
    "parfum",
    "fragrance",
    "perfume",
    "essential oil",
    "limonene",
    "linalool",
    "citronellol",
    "geraniol",
    "eugenol",
    "coumarin",
    "citral",
    "benzyl salicylate",
  ],
  alcohol: [
    "alcohol denat",
    "denatured alcohol",
    "sd alcohol",
    "ethanol",
    "isopropyl alcohol",
  ],
  silicone: [
    "dimethicone",
    "cyclopentasiloxane",
    "cyclohexasiloxane",
    "cyclomethicone",
    "phenyl trimethicone",
    "amodimethicone",
  ],
  vegan: [
    "lanolin",
    "beeswax",
    "cera alba",
    "carmine",
    "ci 75470",
    "honey",
    "mel ",
    "collagen",
    "keratin",
  ],
  comedogenic: [
    "isopropyl myristate",
    "myristyl myristate",
    "coconut oil",
    "cocos nucifera oil",
  ],
  pregnancy: [
    "retinol",
    "retinyl palmitate",
    "retinyl acetate",
    "retinoid",
    "tretinoin",
    "adapalene",
    "hydroquinone",
    "oxybenzone",
    "benzophenone-3",
  ],
  allergen: [
    "formaldehyde",
    "dmdm hydantoin",
    "quaternium-15",
    "methylisothiazolinone",
    "methylchloroisothiazolinone",
  ],
};

export interface FilterResult {
  products: OBFProduct[];
  removed: number;
  kept: number;
  total: number;
  /** Number of products removed per active rule. Dev-debug only. */
  removedByRule: Partial<Record<keyof ActiveAttrs, number>>;
}

export function filterOBFResults(
  products: OBFProduct[],
  active: ActiveAttrs
): FilterResult {
  const total = products.length;
  const activeKeys = (Object.keys(active) as (keyof ActiveAttrs)[]).filter(
    (k) => active[k]
  );

  const removedByRule: Partial<Record<keyof ActiveAttrs, number>> = {};

  if (!activeKeys.length) {
    return { products, removed: 0, kept: total, total, removedByRule };
  }

  const kept = products.filter((p) => {
    const inci = (p.ingredients_text || "").toLowerCase();
    if (!inci) return true; // unknown — let user decide
    let dropped = false;
    for (const k of activeKeys) {
      const forbidden = FORBIDDEN_TERMS[k];
      if (!forbidden) continue;
      if (forbidden.some((term) => inci.includes(term))) {
        removedByRule[k] = (removedByRule[k] ?? 0) + 1;
        dropped = true;
      }
    }
    return !dropped;
  });

  const result: FilterResult = {
    products: kept,
    removed: total - kept.length,
    kept: kept.length,
    total,
    removedByRule,
  };

  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.groupCollapsed(
      `[OBF filter] ${result.kept}/${result.total} kept (${result.removed} removed)`
    );
    console.log("Active rules:", activeKeys);
    console.log("Removed per rule:", removedByRule);
    console.groupEnd();
  }

  return result;
}
