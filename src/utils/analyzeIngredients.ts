import { INGREDIENT_DB, IngredientInfo, Severity, Benefit } from "@/data/ingredients";
import { COSING_DB } from "@/data/cosing";
import { FINNISH_NAMES } from "@/data/finnishNames";
import { Inventory, inventoryKey } from "@/data/inventory";

export interface AnalyzedIngredient {
  raw: string;
  match?: IngredientInfo;
  /**
   * True when the match was found via fuzzy search rather than an exact/
   * substring hit. Signals that an OCR typo was silently corrected, so the
   * UI can show a subtle indicator (e.g. "~Glycerin" instead of "Glycerm").
   */
  fuzzyMatched?: boolean;
  /**
   * True when only part of the token is a known name, e.g. "Hydrolyzed
   * Collagen" → Collagen. The UI keeps the original name as the heading.
   */
  partialMatched?: boolean;
  /** The entry on the user's own allergen list that this token matches. */
  custom?: string;
}

export interface AnalysisResult {
  ingredients: AnalyzedIngredient[];
  /** How many of the ingredients were found in the database or the EU lists. */
  recognised: number;
  /** How many of them have been assessed; the score is based on these. */
  assessed: number;
  findings: AnalyzedIngredient[];
  /** Ingredients on the user's own allergen list. */
  ownAllergens: AnalyzedIngredient[];
  byCategory: Record<Severity, AnalyzedIngredient[]>;
  score: number;
  level: "good" | "ok" | "bad";
  /**
   * Aggregated positive benefits across all matched ingredients, ordered by
   * how many ingredients contribute (descending). Useful for surfacing
   * features like "this product contains UV protection" in the summary.
   */
  benefits: Array<{ benefit: Benefit; sources: AnalyzedIngredient[] }>;
}

export function tokenizeInci(text: string): string[] {
  return (
    text
      // Windows and old Mac line endings
      .replace(/\r\n?/g, "\n")
      // Product names and marketing text often precede the list itself. The
      // lookahead keeps the text when no list follows the label.
      .replace(/^[\s\S]*?\b(ingr[eé]dients?|ainesosat|inci)\s*:(?=[^,]*,)/i, "")
      // Parenthetical sub-entries such as "(AQUA)" or "(CI 77499)". Removed
      // before splitting so that commas inside them don't fragment names.
      .replace(/\([^)]*\)/g, " ")
      // "[+/- CI 77491, CI 77492]" lists optional colourants
      .replace(/\[/g, ",")
      .replace(/\+\s*\/\s*-|[\]±*]/g, " ")
      // A comma or period between two digits belongs to the name
      // ("1,2-Hexanediol"). A slash is kept too: "Aqua/Water/Eau" is one
      // ingredient in three languages and is resolved in findMatch.
      .split(/[;\n•·]|,(?!\d)|(?<!\d),|\.(?!\d)/)
      .map((s) => s.replace(/\s+/g, " ").trim())
      .filter((s) => s.length > 1 && s.length < 120)
  );
}

