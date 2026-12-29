import type { Severity } from "@/data/ingredients";
import type { Inventory } from "@/data/inventory";
import { analyzeIngredients } from "./analyzeIngredients";
import type { OBFProduct } from "./obfApi";

export interface FilterResult {
  products: OBFProduct[];
  removed: number;
  kept: number;
  total: number;
}

/**
 * Leaves out the products in which the analysis finds something in the given
 * categories, or one of the user's own allergens. The search has no rules of
 * its own, so it can't disagree with the analysis of the same product.
 *
 * Products without an ingredient list are kept, because nothing is known
 * about them. The results mark them separately.
 */
export function filterProducts(
  products: OBFProduct[],
  filters: Record<Severity, boolean>,
  ownAllergens: string[] = [],
  inventory?: Inventory
): FilterResult {
  const kept = products.filter(
    ({ ingredients_text }) =>
      !ingredients_text?.trim() ||
      analyzeIngredients(ingredients_text, filters, ownAllergens, inventory).findings.length === 0
  );
  return {
    products: kept,
    removed: products.length - kept.length,
    kept: kept.length,
    total: products.length,
  };
}
