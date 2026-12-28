import { Severity } from "@/data/ingredients";
import { translateFinnishToEnglish } from "./finToEn";

export interface ParsedQuery {
  brand?: string;
  keywords: string[];
  attributes: Partial<Record<Severity | "vegan", boolean>>;
  suggestedProfile?: string;
  /**
   * Query string ready for the OBF API: attribute keywords stripped and
   * remaining Finnish cosmetic terms translated to English. Falls back to
   * the original input if the cleaned/translated string would be empty.
   */
  searchQuery: string;
}

const ATTR_MAP: Array<{ keys: string[]; attr: Severity | "vegan" }> = [
  { keys: ["hajusteeton", "fragrance free", "fragrance-free", "unscented", "no perfume", "parfumvapaa"], attr: "fragrance" },
  { keys: ["alkoholiton", "alcohol free", "alcohol-free"], attr: "alcohol" },
  { keys: ["silikoniton", "silicone free", "silicone-free"], attr: "silicone" },
  { keys: ["vegaani", "vegan"], attr: "vegan" },
  { keys: ["akne", "acne", "non-comedogenic", "non comedogenic", "ei-komedogeeninen"], attr: "comedogenic" },
  { keys: ["raskaus", "pregnancy", "pregnancy safe", "raskausturvallinen"], attr: "pregnancy" },
  { keys: ["herkk", "sensitive"], attr: "allergen" },
];

export function parseSmartSearch(input: string): ParsedQuery {
  const lower = " " + input.toLowerCase() + " ";
  const attributes: ParsedQuery["attributes"] = {};
  let cleaned = lower;

  for (const { keys, attr } of ATTR_MAP) {
    for (const k of keys) {
      if (lower.includes(k)) {
        attributes[attr] = true;
        cleaned = cleaned.split(k).join(" ");
      }
    }
  }

  const tokens = cleaned.split(/\s+/).filter((t) => t.length > 1);
  const keywords = tokens;

  let suggestedProfile: string | undefined;
  if (attributes.pregnancy) suggestedProfile = "Raskaus";
  else if (attributes.vegan) suggestedProfile = "Vegaani";
  else if (attributes.comedogenic) suggestedProfile = "Akne";
  else if (attributes.allergen || attributes.fragrance) suggestedProfile = "Herkkä iho";

  // Build an English-translated query for the OBF API. If the user removed
  // all keywords (only attributes were typed, e.g. "hajusteeton"), fall back
  // to the original input so OBF still gets something to search on.
  const translated = translateFinnishToEnglish(keywords.join(" "));
  const searchQuery = translated.trim() || input.trim();

  return { keywords, attributes, suggestedProfile, searchQuery };
}
