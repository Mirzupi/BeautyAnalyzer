import { describe, it, expect } from "vitest";
import { analyzeIngredients, tokenizeInci } from "./analyzeIngredients";
import { profileVerdict } from "./profileVerdict";
import { mergeProfileEffects } from "@/store/useProfiles";

const analyze = (text: string, profile = "custom", own: string[] = []) =>
  analyzeIngredients(text, mergeProfileEffects([profile]).filters, own);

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
    "Melaleuca Alternifolia Leaf Oil",
    "Caramel",
    "Ceramide AS",
    "Steareth-21",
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