/** Lower-case words separated by single spaces, without punctuation. */
function normalize(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Does `text` contain `phrase` as whole words? Both must be normalised. */
function containsPhrase(text: string, phrase: string) {
  return ` ${text} `.includes(` ${phrase} `);
}

/**
 * Build the combined lookup database once at module load.
 *
 * Order of preference:
 *   1. Curated `INGREDIENT_DB` (rich Finnish descriptions)
 *   2. CosIng-derived `COSING_DB` (broad coverage)
 *
 * Duplicates are deduplicated by normalised name; whichever appears first
 * wins. Since curated entries are spread first, they always win.
 */
const MERGED_DB: IngredientInfo[] = (() => {
  const seen = new Set<string>();
  const out: IngredientInfo[] = [];
  for (const entry of [...INGREDIENT_DB, ...COSING_DB]) {
    const key = normalize(entry.name);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(entry);
  }
  return out;
})();

/**
 * Index for fast O(1) exact-name and alias lookups. Falls back to
 * substring scanning only when no exact match is found, which is the
 * case for a small minority of tokens.
 */
const NAME_INDEX: Map<string, IngredientInfo> = (() => {
  const map = new Map<string, IngredientInfo>();
  for (const ing of MERGED_DB) {
    const k = normalize(ing.name);
    if (k && !map.has(k)) map.set(k, ing);
    if (ing.aliases) {
      for (const a of ing.aliases) {
        const ak = normalize(a);
        if (ak && !map.has(ak)) map.set(ak, ing);
      }
    }
  }
  return map;
})();

/** Names without spaces, for lists that write "Phenoxy-Ethanol" and the like. */
const COMPACT_INDEX: Map<string, IngredientInfo> = new Map(
  Array.from(NAME_INDEX.entries())
    .reverse()
    .map(([name, info]) => [name.replace(/ /g, ""), info])
);

/**
 * Names shorter than this are only matched exactly. Abbreviations such as
 * "MI", "TEA" or "SAP" would otherwise show up inside unrelated names.
 */
const MIN_PARTIAL_LENGTH = 6;

/** Known names that mean something else as part of a longer name. */
const EXACT_ONLY = new Set(["alcohol", "betaine"]);

/** Longest names first, so that the most specific one wins. */
const PARTIAL_NAMES = Array.from(NAME_INDEX.entries())
  .filter(([name]) => name.length >= MIN_PARTIAL_LENGTH && !EXACT_ONLY.has(name))
  .sort((a, b) => b[0].length - a[0].length);

/** Levenshtein distance between two short words. */
function editDistance(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(
        prev[j] + 1,
        row[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
    prev = row;
  }
  return prev[b.length];
}

/**
 * Number of typos between two names, or undefined when they are too far apart
 * to be the same ingredient. Words are compared pairwise: short words and
 * words with digits must be identical, because "Ceramide NP" and "Ceramide
 * AP" or "Steareth-2" and "Steareth-20" are different substances.
 */
function typoCount(token: string, name: string): number | undefined {
  const a = token.split(" ");
  const b = name.split(" ");
  if (a.length !== b.length) return;

  let total = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i]) continue;
    const length = Math.max(a[i].length, b[i].length);
    if (length < 6 || /\d/.test(a[i] + b[i])) return;
    const distance = editDistance(a[i], b[i]);
    if (distance > (length >= 8 ? 2 : 1)) return;
    total += distance;
  }
  return total <= 2 ? total : undefined;
}

type MatchKind = "exact" | "partial" | "fuzzy";
type Match = { info: IngredientInfo; kind: MatchKind };

/** Name on the EU lists. Parts of "A/B" count as synonyms, except in polymers. */
function findInInventory(token: string, inventory: Inventory): IngredientInfo | undefined {
  const whole = inventory.get(inventoryKey(token));
  if (whole || /polymer|ferment/i.test(token)) return whole;
  for (const part of token.split("/")) {
    const info = part.trim().length > 3 ? inventory.get(inventoryKey(part)) : undefined;
    if (info) return info;
  }
}

/**
 * Ingredient lookup, from the most to the least certain:
 *   1. exact name or alias, also for each part of "Aqua/Water/Eau" and
 *      regardless of hyphens and spaces ("Phenoxy-Ethanol")
 *   2. a known name as whole words inside the token
 *   3. a name on the EU lists, exactly
 *   4. a known name with one or two typos (OCR mistakes)
 *
 * A partial match that is a concern goes before the EU lists, which would
 * hide it: "Hydrolyzed Collagen" must keep the warning of Collagen.
 *
 * A wrong match is worse than no match, so anything less certain is left
 * unknown and shown as such.
 */
function searchMatch(token: string, inventory?: Inventory): Match | undefined {
  const n = normalize(token);
  if (!n) return;

  for (const candidate of [n, ...token.split("/").map(normalize)]) {
    const info = NAME_INDEX.get(candidate);
    if (info) return { info, kind: "exact" };
  }

  const compact = n.replace(/ /g, "");
  const joined = compact.length >= MIN_PARTIAL_LENGTH ? COMPACT_INDEX.get(compact) : undefined;
  if (joined) return { info: joined, kind: "exact" };

  const partial = PARTIAL_NAMES.find(([name]) => containsPhrase(n, name));
  const isConcern = partial?.[1].categories.some((c) => c !== "note");
  if (partial && isConcern) return { info: partial[1], kind: "partial" };

  const listed = inventory && findInInventory(token, inventory);
  if (listed) return { info: listed, kind: "exact" };

  if (partial) return { info: partial[1], kind: "partial" };

  let best: { info: IngredientInfo; typos: number } | undefined;
  for (const [name, info] of NAME_INDEX) {
    const typos = typoCount(n, name);
    if (typos !== undefined && (!best || typos < best.typos)) best = { info, typos };
  }
  return best && { info: best.info, kind: "fuzzy" };
}

