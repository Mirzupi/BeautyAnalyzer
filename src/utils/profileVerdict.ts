import type { Severity } from "@/data/ingredients";
import type { AnalysisResult } from "./analyzeIngredients";

export interface Verdict {
  id: string;
  icon: string;
  text: string;
}

interface Rule {
  /** Categories this profile cares about. */
  categories: Severity[];
  found: { icon: string; text: string };
  clear: string;
}

const RULES: Record<string, Rule> = {
  sensitive: {
    categories: ["allergen", "fragrance", "alcohol"],
    found: { icon: "⚠️", text: "Herkälle iholle huomioitavaa" },
    clear: "Ei tunnettuja allergeeneja, hajusteita tai kuivattavia alkoholeja",
  },
  pregnancy: {
    categories: ["pregnancy"],
    found: { icon: "❌", text: "Raskauden aikana vältettävää tai rajoitettavaa" },
    clear: "Ei tietokannan raskausriskiaineita. Varmista tarvittaessa neuvolasta",
  },
  vegan: {
    categories: ["animal"],
    found: { icon: "❌", text: "Eläinperäistä" },
    clear: "Ei tunnettuja eläinperäisiä ainesosia",
  },
  acne: {
    categories: ["comedogenic"],
    found: { icon: "⚠️", text: "Voi tukkia ihohuokosia" },
    clear: "Ei tunnettuja komedogeenisia ainesosia",
  },
};

/**
 * One-line answer for a profile. It is based on the ingredients themselves
 * and never on the score: a high score can hide a single ingredient that
 * rules the product out, such as retinol during pregnancy.
 */
export function profileVerdict(id: string, result: AnalysisResult): Verdict | undefined {
  const rule = RULES[id];
  if (!rule) return;

  const names = result.ingredients
    .filter((i) => i.match?.categories.some((c) => rule.categories.includes(c)))
    .map((i) => (i.partialMatched ? i.raw : i.match!.name));

  if (names.length > 0) {
    const unique = Array.from(new Set(names));
    return { id, icon: rule.found.icon, text: `${rule.found.text}: ${unique.join(", ")}` };
  }

  const unknown = result.ingredients.length - result.recognised;
  return unknown > 0
    ? { id, icon: "❔", text: `${rule.clear} (${unknown} jäi tunnistamatta)` }
    : { id, icon: "✅", text: rule.clear };
}
