import type { IngredientInfo } from "@/data/ingredients";

/**
 * Animal-derived ingredients + colorants + commonly seen miscellaneous.
 *
 * Animal flag: ingredient is by default of animal origin in commercial supply
 * (vegan-marked products use synthetic/biotech alternatives).
 */
export const MISC: IngredientInfo[] = [
  // --- Animal-derived ---
  { name: "Hydrolyzed Silk", aliases: ["silk amino acids"], categories: ["animal"], weight: 2, description: "Silkkiproteiini, eläinperäinen." },
  { name: "Hydrolyzed Pearl", categories: ["animal"], weight: 2, description: "Helmiproteiini, eläinperäinen." },
  { name: "Caviar Extract", aliases: ["roe extract"], categories: ["animal"], weight: 2, description: "Kaviaariuute." },
  { name: "Snail Secretion Filtrate", aliases: ["snail mucin"], categories: ["animal"], weight: 2, description: "Etanan eritettä." },
  { name: "Royal Jelly", aliases: ["mel royal"], categories: ["animal"], weight: 2, description: "Mehiläisen kuningatarhyytelö." },
  { name: "Propolis", categories: ["animal", "allergen"], weight: 3, description: "Mehiläisten propolis, voi olla allergeeni." },
  { name: "Tallow", aliases: ["sodium tallowate", "adeps bovis"], categories: ["animal"], weight: 2, description: "Naudan rasva, saippuoissa." },
  { name: "Caprae Lac", aliases: ["goat milk"], categories: ["animal"], weight: 1, description: "Vuohenmaito." },
  { name: "Hyaluronic Acid", aliases: ["sodium hyaluronate"], categories: ["note"], weight: 0, description: "Kosteuttava aktiivi. Useimmiten biotekniikalla, joskus kukon harjasta." },
  { name: "Squalane", aliases: ["shark squalane"], categories: ["note"], weight: 0, description: "Kosteuttaja. Tarkista vegaani: kasvipohjainen vai haiperäinen." },

  // --- Colorants (CI numbers) ---
  { name: "CI 77491", aliases: ["iron oxides red", "iron oxide red"], categories: ["note"], weight: 0, description: "Punainen rautaoksidi, mineraalipigmentti." },
  { name: "CI 77492", aliases: ["iron oxides yellow", "iron oxide yellow"], categories: ["note"], weight: 0, description: "Keltainen rautaoksidi." },
  { name: "CI 77499", aliases: ["iron oxides black", "iron oxide black"], categories: ["note"], weight: 0, description: "Musta rautaoksidi." },
  { name: "CI 77891", aliases: ["titanium dioxide ci"], categories: ["note"], weight: 0, description: "Titaanidioksidi-pigmentti." },
  { name: "CI 77019", aliases: ["mica"], categories: ["note"], weight: 0, description: "Kiilleperäinen pigmentti, hohtava." },
  { name: "CI 75470", aliases: ["carmine ci", "cochineal red"], categories: ["animal"], weight: 3, description: "Karmiini, hyönteisistä saatava punainen." },

  // --- Common comedogenic / other concerns not yet covered ---
  { name: "Stearic Acid", categories: ["note"], weight: 0, description: "Rasvahappo, mieto, voi olla lievästi komedogeeninen." },
  { name: "Palmitic Acid", categories: ["note"], weight: 0, description: "Rasvahappo." },
  { name: "Lauric Acid", categories: ["comedogenic"], weight: 3, description: "Rasvahappo, komedogeeninen." },
  { name: "Myristic Acid", categories: ["comedogenic"], weight: 3, description: "Rasvahappo, komedogeeninen." },
  { name: "Cetyl Palmitate", categories: ["note"], weight: 0, description: "Vaha, mieto emolientti." },

  // --- Common solvents / propellants seen in INCI ---
  { name: "Isododecane", categories: ["note"], weight: 0, description: "Kevyt liuotin, vedenkestoiset tuotteet." },
  { name: "Hydrogenated Polyisobutene", categories: ["note"], weight: 0, description: "Synteettinen pehmentäjä." },
  { name: "Mineral Oil", aliases: ["paraffinum liquidum"], categories: ["comedogenic"], weight: 2, description: "Mineraaliöljy, peittävä." },
  { name: "Petrolatum", aliases: ["petroleum jelly"], categories: ["note"], weight: 0, description: "Vaseliini, peittävä mutta inertti." },

  // --- Hair-specific ---
  { name: "Behentrimonium Chloride", categories: ["allergen"], weight: 2, description: "Hiusten kvartiisuola, ehkäisee karheutta." },
  { name: "Behentrimonium Methosulfate", categories: ["note"], weight: 0, description: "Mieto hiusten kvartiisuola." },
  { name: "Stearamidopropyl Dimethylamine", categories: ["note"], weight: 0, description: "Hiusten pehmentäjä." },
  { name: "Quaternium-87", categories: ["note"], weight: 0, description: "Hiusten antistaattinen." },
  { name: "Polyquaternium-7", categories: ["note"], weight: 0, description: "Hiusten antistaattinen." },
  { name: "Polyquaternium-10", categories: ["note"], weight: 0, description: "Hiusten antistaattinen." },

  // --- Other actives often seen ---
  { name: "Bisabolol", categories: ["note"], weight: 0, description: "Kamomillan rauhoittava." },
  { name: "Aloe Barbadensis Leaf Juice", aliases: ["aloe vera", "aloe vera juice"], categories: ["note"], weight: 0, description: "Rauhoittava aloe vera." },
];
