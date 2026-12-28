import { describe, it, expect } from "vitest";
import { analyzeIngredients, lookupOwnAllergen, tokenizeInci } from "./analyzeIngredients";
import { FINNISH_NAMES } from "@/data/finnishNames";
import { inventoryKey, loadInventory } from "@/data/inventory";
import { profileVerdict } from "./profileVerdict";
import { mergeProfileEffects } from "@/store/useProfiles";

const getFilters = (profile: string) => mergeProfileEffects([profile]).filters;

const analyze = (text: string, profile = "custom", own: string[] = []) =>
  analyzeIngredients(text, getFilters(profile), own);

const nameOf = (token: string) => analyze(token).ingredients[0]?.match?.name;

describe("tokenizeInci", () => {
  it("splits on commas, line breaks and sentence periods", () => {
    expect(tokenizeInci("Ingredients: Aqua, Glycerin\r\nParfum. Limonene.")).toEqual([
      "Aqua", "Glycerin", "Parfum", "Limonene",
    ]);
  });

  it("skips product text before the list, but not a list before a bare label", () => {
    expect(tokenizeInci("Body lotion, 48h. www.example.com Ingredients: Aqua, Glycerin")).toEqual([
      "Aqua", "Glycerin",
    ]);
    expect(tokenizeInci("Aqua, Glycerin\nIngredients:")).toContain("Aqua");
  });

  it("keeps names with inner commas and slashes in one piece", () => {
    expect(tokenizeInci("1,2-Hexanediol, Caprylic/Capric Triglyceride")).toEqual([
      "1,2-Hexanediol", "Caprylic/Capric Triglyceride",
    ]);
  });

  it("drops parentheses and the may-contain marker", () => {
    expect(tokenizeInci("Water (Aqua), Mica [+/- CI 77491, CI 77492]")).toEqual([
      "Water", "Mica", "CI 77491", "CI 77492",
    ]);
  });
});

describe("ingredient matching", () => {
  it.each([
    ["Aqua/Water/Eau", "Aqua"],
    ["Cetyl Alcohol", "Cetyl Alcohol"],
    ["Alcohol Denat.", "Alcohol Denat"],
    ["Hydrolyzed Collagen", "Collagen"],
    ["Glycerm", "Glycerin"],
    ["Niacinamlde", "Niacinamide"],
  ])("%s → %s", (token, expected) => {
    expect(nameOf(token)).toBe(expected);
  });

  // Each of these used to be reported as a different, often harmful substance.
  it.each([
    "Chamomilla Recutita Flower Extract",
    "Melaleuca Alternifolia Twig Oil",
    "Ceramide AS",
    "Steareth-27",
  ])("leaves %s unknown instead of guessing", (token) => {
    expect(nameOf(token)).toBeUndefined();
  });

  it("does not confuse everyday ingredients with harmful ones", () => {
    const r = analyze("Water, Kaolin, Talc, Alumina, Sodium Stearate, Ceramide AP");
    expect(r.recognised).toBe(6);
    expect(r.findings).toEqual([]);
  });
});

describe("scoring", () => {
  it("penalises only the categories of the active profile", () => {
    const inci = "Aqua, Glycerin, Beeswax";
    expect(analyze(inci, "acne").findings).toHaveLength(0);
    expect(analyze(inci, "vegan").findings).toHaveLength(1);
  });

  it("weights ingredients at the start of the list more", () => {
    const first = analyze("Parfum, Aqua, Talc, Silica");
    const last = analyze("Aqua, Talc, Silica, Parfum");
    expect(first.score).toBeLessThan(last.score);
  });

  it("counts the user's own allergens in every profile", () => {
    const r = analyze("Aqua, Propylene Glycol", "vegan", ["propylene glycol"]);
    expect(r.findings.map((f) => f.raw)).toEqual(["Propylene Glycol"]);
  });
});

describe("hyphenated names", () => {
  it("does not read Phenoxy-Ethanol as ethanol", () => {
    expect(nameOf("PHENOXY-ETHANOL")).toBe("Phenoxyethanol");
  });
});

