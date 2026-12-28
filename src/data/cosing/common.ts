import type { Benefit, IngredientInfo } from "@/data/ingredients";

/**
 * Common ingredients found missing when real products were analysed.
 *
 * Functions are checked against the EU inventory (2006/257/EC) and Cosmetics
 * Europe's COSMILE database, allergens against Regulation (EU) 2023/1545 and
 * (EU) 2017/2228. An ingredient whose risks are unclear does not belong here:
 * the inventory still recognises it and shows it as not assessed.
 */
const plain = (
  name: string,
  fn: string,
  description: string,
  extra: Partial<IngredientInfo> = {}
): IngredientInfo => ({ name, categories: [], weight: 0, function: fn, description, ...extra });

const good = (
  name: string,
  fn: string,
  description: string,
  benefits: Benefit[],
  extra: Partial<IngredientInfo> = {}
): IngredientInfo => ({
  name,
  categories: ["note"],
  weight: 0,
  function: fn,
  description,
  benefits,
  ...extra,
});

export const COMMON: IngredientInfo[] = [
  // Solvents and humectants
  plain("Propanediol", "Liuotin ja kosteuttaja", "Liuotin ja kosteuttaja, usein maissista valmistettu."),
  plain("Diethoxyethyl Succinate", "Liuotin", "Liuotin, joka auttaa muita aineita sekoittumaan."),
  plain("Methylpropanediol", "Liuotin", "Liuotin ja kosteuttaja."),
  plain("Triethyl Citrate", "Liuotin", "Sitruunahapon esteri, liuotin ja deodorantin apuaine."),
  good("Sodium Lactate", "Kosteuttaja, pH:n säätöaine", "Maitohapon suola, sitoo kosteutta ihoon.", ["moisturizing"]),
  good("Glyceryl Glucoside", "Kosteuttaja", "Glyserolista ja sokerista muodostuva kosteuttaja.", ["moisturizing"]),
  good("Hydroxyethyl Urea", "Kosteuttaja", "Urean johdannainen, sitoo kosteutta.", ["moisturizing"]),
  good("PCA", "Kosteuttaja", "Ihon oman kosteustekijän osa.", ["moisturizing"]),

  // Sugars and starches
  plain("Glucose", "Kosteutta sitova aine", "Rypälesokeri, sitoo kosteutta."),
  plain("Fructose", "Kosteutta sitova aine", "Hedelmäsokeri, sitoo kosteutta."),
  plain("Sucrose", "Kosteutta sitova aine", "Tavallinen sokeri, sitoo kosteutta tai kuorii ihoa."),
  plain("Maltodextrin", "Sideaine ja imeyttävä aine", "Tärkkelyksestä valmistettu apuaine."),
  plain("Tapioca Starch", "Imeyttävä aine", "Maniokkitärkkelys, tekee koostumuksesta puuterimaisen."),
  plain("Inulin", "Ihoa hoitava aine", "Kasvien varastokuitu, jota käytetään hoitavana aineena.", { source: "Kasviperäinen" }),

  // Thickeners and polymers
  plain("Cellulose", "Täyteaine ja sakeuttaja", "Kasvikuitu, joka imee kosteutta ja paksuntaa.", { source: "Kasviperäinen" }),
  plain("Cellulose Gum", "Sakeuttaja", "Selluloosasta valmistettu sakeuttaja."),
  plain("Microcrystalline Cellulose", "Täyteaine", "Selluloosajauhe, joka vakauttaa koostumusta."),
  plain("Gellan Gum", "Sakeuttaja", "Käymisellä valmistettu sakeuttaja."),
  plain("Carrageenan", "Sakeuttaja", "Punalevästä saatava sakeuttaja."),
  plain("Biosaccharide Gum-1", "Ihoa hoitava aine", "Käymisellä valmistettu, iholle kalvon muodostava sokeriyhdiste."),
  plain("Sodium Polyacrylate", "Sakeuttaja", "Synteettinen sakeuttaja ja kalvonmuodostaja."),
  plain("Sodium Polyacryloyldimethyl Taurate", "Emulsion vakauttaja", "Synteettinen sakeuttaja, joka vakauttaa voidetta."),
  plain("Glyceryl Acrylate/Acrylic Acid Copolymer", "Kosteutta sitova sakeuttaja", "Geelimäinen polymeeri, joka pitää kosteutta."),
  plain("Styrene/Acrylates Copolymer", "Samentava aine", "Synteettinen polymeeri, joka tekee nesteestä maitomaisen."),
  plain("Acrylates Copolymer", "Kalvonmuodostaja", "Synteettinen polymeeri, joka muodostaa kalvon."),
  plain("Guar Hydroxypropyltrimonium Chloride", "Hiuksia hoitava aine", "Guarkumista valmistettu aine, joka tekee hiuksista sileät."),

  // Emulsifiers and surfactants
  plain("C12-14 Alketh-12", "Emulgaattori", "Synteettinen emulgaattori, joka sekoittaa öljyn ja veden."),
  plain("Glyceryl Stearate SE", "Emulgaattori", "Emulgaattori, joka sekoittaa öljyn ja veden."),
  plain("Glyceryl Stearate Citrate", "Emulgaattori", "Emulgaattori, joka sekoittaa öljyn ja veden."),
  plain("Glyceryl Oleate", "Emulgaattori", "Öljyhapon ja glyserolin esteri, emulgaattori."),
  plain("Glyceryl Caprylate", "Emulgaattori", "Emulgaattori ja ihoa pehmentävä aine."),
  plain("Sodium Stearoyl Glutamate", "Emulgaattori", "Aminohappopohjainen emulgaattori."),
  plain("Potassium Cetyl Phosphate", "Emulgaattori", "Emulgaattori, tavallinen aurinkovoiteissa."),
  plain("Sorbitan Stearate", "Emulgaattori", "Emulgaattori, joka sekoittaa öljyn ja veden."),
  plain("Sorbitan Isostearate", "Emulgaattori", "Emulgaattori, joka sekoittaa öljyn ja veden."),
  plain("Steareth-20", "Emulgaattori", "Emulgaattori ja puhdistava aine."),
  plain("Steareth-21", "Emulgaattori", "Emulgaattori ja puhdistava aine."),
  plain("Glycol Distearate", "Samentava aine", "Antaa pesuaineelle helmiäishohdon."),
  plain("Glycol Stearate", "Samentava aine", "Antaa pesuaineelle helmiäishohdon."),
  plain("Coco-Betaine", "Pesevä aine", "Kookosrasvasta valmistettu mieto pesevä aine."),
  plain("Sodium Cocoamphoacetate", "Pesevä aine", "Mieto pesevä aine."),
  plain("Sodium Lauroyl Sarcosinate", "Pesevä aine", "Aminohappopohjainen pesevä aine."),

  // Emollients and waxes
  plain("C12-15 Alkyl Benzoate", "Ihoa pehmentävä aine", "Kevyt esteri, tavallinen aurinkovoiteissa."),
  plain("Dicaprylyl Carbonate", "Ihoa pehmentävä aine", "Kevyt, nopeasti imeytyvä esteri."),
  plain("Dicaprylyl Ether", "Ihoa pehmentävä aine", "Kevyt, kuivan tuntuinen pehmentäjä."),
  plain("Dibutyl Adipate", "Ihoa pehmentävä aine", "Kevyt esteri, tavallinen aurinkovoiteissa."),
  plain("Coco-Caprylate/Caprate", "Ihoa pehmentävä aine", "Kevyt esteri, usein silikonin korvaaja."),
  plain("Octyldodecanol", "Ihoa pehmentävä aine", "Rasva-alkoholi, joka pehmentää ihoa eikä kuivata."),
  plain("Myristyl Alcohol", "Ihoa pehmentävä aine", "Rasva-alkoholi, joka pehmentää ihoa eikä kuivata."),
  plain("Isohexadecane", "Ihoa pehmentävä aine", "Kevyt synteettinen hiilivety."),
  plain("Cetyl Esters", "Ihoa pehmentävä vaha", "Vahamainen esteri, sakeuttaa ja pehmentää."),
  plain("Copernicia Cerifera Cera", "Vaha", "Karnaubavaha, palmun lehdistä saatava vaha.", {
    aliases: ["carnauba wax", "copernicia cerifera wax"],
    source: "Kasviperäinen",
  }),
  plain("Cera Microcristallina", "Vaha", "Maaöljystä valmistettu vaha, sakeuttaja.", { aliases: ["microcrystalline wax"] }),
  plain("Glycine Soja Oil", "Ihoa pehmentävä öljy", "Soijaöljy.", { aliases: ["soybean oil"], source: "Kasviperäinen" }),

  // Buffers, chelators and stabilisers
  plain("Tromethamine", "pH:n säätöaine", "Säätää tuotteen happamuutta."),
  plain("Trisodium EDTA", "Kelatoiva aine", "Sitoo metalleja ja vakauttaa tuotetta."),
  plain("Sodium Phytate", "Kelatoiva aine", "Kasveista saatava aine, joka sitoo metalleja."),
  plain("Sodium Gluconate", "Kelatoiva aine", "Sitoo metalleja ja vakauttaa tuotetta."),
  plain("Tetrasodium Glutamate Diacetate", "Kelatoiva aine", "Sitoo metalleja, EDTA:n korvaaja."),
  plain("Pentaerythrityl Tetra-Di-T-Butyl Hydroxyhydrocinnamate", "Antioksidantti", "Suojaa tuotetta hapettumiselta."),
  plain("Hydroxyacetophenone", "Antioksidantti", "Suojaa tuotetta hapettumiselta ja tehostaa säilöntää.", { source: "Synteettinen" }),
  plain("Caramel", "Väriaine", "Sokerista valmistettu ruskea väriaine."),

  // Amino acids
  ...["Arginine", "Glycine", "Alanine", "Serine", "Proline", "Threonine", "Histidine", "Valine", "Isoleucine",
    "Phenylalanine", "Aspartic Acid", "Glutamic Acid"].map((name) =>
    good(name, "Ihoa tai hiuksia hoitava aine", "Aminohappo, proteiinien rakennusaine.", ["moisturizing"])
  ),

  // Actives and plant extracts
  good("Glutathione", "Antioksidantti", "Elimistön oma antioksidantti.", ["antioxidant"]),
  good("Ascorbyl Palmitate", "Antioksidantti", "Rasvaliukoinen C-vitamiinin johdannainen.", ["antioxidant"]),
  good("Dipotassium Glycyrrhizate", "Ihoa hoitava aine", "Lakritsijuuresta saatava rauhoittava aine.", ["soothing"], { source: "Kasviperäinen" }),
  good("Madecassic Acid", "Ihoa hoitava aine", "Centella-kasvin aktiiviaine.", ["soothing"], { source: "Kasviperäinen" }),
  good("Asiatic Acid", "Ihoa hoitava aine", "Centella-kasvin aktiiviaine.", ["soothing"], { source: "Kasviperäinen" }),
  good("Centella Asiatica Extract", "Ihoa hoitava aine", "Centella-kasvin uute, rauhoittava.", ["soothing"], {
    aliases: ["centella asiatica leaf extract", "centella asiatica leaf water"],
    source: "Kasviperäinen",
  }),
  good("Aloe Barbadensis Leaf Juice Powder", "Ihoa hoitava aine", "Kuivattu aloe vera.", ["soothing"], {
    aliases: ["aloe barbadensis leaf extract", "aloe barbadensis leaf water"],
    source: "Kasviperäinen",
  }),
  plain("Hippophae Rhamnoides Fruit Extract", "Ihoa hoitava aine", "Tyrnimarjan uute.", { source: "Kasviperäinen" }),
  plain("Nelumbium Speciosum Flower Extract", "Ihoa hoitava aine", "Lootuksen kukan uute.", { source: "Kasviperäinen" }),
  plain("Oryza Sativa Extract", "Ihoa hoitava aine", "Riisin uute.", { source: "Kasviperäinen" }),
  plain("Solanum Melongena Fruit Extract", "Ihoa hoitava aine", "Munakoison uute.", { source: "Kasviperäinen" }),
  plain("Saccharomyces Ferment", "Ihoa hoitava aine", "Hiivan käymistuote.", { source: "Biotekninen" }),

  // UV filters allowed in the EU (Regulation 1223/2009, Annex VI)
  good("Phenylbenzimidazole Sulfonic Acid", "UV-suoja", "Vesiliukoinen UVB-suodatin.", ["uv-protection"], { aliases: ["ensulizole"] }),
  good("Diethylhexyl Butamido Triazone", "UV-suoja", "Öljyliukoinen UVB-suodatin.", ["uv-protection"], { aliases: ["iscotrizinol"] }),

  // Fragrance and known sensitisers
  {
    name: "Artemisia Annua Extract",
    categories: ["fragrance"],
    weight: 2,
    function: "Hajuste",
    source: "Kasviperäinen",
    description: "Kesämarunan uute, luokiteltu hajusteeksi.",
  },
  {
    name: "Melaleuca Alternifolia Leaf Extract",
    categories: ["fragrance"],
    weight: 2,
    function: "Hajuste, ihoa hoitava aine",
    source: "Kasviperäinen",
    description: "Teepuun lehtiuute, luokiteltu myös hajusteeksi.",
    details: "Uute ei ole sama asia kuin teepuuöljy, jonka EU:n tiedekomitea arvioi vuonna 2025 kohtalaiseksi ihon herkistäjäksi. Teepuulle allergisen kannattaa silti välttää myös uutetta.",
  },
  {
    name: "Melaleuca Alternifolia Leaf Oil",
    aliases: ["tea tree oil"],
    categories: ["allergen", "fragrance"],
    weight: 5,
    function: "Hajuste, mikrobien kasvua estävä aine",
    source: "Kasviperäinen",
    description: "Teepuuöljy, kohtalainen ihon herkistäjä.",
    details: "EU:n tiedekomitea SCCS arvioi vuonna 2025, että teepuuöljy on kohtalainen ihon herkistäjä. Se piti turvallisena enintään 2 % shampoossa, 1 % suihkugeelissä ja kasvopesussa sekä 0,1 % kasvovoiteessa.",
  },
  ...[
    ["Terpineol", "Kukkaistuoksuinen hajusteaine, EU:n allergeeniluettelossa."],
    ["Tetramethyl Acetyloctahydronaphthalenes", "Puinen hajusteaine, EU:n allergeeniluettelossa."],
    ["Pinene", "Havupuun tuoksuinen hajusteaine, EU:n allergeeniluettelossa."],
    ["Alpha-Terpinene", "Sitruksinen hajusteaine, EU:n allergeeniluettelossa."],
    ["Terpinolene", "Havupuun tuoksuinen hajusteaine, EU:n allergeeniluettelossa."],
    ["Santalol", "Santelipuun hajusteaine, EU:n allergeeniluettelossa."],
    ["Sclareol", "Muskottisalvian hajusteaine, EU:n allergeeniluettelossa."],
    ["Hexadecanolactone", "Myskimäinen hajusteaine, EU:n allergeeniluettelossa."],
    ["Hexamethylindanopyran", "Synteettinen myski, EU:n allergeeniluettelossa."],
    ["Dimethyl Phenethyl Acetate", "Kukkainen hajusteaine, EU:n allergeeniluettelossa."],
    ["Trimethylcyclopentenyl Methylisopentenol", "Santelipuuta muistuttava hajusteaine, EU:n allergeeniluettelossa."],
    ["Trimethylbenzenepropanol", "Ruusuinen hajusteaine, EU:n allergeeniluettelossa."],
    ["Eugenyl Acetate", "Neilikkamainen hajusteaine, EU:n allergeeniluettelossa."],
    ["Isoeugenyl Acetate", "Neilikkamainen hajusteaine, EU:n allergeeniluettelossa."],
    ["Rose Ketones", "Ruusuiset hajusteaineet, EU:n allergeeniluettelossa."],
    ["Citrus Aurantium Peel Oil", "Appelsiininkuoriöljy, EU:n allergeeniluettelossa."],
    ["Citrus Aurantium Flower Oil", "Appelsiininkukkaöljy, EU:n allergeeniluettelossa."],
    ["Citrus Aurantium Bergamia Peel Oil", "Bergamottiöljy, EU:n allergeeniluettelossa."],
    ["Cananga Odorata Flower Oil", "Ylang-ylangöljy, EU:n allergeeniluettelossa."],
    ["Cinnamomum Cassia Leaf Oil", "Kassiakaneliöljy, EU:n allergeeniluettelossa."],
    ["Cinnamomum Zeylanicum Bark Oil", "Kaneliöljy, EU:n allergeeniluettelossa."],
    ["Cymbopogon Schoenanthus Oil", "Sitruunaruohoöljy, EU:n allergeeniluettelossa."],
    ["Cymbopogon Flexuosus Oil", "Sitruunaruohoöljy, EU:n allergeeniluettelossa."],
    ["Cymbopogon Citratus Leaf Oil", "Sitruunaruohoöljy, EU:n allergeeniluettelossa."],
    ["Eucalyptus Globulus Oil", "Eukalyptusöljy, EU:n allergeeniluettelossa."],
    ["Juniperus Virginiana Oil", "Virginiankatajan öljy, EU:n allergeeniluettelossa."],
    ["Laurus Nobilis Leaf Oil", "Laakeripuun öljy, EU:n allergeeniluettelossa."],
    ["Mentha Viridis Leaf Oil", "Viherminttuöljy, EU:n allergeeniluettelossa."],
  ].map(
    ([name, description]): IngredientInfo => ({
      name,
      categories: ["fragrance", "allergen"],
      weight: 4,
      function: "Hajuste",
      description,
    })
  ),
  {
    name: "Aroma",
    aliases: ["flavor", "flavour"],
    categories: ["fragrance"],
    weight: 3,
    function: "Aromi",
    description: "Makuaineseos, jonka tarkkaa sisältöä ei kerrota.",
  },
  ...[
    ["Gelatin", "Liivate, valmistetaan eläinten kollageenista."],
    ["Emu Oil", "Emulinnun rasvasta valmistettu öljy."],
  ].map(
    ([name, description]): IngredientInfo => ({
      name,
      categories: ["animal"],
      weight: 2,
      source: "Eläinperäinen",
      description,
    })
  ),
  {
    name: "Hydrolyzed Wheat Protein",
    categories: ["allergen"],
    weight: 4,
    function: "Ihoa ja hiuksia hoitava aine",
    source: "Kasviperäinen",
    description: "Pilkottu vehnäproteiini, voi herkistää vehnälle.",
    details: "EU rajoittaa pilkotun vehnäproteiinin molekyylikokoa (enintään 3,5 kDa), koska suuremmat palat ovat aiheuttaneet herkistymistä. Vehnäallergisen kannattaa välttää ainetta.",
  },
];
