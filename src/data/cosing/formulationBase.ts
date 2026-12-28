import type { IngredientInfo } from "@/data/ingredients";

/**
 * Formulation base ingredients commonly found in cosmetic INCI lists:
 *   - surfactants & emulsifiers
 *   - emollients & fatty alcohols
 *   - humectants & solvents
 *   - silicones
 *   - chelating agents & pH adjusters
 *
 * Most of these are mild or beneficial. Risk flags only on the few
 * that are well-documented sensitisers or comedogenic.
 */
export const FORMULATION_BASE: IngredientInfo[] = [
  // --- Surfactants ---
  { name: "Cocamidopropyl Betaine", aliases: ["capb"], categories: ["allergen"], weight: 2, description: "Mieto amfoteerinen tensidi, voi olla allergeeni epäpuhtauksien vuoksi." },
  { name: "Sodium Cocoyl Isethionate", aliases: ["sci"], categories: ["note"], weight: 0, description: "Mieto pesuaine, kookosperäinen." },
  { name: "Lauryl Glucoside", categories: ["note"], weight: 0, description: "Kasviperäinen mieto tensidi." },
  { name: "Decyl Glucoside", categories: ["note"], weight: 0, description: "Kasviperäinen mieto tensidi." },
  { name: "Coco-Glucoside", categories: ["note"], weight: 0, description: "Kookospohjainen mieto tensidi." },
  { name: "Disodium Cocoyl Glutamate", categories: ["note"], weight: 0, description: "Aminohappopohjainen mieto pesuaine." },
  { name: "Sodium Cocoyl Glutamate", categories: ["note"], weight: 0, description: "Aminohappopohjainen mieto pesuaine." },
  { name: "Sodium Methyl Cocoyl Taurate", categories: ["note"], weight: 0, description: "Mieto tensidi." },
  { name: "Cocamide DEA", categories: ["harmful"], weight: 5, description: "Voi muodostaa nitrosamiineja epäpuhtaiden raaka-aineiden kanssa." },
  { name: "Cocamide MEA", categories: ["allergen"], weight: 3, description: "Tensidi, mahdollinen ärsyttäjä." },
  { name: "Ammonium Lauryl Sulfate", aliases: ["als"], categories: ["allergen"], weight: 4, description: "Voimakas tensidi, voi ärsyttää." },
  { name: "Ammonium Laureth Sulfate", aliases: ["ales"], categories: ["allergen"], weight: 3, description: "Tensidi, miedompi kuin ALS." },
  { name: "TEA-Lauryl Sulfate", categories: ["allergen"], weight: 4, description: "Tensidi, voi muodostaa nitrosamiineja." },

  // --- Emulsifiers / fatty alcohols ---
  { name: "Cetyl Alcohol", categories: ["note"], weight: 0, description: "Rasva-alkoholi, hellävarainen koostumuksenparantaja." },
  { name: "Stearyl Alcohol", categories: ["note"], weight: 0, description: "Rasva-alkoholi." },
  { name: "Cetearyl Alcohol", categories: ["note"], weight: 0, description: "Cetyl- ja stearyylalkoholin seos, emulgaattori." },
  { name: "Behenyl Alcohol", categories: ["note"], weight: 0, description: "Rasva-alkoholi rapsista." },
  { name: "Cetearyl Glucoside", categories: ["note"], weight: 0, description: "Mieto emulgaattori." },
  { name: "Glyceryl Stearate", categories: ["note"], weight: 0, description: "Yleinen emulgaattori." },
  { name: "PEG-100 Stearate", categories: ["note"], weight: 1, description: "Emulgaattori, PEG-yhdiste." },
  { name: "Polysorbate 20", categories: ["note"], weight: 0, description: "Mieto emulgaattori." },
  { name: "Polysorbate 60", categories: ["note"], weight: 0, description: "Emulgaattori, sorbitaani-johdannainen." },
  { name: "Polysorbate 80", categories: ["note"], weight: 0, description: "Emulgaattori." },
  { name: "Cetearyl Olivate", categories: ["note"], weight: 0, description: "Oliivipohjainen emulgaattori." },
  { name: "Sorbitan Olivate", categories: ["note"], weight: 0, description: "Oliivipohjainen emulgaattori." },

  // --- Plant oils & emollients ---
  { name: "Caprylic/Capric Triglyceride", aliases: ["caprylic capric triglyceride"], categories: ["note"], weight: 0, description: "Kookos- tai palmuperäinen kevyt öljy." },
  { name: "Butyrospermum Parkii Butter", aliases: ["shea butter"], categories: ["note"], weight: 0, description: "Sheavoi, ravitseva." },
  { name: "Argania Spinosa Kernel Oil", aliases: ["argan oil"], categories: ["note"], weight: 0, description: "Arganöljy, antioksidantteja." },
  { name: "Simmondsia Chinensis Seed Oil", aliases: ["jojoba oil", "simmondsia chinensis oil"], categories: ["note"], weight: 0, description: "Jojobaöljy, lähellä ihon omaa talia." },
  { name: "Olea Europaea Fruit Oil", aliases: ["olive oil"], categories: ["note"], weight: 0, description: "Oliiviöljy, ravitseva." },
  { name: "Helianthus Annuus Seed Oil", aliases: ["sunflower seed oil"], categories: ["note"], weight: 0, description: "Auringonkukkasiemenöljy." },
  { name: "Prunus Amygdalus Dulcis Oil", aliases: ["sweet almond oil"], categories: ["note"], weight: 0, description: "Makean mantelin öljy." },
  { name: "Vitis Vinifera Seed Oil", aliases: ["grape seed oil"], categories: ["note"], weight: 0, description: "Rypäleensiemenöljy." },
  { name: "Persea Gratissima Oil", aliases: ["avocado oil"], categories: ["note"], weight: 0, description: "Avokadoöljy." },
  { name: "Ricinus Communis Seed Oil", aliases: ["castor oil"], categories: ["comedogenic"], weight: 1, description: "Risiiniöljy, lievästi komedogeeninen." },
  { name: "Rosa Canina Fruit Oil", aliases: ["rosehip oil"], categories: ["note"], weight: 0, description: "Ruusunmarjaöljy, A-vitamiinipitoinen." },
  { name: "Camellia Sinensis Seed Oil", categories: ["note"], weight: 0, description: "Vihreän teen siemenöljy." },
  { name: "Wheat Germ Oil", aliases: ["triticum vulgare germ oil"], categories: ["comedogenic"], weight: 3, description: "Vehnänalkioöljy, komedogeeninen." },

  // --- Comedogenic emollients ---
  { name: "Decyl Oleate", categories: ["comedogenic"], weight: 3, description: "Komedogeeninen emolientti." },
  { name: "Isopropyl Palmitate", categories: ["comedogenic"], weight: 4, description: "Komedogeeninen emolientti." },
  { name: "Acetylated Lanolin", categories: ["comedogenic", "animal"], weight: 4, description: "Komedogeeninen, eläinperäinen." },

  // --- Humectants & solvents ---
  { name: "Sorbitol", categories: ["note"], weight: 0, description: "Sokerialkoholi, kosteuttava." },
  { name: "Propylene Glycol", categories: ["allergen"], weight: 2, description: "Liuotin / kosteuttaja, voi ärsyttää herkkää ihoa." },
  { name: "Butylene Glycol", categories: ["note"], weight: 0, description: "Liuotin, kosteuttaja, mieto." },
  { name: "Pentylene Glycol", categories: ["note"], weight: 0, description: "Kosteuttaja + säilönnän tehostaja." },
  { name: "Sodium PCA", categories: ["note"], weight: 0, description: "NMF-osa, kosteuttava." },
  { name: "Urea", categories: ["note"], weight: 0, description: "NMF-osa, kosteuttava ja kuoriva." },
  { name: "Betaine", categories: ["note"], weight: 0, description: "Sokerijuurikkaasta, kosteuttava." },
  { name: "Trehalose", categories: ["note"], weight: 0, description: "Sokeri, kosteuttava." },
  { name: "Glycereth-26", categories: ["note"], weight: 0, description: "Kosteuttaja." },

  // --- Silicones (extending main DB) ---
  { name: "Cyclohexasiloxane", categories: ["silicone"], weight: 3, description: "Haihtuva silikoni." },
  { name: "Dimethiconol", categories: ["silicone"], weight: 2, description: "Silikoni, peittävä." },
  { name: "Trimethylsiloxysilicate", categories: ["silicone"], weight: 2, description: "Silikoniresina, kestävä kalvo." },
  { name: "Polysilicone-11", categories: ["silicone"], weight: 2, description: "Hiussilikoni." },
  { name: "PEG-12 Dimethicone", categories: ["silicone"], weight: 2, description: "Vesiliukoinen silikoni." },
  { name: "Caprylyl Methicone", categories: ["silicone"], weight: 2, description: "Kevyt silikoni." },
  { name: "Bis-Phenylpropyl Dimethicone", categories: ["silicone"], weight: 2, description: "Hiussilikoni." },

  // --- Chelating agents & pH adjusters ---
  { name: "Disodium EDTA", aliases: ["edta", "disodium edetate"], categories: ["note"], weight: 0, description: "Kelaattiyhdiste, vakauttaa formulaa." },
  { name: "Tetrasodium EDTA", categories: ["note"], weight: 0, description: "Kelaattiyhdiste." },
  { name: "Trisodium Ethylenediamine Disuccinate", categories: ["note"], weight: 0, description: "EDTA:n ympäristöystävällisempi vaihtoehto." },
  { name: "Citric Acid", categories: ["note"], weight: 0, description: "pH-säätäjä, sitruunahappo." },
  { name: "Lactic Acid", categories: ["note"], weight: 0, description: "AHA-happo + pH-säätäjä." },
  { name: "Sodium Hydroxide", categories: ["note"], weight: 0, description: "pH-säätäjä, formulassa pieninä määrinä." },
  { name: "Triethanolamine", aliases: ["tea"], categories: ["allergen"], weight: 3, description: "pH-säätäjä, mahdollinen ärsyttäjä." },
  { name: "Potassium Hydroxide", categories: ["note"], weight: 0, description: "pH-säätäjä." },

  // --- Stabilisers / thickeners ---
  { name: "Xanthan Gum", categories: ["note"], weight: 0, description: "Luonnollinen sakeuttaja." },
  { name: "Hydroxyethylcellulose", categories: ["note"], weight: 0, description: "Sakeuttaja." },
  { name: "Carbomer", categories: ["note"], weight: 0, description: "Synteettinen sakeuttaja." },
  { name: "Acrylates/C10-30 Alkyl Acrylate Crosspolymer", categories: ["note"], weight: 0, description: "Synteettinen sakeuttaja." },
];