/** Results for the tokens seen last. Products share most of their ingredients. */
const matchCache = new Map<string, Match | undefined>();
const MAX_CACHED_MATCHES = 5000;
let cachedInventory: Inventory | undefined;

function findMatch(token: string, inventory?: Inventory): Match | undefined {
  if (inventory !== cachedInventory || matchCache.size >= MAX_CACHED_MATCHES) {
    matchCache.clear();
    cachedInventory = inventory;
  }
  if (!matchCache.has(token)) matchCache.set(token, searchMatch(token, inventory));
  return matchCache.get(token);
}

/** Finnish names, normalised, with the ingredient they stand for. */
const FINNISH_INDEX: Map<string, IngredientInfo> = new Map(
  Object.entries(FINNISH_NAMES).flatMap(([name, finnish]) => {
    const info = NAME_INDEX.get(normalize(name));
    return info ? finnish.map((f) => [normalize(f), info] as const) : [];
  })
);

/** Below this similarity (0–1) a name is not worth suggesting. */
const MIN_SUGGESTION_SIMILARITY = 0.55;

export interface OwnAllergenLookup {
  /** The ingredient the entry stands for, when that is certain enough. */
  info?: IngredientInfo;
  /** Names the user may have meant, when the entry was not recognised. */
  suggestions: string[];
}

/**
 * What an entry on the user's own allergen list means. The user can type an
 * INCI name, an alias or a Finnish name, with a typo or two. Anything less
 * certain only yields suggestions: the user has to know what is searched for.
 */
export function lookupOwnAllergen(entry: string, inventory?: Inventory): OwnAllergenLookup {
  const n = normalize(entry);
  if (!n) return { suggestions: [] };

  const finnish = FINNISH_INDEX.get(n);
  if (finnish) return { info: finnish, suggestions: [] };

  const found = findMatch(entry, inventory);
  if (found && found.kind !== "partial") return { info: found.info, suggestions: [] };

  for (const [name, info] of FINNISH_INDEX) {
    if (typoCount(n, name) !== undefined) return { info, suggestions: [] };
  }

  const similarity = new Map<string, number>();
  if (found) similarity.set(found.info.name, 1);
  for (const [name, info] of [...NAME_INDEX, ...FINNISH_INDEX]) {
    const s = 1 - editDistance(n, name) / Math.max(n.length, name.length);
    if (s >= MIN_SUGGESTION_SIMILARITY && s > (similarity.get(info.name) ?? 0)) {
      similarity.set(info.name, s);
    }
  }
  const suggestions = Array.from(similarity.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name]) => name);
  return { suggestions };
}

/** Name to show: the label's own wording unless the match says it better. */
export const displayName = ({ raw, match, partialMatched }: AnalyzedIngredient) =>
  match && !partialMatched && !match.unassessed ? match.name : raw;

/**
 * Categories that rule a product out for the user instead of just lowering
 * its score. With one of these present the level can't be "good".
 */
const EXCLUDING: Severity[] = ["pregnancy", "animal"];
const MAX_SCORE_WHEN_EXCLUDED = 79;

/** The user's own allergen always puts the product on the "bad" level. */
const MAX_SCORE_WITH_OWN_ALLERGEN = 54;
const OWN_ALLERGEN_WEIGHT = 8;

