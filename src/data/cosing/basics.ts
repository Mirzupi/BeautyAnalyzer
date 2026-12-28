import type { IngredientInfo } from "@/data/ingredients";

/**
 * Everyday carriers, thickeners, salts and emulsifiers.
 *
 * They carry no concern category and no weight. They are listed so that a
 * normal product is not reported as half unknown, and so that the matcher
 * never has to guess what "Aqua" or "Kaolin" might be.
 */
const basic = (name: string, description: string, aliases?: string[]): IngredientInfo => ({
  name,
  aliases,
  categories: [],
  weight: 0,
  description,
});

export const BASICS: IngredientInfo[] = [
  basic("Aqua", "Vesi, useimpien tuotteiden pohja.", ["water", "eau", "agua"]),

  basic("Dipropylene Glycol", "Liuotin ja kosteuttaja."),

  // Salts and pH buffers
  basic("Sodium Chloride", "Ruokasuola, jota käytetään sakeuttajana."),
  basic("Sodium Citrate", "Sitruunahapon suola, pH-säätäjä."),
  basic("Potassium Phosphate", "pH-puskuri."),
  basic("Dipotassium Phosphate", "pH-puskuri."),
  basic("Magnesium Sulfate", "Suola, joka vakauttaa emulsiota."),

  // Minerals and powders
  basic("Talc", "Mineraalijauhe, joka imee kosteutta."),
  basic("Kaolin", "Valkoinen savi, joka imee talia."),
  basic("Silica", "Piidioksidi, mattapintaa antava jauhe."),
  basic("Alumina", "Alumiinioksidi, täyte- ja hioma-aine."),
  basic("CI 19140", "Tartratsiini, keltainen synteettinen väriaine.", ["tartrazine"]),

  // Emulsifiers and thickeners
  basic("Ceteareth-20", "Emulgaattori."),
  basic("Steareth-2", "Emulgaattori."),
  basic("Sodium Stearate", "Saippua-aine ja emulgaattori."),
  basic("Magnesium Stearate", "Jauheiden sidosaine."),
  basic("Sodium Cetearyl Sulfate", "Emulgaattori."),
  basic("Sodium Lauroyl Lactylate", "Emulgaattori."),
  basic("Lecithin", "Emulgaattori, yleensä soijasta tai auringonkukasta."),
  basic("PEG-40 Hydrogenated Castor Oil", "Liukoistaja, joka sekoittaa hajusteet veteen."),
  basic("Hydrogenated Castor Oil", "Kovetettu risiiniöljy, sakeuttaja."),

  basic("Synthetic Beeswax", "Synteettinen vaha, ei mehiläisistä."),

  // Skin-identical lipids
  { ...basic("Ceramide AP", "Ihon barrieria tukeva keramidi."), benefits: ["barrier-support"] },
  { ...basic("Ceramide EOP", "Ihon barrieria tukeva keramidi."), benefits: ["barrier-support"] },
  { ...basic("Phytosphingosine", "Ihon omien lipidien rakennusaine."), benefits: ["barrier-support"] },
];
