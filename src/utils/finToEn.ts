// INCI Analyzer - Finnish to English query translator
// Converts Finnish search terms to English for Open Beauty Facts queries

const FIN_TO_EN: Record<string, string> = {
  kosteusvoide: "moisturizer",
  kasvovoide: "face cream",
  seerumi: "serum",
  silmänympärysvoide: "eye cream",
  aurinkosuoja: "sunscreen",
  puhdistustuote: "cleanser",
  kasvonaamio: "face mask",
  shampoo: "shampoo",
  hoitoaine: "conditioner",
  meikkivoide: "foundation",
  huulipuna: "lipstick",
  ripsiväri: "mascara",
  deodorantti: "deodorant",
  kehonvoide: "body lotion",
  herkkä: "sensitive",
  rasvoittuva: "oily",
  kuiva: "dry",
  ikääntyvä: "anti-aging",
  vegaani: "vegan",
  kynsilakka: "nail polish",
  luomiväri: "eyeshadow",
  meikkipohja: "makeup base",
  päivävoide: "day cream",
  yövoide: "night cream",
  kasvovesi: "toner",
};

/**
 * Translates a Finnish query containing product-related terms into English.
 * Splits the query by spaces, maps each known Finnish word to English,
 * and joins them back. Unknown words are passed through unchanged.
 *
 * @param query - Finnish search query, e.g. "kosteusvoide herkkä iho"
 * @returns Translated query, e.g. "moisturizer sensitive iho"
 */
export function translateQuery(query: string): string {
  const words = query.toLowerCase().trim().split(/\s+/);
  const translated = words.map((word) => FIN_TO_EN[word] ?? word);
  return translated.join(" ");
}