describe("EU ingredient lists", async () => {
  const inventory = await loadInventory();
  const withLists = (text: string, profile = "custom", own: string[] = []) =>
    analyzeIngredients(text, getFilters(profile), own, inventory);

  it("recognises every ingredient of a real cream", () => {
    const cream =
      "Aqua, Centella Asiatica Leaf Water, Butylene Glycol, Propanediol, Niacinamide, 1,2-Hexanediol, Glycerin, " +
      "Diethoxyethyl Succinate, Panthenol, Hydroxyacetophenone, Sodium Polyacryloyldimethyl Taurate, " +
      "Styrene/Acrylates Copolymer, Allantoin, Glutathione, Cellulose Gum, Adenosine, Disodium EDTA, Citric Acid, " +
      "Dipotassium Glycyrrhizate, Xanthan Gum, Inulin, Glyceryl Acrylate/Acrylic Acid Copolymer, Cellulose, " +
      "Fructose, Glucose, Dipropylene Glycol, Squalane, C12-14 Alketh-12, Asiaticoside, Madecassic Acid, " +
      "Asiatic Acid, Hyaluronic Acid, Melaleuca Alternifolia Leaf Extract, Hippophae Rhamnoides Fruit Extract, " +
      "Hydrolyzed Collagen, Beta-Glucan, Caprylyl Glycol, Nelumbium Speciosum Flower Extract, " +
      "Artemisia Annua Extract, Oryza Sativa Extract, Saccharomyces Ferment, Solanum Melongena Fruit Extract";
    const r = analyze(cream);
    expect(r.ingredients.filter((i) => !i.match).map((i) => i.raw)).toEqual([]);
    expect(r.assessed).toBe(42);
  });

  it("marks an ingredient found only on the lists as not assessed", () => {
    const r = withLists("Aqua, Acacia Catechu Gum");
    expect(r).toMatchObject({ recognised: 2, assessed: 1, findings: [] });
    expect(r.ingredients[1].match?.unassessed).toBe(true);
    expect(profileVerdict("vegan", r)).toMatchObject({ icon: "❔" });
  });

  it("keeps the warning of a known ingredient inside a listed name", () => {
    const r = withLists("Aqua, Hydrolyzed Collagen", "vegan");
    expect(profileVerdict("vegan", r)?.text).toContain("Hydrolyzed Collagen");
  });

  it("prefers the exact name to a similar assessed one", () => {
    expect(withLists("Butylene Glycol Dicaprylate/Dicaprate").ingredients[0].match?.unassessed).toBe(true);
  });

  it("warns about animal origin only when the list says so", () => {
    expect(withLists("Sodium Tallow Sulfate", "vegan").findings).toHaveLength(1);
    for (const plant of ["Aesculus Hippocastanum Extract", "Equisetum Arvense Extract", "Zea Mays Silk Extract", "Opuntia Tuna Extract"]) {
      expect(inventory.get(inventoryKey(plant)), plant).toMatchObject({ categories: [] });
    }
  });

  it("finds an own allergen that is only on the lists", () => {
    expect(lookupOwnAllergen("acacia catechu gum", inventory).info).toBeDefined();
    expect(withLists("Aqua, Acacia Catechu Gum", "vegan", ["acacia catechu gum"]).ownAllergens).toHaveLength(1);
  });
});

describe("own allergens", () => {
  const cream = "Aqua, Glycerin, Squalane, Panthenol, Niacinamide, Tocopherol, Allantoin";

  it.each(["Niacinamide", "niacinamide", "nicotinamide", "Vitamin B3", "niasiiniamidi", "niasiinamidi", "Niacinamid"])(
    "warns about Niacinamide when the list says %s",
    (entry) => {
      const r = analyze(cream, "custom", [entry]);
      expect(r.ownAllergens.map((i) => i.match?.name)).toEqual(["Niacinamide"]);
      expect(r.level).toBe("bad");
    }
  );

  it("suggests the right name instead of guessing", () => {
    const { info, suggestions } = lookupOwnAllergen("niacimidin");
    expect(info).toBeUndefined();
    expect(suggestions).toContain("Niacinamide");
  });

  it("finds an unknown ingredient by the text itself", () => {
    const r = analyze("Aqua, Tuntematon Aine", "custom", ["tuntematon aine"]);
    expect(r.ownAllergens).toHaveLength(1);
  });

  it("keeps the other risks of the ingredient", () => {
    const r = analyze("Aqua, Retinol", "pregnancy", ["retinoli"]);
    expect(profileVerdict("pregnancy", r)?.text).toContain("Retinol");
  });

  it("does not warn about fatty alcohols when the allergen is alcohol", () => {
    expect(analyze("Aqua, Cetyl Alcohol", "custom", ["alcohol"]).ownAllergens).toEqual([]);
  });

  it("knows every ingredient that has a Finnish name", () => {
    for (const [name, finnish] of Object.entries(FINNISH_NAMES)) {
      for (const f of finnish) expect(lookupOwnAllergen(f).info?.name, f).toBe(name);
    }
  });
});

describe("profile verdicts", () => {
  const retinolSerum = "Aqua, Glycerin, Retinol, Squalane, Tocopherol, Niacinamide, Panthenol";

  it("never calls a retinol product good during pregnancy", () => {
    const r = analyze(retinolSerum, "pregnancy");
    expect(r.level).not.toBe("good");
    expect(profileVerdict("pregnancy", r)?.text).toContain("Retinol");
  });

  it("names the animal ingredient in the vegan profile", () => {
    const r = analyze("Ricinus Communis Seed Oil, Cera Alba, Tocopherol, Glycerin", "vegan");
    expect(r.level).not.toBe("good");
    expect(profileVerdict("vegan", r)?.text).toContain("Beeswax");
  });

  it("mentions unknown ingredients when nothing was found", () => {
    const r = analyze("Aqua, Glycerin, Tuntematon Aine", "vegan");
    expect(profileVerdict("vegan", r)).toMatchObject({ icon: "❔" });
  });
});
