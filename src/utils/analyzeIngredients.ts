import Fuse from "fuse.js";
import { INGREDIENT_DB, IngredientInfo, Severity, Benefit } from "@/data/ingredients";
import { COSING_DB } from "@/data/cosing";

export interface AnalyzedIngredient {
  raw: string;
  match?: IngredientInfo;
  /**
   * True when the match was found via fuzzy search rather than an exact/
   * substring hit. Signals that an OCR typo was silently corrected, so the
   * UI can show a subtle indicator (e.g. "~Glycerin" instead of "Glycerm").
   */
  fuzzyMatched?: boolean;
}

export interface AnalysisResult {
  ingredients: AnalyzedIngredient[];
  findings: AnalyzedIngredient[];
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
  // Normalise line endings so \r\n (Windows clipboard) splits correctly.
  const normalised = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  // Strip parenthetical sub-entries (e.g. "(AQUA)", "(CI 77499)", "(CERA ALBA)").
  // Important: do this BEFORE splitting so delimiters inside parens don't fragment names.
  const stripped = normalised.replace(/\(.*?\)/g, "");

  // Primary delimiters: comma, semicolon, newline, bullet, middle dot, period.
  // Period is explicitly included because many labels (e.g. EU cosmetics) use
  // "INGREDIENT1. INGREDIENT2." format. Slash covers bilingual labels like "AQUA/WATER".
  const PRIMARY = /[,;.\n•·•/]/;

  const parts = stripped
    .split(PRIMARY)
    .map((s) => s.trim())
    .filter((s) => s.length > 1 && s.length < 120);

  return parts;
}

function normalize(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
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

/**
 * Flat list of { term, info } pairs used by the Fuse.js fuzzy index.
 * Expanding aliases into individual entries gives Fuse.js a direct
 * string to score against rather than a nested array.
 */
interface FuseItem {
  term: string;
  info: IngredientInfo;
}

const FUSE_ITEMS: FuseItem[] = MERGED_DB.flatMap((ing) => [
  { term: ing.name, info: ing },
  ...(ing.aliases ?? []).map((a) => ({ term: a, info: ing })),
]);

/**
 * Fuse.js index for fuzzy OCR correction (level 3 fallback).
 *
 * Threshold 0.38 means we accept matches with up to ~38% "fuzziness"
 * — enough to catch single-character OCR mistakes ("Glycerm" → "Glycerin")
 * while still rejecting unrelated words. ignoreLocation lets the match
 * appear anywhere in the string (important for long INCI names).
 */
const FUSE_INDEX = new Fuse(FUSE_ITEMS, {
  keys: ["term"],
  includeScore: true,
  threshold: 0.38,
  minMatchCharLength: 4,
  ignoreLocation: true,
  distance: 200,
});

/**
 * Three-level ingredient lookup:
 *   1. O(1) exact name / alias match via NAME_INDEX
 *   2. Substring fallback (handles "Aqua/Water" or trailing punctuation)
 *   3. Fuse.js fuzzy match — catches OCR typos (min 4 chars to avoid noise)
 *
 * Returns both the matched IngredientInfo and a flag indicating whether a
 * fuzzy correction was applied (so the UI can display a subtle indicator).
 */
function findMatch(token: string): { info: IngredientInfo; fuzzy: boolean } | undefined {
  const n = normalize(token);
  if (!n) return;

  // 1. Exact name / alias match (fast path)
  const exact = NAME_INDEX.get(n);
  if (exact) return { info: exact, fuzzy: false };

  // 2. Substring fallback — handles cases like "Aqua/Water" where the
  //    raw token contains the canonical INCI name plus extra noise.
  for (const ing of MERGED_DB) {
    const cn = normalize(ing.name);
    if (cn && n.includes(cn)) return { info: ing, fuzzy: false };
    if (ing.aliases) {
      for (const a of ing.aliases) {
        const an = normalize(a);
        if (an && n.includes(an)) return { info: ing, fuzzy: false };
      }
    }
  }

  // 3. Fuzzy fallback — Fuse.js corrects OCR typos.
  //    Only attempt for tokens ≥ 4 chars to avoid spurious single-word matches.
  if (token.length >= 4) {
    const results = FUSE_INDEX.search(token, { limit: 1 });
    if (results.length > 0 && (results[0].score ?? 1) < 0.38) {
      return { info: results[0].item.info, fuzzy: true };
    }
  }

  return undefined;
}

export function analyzeIngredients(
  text: string,
  activeFilters: Record<Severity, boolean>,
  customAllergens: string[] = []
): AnalysisResult {
  const tokens = tokenizeInci(text);

  // Normalised custom allergen list for fast substring matching.
  const normalizedCustom = customAllergens.map((a) => normalize(a)).filter(Boolean);

  // Map each token through the three-level lookup.
  // Custom allergens are checked first so user-defined overrides always win.
  // fuzzyMatched is propagated to the ingredient so the UI can flag corrections.
  const ingredients: AnalyzedIngredient[] = tokens.map((raw) => {
    const n = normalize(raw);

    // 0. Custom allergen match — user-defined list takes priority.
    if (normalizedCustom.length > 0 && normalizedCustom.some((ca) => n.includes(ca) || ca.includes(n))) {
      const customMatch: IngredientInfo = {
        name: raw,
        categories: ["allergen"],
        weight: 8,
        description: "Oma allergeeni — lisätty omissa asetuksissa.",
      };
      return { raw, match: customMatch, fuzzyMatched: false };
    }

    const result = findMatch(raw);
    if (!result) return { raw };
    return { raw, match: result.info, fuzzyMatched: result.fuzzy };
  });

  const findings = ingredients.filter(
    (i) => i.match && i.match.weight > 0 && i.match.categories.some((c) => activeFilters[c])
  );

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
    if (!item.match || item.match.weight === 0) return sum;
    if (!item.match.categories.some((c) => activeFilters[c])) return sum;
    const positionFactor = 0.5 + 0.5 * (1 - idx / Math.max(total - 1, 1));
    return sum + item.match.weight * positionFactor;
  }, 0);

  // Benefit bonus: reward products that deliver real value (max +15 points).
  // Each distinct benefit type contributes +3 points.
  const benefitBonus = Math.min(15, benefitMap.size * 3);

  const score = Math.max(0, Math.min(100, Math.round(100 - deduction * 3 + benefitBonus)));
  const level: AnalysisResult["level"] = score >= 80 ? "good" : score >= 55 ? "ok" : "bad";

  return { ingredients, findings, byCategory, score, level, benefits };
}
