import type { IngredientInfo } from "@/data/ingredients";

/**
 * EU fragrance allergens (Cosmetics Regulation EC 1223/2009, Annex III).
 *
 * Mandatory labelling list:
 *   - Original 26 fragrance allergens (entries 67–92).
 *   - 2023 expansion via Commission Regulation (EU) 2023/1545
 *     (transition: in force from July 2026, full enforcement July 2028).
 *
 * Source: official EU Annex III + CosIng INCI nomenclature.
 *
 * Each entry:
 *   - `name` is the exact INCI as printed on EU product labels
 *   - `aliases` cover synonyms / chemical names that may appear instead
 *   - `weight` 4–5 = standard sensitiser; 6+ = banned/restricted by EU
 */
export const EU_ALLERGENS: IngredientInfo[] = [
  // --- Original 26 allergens (Cosmetics Regulation Annex III) ---
  { name: "Amyl Cinnamal", aliases: ["alpha-amyl cinnamic aldehyde"], categories: ["fragrance", "allergen"], weight: 4, description: "EU-listattu hajusteallergeeni." },
  { name: "Benzyl Alcohol", categories: ["fragrance", "alcohol", "allergen"], weight: 3, description: "Toimii säilöntäaineena ja hajusteena. EU-allergeeni." },
  { name: "Cinnamyl Alcohol", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni, kanelipohjainen." },
  { name: "Citral", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni, sitruksinen." },
  { name: "Eugenol", categories: ["fragrance", "allergen"], weight: 5, description: "EU-hajusteallergeeni, neilikkaöljyn pääkomponentti." },
  { name: "Hydroxycitronellal", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni, kukkainen." },
  { name: "Isoeugenol", categories: ["fragrance", "allergen"], weight: 5, description: "EU-hajusteallergeeni, vahva sensitisoija." },
  { name: "Amylcinnamyl Alcohol", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni." },
  { name: "Benzyl Salicylate", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni." },
  { name: "Cinnamal", aliases: ["cinnamic aldehyde", "cinnamaldehyde"], categories: ["fragrance", "allergen"], weight: 5, description: "EU-hajusteallergeeni, kaneliainesosa." },
  { name: "Coumarin", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni, vaniljansävyinen." },
  { name: "Geraniol", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni." },
  { name: "Hydroxyisohexyl 3-Cyclohexene Carboxaldehyde", aliases: ["hicc", "lyral"], categories: ["fragrance", "allergen", "harmful"], weight: 8, description: "Lyral / HICC. EU:ssa kielletty kosmetiikassa 2021 alkaen." },
  { name: "Anise Alcohol", aliases: ["anisyl alcohol"], categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni, anispohjainen." },
  { name: "Benzyl Cinnamate", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni." },
  { name: "Farnesol", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni, kukkainen." },
  { name: "Butylphenyl Methylpropional", aliases: ["lilial", "p-bmhca"], categories: ["fragrance", "allergen", "harmful"], weight: 9, description: "Lilial. EU:ssa kielletty 1.3.2022 alkaen lisääntymistoksisuusriskin takia." },
  { name: "Linalool", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni." },
  { name: "Benzyl Benzoate", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni, käytetään myös liuottimena." },
  { name: "Citronellol", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni." },
  { name: "Hexyl Cinnamal", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni, kukkainen." },
  { name: "Limonene", aliases: ["d-limonene", "l-limonene"], categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni, sitruksinen." },
  { name: "Methyl 2-Octynoate", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni, raikkaan vihreä tuoksu." },
  { name: "Alpha-Isomethyl Ionone", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni, orvokkinen." },
  { name: "Evernia Prunastri Extract", aliases: ["oakmoss extract", "oak moss"], categories: ["fragrance", "allergen"], weight: 5, description: "Tammisammaluute. EU-hajusteallergeeni." },
  { name: "Evernia Furfuracea Extract", aliases: ["treemoss extract", "tree moss"], categories: ["fragrance", "allergen"], weight: 5, description: "Puusammaluute. EU-hajusteallergeeni." },

  // --- 2023 additions (Reg. 2023/1545), most common in cosmetics ---
  { name: "Acetylcedrene", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni (2023-lisäys), seetripuun sävy." },
  { name: "Amyl Salicylate", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni (2023-lisäys)." },
  { name: "Anethole", aliases: ["trans-anethole"], categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni (2023-lisäys), aniksinen." },
  { name: "Benzaldehyde", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni (2023-lisäys), manteliainesosa." },
  { name: "Camphor", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni (2023-lisäys), voimakas tuoksu." },
  { name: "Carvone", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni (2023-lisäys), minttuinen." },
  { name: "Beta-Caryophyllene", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni (2023-lisäys), eteerisistä öljyistä." },
  { name: "Eucalyptol", aliases: ["1,8-cineol", "1,8-cineole"], categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni (2023-lisäys), eukalyptusöljyn pääkomponentti." },
  { name: "Geranyl Acetate", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni (2023-lisäys), kukkainen." },
  { name: "Linalyl Acetate", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni (2023-lisäys), laventelin sävy." },
  { name: "Menthol", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni (2023-lisäys), mintusta." },
  { name: "Methyl Salicylate", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni (2023-lisäys), talvikan tuoksu." },
  { name: "Salicylaldehyde", categories: ["fragrance", "allergen"], weight: 4, description: "EU-hajusteallergeeni (2023-lisäys)." },
  { name: "Vanillin", categories: ["fragrance", "allergen"], weight: 3, description: "EU-hajusteallergeeni (2023-lisäys), vaniljainen." },
  { name: "Mentha Piperita Oil", aliases: ["peppermint oil"], categories: ["fragrance", "allergen"], weight: 4, description: "Piparminttuöljy. EU-hajusteallergeeni (2023)." },
  { name: "Mentha Spicata Herb Oil", aliases: ["spearmint oil"], categories: ["fragrance", "allergen"], weight: 4, description: "Viherminttuöljy. EU-hajusteallergeeni (2023)." },
  { name: "Lavandula Angustifolia Oil", aliases: ["lavender oil", "lavandula officinalis oil"], categories: ["fragrance", "allergen"], weight: 4, description: "Laventeliöljy. EU-hajusteallergeeni (2023)." },
  { name: "Lavandula Hybrida Oil", categories: ["fragrance", "allergen"], weight: 4, description: "Lavandiiniöljy. EU-hajusteallergeeni (2023)." },
  { name: "Pelargonium Graveolens Flower Oil", aliases: ["geranium oil"], categories: ["fragrance", "allergen"], weight: 4, description: "Pelargoniaöljy. EU-hajusteallergeeni (2023)." },
  { name: "Pogostemon Cablin Oil", aliases: ["patchouli oil"], categories: ["fragrance", "allergen"], weight: 4, description: "Pakkulipuruöljy / patchouli. EU-hajusteallergeeni (2023)." },
  { name: "Citrus Aurantium Dulcis Peel Oil", aliases: ["sweet orange peel oil", "orange peel oil"], categories: ["fragrance", "allergen"], weight: 4, description: "Makea appelsiininkuoriöljy. EU-hajusteallergeeni (2023)." },
  { name: "Citrus Aurantium Amara Peel Oil", aliases: ["bitter orange peel oil"], categories: ["fragrance", "allergen"], weight: 4, description: "Karvas appelsiininkuoriöljy. EU-hajusteallergeeni (2023)." },
  { name: "Citrus Limon Peel Oil", aliases: ["lemon peel oil"], categories: ["fragrance", "allergen"], weight: 4, description: "Sitruunankuoriöljy. EU-hajusteallergeeni (2023)." },
  { name: "Eugenia Caryophyllus Leaf Oil", aliases: ["clove leaf oil"], categories: ["fragrance", "allergen"], weight: 5, description: "Mausteneilikan lehtiöljy. EU-hajusteallergeeni (2023)." },
  { name: "Eugenia Caryophyllus Flower Oil", aliases: ["clove bud oil"], categories: ["fragrance", "allergen"], weight: 5, description: "Mausteneilikan kukkaöljy. EU-hajusteallergeeni (2023)." },
  { name: "Pinus Mugo Leaf Oil", categories: ["fragrance", "allergen"], weight: 4, description: "Vuorimännyn neulasöljy. EU-hajusteallergeeni (2023)." },
  { name: "Rosa Damascena Flower Oil", categories: ["fragrance", "allergen"], weight: 4, description: "Damaskoruusuöljy. EU-hajusteallergeeni (2023)." },
  { name: "Santalum Album Oil", aliases: ["sandalwood oil"], categories: ["fragrance", "allergen"], weight: 4, description: "Santelipuuöljy. EU-hajusteallergeeni (2023)." },
];
