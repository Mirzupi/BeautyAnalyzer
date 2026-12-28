import type { IngredientInfo } from "@/data/ingredients";

/**
 * Active ingredients: UV filters, vitamins, peptides, acids.
 *
 * Risk flags reflect EU regulatory status (Annex VI for sunscreens).
 * Pregnancy flags follow conservative dermatological guidance.
 */
export const ACTIVES: IngredientInfo[] = [
  // --- UV filters (EU Annex VI) ---
  { name: "Butyl Methoxydibenzoylmethane", aliases: ["avobenzone"], categories: ["note"], weight: 0, description: "UVA-suoja, EU-sallittu.", benefits: ["uv-protection"] },
  { name: "Octocrylene", categories: ["allergen"], weight: 3, description: "UV-suoja, lisäaine, voi muuntua bentsofenoniksi vanhentuessa.", benefits: ["uv-protection"] },
  { name: "Homosalate", categories: ["harmful"], weight: 5, description: "UV-suoja, EU rajoittaa pitoisuuksia hormonihäirintäriskin vuoksi.", benefits: ["uv-protection"] },
  { name: "Ethylhexyl Salicylate", aliases: ["octisalate"], categories: ["note"], weight: 1, description: "UVB-suoja.", benefits: ["uv-protection"] },
  { name: "Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine", aliases: ["tinosorb s"], categories: ["note"], weight: 0, description: "Laajakirjoinen UV-suoja, vakaa.", benefits: ["uv-protection"] },
  { name: "Methylene Bis-Benzotriazolyl Tetramethylbutylphenol", aliases: ["tinosorb m"], categories: ["note"], weight: 0, description: "Laajakirjoinen UV-suoja, mineraalimainen.", benefits: ["uv-protection"] },
  { name: "Drometrizole Trisiloxane", aliases: ["mexoryl xl"], categories: ["note"], weight: 0, description: "L'Oréalin UVA-suoja.", benefits: ["uv-protection"] },
  { name: "Terephthalylidene Dicamphor Sulfonic Acid", aliases: ["mexoryl sx", "ecamsule"], categories: ["note"], weight: 0, description: "L'Oréalin UVA-suoja.", benefits: ["uv-protection"] },
  { name: "Diethylamino Hydroxybenzoyl Hexyl Benzoate", aliases: ["uvinul a plus"], categories: ["note"], weight: 0, description: "UVA-suoja, vakaa.", benefits: ["uv-protection"] },
  { name: "Ethylhexyl Triazone", aliases: ["uvinul t150"], categories: ["note"], weight: 0, description: "UVB-suoja.", benefits: ["uv-protection"] },
  { name: "Zinc Oxide", categories: ["note"], weight: 0, description: "Mineraalinen UV-suoja, hyvin siedetty.", benefits: ["uv-protection"] },
  { name: "Titanium Dioxide", categories: ["note"], weight: 0, description: "Mineraalinen UV-suoja + valkoinen pigmentti.", benefits: ["uv-protection"] },
  { name: "4-Methylbenzylidene Camphor", aliases: ["4-mbc"], categories: ["harmful"], weight: 7, description: "EU:ssa kielletty 1.5.2025 alkaen.", benefits: ["uv-protection"] },

  // --- Vitamin C (multiple forms) ---
  { name: "Ascorbic Acid", aliases: ["l-ascorbic acid", "vitamin c"], categories: ["note"], weight: 0, description: "C-vitamiini, antioksidantti ja kirkastava.", benefits: ["antioxidant", "brightening"] },
  { name: "Sodium Ascorbyl Phosphate", aliases: ["sap"], categories: ["note"], weight: 0, description: "C-vitamiinin vakaa muoto.", benefits: ["antioxidant", "brightening"] },
  { name: "Magnesium Ascorbyl Phosphate", aliases: ["map"], categories: ["note"], weight: 0, description: "C-vitamiinin vakaa muoto.", benefits: ["antioxidant", "brightening"] },
  { name: "Tetrahexyldecyl Ascorbate", aliases: ["thd ascorbate"], categories: ["note"], weight: 0, description: "Öljyliukoinen C-vitamiini.", benefits: ["antioxidant", "brightening"] },
  { name: "Ascorbyl Glucoside", categories: ["note"], weight: 0, description: "C-vitamiinin sokerimuoto.", benefits: ["antioxidant", "brightening"] },
  { name: "3-O-Ethyl Ascorbic Acid", categories: ["note"], weight: 0, description: "Vakaa C-vitamiinijohdannainen.", benefits: ["antioxidant", "brightening"] },

  // --- Vitamin E ---
  { name: "Tocopherol", aliases: ["vitamin e"], categories: ["note"], weight: 0, description: "E-vitamiini, antioksidantti.", benefits: ["antioxidant"] },
  { name: "Tocopheryl Acetate", categories: ["note"], weight: 0, description: "E-vitamiinin vakaa esteri.", benefits: ["antioxidant"] },

  // --- Vitamin A (pregnancy notes) ---
  { name: "Retinyl Acetate", categories: ["pregnancy"], weight: 6, description: "A-vitamiinin muoto, vältä raskaudessa." },
  { name: "Retinaldehyde", aliases: ["retinal"], categories: ["pregnancy"], weight: 6, description: "A-vitamiinin muoto, vältä raskaudessa." },
  { name: "Tretinoin", categories: ["pregnancy", "harmful"], weight: 10, description: "Reseptiretinoidi, ehdoton vältä raskaudessa." },
  { name: "Adapalene", categories: ["pregnancy", "harmful"], weight: 10, description: "Reseptiretinoidi, vältä raskaudessa." },

  // --- AHA / BHA / PHA ---
  { name: "Glycolic Acid", categories: ["note"], weight: 1, description: "AHA-kuoriva, voi ärsyttää suurina pitoisuuksina." },
  { name: "Mandelic Acid", categories: ["note"], weight: 0, description: "AHA, mieto kuoriva." },
  { name: "Gluconolactone", categories: ["note"], weight: 0, description: "PHA, hyvin mieto." },
  { name: "Lactobionic Acid", categories: ["note"], weight: 0, description: "PHA, mieto kuoriva." },
  { name: "Azelaic Acid", categories: ["note"], weight: 0, description: "Akneystävällinen, kirkastava." },
  { name: "Bakuchiol", categories: ["note"], weight: 0, description: "Kasviperäinen retinolin vaihtoehto." },

  // --- Peptides ---
  { name: "Palmitoyl Pentapeptide-4", aliases: ["matrixyl"], categories: ["note"], weight: 0, description: "Anti-age peptidi.", benefits: ["anti-aging"] },
  { name: "Palmitoyl Tripeptide-1", categories: ["note"], weight: 0, description: "Kollageenin tuotantoa tukeva peptidi.", benefits: ["anti-aging"] },
  { name: "Acetyl Hexapeptide-8", aliases: ["argireline"], categories: ["note"], weight: 0, description: "Juonteita silottava peptidi.", benefits: ["anti-aging"] },
  { name: "Copper Tripeptide-1", aliases: ["ghk-cu"], categories: ["note"], weight: 0, description: "Kuparipeptidi, ihon uusiutumiseen.", benefits: ["anti-aging"] },

  // --- Other beneficial ---
  { name: "Adenosine", categories: ["note"], weight: 0, description: "Anti-age aktiivi.", benefits: ["anti-aging"] },
  { name: "Beta-Glucan", categories: ["note"], weight: 0, description: "Rauhoittava aktiivi.", benefits: ["soothing"] },
  { name: "Madecassoside", categories: ["note"], weight: 0, description: "Centella-aktiivi, rauhoittava.", benefits: ["soothing"] },
  { name: "Asiaticoside", categories: ["note"], weight: 0, description: "Centella-aktiivi.", benefits: ["soothing"] },
  { name: "Ceramide NP", categories: ["note"], weight: 0, description: "Ihon barrieria tukeva keramidi.", benefits: ["barrier-support"] },
  { name: "Cholesterol", categories: ["note"], weight: 0, description: "Ihon barrieria tukeva lipidi.", benefits: ["barrier-support"] },
  { name: "Resveratrol", categories: ["note"], weight: 0, description: "Antioksidantti.", benefits: ["antioxidant"] },
  { name: "Ferulic Acid", categories: ["note"], weight: 0, description: "Antioksidantti, vakauttaa C-vitamiinia.", benefits: ["antioxidant"] },
  { name: "Niacinamide", aliases: ["nicotinamide"], categories: ["note"], weight: 0, description: "B3-vitamiini, monikäyttöinen aktiivi.", benefits: ["brightening", "barrier-support"] },
];
