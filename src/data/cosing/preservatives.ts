import type { IngredientInfo } from "@/data/ingredients";

/**
 * Common preservatives (from CosIng & EU Annex V — allowed preservatives).
 *
 * The list emphasises substances with known sensitisation risk or
 * regulatory restrictions. Organic acids and their salts are mostly
 * mild but listed for completeness.
 */
export const PRESERVATIVES: IngredientInfo[] = [
  // Isothiazolinones — major contact allergens
  { name: "Methylisothiazolinone", aliases: ["mit", "mi"], categories: ["allergen", "harmful"], weight: 8, description: "Voimakas kosketusallergeeni. EU rajoittaa pitoisuudet ja kieltää leave-on-tuotteissa." },
  { name: "Methylchloroisothiazolinone", aliases: ["mci", "cmit", "kathon"], categories: ["allergen", "harmful"], weight: 8, description: "Voimakas allergeeni. EU sallii vain rinse-off-tuotteissa pieninä pitoisuuksina." },
  { name: "Benzisothiazolinone", aliases: ["bit"], categories: ["allergen"], weight: 6, description: "Säilöntäaine, allergeeni." },
  { name: "Octylisothiazolinone", aliases: ["oit"], categories: ["allergen"], weight: 6, description: "Säilöntäaine, allergeeni." },

  // Formaldehyde releasers
  { name: "Imidazolidinyl Urea", categories: ["harmful", "allergen"], weight: 7, description: "Vapauttaa formaldehydiä." },
  { name: "Diazolidinyl Urea", categories: ["harmful", "allergen"], weight: 7, description: "Vapauttaa formaldehydiä." },
  { name: "Bronopol", aliases: ["2-bromo-2-nitropropane-1,3-diol"], categories: ["harmful", "allergen"], weight: 7, description: "Vapauttaa formaldehydiä." },
  { name: "Sodium Hydroxymethylglycinate", categories: ["harmful", "allergen"], weight: 6, description: "Voi vapauttaa formaldehydiä." },

  // Parabens (additional to common ones in main DB)
  { name: "Isobutylparaben", categories: ["harmful"], weight: 8, description: "EU:ssa kielletty parabeeni." },
  { name: "Isopropylparaben", categories: ["harmful"], weight: 8, description: "EU:ssa kielletty parabeeni." },
  { name: "Pentylparaben", categories: ["harmful"], weight: 8, description: "EU:ssa kielletty parabeeni." },
  { name: "Phenylparaben", categories: ["harmful"], weight: 8, description: "EU:ssa kielletty parabeeni." },
  { name: "Benzylparaben", categories: ["harmful"], weight: 8, description: "EU:ssa kielletty parabeeni." },

  // Other notable preservatives
  { name: "Iodopropynyl Butylcarbamate", aliases: ["ipbc"], categories: ["allergen"], weight: 5, description: "Säilöntäaine, käyttörajoituksia EU:ssa." },
  { name: "Chlorphenesin", categories: ["allergen"], weight: 3, description: "Säilöntäaine, voi ärsyttää herkkää ihoa." },
  { name: "Climbazole", categories: ["note"], weight: 1, description: "Sienenestoaine, hilseshampooissa." },
  { name: "Polyaminopropyl Biguanide", aliases: ["phmb"], categories: ["allergen"], weight: 4, description: "Antimikrobi, EU rajoittaa pitoisuuksia." },

  // Mild / low-risk preservatives
  { name: "Sorbic Acid", categories: ["note"], weight: 0, description: "Mieto orgaaninen happo, säilöntäaine." },
  { name: "Potassium Sorbate", categories: ["note"], weight: 0, description: "Sorbiinihapon kaliumsuola, mieto säilöntäaine." },
  { name: "Sodium Benzoate", categories: ["note"], weight: 0, description: "Bentsoehapon natriumsuola, mieto säilöntäaine." },
  { name: "Benzoic Acid", categories: ["note"], weight: 0, description: "Mieto orgaaninen säilöntäaine." },
  { name: "Dehydroacetic Acid", categories: ["note"], weight: 0, description: "Mieto säilöntäaine." },
  { name: "Sodium Dehydroacetate", categories: ["note"], weight: 0, description: "Mieto säilöntäaine." },
  { name: "Caprylyl Glycol", categories: ["note"], weight: 0, description: "Kosteuttava + mieto säilöntäteho." },
  { name: "Ethylhexylglycerin", categories: ["note"], weight: 0, description: "Säilönnän tehostaja, mieto." },
  { name: "Phenethyl Alcohol", categories: ["note"], weight: 0, description: "Mieto säilöntäaine, ruusumaisena tuoksuna." },
  { name: "1,2-Hexanediol", categories: ["note"], weight: 0, description: "Säilönnän tehostaja, kosteuttava." },
];
