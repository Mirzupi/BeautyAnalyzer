// INCI Analyzer - Analysis Engine
// Tokenizes INCI text, matches ingredients, and scores products
// All comments in English, labels in Finnish for user-facing strings

import Fuse from "fuse.js";
import {
  INGREDIENT_DB,
  NAME_INDEX,
  type IngredientInfo,
  type Severity,
  type Benefit,
} from "../data/ingredients";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface FindMatchResult {
  info: IngredientInfo;
  fuzzy: boolean; // true if found via Tier 3 (fuzzy search)
}

export interface AnalysisResult {
  score: number;
  level: "good" | "ok" | "bad";
  total: number;
  found: number;
  unknown: number;
  items: {
    token: string;
    match?: {
      info: IngredientInfo;
      fuzzy: boolean;
    };
    position: number;
  }[];
  flaggedCount: number;
  benefitCount: number;
  benefits: Array<{ benefit: Benefit; count: number }>;
}

// ─── MERGED_DB: Flat list of all ingredient names + aliases for Tier 2 ─────

const MERGED_DB: Array<{ name: string; info: IngredientInfo }> = (() => {
  const items: Array<{ name: string; info: IngredientInfo }> = [];
  for (const ing of INGREDIENT_DB) {
    items.push({ name: ing.name.toLowerCase(), info: ing });
    if (ing.aliases) {
      for (const alias of ing.aliases) {
        items.push({ name: alias.toLowerCase(), info: ing });
      }
    }
  }
  return items;
})();

// ─── FUSE_ANALYSIS: Fuse.js instance with settings for Tier 3 fuzzy search ──

const FUSE_ANALYSIS = new Fuse(
  MERGED_DB.map((item) => ({ term: item.name, info: item.info })),
  {
    keys: ["term"],
    includeScore: true,
    threshold: 0.4,
    minMatchCharLength: 4,
    ignoreLocation: true,
    distance: 200,
  }
);

// ─── Helper: Normalize ingredient name for lookup ──────────────────────────

function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

// ─── 1. tokenizeInci ────────────────────────────────────────────────────────

/**
 * Splits an INCI string into individual ingredient tokens.
 * - Removes line breaks (CRLF, CR -> LF)
 * - Strips parenthetical annotations like (AQUA)
 * - Splits on commas, semicolons, periods, newlines, bullet points, and slashes
 * - Trims and filters out empty / too-short / too-long tokens
 */
export function tokenizeInci(text: string): string[] {
  const normalised = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const stripped = normalised.replace(/\(.*?\)/g, ""); // remove (AQUA) etc.
  const PRIMARY = /[,;.\n•·/]/;
  return stripped
    .split(PRIMARY)
    .map((s) => s.trim())
    .filter((s) => s.length > 1 && s.length < 120);
}

// ─── 2. findMatch ────────────────────────────────────────────────────────────

/**
 * Three-tier ingredient matching:
 *   Tier 1: O(1) exact lookup via NAME_INDEX (normalized name + aliases)
 *   Tier 2: Substring check — does a known ingredient name appear in the token?
 *   Tier 3: Fuse.js fuzzy search (threshold 0.4, minMatchCharLength 4)
 *
 * @param token - A single ingredient token from tokenizeInci
 * @param _activeFilters - Set of Severity categories to consider (reserved for future use in filtering)
 * @returns FindMatchResult if found, undefined otherwise
 */
export function findMatch(
  token: string,
  _activeFilters?: Set<Severity>
): FindMatchResult | undefined {
  const normalized = normalizeName(token);

  // ── Tier 1: O(1) exact lookup from NAME_INDEX ──
  const exact = NAME_INDEX.get(normalized);
  if (exact) {
    return { info: exact, fuzzy: false };
  }

  // ── Tier 2: Substring match from MERGED_DB ──
  // Check if any known ingredient name is contained within the token
  for (const entry of MERGED_DB) {
    if (normalized.includes(entry.name) || entry.name.includes(normalized)) {
      // Prefer the longer, more specific match
      if (normalized.includes(entry.name) && entry.name.length > 3) {
        return { info: entry.info, fuzzy: false };
      }
    }
  }

  // ── Tier 3: Fuse.js fuzzy search ──
  const results = FUSE_ANALYSIS.search(normalized);
  if (results.length > 0 && results[0].score !== undefined && results[0].score! < 0.4) {
    return { info: results[0].item.info, fuzzy: true };
  }

  return undefined;
}

// ─── 3. analyzeIngredients ─────────────────────────────────────────────────

/**
 * Full analysis of an INCI ingredient list.
 *
 * Scoring:
 *   - Deduction: weighted by ingredient position (earlier = higher penalty)
 *     and ingredient weight (0-10 risk score)
 *   - Bonus: +3 per unique benefit category (max +15)
 *   - Final score: 0-100 scale
 *
 * @param inciText - Raw INCI ingredient list text
 * @param activeFilters - Set of Severity categories to flag (default: all except "note")
 * @returns AnalysisResult with score, level, and detailed item breakdown
 */
export function analyzeIngredients(
  inciText: string,
  activeFilters?: Set<Severity>
): AnalysisResult {
  // Default filter: all severity categories except "note"
  const filters =
    activeFilters ??
    new Set<Severity>([
      "harmful",
      "allergen",
      "fragrance",
      "alcohol",
      "silicone",
      "comedogenic",
      "animal",
      "pregnancy",
    ]);

  // Tokenize
  const tokens = tokenizeInci(inciText);
  const total = tokens.length;

  // Match each token
  const items: AnalysisResult["items"] = [];
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const match = findMatch(token, filters);
    items.push({
      token,
      match: match
        ? { info: match.info, fuzzy: match.fuzzy }
        : undefined,
      position: i + 1,
    });
  }

  // Count found vs unknown
  const found = items.filter((item) => item.match).length;
  const unknown = total - found;

  // Count flagged items (whose categories intersect with activeFilters)
  const flaggedCount = items.filter((item) => {
    if (!item.match) return false;
    return item.match.info.categories.some((cat) => filters.has(cat));
  }).length;

  // Collect benefits
  const benefitMap = new Map<Benefit, number>();
  for (const item of items) {
    if (item.match?.info.benefits) {
      for (const benefit of item.match.info.benefits) {
        benefitMap.set(benefit, (benefitMap.get(benefit) || 0) + 1);
      }
    }
  }

  const benefitCount = benefitMap.size;
  const benefits: AnalysisResult["benefits"] = Array.from(
    benefitMap.entries()
  ).map(([benefit, count]) => ({ benefit, count }));

  // ── Scoring ──

  // Deduction: weighted by position (earlier = higher weight) and ingredient weight
  const deduction = items.reduce((sum, item, idx) => {
    if (!item.match || item.match.info.weight === 0) return sum;
    const positionFactor =
      0.5 + 0.5 * (1 - idx / Math.max(total - 1, 1));
    return sum + item.match.info.weight * positionFactor;
  }, 0);

  // Benefit bonus: +3 per unique benefit category, max +15
  const benefitBonus = Math.min(15, benefitMap.size * 3);

  // Final score: 0-100
  const score = Math.max(
    0,
    Math.min(100, Math.round(100 - deduction * 3 + benefitBonus))
  );

  // Level determination
  const level: "good" | "ok" | "bad" =
    score >= 80 ? "good" : score >= 55 ? "ok" : "bad";

  return {
    score,
    level,
    total,
    found,
    unknown,
    items,
    flaggedCount,
    benefitCount,
    benefits,
  };
}