export function analyzeIngredients(
  text: string,
  activeFilters: Record<Severity, boolean>,
  customAllergens: string[] = [],
  inventory?: Inventory
): AnalysisResult {
  const tokens = tokenizeInci(text);

  const own = customAllergens
    .map((entry) => ({ entry, text: normalize(entry), info: lookupOwnAllergen(entry, inventory).info }))
    .filter((o) => o.text);

  // Map each token through the three-level lookup.
  // The user's own allergens are found both by the text they typed and by the
  // ingredient it stands for, so "niasiiniamidi" also finds "Niacinamide".
  // fuzzyMatched is propagated to the ingredient so the UI can flag corrections.
  const ingredients: AnalyzedIngredient[] = tokens.map((raw) => {
    const n = normalize(raw);

    const result = findMatch(raw, inventory);

    const hit = own.find(
      (o) =>
        (o.info && o.info === result?.info) ||
        (EXACT_ONLY.has(o.text) ? n === o.text : containsPhrase(n, o.text))
    );
    if (hit) {
      // Keep what is known about the ingredient: an own allergen can also be
      // a pregnancy risk or of animal origin.
      const known = result?.info;
      const categories = (known?.categories ?? []).filter((c) => c !== "allergen" && c !== "note");
      return {
        raw,
        custom: hit.entry,
        match: {
          ...known,
          name: result && result.kind !== "partial" && !known.unassessed ? result.info.name : raw,
          categories: ["allergen", ...categories],
          weight: Math.max(OWN_ALLERGEN_WEIGHT, known?.weight ?? 0),
          description: `Oma allergeenisi. ${known?.description ?? "Lisätty omissa asetuksissa."}`,
        },
      };
    }

    if (!result) return { raw };
    return {
      raw,
      match: result.info,
      fuzzyMatched: result.kind === "fuzzy",
      partialMatched: result.kind === "partial",
    };
  });

  // The user's own allergens count whatever profile is active.
  const isFinding = (i: AnalyzedIngredient) =>
    !!i.match &&
    i.match.weight > 0 &&
    (i.custom || i.match.categories.some((c) => activeFilters[c]));

  const findings = ingredients.filter(isFinding);
  const ownAllergens = ingredients.filter((i) => i.custom);
  const recognised = ingredients.filter((i) => i.match).length;
  const assessed = ingredients.filter((i) => i.match && !i.match.unassessed).length;

  const byCategory = {} as Record<Severity, AnalyzedIngredient[]>;
  (Object.keys(activeFilters) as Severity[]).forEach((k) => (byCategory[k] = []));
  for (const item of ingredients) {
    if (!item.match) continue;
    for (const c of item.match.categories) {
      if (activeFilters[c]) byCategory[c].push(item);
    }
  }

  // Aggregate positive benefits — each tracked benefit collects every
  // ingredient that provides it, so the UI can show e.g. "☀️ UV-suoja
  // (Zinc Oxide, Avobenzone)".
  const benefitMap = new Map<Benefit, AnalyzedIngredient[]>();
  for (const item of ingredients) {
    if (!item.match?.benefits) continue;
    for (const b of item.match.benefits) {
      const list = benefitMap.get(b) ?? [];
      list.push(item);
      benefitMap.set(b, list);
    }
  }
  const benefits = Array.from(benefitMap.entries())
    .map(([benefit, sources]) => ({ benefit, sources }))
    .sort((a, b) => b.sources.length - a.sources.length);

  // Position-weighted deduction: ingredients listed first in an INCI list
  // appear in the highest concentration, so they contribute more to the score.
  // positionFactor scales from 1.0 (index 0) down to 0.5 (last ingredient).
  const total = ingredients.length;
  const deduction = ingredients.reduce((sum, item, idx) => {
    if (!isFinding(item)) return sum;
    const positionFactor = 0.5 + 0.5 * (1 - idx / Math.max(total - 1, 1));
    return sum + item.match.weight * positionFactor;
  }, 0);

  // Benefit bonus: reward products that deliver real value (max +15 points).
  // Each distinct benefit type contributes +3 points.
  const benefitBonus = Math.min(15, benefitMap.size * 3);

  const excluded = findings.some((i) =>
    i.match!.categories.some((c) => EXCLUDING.includes(c) && activeFilters[c])
  );
  const maxScore =
    ownAllergens.length > 0
      ? MAX_SCORE_WITH_OWN_ALLERGEN
      : excluded
      ? MAX_SCORE_WHEN_EXCLUDED
      : 100;
  const score = Math.max(0, Math.min(maxScore, Math.round(100 - deduction * 3 + benefitBonus)));
  const level: AnalysisResult["level"] = score >= 80 ? "good" : score >= 55 ? "ok" : "bad";

  return { ingredients, recognised, assessed, findings, ownAllergens, byCategory, score, level, benefits };
}
