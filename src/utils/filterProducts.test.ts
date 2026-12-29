import { describe, expect, it } from "vitest";
import { loadInventory } from "@/data/inventory";
import { PRESET_PROFILES, searchFilters } from "@/store/useProfiles";
import { analyzeIngredients } from "./analyzeIngredients";
import { filterProducts } from "./filterProducts";
import type { OBFProduct } from "./obfApi";
import { parseSmartSearch } from "./parseSmartSearch";

const product = (ingredients_text?: string): OBFProduct => ({ code: ingredients_text ?? "-", ingredients_text });

const isShown = (inci: string, profileId: string, own: string[] = []) =>
  filterProducts([product(inci)], searchFilters(profileId), own).kept === 1;

describe("filterProducts", () => {
  it("leaves out retinal during pregnancy", () => {
    expect(isShown("Aqua, Retinal, Glycerin", "pregnancy")).toBe(false);
    expect(isShown("Aqua, Panthenol, Glycerin", "pregnancy")).toBe(true);
  });

  it("does not mistake phenoxyethanol for ethanol", () => {
    expect(isShown("Aqua, Glycerin, Phenoxyethanol", "acne")).toBe(true);
    expect(isShown("Aqua, Alcohol, Glycerin", "acne")).toBe(false);
  });

  it("leaves out the user's own allergens in every profile", () => {
    for (const { id } of PRESET_PROFILES) {
      expect(isShown("Aqua, Niacinamide", id, ["niasiiniamidi"])).toBe(false);
    }
  });

  it("keeps products without an ingredient list", () => {
    const products = [product(undefined), product("  ")];
    expect(filterProducts(products, searchFilters("pregnancy")).kept).toBe(2);
  });

  it("agrees with the analysis in every profile", async () => {
    const inventory = await loadInventory();
    const products = [
      "Aqua, Glycerin, Phenoxyethanol",
      "Aqua, Retinal, Glycerin",
      "Aqua, Alcohol, Parfum, Limonene",
      "Aqua, Dimethiconol, Glycerin",
      "Aqua, Hydrolyzed Collagen, Cera Alba",
      "Aqua, Cocos Nucifera Oil, Tocopherol",
      "Aqua, DMDM Hydantoin",
      "Aqua, Panthenol, Glycerin",
    ].map(product);

    for (const { id } of PRESET_PROFILES) {
      const filters = searchFilters(id);
      const shown = filterProducts(products, filters, [], inventory).products;
      const clean = products.filter(
        (p) => analyzeIngredients(p.ingredients_text!, filters, [], inventory).findings.length === 0
      );
      expect(shown).toEqual(clean);
    }
  });

  it("does not hide other concerns from a vegan search", () => {
    expect(isShown("Aqua, Methylparaben", "vegan")).toBe(true);
    expect(isShown("Aqua, Cera Alba", "vegan")).toBe(false);
  });

  it("applies the keywords of the query", () => {
    const { attributes } = parseSmartSearch("vegaani voide");
    expect(attributes).toEqual({ animal: true });
    const filters = { ...searchFilters("acne"), ...attributes };
    expect(filterProducts([product("Aqua, Cera Alba")], filters).kept).toBe(0);
  });
});
