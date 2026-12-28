/**
 * Mittaa, kuinka suuren osan oikeiden tuotteiden ainesosista sovellus tuntee.
 *
 * Tuotteet haetaan Open Beauty Facts -palvelusta kahdessa erässä. Puuttuvia
 * aineita lisättiin kehityserän perusteella, joten luotettava tulos on
 * testierän luku: sen tuotteita ei katsottu aineita valittaessa.
 *
 * Käyttö: npx vite-node scripts/measure_coverage.ts [--cache KANSIO]
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { COMMON } from "../src/data/cosing/common";
import { loadInventory } from "../src/data/inventory";
import { DEFAULT_FILTERS } from "../src/store/usePreferences";
import { analyzeIngredients } from "../src/utils/analyzeIngredients";

const SAMPLES = {
  kehitys: ["cream", "shampoo", "serum", "la roche posay", "vichy", "the ordinary", "cosrx", "garnier", "loreal",
    "lumene", "sun spf", "conditioner", "body lotion", "toner", "cleanser", "eucerin"],
  testi: ["mascara", "hand cream", "deodorant", "shaving", "baby", "nuxe", "avene", "isana", "balea", "dove",
    "hair mask", "lip balm", "missha", "innisfree", "weleda"],
};

interface Product {
  code: string;
  ingredients_text?: string;
}

const cacheArg = process.argv.indexOf("--cache");
const cache = cacheArg > 0 ? process.argv[cacheArg + 1] : "data-raw/obf";
mkdirSync(cache, { recursive: true });

async function search(term: string): Promise<Product[]> {
  const file = join(cache, `${term.replace(/ /g, "_")}.json`);
  if (!existsSync(file)) {
    const query = new URLSearchParams({
      search_terms: term, search_simple: "1", action: "process", json: "1", page_size: "60",
      fields: "code,ingredients_text",
    });
    const res = await fetch(`https://world.openbeautyfacts.org/cgi/search.pl?${query}`);
    if (!res.ok) throw new Error(`${term}: ${res.status}`);
    writeFileSync(file, await res.text());
  }
  return JSON.parse(readFileSync(file, "utf8")).products;
}

const inventory = await loadInventory();
const added = new Set(COMMON.map((i) => i.name));
const seen = new Set<string>();
const percent = (part: number, all: number) => `${((100 * part) / all).toFixed(1)} %`;

for (const [sample, terms] of Object.entries(SAMPLES)) {
  const products: Product[] = [];
  for (const term of terms) {
    for (const p of await search(term)) {
      if (!p.ingredients_text || seen.has(p.code)) continue;
      seen.add(p.code);
      products.push(p);
    }
  }

  let total = 0;
  let before = 0;
  let assessed = 0;
  let recognised = 0;
  const missing = new Map<string, number>();
  for (const p of products) {
    const own = analyzeIngredients(p.ingredients_text!, DEFAULT_FILTERS);
    const all = analyzeIngredients(p.ingredients_text!, DEFAULT_FILTERS, [], inventory);
    total += all.ingredients.length;
    before += own.ingredients.filter((i) => i.match && !added.has(i.match.name)).length;
    assessed += all.assessed;
    recognised += all.recognised;
    for (const i of all.ingredients) {
      if (!i.match) missing.set(i.raw.toLowerCase(), (missing.get(i.raw.toLowerCase()) ?? 0) + 1);
    }
  }

  console.log(`\n${sample}: ${products.length} tuotetta, ${total} ainesosamerkintää`);
  console.log(`  tunnistettu ennen     ${percent(before, total)}`);
  console.log(`  arvioitu nyt          ${percent(assessed, total)}`);
  console.log(`  tunnistettu nyt       ${percent(recognised, total)}`);
  const top = [...missing].sort((a, b) => b[1] - a[1]).slice(0, 25);
  console.log(`  yleisimmät puuttuvat: ${top.map(([n, c]) => `${n} (${c})`).join(", ")}`);
}
