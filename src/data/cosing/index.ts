import type { IngredientInfo } from "@/data/ingredients";
import { EU_ALLERGENS } from "./allergensEU";
import { PRESERVATIVES } from "./preservatives";
import { FORMULATION_BASE } from "./formulationBase";
import { ACTIVES } from "./actives";
import { MISC } from "./miscellaneous";
import { BASICS } from "./basics";
import { COMMON } from "./common";

/**
 * Combined CosIng-derived ingredient database.
 *
 * Used as a fallback dictionary in `analyzeIngredients`: lookups try the
 * curated `INGREDIENT_DB` (rich Finnish descriptions) first and fall back
 * here for the long tail of standard cosmetic ingredients.
 *
 * Source basis:
 *   - Cosmetics Regulation (EC) 1223/2009 — Annexes II/III/V/VI
 *   - CosIng INCI nomenclature (EU Commission)
 *   - Commission Regulation (EU) 2023/1545 (allergen labelling expansion)
 *
 * To extend with the full ~25 000-entry CosIng CSV, see README.md in this
 * directory.
 */
export const COSING_DB: IngredientInfo[] = [
  ...EU_ALLERGENS,
  ...PRESERVATIVES,
  ...FORMULATION_BASE,
  ...ACTIVES,
  ...MISC,
  ...BASICS,
  ...COMMON,
];

export { EU_ALLERGENS, PRESERVATIVES, FORMULATION_BASE, ACTIVES, MISC, BASICS, COMMON };
