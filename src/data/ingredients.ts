// INCI Analyzer - Cosmetic Ingredient Database
// Comprehensive database of cosmetic ingredients with analysis metadata
// All comments in English, all labels in Finnish (where applicable)
// Data sources: EU CosIng database, INCI standard names, known dermatological research

import Fuse from "fuse.js";

// ─── Type Definitions ───────────────────────────────────────────────────────

export type Severity =
  | "harmful"
  | "allergen"
  | "fragrance"
  | "alcohol"
  | "silicone"
  | "comedogenic"
  | "animal"
  | "pregnancy"
  | "note";

export type Benefit =
  | "uv-protection"
  | "antioxidant"
  | "moisturizing"
  | "soothing"
  | "brightening"
  | "anti-aging"
  | "barrier-support";

export const BENEFIT_META: Record<Benefit, { label: string; emoji: string }> = {
  "uv-protection": { label: "UV-suoja", emoji: "☀️" },
  antioxidant: { label: "Antioksidantti", emoji: "🛡️" },
  moisturizing: { label: "Kosteuttava", emoji: "💧" },
  soothing: { label: "Rauhoittava", emoji: "🌱" },
  brightening: { label: "Kirkastava", emoji: "🌟" },
  "anti-aging": { label: "Anti-age", emoji: "⏳" },
  "barrier-support": { label: "Barrierin tuki", emoji: "🧱" },
};

export interface IngredientInfo {
  name: string;
  aliases?: string[];
  categories: Severity[];
  description: string;
  weight: number; // 0-10 (risk score: 0=safe, 10=high risk)
  function?: string;
  source?: string;
  commonIn?: string;
  alternatives?: string[];
  details?: string;
  benefits?: Benefit[];
}

// ─── Ingredient Database ────────────────────────────────────────────────────
// Minimum 80 ingredients covering all Severity categories

export const INGREDIENT_DB: IngredientInfo[] = [
  // ── 1. HARMFUL (18 ingredients) ───────────────────────────────────────────
  {
    name: "Methylparaben",
    categories: ["harmful"],
    description:
      "Säilöntäaine, joka imeytyy ihoon ja voi häiritä hormonitoimintaa. Estrogeeninen vaikutus.",
    weight: 7,
    function: "Säilöntäaine",
    commonIn: "Shampoot, hoitoaineet, vartalovoiteet, meikit",
    alternatives: ["Ethylhexylglycerin", "Phenoxyethanol", "Sodium Benzoate"],
    details: "Parabeeni, joka on yhdistetty hormonihäiriöihin eläintutkimuksissa. EU sallii mutta rajoittaa pitoisuutta.",
  },
  {
    name: "Ethylparaben",
    categories: ["harmful"],
    description:
      "Parabeeni, jolla on mahdollisia hormonihäiriövaikutuksia. Estrogeenireseptoriin sitoutuva.",
    weight: 6,
    function: "Säilöntäaine",
    commonIn: "Voiteet, shampoot, kosmetiikka",
    alternatives: ["Phenoxyethanol", "Potassium Sorbate"],
    details: "Lyhytketjuinen parabeeni, jonka hormonivaikutus on heikompi kuin propyyli- ja butyyliparabeenilla.",
  },
  {
    name: "Propylparaben",
    categories: ["harmful"],
    description:
      "Parabeeni, jolla on voimakkaampi estrogeeninen vaikutus kuin metyyliparabeenilla.",
    weight: 8,
    function: "Säilöntäaine",
    commonIn: "Kosteusvoiteet, vartalonpesuaineet, meikkituotteet",
    alternatives: ["Ethylhexylglycerin", "Sodium Benzoate"],
    details: "EU rajoittaa pitoisuutta. Luokiteltu hormonihäiriköksi.",
  },
  {
    name: "Butylparaben",
    categories: ["harmful"],
    description:
      "Pisimpään ihoon imeytyvä parabeeni, vahva estrogeeninen vaikutus.",
    weight: 9,
    function: "Säilöntäaine",
    commonIn: "Silmämeikit, kasvovoiteet, aurinkosuojat",
    alternatives: ["Phenoxyethanol", "Ethylhexylglycerin"],
    details: "Kielletty tietyissä tuotteissa EU:ssa. Yhdistetty lisääntymisterveyden riskeihin.",
  },
  {
    name: "Sodium Lauryl Sulfate",
    aliases: ["SLS"],
    categories: ["harmful"],
    description:
      "Voimakas puhdistusaine, joka ärsyttää ihoa ja silmiä. Poistaa ihon luonnollisia öljyjä.",
    weight: 6,
    function: "Pinta-aktiivinen aine, vaahdotin",
    commonIn: "Shampoot, hammastahnat, suihkugeelit, kasvojenpuhdistusaineet",
    alternatives: ["Sodium Cocoyl Isethionate", "Coco Glucoside", "Decyl Glucoside"],
    details: "Valmistetaan tyypillisesti palmuöljystä tai kookosöljystä. Eri asia kuin SLES.",
  },
  {
    name: "Sodium Laureth Sulfate",
    aliases: ["SLES"],
    categories: ["harmful"],
    description:
      "Puhdistusaine, vähemmän ärsyttävä kuin SLS mutta saattaa sisältää 1,4-dioksaanijäämiä.",
    weight: 5,
    function: "Pinta-aktiivinen aine, vaahdotin",
    commonIn: "Shampoot, suihkugeelit, kylpyvaahdot",
    alternatives: ["Coco Glucoside", "Decyl Glucoside", "Sodium Cocoyl Isethionate"],
    details: "1,4-dioksaani on mahdollinen karsinogeeni, jota voi muodostua valmistusprosessissa.",
  },
  {
    name: "Dibutyl Phthalate",
    aliases: ["DBP"],
    categories: ["harmful"],
    description:
      "Ftaalatti, joka häiritsee hormonitoimintaa ja on yhdistetty lisääntymisterveyden ongelmiin.",
    weight: 9,
    function: "Pehmennin, liuotin",
    commonIn: "Kynsilakat, hajuvedet (kielletty EU:ssa kosmetiikassa)",
    alternatives: ["Diethyl Phthalate", "ACRYLATES COPOLYMER"],
    details: "Kielletty EU:n kosmetiikka-asetuksessa. Saattaa esiintyä tuontituotteissa.",
  },
  {
    name: "Diethyl Phthalate",
    aliases: ["DEP"],
    categories: ["harmful"],
    description:
      "Ftaalatti, jota käytetään hajusteiden kiinnittämiseen. Mahdollinen hormonihäirikkö.",
    weight: 7,
    function: "Hajusteen kiinnite, liuotin",
    commonIn: "Hajuvedet, hajustetut voiteet, hiusmuotoilutuotteet",
    alternatives: ["Triethyl Citrate", "Benzyl Benzoate"],
    details: "Sallittu EU:ssa rajoituksin, mutta herättää turvallisuushuolia.",
  },
  {
    name: "Formaldehyde",
    categories: ["harmful"],
    description:
      "Tunnettu karsinogeeni ja allergeeni. Käytetään säilöntäaineena ja kynsikovettajana.",
    weight: 10,
    function: "Säilöntäaine, kovete",
    commonIn: "Kynsikovettajat, hiusoikaisuaineet (harvoin nykyisin)",
    alternatives: ["Phenoxyethanol", "Ethylhexylglycerin"],
    details: "Luokiteltu ihmiselle mahdolliseksi syöpävaaralliseksi (IARC Group 1).",
  },
  {
    name: "Quaternium-15",
    categories: ["harmful"],
    description:
      "Formaldehydin vapauttaja. Vapauttaa formaldehydiä hitaasti tuotteessa säilöntävaikutuksen aikaansaamiseksi.",
    weight: 8,
    function: "Säilöntäaine",
    commonIn: "Shampoot, hoitoaineet, meikit (vähenevässä määrin)",
    alternatives: ["Phenoxyethanol", "Potassium Sorbate", "Sodium Benzoate"],
    details: "Allergeeninen. Voi aiheuttaa ihottumaa. Korvataan yhä useammin turvallisemmilla vaihtoehdoilla.",
  },
  {
    name: "Butylated Hydroxyanisole",
    aliases: ["BHA"],
    categories: ["harmful"],
    description:
      "Synteettinen antioksidantti ja säilöntäaine. Mahdollinen hormonihäirikkö ja karsinogeeni.",
    weight: 7,
    function: "Antioksidantti, säilöntäaine",
    commonIn: "Huulipunat, silmämeikit, aurinkovoiteet",
    alternatives: ["Tocopherol", "Ascorbic Acid", "Rosemary Extract"],
    details: "ELINKArvioitu: IARC luokiteltu mahdolliseksi karsinogeeniksi. EU rajoittaa pitoisuutta.",
  },
  {
    name: "Butylated Hydroxytoluene",
    aliases: ["BHT"],
    categories: ["harmful"],
    description:
      "Synteettinen antioksidantti, joka estää rasvojen hapettumista. Kiistanalainen turvallisuus.",
    weight: 6,
    function: "Antioksidantti, säilöntäaine",
    commonIn: "Huulipunat, kosteusvoiteet, meikit",
    alternatives: ["Tocopherol", "Rosemary Leaf Extract", "Ascorbyl Palmitate"],
    details: "EU sallii rajoituksin. Eläintutkimuksissa yhdistetty hormonihäiriöihin.",
  },
  {
    name: "Triclosan",
    categories: ["harmful"],
    description:
      "Antibakteerinen aine, joka voi häiritä kilpirauhashormonitoimintaa ja edistää mikrobilääkeresistenssiä.",
    weight: 8,
    function: "Antibakteerinen aine",
    commonIn: "Saippuat, suihkugeelit, hammastahnat, antiperspirantit",
    alternatives: ["Benzalkonium Chloride (low conc.)", "Probiootit"],
    details: "Kielletty EU:ssa useimmissa kosmetiikkatuotteissa. Ympäristömyrkky.",
  },
  {
    name: "Coal Tar",
    categories: ["harmful"],
    description:
      "Kivihiiliterva, tunnettu karsinogeeni. Käytetään hilse- ja psoriasistuotteissa.",
    weight: 10,
    function: "Hilseilyä vähentävä, psoriasishoito",
    commonIn: "Hilseshampoot, psoriasishoitoaineet",
    alternatives: ["Salicylic Acid", "Ketoconazole", "Zinc Pyrithione"],
    details: "Luokiteltu ihmiselle syöpävaaralliseksi. EU rajoittaa pitoisuutta.",
  },
  {
    name: "Hydroquinone",
    categories: ["harmful", "pregnancy"],
    description:
      "Ihoa vaalentava aine. Mahdollinen karsinogeeni, kielletty EU:n kosmetiikassa.",
    weight: 9,
    function: "Ihoa vaalentava aine",
    commonIn: "Ihoa vaalentavat voiteet (kielletty EU:ssa)",
    alternatives: ["Kojic Acid", "Vitamin C", "Azelaic Acid", "Tranexamic Acid"],
    details: "Kielletty EU:n kosmetiikkatuotteissa. Saattaa aiheuttaa okkronoosia (ihon tummumista).",
  },
  {
    name: "Oxybenzone",
    aliases: ["Benzophenone-3"],
    categories: ["harmful"],
    description:
      "Kemiallinen UV-suodatin, joka imeytyy ihoon ja voi häiritä hormonitoimintaa.",
    weight: 7,
    function: "UV-suodatin",
    commonIn: "Aurinkovoiteet, huulituotteet, meikit",
    alternatives: ["Zinc Oxide", "Titanium Dioxide", "Avobenzone"],
    details: "Imeytyy verenkiertoon. Kielletty Havaijilla ja Key Westissä koralliriuttojen suojelemiseksi.",
    benefits: ["uv-protection"],
  },
  {
    name: "Octinoxate",
    aliases: ["Ethylhexyl Methoxycinnamate"],
    categories: ["harmful"],
    description:
      "Kemiallinen UV-suodatin, imeytyy ihoon ja voi häiritä hormonitoimintaa. Haitallinen vesieliöille.",
    weight: 6,
    function: "UV-suodatin",
    commonIn: "Aurinkovoiteet, päivävoiteet, huulituotteet",
    alternatives: ["Zinc Oxide", "Titanium Dioxide"],
    details: "Kielletty Havaijilla. Vaikuttaa kilpirauhashormoneihin eläinkokeissa.",
    benefits: ["uv-protection"],
  },
  {
    name: "PEG-100 Stearate",
    categories: ["harmful"],
    description:
      "PEG-yhdiste, joka saattaa sisältää etyleenioksidi- ja 1,4-dioksaanijäämiä.",
    weight: 4,
    function: "Emulgointiaine, koostumuksen parantaja",
    commonIn: "Kosteusvoiteet, aurinkovoiteet, meikit",
    alternatives: ["Glyceryl Stearate", "Cetearyl Olivate", "Cetearyl Alcohol"],
    details: "PEG-yhdisteiden valmistusprosessi voi tuottaa epäpuhtauksia.",
  },

  // ── 2. FRAGRANCE ALLERGENS (EU — 18 ingredients) ─────────────────────────
  {
    name: "Limonene",
    categories: ["allergen", "fragrance"],
    description:
      "Sitruunan tuoksuinen yhdiste. Yleinen EU-allergeeni. Hapettuessaan herkistävä.",
    weight: 5,
    function: "Tuoksuaine",
    source: "Sitrushedelmien kuori",
    commonIn: "Hajuvedet, saippuat, vartaloöljyt, puhdistusaineet",
    alternatives: ["Fragrance-free -tuotteet"],
    details: "EU: n luetteloitu allergeeni. Hapettuessaan (limonene hydroperoxide) voi aiheuttaa allergiaa.",
  },
  {
    name: "Linalool",
    categories: ["allergen", "fragrance"],
    description:
      "Kukkainen tuoksuaine. Yleinen EU-allergeeni. Hapettuessaan herkistävä.",
    weight: 4,
    function: "Tuoksuaine",
    source: "Laventeli, rosmariini, appelsiininkukka",
    commonIn: "Hajuvedet, voiteet, shampoot, tuoksukynttilät",
    alternatives: ["Fragrance-free -tuotteet"],
    details: "Esiintyy luonnossa monissa eteerisissä öljyissä. Merkittävä allergeeni hapettuneessa muodossa.",
  },
  {
    name: "Citronellol",
    categories: ["allergen", "fragrance"],
    description:
      "Ruusuinen, sitruunamainen tuoksuaine. EU:n luetteloitu allergeeni.",
    weight: 4,
    function: "Tuoksuaine",
    source: "Sitronellaöljy, ruusuöljy",
    commonIn: "Hajuvedet, kynttilät, hyönteiskarkotteet, saippuat",
    alternatives: ["Fragrance-free -tuotteet"],
    details: "EU: n pakollisesti merkittävä allergeeni pitoisuuden ylittäessä 0,001% leave-on tuotteissa.",
  },
  {
    name: "Geraniol",
    categories: ["allergen", "fragrance"],
    description:
      "Ruusumainen tuoksuaine. EU-allergeeni, esiintyy luonnossa monissa kukkaöljyissä.",
    weight: 4,
    function: "Tuoksuaine",
    source: "Rose oil, geranium oil, palmarosa oil",
    commonIn: "Kukkaistuoksut, hoitoaineet, vartalovoiteet",
    alternatives: ["Fragrance-free -tuotteet"],
    details: "Luonnollisesti esiintyvä monokterpeeni. Herkistävä mahdollisesti ihokosketuksessa.",
  },
  {
    name: "Coumarin",
    categories: ["allergen", "fragrance"],
    description:
      "Vaniljantuoksuinen kumariiniyhdiste. EU-allergeeni, jolla on rajoitettu sallittu pitoisuus.",
    weight: 5,
    function: "Tuoksuaine",
    source: "Tuoksuherne, kaneli, tonkapapu",
    commonIn: "Hajuvedet, hajustetut kosmetiikkatuotteet",
    alternatives: ["Fragrance-free -tuotteet", "Vanilla Extract (puhdas)"],
    details: "EU rajoittaa pitoisuutta kosmetiikassa. Mahdollinen maksatoksinen suurina annoksina.",
  },
  {
    name: "Citral",
    categories: ["allergen", "fragrance"],
    description:
      "Sitruunainen tuoksuaine (sitruuna-aldehydi). EU:n luetteloitu allergeeni.",
    weight: 4,
    function: "Tuoksuaine",
    source: "Lemongrass oil, lemon oil, verbena",
    commonIn: "Hajuvedet, saippuat, puhdistusaineet, huulituotteet",
    alternatives: ["Fragrance-free -tuotteet"],
    details: "Luokiteltu ihoa herkistäväksi. Esimerkki: litsea cubeba -öljy on runsaasti citralia.",
  },
  {
    name: "Eugenol",
    categories: ["allergen", "fragrance"],
    description:
      "Mausteinen, neilikkamainen tuoksuaine. EU-allergeeni ja mahdollinen ihoärsyttäjä.",
    weight: 5,
    function: "Tuoksuaine",
    source: "Neilikkaöljy, kaneli, muskottipähkinä",
    commonIn: "Hajuvedet, hammastahnat, suuvedet, mausteiset tuoksut",
    alternatives: ["Fragrance-free -tuotteet"],
    details: "Käytetään myös hammaslääketieteessä. Voi aiheuttaa allergista kosketusihottumaa.",
  },
  {
    name: "Benzyl Alcohol",
    categories: ["allergen", "alcohol"],
    description:
      "Tuoksuaine ja säilöntäaine. EU-allergeeni ja alkoholi. Voi ärsyttää ihoa.",
    weight: 4,
    function: "Tuoksuaine, säilöntäaine, liuotin",
    commonIn: "Hajuvedet, voiteet, meikit",
    alternatives: ["Phenoxyethanol", "Fragrance-free -tuotteet"],
    details: "Sekä tuoksuaine että säilöntäaine. EU sallii säilöntäaineena 1% pitoisuuteen.",
  },
  {
    name: "Benzyl Salicylate",
    categories: ["allergen", "fragrance"],
    description:
      "Kukkainen, balsaminen tuoksuaine. EU:n allergeenilistalla ja mahdollinen hormonihäirikkö.",
    weight: 5,
    function: "Tuoksuaine, UV-absorboija",
    commonIn: "Hajuvedet, aurinkokosmetiikka, voiteet",
    alternatives: ["Fragrance-free -tuotteet"],
    details: "Saattaa häiritä hormonitoimintaa (anti-androgeeninen vaikutus).",
  },
  {
    name: "Cinnamal",
    aliases: ["Cinnamic Aldehyde"],
    categories: ["allergen", "fragrance"],
    description:
      "Kanelin tuoksuaine. Vahva allergeeni ja ihoärsyttäjä. EU:n pakollisesti merkittävä.",
    weight: 6,
    function: "Tuoksuaine",
    source: "Kaneliöljy",
    commonIn: "Hajuvedet, saippuat, mausteiset tuoksut, hammastahnat",
    alternatives: ["Fragrance-free -tuotteet"],
    details: "Yksi voimakkaimmista allergisoivista tuoksuaineista. Usein testattu patch-testiaine.",
  },
  {
    name: "Cinnamyl Alcohol",
    categories: ["allergen", "fragrance"],
    description:
      "Hyasinttimainen tuoksuaine. EU-allergeeni, esiintyy luonnossa kanelissa.",
    weight: 4,
    function: "Tuoksuaine",
    source: "Kaneli, styraksipalsami",
    commonIn: "Hajuvedet, kosmetiikka, saippuat",
    alternatives: ["Fragrance-free -tuotteet"],
    details: "Herkistävä. Saattaa aiheuttaa allergisia reaktioita herkällä iholla.",
  },
  {
    name: "Farnesol",
    categories: ["allergen", "fragrance"],
    description:
      "Kukkainen tuoksuaine. EU:n luetteloitu allergeeni, esiintyy monissa kukkaöljyissä.",
    weight: 4,
    function: "Tuoksuaine",
    source: "Linden blossom, tuberose, chamomile",
    commonIn: "Kukkaistuoksut, voiteet, hajuvedet",
    alternatives: ["Fragrance-free -tuotteet"],
    details: "Luonnollinen seskviterpeeni. Myös antiandrogeeninen vaikutus tunnettu.",
  },
  {
    name: "Hexyl Cinnamal",
    categories: ["allergen", "fragrance"],
    description:
      "Kukkainen, jasmiinimainen tuoksuaine. EU:n luetteloitu allergeeni.",
    weight: 3,
    function: "Tuoksuaine",
    commonIn: "Hajuvedet, saippuat, hiusmuotoilutuotteet",
    alternatives: ["Fragrance-free -tuotteet"],
    details: "Yleisin jasmiinin tuoksun komponentti synteettisissä tuoksuissa.",
  },
  {
    name: "Hydroxycitronellal",
    categories: ["allergen", "fragrance"],
    description:
      "Kukkainen, liljatuoksuinen allergeeni. EU:n luetteloima tuoksuaine.",
    weight: 4,
    function: "Tuoksuaine",
    commonIn: "Hajuvedet, kukkaistuoksut, kosmetiikka",
    alternatives: ["Fragrance-free -tuotteet"],
    details: "Synteettinen tuoksuaine. Tunnettu herkistävästä potentiaalistaan.",
  },
  {
    name: "Isoeugenol",
    categories: ["allergen", "fragrance"],
    description:
      "Mausteinen, neilikkamainen tuoksuaine. EU-allergeeni, herkistävämpi kuin eugenoli.",
    weight: 6,
    function: "Tuoksuaine",
    source: "Ylang-ylang, neilikka, muskottipähkinä",
    commonIn: "Hajuvedet, mausteiset tuoksut, saippuat",
    alternatives: ["Fragrance-free -tuotteet"],
    details: "Vahvempi allergeeni kuin eugenoli. Rajoitettu pitoisuus EU:ssa.",
  },
  {
    name: "Butylphenyl Methylpropional",
    aliases: ["Lilial", "Lily Aldehyde"],
    categories: ["allergen", "fragrance"],
    description:
      "Liljatuoksuinen allergeeni. Luokiteltu lisääntymistoksiseksi EU:ssa (2022).",
    weight: 8,
    function: "Tuoksuaine",
    commonIn: "Hajuvedet, saippuat, pesuaineet, voiteet",
    alternatives: ["Fragrance-free -tuotteet"],
    details: "Kielletty EU:n kosmetiikassa maaliskuusta 2022 alkaen lisääntymistoksisuuden vuoksi.",
  },
  {
    name: "Amyl Cinnamal",
    categories: ["allergen", "fragrance"],
    description:
      "Kukkainen, jasmiinimainen tuoksuaine. EU:n luetteloitu allergeeni.",
    weight: 3,
    function: "Tuoksuaine",
    commonIn: "Hajuvedet, kosmetiikka, saippuat",
    alternatives: ["Fragrance-free -tuotteet"],
    details: "Yleisesti käytetty kukkaistuoksuissa. Vähemmän herkistävä kuin muut allergeenit.",
  },
  {
    name: "Methyl 2-Octynoate",
    categories: ["allergen", "fragrance"],
    description:
      "Voimakas, violettimainen tuoksuaine. EU:n luetteloitu allergeeni.",
    weight: 4,
    function: "Tuoksuaine",
    commonIn: "Hajuvedet, saippuat",
    alternatives: ["Fragrance-free -tuotteet"],
    details: "Viileä, violettimainen tuoksu. Käytetään viikunatuoksuissa ja merellisissä fragranseissa.",
  },

  // ── 3. MOISTURIZING / GOOD (12 ingredients) ──────────────────────────────
  {
    name: "Glycerin",
    aliases: ["Glycerol"],
    categories: ["note"],
    description:
      "Luonnollinen kosteuttaja (humektantti). Vetää kosteutta ihoon ja parantaa ihonesteettisyyttä.",
    weight: 1,
    function: "Kosteuttaja, pehmentäjä",
    source: "Kasviöljyt (palmu, kookos) tai synteettinen",
    commonIn: "Lähes kaikki kosteusvoiteet, saippuat, seerumit",
    details: "Yleisin ja turvallisin kosteuttaja. Saattaa tukkia ihohuokosia harvoilla (comedogenic rating 0).",
    benefits: ["moisturizing"],
  },
  {
    name: "Sodium Hyaluronate",
    aliases: ["Hyaluronic Acid"],
    categories: ["note"],
    description:
      "Tehokas kosteudensitoja, sitoo jopa 1000 kertaa oman painonsa verran vettä.",
    weight: 0,
    function: "Kosteuttaja, ihon kimmoisuuden ylläpitäjä",
    source: "Biotechnologisesti tuotettu (bakteerifermentaatio)",
    commonIn: "Seerumit, kosteusvoiteet, silmävoiteet, naamiot",
    details: "Pienempi molekyylipaino (natriumhyaluronaatti) tunkeutuu syvemmälle kuin hyaluronihappo.",
    benefits: ["moisturizing", "anti-aging"],
  },
  {
    name: "Niacinamide",
    aliases: ["Nicotinamide", "Vitamin B3"],
    categories: ["note"],
    description:
      "Monitoimivaikuttaja: vähentää punoitusta, säätelee talintuotantoa, kirkastaa ihoa, vahvistaa ihosuojaa.",
    weight: 0,
    function: "Ihoa kirkastava, talintasaus, antioksidantti",
    commonIn: "Seerumit, kosteusvoiteet, puhdistusaineet",
    details: "Toimii 2-5% pitoisuuksissa. Sopii useimmille ihotyypeille. Parantaa ihosuojaa.",
    benefits: ["brightening", "soothing", "antioxidant", "barrier-support"],
  },
  {
    name: "Squalane",
    categories: ["note"],
    description:
      "Kehon omaa talia muistuttava öljy. Kevyt, kosteuttava, sopii kaikille ihotyypeille.",
    weight: 0,
    function: "Pehmentäjä, kosteuttaja",
    source: "Kasviperäinen (oliivit, sokeriruoko) - ei pidä sekoittaa eläinperäiseen skvaleeniin",
    commonIn: "Seerumit, kosteusvoiteet, kasvoöljyt",
    details: "Toisin kuin skvaleeni (squalene), tämä on stabiili eikä härskiinny. Erinomainen kuivalle iholle.",
    benefits: ["moisturizing", "soothing", "barrier-support"],
  },
  {
    name: "Ceramide NP",
    aliases: ["Ceramide 3"],
    categories: ["note"],
    description:
      "Ihon omaa lipidisuojaa muistuttava keramidi. Vahvistaa ihon suojabarriääriä ja sitoo kosteutta.",
    weight: 0,
    function: "Ihosuojan vahvistaja, kosteudenpidätys",
    source: "Synteettinen (identtinen luonnollisen kanssa)",
    commonIn: "Kosteusvoiteet, seerumit, kuivalle iholle suunnatut tuotteet",
    details: "Oleellinen ainesosa atooppisen ihon ja ekseeman hoidossa. Korvaa ihon omia keramideja.",
    benefits: ["barrier-support", "moisturizing", "soothing"],
  },
  {
    name: "Panthenol",
    aliases: ["Provitamin B5", "Dexpanthenol"],
    categories: ["note"],
    description:
      "Pro-vitamiini B5. Kosteuttaa, rauhoittaa ja auttaa ihon korjautumisessa.",
    weight: 0,
    function: "Kosteuttaja, ihoa rauhoittava, korjaava",
    commonIn: "Kosteusvoiteet, seerumit, haavoja parantavat voiteet, hiusnaamiot",
    details: "Imeytyy ihoon ja muuttuu pantoteenihapoksi. Suositeltu atooppiselle iholle.",
    benefits: ["moisturizing", "soothing", "barrier-support"],
  },
  {
    name: "Urea",
    categories: ["note"],
    description:
      "Luonnollinen kosteuttaja ja hellävarainen kuorija. Auttaa kuivaan ja hilseilevään ihoon.",
    weight: 1,
    function: "Kosteuttaja, keratolyytti (kuoriva)",
    source: "Synteettinen (identtinen ihon luonnollisen urean kanssa)",
    commonIn: "Jalkavoiteet, kuivan ihon voiteet, psoriasistuotteet",
    details: "10%+ pitoisuus on kuoriva, alle 5% kosteuttava. Voi kirvellä rikkinäisellä iholle.",
    benefits: ["moisturizing"],
  },
  {
    name: "Butyrospermum Parkii Butter",
    aliases: ["Shea Butter"],
    categories: ["note"],
    description:
      "Runsaasti rasvahappoja ja E-vitamiinia sisältävä voide. Syväkosteuttava ja ravitseva.",
    weight: 1,
    function: "Pehmentäjä, kosteuttaja",
    source: "Karitevoipuun pähkinät",
    commonIn: "Vartalovoiteet, käsivoiteet, huultenhoito, kuivalle iholle",
    details: "Ei-komedogeeninen useimmille. Sisältää anti-inflammatorisia triterpeenejä.",
    benefits: ["moisturizing", "soothing", "antioxidant"],
  },
  {
    name: "Simmondsia Chinensis Oil",
    aliases: ["Jojoba Oil"],
    categories: ["note"],
    description:
      "Ihon talia muistuttava kasviöljy. Kevyt, kosteuttava, sopii rasvoittuvalle iholle.",
    weight: 1,
    function: "Pehmentäjä, kosteuttaja",
    source: "Jojobakasvin siemenet",
    commonIn: "Kasvoöljyt, kosteusvoiteet, puhdistusaineet, hiusöljyt",
    details: "Oikeastaan kasvivaha, ei öljy. Koostumukseltaan lähellä ihon omaa talia (skvaleenia).",
    benefits: ["moisturizing", "barrier-support"],
  },
  {
    name: "Sodium PCA",
    categories: ["note"],
    description:
      "Luonnollinen kosteustekijä (NMF). Ihon omaa kosteustasapainoa ylläpitävä aine.",
    weight: 0,
    function: "Kosteuttaja",
    source: "Kasviperäinen (amino-hapoista fermentoimalla)",
    commonIn: "Kosteusvoiteet, seerumit, kosteuttavat suihkugeelit",
    details: "Osa ihon luonnollista kosteustekijää (NMF). Auttaa kosteuden sitoutumisessa ihoon.",
    benefits: ["moisturizing"],
  },
  {
    name: "Aloe Barbadensis Leaf Juice",
    aliases: ["Aloe Vera"],
    categories: ["note"],
    description:
      "Rauhoittava ja kosteuttava kasviuute. Sisältää vitamiineja, mineraaleja ja antioksidantteja.",
    weight: 0,
    function: "Kosteuttaja, rauhoittava, antioksidantti",
    source: "Aloe veran lehdet",
    commonIn: "Aurinkotuotteet, kosteusvoiteet, rauhoittavat naamiot, geelit",
    details: "Parhaimmillaan kylmäpuristettuna (kirkas geeli). Voi aiheuttaa harvoin allergiaa.",
    benefits: ["soothing", "moisturizing", "antioxidant"],
  },
  {
    name: "Beta-Glucan",
    categories: ["note"],
    description:
      "Kaurasta tai hiivasta saatava polysakkaridi. Tehokas kosteuttaja ja immuunipuolustuksen vahvistaja.",
    weight: 0,
    function: "Kosteuttaja, ihon suojaus",
    source: "Kaura, hiiva, sienet",
    commonIn: "Seerumit, kosteusvoiteet, herkälle iholle",
    details: "Vahvistaa ihon immuunipuolustusta. Sopii erityisesti herkälle iholle.",
    benefits: ["moisturizing", "soothing", "barrier-support"],
  },

  // ── 4. SILICONES (11 ingredients) ─────────────────────────────────────────
  {
    name: "Dimethicone",
    categories: ["silicone"],
    description:
      "Yleisin silikoni. Muodostaa ihon pinnalle hengittävän kalvon, silottaa ja suojaa.",
    weight: 3,
    function: "Pehmentäjä, kalvonmuodostaja, ihon silottaja",
    commonIn: "Primerit, kosteusvoiteet, meikkivoiteet, hiusseerumit",
    alternatives: ["Squalane", "Caprylic/Capric Triglyceride"],
    details: "Ei imeydy ihoon. Saattaa tukkia huokosia rasvoittuvalla iholle. Täysin inertti.",
  },
  {
    name: "Cyclomethicone",
    categories: ["silicone"],
    description:
      "Haihtuva silikoni, joka jättää ihon pehmeäksi ilman rasvaista tunnetta.",
    weight: 3,
    function: "Pehmentäjä, haihtuva kantaja-aine",
    commonIn: "Primerit, aurinkovoiteet, hiusmuotoilutuotteet, antiperspirantit",
    alternatives: ["Dimethicone", "Squalane"],
    details: "Haihtuu iholta nopeasti. Ympäristöhuolia (bioakkumulaatio).",
  },
  {
    name: "Cyclopentasiloxane",
    categories: ["silicone"],
    description:
      "Haihtuva syklinen silikoni. Antaa silkinpehmeän tunteen ilman rasvaisuutta.",
    weight: 4,
    function: "Pehmentäjä, haihtuva kantaja-aine",
    commonIn: "Hiustenhoitoaineet, muotoilutuotteet, meikkivoiteet, deodorantit",
    alternatives: ["Dimethicone", "Coco-Caprylate"],
    details: "Ympäristölle haitallinen (bioakkumuloituva). EU rajoittaa käyttöä huuhtelutuotteissa.",
  },
  {
    name: "Dimethiconol",
    categories: ["silicone"],
    description:
      "Korkeamman viskositeetin silikoni. Pitkäkestoinen siloittava vaikutus.",
    weight: 3,
    function: "Pehmentäjä, kalvonmuodostaja",
    commonIn: "Hiushoidot (leave-in), vartalovoiteet, meikit",
    alternatives: ["Dimethicone", "Squalane"],
    details: "Jättää iholle ja hiuksiin pitkäkestoisen kalvon. Usein yhdistetty dimetikoniin.",
  },
  {
    name: "Amodimethicone",
    categories: ["silicone"],
    description:
      "Kationinen silikoni, joka kiinnittyy hiuksiin. Vähentää sähköisyyttä ja takkuuntumista.",
    weight: 3,
    function: "Hiustenhoitosilikoni, sähköisyydenesto",
    commonIn: "Hoitoaineet, hiusnaamiot, leave-in -hoitoaineet",
    alternatives: ["Dimethicone", "Brassica Alcohol"],
    details: "Poistuu hiuksista sulfaatittomilla puhdistusaineilla vain osittain.",
  },
  {
    name: "Phenyl Trimethicone",
    categories: ["silicone"],
    description:
      "Fenyylisilikoni, jolla on korkea taitekerroin. Antaa kiiltoa ja silottavuutta.",
    weight: 2,
    function: "Kiillon antaja, pehmentäjä",
    commonIn: "Hiustenkiiltonesteet, huulipunat, meikkivoiteet",
    alternatives: ["Dimethicone"],
    details: "Käytetään erityisesti tuotteissa, joissa halutaan kiiltoa ja sileyttä.",
  },
  {
    name: "Cetearyl Methicone",
    categories: ["silicone"],
    description:
      "Mieto silikoni, jota käytetään pehmentävänä ja kosteuttavana ainesosana.",
    weight: 2,
    function: "Pehmentäjä",
    commonIn: "Kosteusvoiteet, vartalovoiteet",
    alternatives: ["Squalane", "Cetearyl Alcohol"],
    details: "Yksi miedommista silikoneista. Vähemmän todennäköisesti tukkii huokosia.",
  },
  {
    name: "Cyclohexasiloxane",
    categories: ["silicone"],
    description:
      "Syklinen silikoni, haihtuu hitaammin kuin syklopentasiloksaani.",
    weight: 4,
    function: "Pehmentäjä, haihtuva kantaja-aine",
    commonIn: "Antiperspirantit, hiusmuotoilutuotteet, meikit",
    alternatives: ["Dimethicone", "Coco-Caprylate"],
    details: "Ympäristöhuolia, EU rajoittaa. Samankaltainen kuin syklopentasiloksaani.",
  },
  {
    name: "Stearyl Dimethicone",
    categories: ["silicone"],
    description:
      "Pitkäketjuinen silikoni, jota käytetään vedenkestävyyden parantamiseen.",
    weight: 2,
    function: "Pehmentäjä, vedenpitävä kalvo",
    commonIn: "Aurinkovoiteet, meikkivoiteet, huulipunat",
    alternatives: ["Dimethicone"],
    details: "Parantaa tuotteen vedenkestävyyttä ja levittyvyyttä.",
  },
  {
    name: "Trimethylsiloxysilicate",
    categories: ["silicone"],
    description:
      "Hartsimainen silikoni, muodostaa pitkäkestoisen, vedenkestävän kalvon.",
    weight: 3,
    function: "Kalvonmuodostaja, vedenkestävyys",
    commonIn: "Pitkäkestoiset meikit, vedenkestävät ripsivärit, aurinkovoiteet",
    alternatives: ["Dimethicone Crosspolymer"],
    details: "Antaa pitkäkestoisuutta ilman tahmeutta. Käytetään erityisesti 'wear-proof' tuotteissa.",
  },
  {
    name: "Polysilicone-11",
    categories: ["silicone"],
    description:
      "Elastomeerinen silikonipolymeeri. Muodostaa mattapintaisen, silottavan kalvon.",
    weight: 2,
    function: "Koostumuksen parantaja, silottaja",
    commonIn: "Primerit, meikkivoiteet, aurinkovoiteet",
    alternatives: ["Dimethicone Crosspolymer"],
    details: "Antaa tuotteelle geelimäisen koostumuksen ja mattapinnan.",
  },

  // ── 5. ALCOHOLS (6 ingredients) ──────────────────────────────────────────
  {
    name: "SD Alcohol 40",
    aliases: ["Alcohol Denat."],
    categories: ["alcohol"],
    description:
      "Denaturoitu alkoholi. Haihtuu nopeasti ja voi kuivattaa ihoa. Ärsyttävä rikkinäiselle iholle.",
    weight: 6,
    function: "Liuotin, antiseptinen, nopea kuivuminen",
    commonIn: "Kosteusvoiteet (geelit), aknehoito, antiperspirantit, hajuvedet",
    alternatives: ["Cetearyl Alcohol", "Witch Hazel (alkoholifree)"],
    details: "Kuivattava vaikutus. Pitkäaikainen käyttö voi vaurioittaa ihon suojabarriääriä.",
  },
  {
    name: "Denatured Alcohol",
    aliases: ["Alcohol Denat.", "SD Alcohol"],
    categories: ["alcohol"],
    description:
      "Alkoholi, johon on lisätty denaturointiaineita. Käytetään liuottimena ja antiseptinä.",
    weight: 6,
    function: "Liuotin, antiseptinen, nopeakuivuva",
    commonIn: "Aknehoitotuotteet, kasvovedet, antiperspirantit, geelit",
    alternatives: ["Cetearyl Alcohol", "Water-based formulas"],
    details: "Kuivattava. Voi aiheuttaa ihon punoitusta ja ärsytystä herkälle iholle.",
  },
  {
    name: "Isopropyl Alcohol",
    aliases: ["Isopropanol", "IPA"],
    categories: ["alcohol"],
    description:
      "Desinfioiva alkoholi. Vahvasti kuivattava ja ärsyttävä iholle.",
    weight: 7,
    function: "Liuotin, antiseptinen",
    commonIn: "Desinfiointiaineet, käsienpuhdistus, jotkin kasvovedet",
    alternatives: ["Ethanol (low conc.)", "Water + gentle cleanser"],
    details: "Vahvempi kuin etanoli. Kuivattaa ihoa merkittävästi. Vältettävä herkällä iholle.",
  },
  {
    name: "Ethanol",
    aliases: ["Alcohol", "Ethyl Alcohol"],
    categories: ["alcohol"],
    description:
      "Etyylialkoholi. Käytetään liuottimena ja vähentämään tuotteen viskositeettia.",
    weight: 5,
    function: "Liuotin, viskositeetin vähentäjä",
    commonIn: "Kasvovedet, hajuvedet, geelimäiset tuotteet",
    alternatives: ["Cetearyl Alcohol", "Propylene Glycol", "Butylene Glycol"],
    details: "Vähemmän kuivattava kuin isopropyylialkoholi, mutta silti kuivattava pitkäaikaiskäytössä.",
  },
  {
    name: "Cetearyl Alcohol",
    categories: ["note"],
    description:
      "Rasva-alkoholi. Toisin kuin lyhytketjuiset alkoholit, tämä on kosteuttava ja pehmentävä.",
    weight: 0,
    function: "Emulgointiaine, pehmentäjä, koostumuksen parantaja",
    source: "Kasviperäinen (kookos, palmu)",
    commonIn: "Kosteusvoiteet, hoitoaineet, emulsiot",
    details: "EI kuivattava kuten lyhytketjuiset alkoholit. Päinvastoin: kosteuttava ja hoitava.",
    benefits: ["moisturizing", "barrier-support"],
  },
  {
    name: "Myristyl Alcohol",
    categories: ["note"],
    description:
      "Rasva-alkoholi. Pehmentävä ja kosteuttava, käytetään emulgaattorina ja koostumuksen parantajana.",
    weight: 0,
    function: "Pehmentäjä, emulgointiaine",
    source: "Kasviperäinen",
    commonIn: "Kosteusvoiteet, voiteet, hiusvoiteet",
    details: "Hyvä alkoholi: kosteuttava rasva-alkoholi. Ei aiheuta kuivumista.",
    benefits: ["moisturizing"],
  },

  // ── 6. ANIMAL-DERIVED (7 ingredients) ────────────────────────────────────
  {
    name: "Lanolin",
    categories: ["animal"],
    description:
      "Lampaiden villasta saatava rasva-aines. Pehmentävä ja kosteuttava, mutta allergeeninen.",
    weight: 4,
    function: "Pehmentäjä, kosteuttaja",
    source: "Lampaiden villa",
    commonIn: "Huulirasvat, käsivoiteet, vartalovoiteet, imetysvoiteet",
    alternatives: ["Shea Butter", "Coconut Oil", "Squalane"],
    details: "Yleinen allergeeni. Saattaa aiheuttaa allergista kosketusihottumaa. Ei vegaaninen.",
  },
  {
    name: "Carmine",
    aliases: ["CI 75470", "Natural Red 4"],
    categories: ["animal"],
    description:
      "Punainen väriaine, joka valmistetaan kokenillikirvoista. Vahva allergeeni.",
    weight: 5,
    function: "Väriaine",
    source: "Kokenillikirva (Dactylopius coccus)",
    commonIn: "Huulipunat, poskipunat, luomivärit, kynsilakat",
    alternatives: ["Iron Oxides", "Mica", "Beetroot Extract (Red 40)"],
    details: "Voi aiheuttaa vaikeita allergisia reaktioita. Ei sovellu vegaaneille.",
  },
  {
    name: "Collagen",
    categories: ["animal"],
    description:
      "Eläinperäinen proteiini. Iholle levitettynä kosteuttaa, mutta ei lisää oman kollageenin tuotantoa.",
    weight: 3,
    function: "Kosteuttaja, ihon kimmoisuus",
    source: "Eläinten nahka, luut (naudat, kalat)",
    commonIn: "Seerumit, naamiot, kosteusvoiteet, ryppyvoiteet",
    alternatives: ["Plant-based Peptides", "Vegan Collagen (biotechnological)"],
    details: "Liian suuri molekyyli tunkeutuakseen ihoon. Toimii vain kosteuttajana. Ei vegaaninen.",
  },
  {
    name: "Keratin",
    categories: ["animal"],
    description:
      "Eläinperäinen proteiini, samaa proteiinia kuin ihmisen hiukset ja kynnet.",
    weight: 3,
    function: "Hiusten ja kynsien vahvistaja",
    source: "Eläinten sarvet, kaviot, höyhenet, villa",
    commonIn: "Hiustenhoitoaineet, hiusnaamiot, kynsituotteet",
    alternatives: ["Rice Protein", "Soy Protein", "Wheat Protein"],
    details: "Hydrolysoitu keratiini voi tunkeutua hiuksen pintaan. Ei vegaaninen.",
  },
  {
    name: "Beeswax",
    aliases: ["Cera Alba", "Apis Mellifera Wax"],
    categories: ["animal"],
    description:
      "Mehiläisten tuottama vaha. Koostumuksen antaja ja suojaava kalvonmuodostaja.",
    weight: 2,
    function: "Koostumuksen antaja, kalvonmuodostaja, pehmentäjä",
    source: "Mehiläisvaha",
    commonIn: "Huulirasvat, käsivoiteet, vartalovoiteet, meikit",
    alternatives: ["Candelilla Wax", "Carnauba Wax", "Sunflower Wax"],
    details: "Ei sovellu vegaaneille. Voi aiheuttaa allergiaa mehiläistuotteille herkille.",
  },
  {
    name: "Squalene",
    categories: ["animal"],
    description:
      "Eläinperäinen (hainmaksa) tai kasviperäinen öljy. Älä sekoita stabiilimpaan skvaleeniin.",
    weight: 3,
    function: "Pehmentäjä, kosteuttaja",
    source: "Hainmaksa (perinteisesti) tai kasvit (oliivi)",
    commonIn: "Kosteusvoiteet, seerumit, öljyt",
    alternatives: ["Squalane", "Jojoba Oil"],
    details: "Eri asia kuin skvaleeni (squalane)! Skvaleeni (tämä) on tyydyttymätön ja härskiintyy helposti.",
  },
  {
    name: "Silk Amino Acids",
    categories: ["animal"],
    description:
      "Silkkiperhojen kotelosta saatavia aminohappoja. Kosteuttava ja hiuksia silottava.",
    weight: 2,
    function: "Kosteuttaja, hiusten kuntoa parantava",
    source: "Silkkiperhosen kotelo",
    commonIn: "Hiushoitoaineet, hiusnaamiot, seerumit, saippuat",
    alternatives: ["Hydrolyzed Rice Protein", "Hydrolyzed Wheat Protein"],
    details: "Ei vegaaninen. Hydrolysoidut aminohapot ovat pienimolekyylisiä ja imeytyvät hyvin.",
  },

  // ── 7. COMEDOGENIC (7 ingredients) ──────────────────────────────────────
  {
    name: "Isopropyl Myristate",
    categories: ["comedogenic"],
    description:
      "Voimakkaasti komedogeeninen pehmentäjä ja koostumuksen parantaja. Tukkii helposti huokoset.",
    weight: 7,
    function: "Pehmentäjä, koostumuksen parantaja",
    commonIn: "Meikkivoiteet, kosteusvoiteet, aurinkovoiteet, aknehoito (ironisesti)",
    alternatives: ["Caprylic/Capric Triglyceride", "Squalane", "Jojoba Oil"],
    details: "Comedogenic rating 5/5. Erityisesti akne-ihon tulisi välttää tätä.",
  },
  {
    name: "Cocos Nucifera Oil",
    aliases: ["Coconut Oil"],
    categories: ["comedogenic"],
    description:
      "Kookosöljy. Kosteuttava mutta komedogeeninen monille. Tukkii ihohuokosia.",
    weight: 5,
    function: "Pehmentäjä, kosteuttaja",
    source: "Kookospähkinän liha",
    commonIn: "Vartaloöljyt, kosteusvoiteet, hiusöljyt, puhdistusaineet",
    alternatives: ["Squalane", "Jojoba Oil", "Hemp Seed Oil"],
    details: "Comedogenic rating 4/5. Sopii vartalo- ja hiustenhoitoon, mutta kasvoille komedogeeninen.",
    benefits: ["moisturizing"],
  },
  {
    name: "Theobroma Cacao Butter",
    aliases: ["Cocoa Butter"],
    categories: ["comedogenic"],
    description:
      "Kaakaovoi. Erittäin kosteuttava mutta tukkii helposti ihohuokosia.",
    weight: 5,
    function: "Pehmentäjä, kosteuttaja",
    source: "Kaakaopavut",
    commonIn: "Vartalovoiteet, huulituotteet, kuivalle iholle",
    alternatives: ["Shea Butter", "Mango Butter", "Squalane"],
    details: "Comedogenic rating 4/5. Erinomainen vartalolle, riskialtis kasvoille.",
    benefits: ["moisturizing"],
  },
  {
    name: "Acetylated Lanolin",
    categories: ["comedogenic", "animal"],
    description:
      "Lanoliinijohdos. Erittäin komedogeeninen, erityisesti akne-iholle ongelmallinen.",
    weight: 8,
    function: "Pehmentäjä, kosteuttaja",
    source: "Lampaan villa (johdannainen)",
    commonIn: "Kosteusvoiteet, huulituotteet, meikinpoisto",
    alternatives: ["Squalane", "Shea Butter", "Jojoba Oil"],
    details: "Comedogenic rating 5/5. Komedogeenisempi kuin tavallinen lanolin.",
  },
  {
    name: "Oleic Acid",
    categories: ["comedogenic"],
    description:
      "Omega-9-rasvahappo. Läpäisee ihoa hyvin, mutta on voimakkaasti komedogeeninen.",
    weight: 6,
    function: "Pehmentäjä, kosteuttaja",
    source: "Oliiviöljy, avokadoöljy, manteliöljy",
    commonIn: "Kasvoöljyt, kosteusvoiteet, puhdistusaineet",
    alternatives: ["Linoleic Acid (safflower oil)", "Squalane"],
    details: "Comedogenic rating 3-4/5. Korkealla oleiinihappopitoisuudella olevat öljyt komedogeenisempiä.",
  },
  {
    name: "Laureth-4",
    categories: ["comedogenic"],
    description:
      "Pinta-aktiivinen aine ja emulgointiaine. Tunnettu komedogeenisyydestään.",
    weight: 6,
    function: "Emulgointiaine, pinta-aktiivinen aine",
    commonIn: "Meikinpoistotuotteet, puhdistusaineet, kosteusvoiteet",
    alternatives: ["Decyl Glucoside", "Coco Glucoside"],
    details: "Comedogenic rating 5/5. Käytetään usein öljypohjaisissa puhdistajissa.",
  },
  {
    name: "Myristyl Myristate",
    categories: ["comedogenic"],
    description:
      "Pehmentävä ja koostumuksen parantava esteri. Vahvasti komedogeeninen.",
    weight: 6,
    function: "Pehmentäjä, koostumuksen parantaja",
    commonIn: "Kosteusvoiteet, meikkivoiteet, vartalovoiteet",
    alternatives: ["Caprylic/Capric Triglyceride", "Cetearyl Alcohol"],
    details: "Comedogenic rating 4/5. Usein akne-ihon ongelmia aiheuttava ainesosa.",
  },

  // ── 8. UV PROTECTION (7 ingredients) ─────────────────────────────────────
  {
    name: "Avobenzone",
    aliases: ["Butyl Methoxydibenzoylmethane"],
    categories: ["note"],
    description:
      "Laaja-alainen kemiallinen UV-suodatin (UVA I -suoja). Voi hajota valossa ilman stabilointia.",
    weight: 3,
    function: "UV-A -suodatin",
    commonIn: "Aurinkovoiteet, päivävoiteet",
    alternatives: ["Zinc Oxide", "Titanium Dioxide"],
    details: "Tarvitsee stabiloinnin (esim. oktokryleeni). Ei stabiili yksinään.",
    benefits: ["uv-protection"],
  },
  {
    name: "Zinc Oxide",
    categories: ["note"],
    description:
      "Fysikaalinen/mineraali UV-suodatin. Laaja-alainen UVA- ja UVB-suoja. Turvallinen ja hellävarainen.",
    weight: 0,
    function: "Fysikaalinen UV-suodatin",
    source: "Mineraali",
    commonIn: "Aurinkovoiteet (mineraali), vauvatuotteet, herkän ihon tuotteet",
    details: "Erittäin turvallinen. Nanopartikkelit eivät läpäise ihoa. Sopii herkälle iholle.",
    benefits: ["uv-protection", "soothing", "barrier-support"],
  },
  {
    name: "Titanium Dioxide",
    aliases: ["TiO2", "CI 77891"],
    categories: ["note"],
    description:
      "Fysikaalinen UVB-suodatin. Valkoinen pigmentti. Antaa UVB-suojaa ja päivitettynä UVA-suojaa.",
    weight: 1,
    function: "Fysikaalinen UV-suodatin, pigmentti",
    source: "Mineraali",
    commonIn: "Aurinkovoiteet, meikkivoiteet, mineraalimeikit",
    details: "Turvallinen. Nanopartikkelit vähentävät valkoista jäämää. Ei ärsytä ihoa.",
    benefits: ["uv-protection"],
  },
  {
    name: "Octocrylene",
    categories: ["note"],
    description:
      "Kemiallinen UVB-suodatin. Stabiloi avobentsonia ja antaa UVB-suojaa.",
    weight: 3,
    function: "UVB-suodatin, stabilointi",
    commonIn: "Aurinkovoiteet, päivävoiteet",
    alternatives: ["Titanium Dioxide", "Zinc Oxide"],
    details: "Saattaa aiheuttaa allergiaa erityisesti lapsilla. Ympäristöhuolia.",
    benefits: ["uv-protection"],
  },
  {
    name: "Homosalate",
    categories: ["note"],
    description:
      "Kemiallinen UVB-suodatin. Lisääntyy ihoon ja voi toimia hormonihäirikkönä.",
    weight: 5,
    function: "UVB-suodatin",
    commonIn: "Aurinkovoiteet, päivävoiteet",
    alternatives: ["Titanium Dioxide", "Zinc Oxide"],
    details: "Imeytyy verenkiertoon. FDA tutkii turvallisuutta. Ympäristölle haitallinen.",
    benefits: ["uv-protection"],
  },
  {
    name: "Octisalate",
    aliases: ["Ethylhexyl Salicylate"],
    categories: ["note"],
    description:
      "Kemiallinen UVB-suodatin. Heikko mutta turvallisempi kemiallinen UV-suodatin.",
    weight: 2,
    function: "UVB-suodatin",
    commonIn: "Aurinkovoiteet, päivävoiteet, huulituotteet",
    alternatives: ["Titanium Dioxide", "Zinc Oxide"],
    details: "Yksi turvallisemmista kemiallisista suodattimista. Käytetään usein yhdistelmänä.",
    benefits: ["uv-protection"],
  },

  // ── 9. PREGNANCY (5 additional - some overlap with harmful) ──────────────
  {
    name: "Retinol",
    aliases: ["Vitamin A", "Retinyl Alcohol"],
    categories: ["pregnancy"],
    description:
      "A-vitamiinijohdos. Tehokas anti-age-vaikuttaja, mutta teratogeeninen raskauden aikana.",
    weight: 8,
    function: "Ihon uudistaja, anti-age",
    commonIn: "Anti-age-seerumit, ryppyvoiteet, yövoiteet",
    alternatives: ["Bakuchiol", "Azelaic Acid", "Niacinamide"],
    details: "Vältettävä raskauden ja imetyksen aikana. Voi aiheuttaa sikiövaurioita.",
    benefits: ["anti-aging", "brightening"],
  },
  {
    name: "Retinyl Palmitate",
    categories: ["pregnancy"],
    description:
      "A-vitamiinin esteri. Heikompi kuin retinol, mutta silti raskauden aikana vältettävä.",
    weight: 6,
    function: "Anti-age, antioksidantti",
    commonIn: "Kosteusvoiteet, seerumit, silmänympärysvoiteet",
    alternatives: ["Bakuchiol", "Niacinamide", "Peptides"],
    details: "Muuttuu iholta retinolkisi. Turvallisempi kuin puhdas retinol mutta silti vältettävä.",
    benefits: ["anti-aging", "antioxidant"],
  },
  {
    name: "Salicylic Acid",
    aliases: ["BHA", "Beta Hydroxy Acid"],
    categories: ["pregnancy", "note"],
    description:
      "Beetahappo, kuorii ja puhdistaa huokosia. Turvallinen 2% pitoisuudessa, mutta suuremmat pitoisuudet vältettävä.",
    weight: 4,
    function: "Kuorinta-aine, huokosten puhdistaja",
    commonIn: "Aknetuotteet, kuorivat seerumit, kasvovedet",
    alternatives: ["Lactic Acid", "Mandelic Acid", "Azelaic Acid"],
    details: "Alle 2% pitoisuudet ovat turvallisia raskauden aikana. Salisyylihappojohdannaiset kuten betainisalisylaatti ovat turvallisempia.",
    benefits: ["brightening"],
  },
  {
    name: "Tretinoin",
    aliases: ["Retinoic Acid", "Vitamin A Acid"],
    categories: ["pregnancy"],
    description:
      "Retinoidi. Vahvin A-vitamiinijohdos. Teratogeeninen, ehdottomasti vältettävä raskauden aikana.",
    weight: 10,
    function: "Ihon uudistaja, akne- ja anti-age-hoito",
    commonIn: "Reseptivoiteet akneen ja anti-ageen",
    alternatives: ["Bakuchiol", "Azelaic Acid", "Niacinamide"],
    details: "Vain reseptillä. Ehdottomasti vältettävä raskauden ja imetyksen aikana ja sitä suunniteltaessa.",
    benefits: ["anti-aging", "brightening"],
  },
  {
    name: "Isotretinoin",
    categories: ["pregnancy"],
    description:
      "Suun kautta otettava retinoidi (aknen hoito). Erittäin teratogeeninen.",
    weight: 10,
    function: "Aknen systeemihoito",
    commonIn: "Reseptilääkkeet (Accutane ym.)",
    alternatives: ["Azelaic Acid", "Benzoyl Peroxide", "Niacinamide"],
    details: "EHdottomastI vältettävä raskauden aikana. Voi aiheuttaa vakavia sikiövaurioita.",
  },
  {
    name: "Phytoestrogens",
    categories: ["pregnancy"],
    description:
      "Kasviperäisiä estrogeeninkaltaisia yhdisteitä (soija, apila). Vältettävä raskauden aikana.",
    weight: 5,
    function: "Ihon kiinteyttäjä, antioksidantti",
    commonIn: "Anti-age-seerumit, hormonaaliset ihovoiteet",
    alternatives: ["Niacinamide", "Peptides", "Vitamin C"],
    details: "Saattaa vaikuttaa hormonitasapainoon. Vältä raskauden aikana varotoimenpiteenä.",
    benefits: ["antioxidant", "anti-aging"],
  },

  // ── 10. ANTIOXIDANTS (7 ingredients) ─────────────────────────────────────
  {
    name: "Ascorbic Acid",
    aliases: ["Vitamin C", "L-Ascorbic Acid"],
    categories: ["note"],
    description:
      "C-vitamiini. Tehokas antioksidantti, kirkastaa ihoa, edistää kollageenituotantoa.",
    weight: 0,
    function: "Antioksidantti, ihoa kirkastava, kollageenin stimuloija",
    commonIn: "Seerumit, kosteusvoiteet, kirkastavat naamiot",
    details: "Happamassa pH:ssa (2.5-3.5) toimiva. Hapettuu valossa ja ilmassa. Suositeltu tummassa pullossa.",
    benefits: ["antioxidant", "brightening", "anti-aging"],
  },
  {
    name: "Tocopherol",
    aliases: ["Vitamin E", "Alpha-Tocopherol"],
    categories: ["note"],
    description:
      "E-vitamiini. Antioksidantti, kosteuttava ja ihoa suojaava. Estää rasvojen härskiintymisen.",
    weight: 0,
    function: "Antioksidantti, kosteuttaja, säilöntä",
    source: "Kasviöljyt (vehnänalkio, auringonkukka)",
    commonIn: "Kosteusvoiteet, seerumit, öljyt, aurinkovoiteet",
    details: "Vahva antioksidantti. Yhdistetään usein C-vitamiinin kanssa stabiiliuden parantamiseksi.",
    benefits: ["antioxidant", "moisturizing", "barrier-support"],
  },
  {
    name: "Ferulic Acid",
    categories: ["note"],
    description:
      "Kasviperäinen antioksidantti. Vahvistaa C- ja E-vitamiinin vaikutusta ja stabiloi C-vitamiinia.",
    weight: 0,
    function: "Antioksidantti, stabiloija",
    source: "Vehnän, riisin, kauran leseet",
    commonIn: "Seerumit (erityisesti yhdistelmänä C+E+Ferulic), aurinkovoiteet",
    details: "Parantaa C- ja E-vitamiinin stabiiliutta ja tehoa. Suojahatuva vaikutus UV-säteilyä vastaan.",
    benefits: ["antioxidant", "anti-aging", "uv-protection"],
  },
  {
    name: "Resveratrol",
    categories: ["note"],
    description:
      "Viinirypäleistä ja marjoista saatava antioksidantti. Suojaa ihoa UV-säteilyltä ja ikääntymiseltä.",
    weight: 0,
    function: "Antioksidantti, ikääntymisenesto",
    source: "Viinirypäleet, mustikat, mulperinmarjat",
    commonIn: "Anti-age-seerumit, yövoiteet, ihosuojatuotteet",
    details: "Vahva antioksidantti. Aktivoi sirtuin-proteiineja, jotka liittyvät solujen ikääntymiseen.",
    benefits: ["antioxidant", "anti-aging", "soothing"],
  },
  {
    name: "Ubiquinone",
    aliases: ["Coenzyme Q10", "CoQ10"],
    categories: ["note"],
    description:
      "Kehon oma antioksidantti ja energiantuottaja. Vähenee iässä, paikalliskäyttö täydentää.",
    weight: 0,
    function: "Antioksidantti, energiantuottaja",
    source: "Synteettinen (identtinen kehon oman kanssa)",
    commonIn: "Anti-age-seerumit, kosteusvoiteet, silmänympärysvoiteet",
    details: "Pienimolekyylinen ja imeytyy hyvin. Vähentää juonteita ja parantaa ihon kimmoisuutta.",
    benefits: ["antioxidant", "anti-aging"],
  },
  {
    name: "Camellia Sinensis Leaf Extract",
    aliases: ["Green Tea Extract"],
    categories: ["note"],
    description:
      "Vihreä tee. Runsaasti polyfenoleja ja katekiineja. Voimakas antioksidantti ja rauhoittava.",
    weight: 0,
    function: "Antioksidantti, rauhoittava, tulehdusta vähentävä",
    source: "Teekasvin lehdet",
    commonIn: "Seerumit, kosteusvoiteet, naamiot, aknetuotteet",
    details: "EGCG-katekiini on vahvin antioksidantti. Vähentää punoitusta ja tulehdusta.",
    benefits: ["antioxidant", "soothing", "brightening", "anti-aging"],
  },
  {
    name: "Astaxanthin",
    categories: ["note"],
    description:
      "Mikrolevistä saatava karotenoidi. Erittäin vahva antioksidantti, suojaa UV-säteilyltä.",
    weight: 0,
    function: "Antioksidantti, UV-suoja",
    source: "Mikrolevä (Haematococcus pluvialis)",
    commonIn: "Anti-age-seerumit, aurinkovoiteet, kosteusvoiteet",
    details: "500-6000 kertaa vahvempi antioksidantti kuin C-vitamiini. Antaa ihon säihkymään.",
    benefits: ["antioxidant", "anti-aging", "uv-protection"],
  },

  // ── BONUS: Additional good ingredients and category fillers ──────────────

  // Barrier support / ceramides / peptides
  {
    name: "Palmitoyl Tripeptide-1",
    categories: ["note"],
    description:
      "Matriksiylipeptidi. Stimuloi kollageenin ja elastiinin tuotantoa, vähentää juonteita.",
    weight: 0,
    function: "Anti-age, peptidi",
    commonIn: "Anti-age-seerumit, silmänympärysvoiteet",
    details: "Signaalipetidi, joka jäljittelee kehon luonnollisia kollageenia stimuloivia signaaleja.",
    benefits: ["anti-aging", "barrier-support"],
  },
  {
    name: "Azelaic Acid",
    categories: ["note"],
    description:
      "Kasviperäinen happo. Vähentää tulehdusta, punoitusta ja hyperpigmentaatiota. Turvallinen raskauden aikana.",
    weight: 0,
    function: "Akne- ja pigmentaatiohoito, antioksidantti",
    source: "Vehnä, ohra (myös synteettinen)",
    commonIn: "Akne- ja ruusufinniseerumit, pigmenttituotteet",
    details: "Turvallinen raskauden aikana! Vähentää melasman aiheuttamaa pigmenttiä. Sopii herkälle iholle.",
    benefits: ["brightening", "soothing", "antioxidant"],
  },
  {
    name: "Bakuchiol",
    categories: ["note"],
    description:
      "Kasviperäinen retinolin korvike (Babchi-kasvi). Vähemmän ärsyttävä, turvallinen raskauden aikana.",
    weight: 0,
    function: "Anti-age, ihoa uudistava",
    source: "Psoralea corylifolia -kasvin siemenet",
    commonIn: "Anti-age-seerumit, kosteusvoiteet, silmänympärysvoiteet",
    details: "Raskauden aikana turvallinen retinolin korvike. Lievempi mutta tehokas anti-age-vaikutus.",
    benefits: ["anti-aging", "brightening", "antioxidant"],
  },
  {
    name: "Centella Asiatica Extract",
    aliases: ["Cica", "Gotu Kola", "Tiger Grass"],
    categories: ["note"],
    description:
      "Rauhoittava ja parantava kasviuute. Stimuloi kollageenituotantoa ja vähentää tulehdusta.",
    weight: 0,
    function: "Rauhoittava, parantava, antioksidantti",
    source: "Centella asiatica -kasvi",
    commonIn: "Sensitive skin -tuotteet, seerumit, kosteusvoiteet, naamiot",
    details: "Aasiassa 'nuoruuden lähde'. Sisältää asiaticoside-, madecassic- ja asiatic acid -yhdisteitä.",
    benefits: ["soothing", "anti-aging", "barrier-support", "antioxidant"],
  },
  {
    name: "Zinc Pyrithione",
    categories: ["note"],
    description:
      "Sinkkiyhdiste. Tehokas hilseen ja sienten torjunta. Käytetään hilseshampoissa.",
    weight: 3,
    function: "Antimikrobinen, hilseilyä vähentävä",
    commonIn: "Hilseshampoot, saippuat",
    alternatives: ["Ketoconazole", "Salicylic Acid", "Coal Tar"],
    details: "Tehokas Malassezia-sientä vastaan. Ympäristöhuolia vesistöissä.",
  },
  {
    name: "Phenoxyethanol",
    categories: ["note"],
    description:
      "Yleisin parabeeniton säilöntäaine. Turvallinen sallitussa pitoisuudessa (alle 1%).",
    weight: 2,
    function: "Säilöntäaine",
    commonIn: "Lähes kaikki parabeenittomat kosmetiikkatuotteet",
    alternatives: ["Ethylhexylglycerin", "Sodium Benzoate", "Potassium Sorbate"],
    details: "EU sallii 1% pitoisuuteen. Harvoin ärsyttävä. Korvaa parabeenit yhä useammin.",
  },
  {
    name: "Ethylhexylglycerin",
    categories: ["note"],
    description:
      "Mieto säilöntäaine ja ihonhoitoaine. Parantaa tuotteen kosteutta ja vähentää muiden säilöntäaineiden tarvetta.",
    weight: 1,
    function: "Säilöntäaine, kosteuttaja",
    commonIn: "Kosteusvoiteet, seerumit, luonnonkosmetiikka",
    details: "Yleinen parabeeniton säilöntäaine. Myös ihoa pehmentävä vaikutus.",
    benefits: ["moisturizing"],
  },
  {
    name: "Caprylic/Capric Triglyceride",
    categories: ["note"],
    description:
      "Kookosöljystä saatava kevyt öljy. Kosteuttava, ei-komedogeeninen, sopii kaikille ihotyypeille.",
    weight: 0,
    function: "Pehmentäjä, kosteuttaja",
    source: "Kookosöljy (fraktoitu)",
    commonIn: "Seerumit, kosteusvoiteet, öljypuhdistajat",
    details: "Erinomainen vaihtoehto komedogeenisille öljyille. Kevyt ja nopeasti imeytyvä.",
    benefits: ["moisturizing"],
  },
  {
    name: "Lactic Acid",
    categories: ["note"],
    description:
      "AHA-happo (maitohappo). Kuorii hellävaraisesti, kosteuttaa ja kirkastaa ihoa.",
    weight: 1,
    function: "Kuorinta-aine, kosteuttaja",
    source: "Maidon fermentaatio (nykyisin kasviperäinen)",
    commonIn: "Kuorivat seerumit, kosteusvoiteet, kirkastustuotteet",
    details: "Hellävaraisin AHA-happo. Turvallinen raskauden aikana. Myös kosteuttava vaikutus.",
    benefits: ["brightening", "moisturizing"],
  },
  {
    name: "Mandelic Acid",
    categories: ["note"],
    description:
      "AHA-happo (mantelihappo). Hellävarainen kuorija, sopii herkälle iholle ja tummemmille ihosävyille.",
    weight: 0,
    function: "Kuorinta-aine, kirkastaja",
    source: "Mantelit (synteettinen)",
    commonIn: "Kuorivat seerumit, kirkastavat hoidot, aknetuotteet",
    details: "Hellävaraisin AHA. Suurempi molekyyli = hitaampi imeytyminen = vähemmän ärsytystä.",
    benefits: ["brightening", "soothing"],
  },
  {
    name: "Glyceryl Stearate",
    categories: ["note"],
    description:
      "Luonnollinen emulgointiaine. Pehmentävä ja kosteuttava. Turvallinen ja ei-komedogeeninen.",
    weight: 0,
    function: "Emulgointiaine, pehmentäjä",
    source: "Kasviöljyt (palmu, kookos)",
    commonIn: "Kosteusvoiteet, emulsiot, voiteet",
    details: "Yleinen ja turvallinen emulgaattori. PEG-vapaa vaihtoehto PEG-stearaatille.",
    benefits: ["moisturizing"],
  },
  {
    name: "Coco Glucoside",
    categories: ["note"],
    description:
      "Kasviperäinen, hellävarainen pinta-aktiivinen aine. Sopii herkälle iholle.",
    weight: 0,
    function: "Pinta-aktiivinen aine, puhdistaja",
    source: "Kookosöljy ja glukoosi",
    commonIn: "Luonnonkosmetiikan puhdistusaineet, hellävaraiset shampoot, vauvanhoito",
    details: "Yksi hellävaraisimmista pinta-aktiivisista aineista. Biohajoava.",
  },
  {
    name: "Decyl Glucoside",
    categories: ["note"],
    description:
      "Kasviperäinen pinta-aktiivinen aine. Hellävarainen, biohajoava, sopii herkälle iholle.",
    weight: 0,
    function: "Pinta-aktiivinen aine, puhdistaja",
    source: "Kookosöljy ja glukoosi",
    commonIn: "Luonnonkosmetiikan shampoot, suihkugeelit, kasvojenpuhdistus",
    details: "Hellävarainen puhdistusaine. Biohajoava ja ympäristöystävällinen.",
  },
  {
    name: "Sodium Cocoyl Isethionate",
    categories: ["note"],
    description:
      "Hellävarainen, SLS-vapaa pinta-aktiivinen aine. Saippuan kaltainen, mutta pH-ystävällinen.",
    weight: 0,
    function: "Pinta-aktiivinen aine, puhdistaja",
    source: "Kookosöljy",
    commonIn: "Kasvojenpuhdistusjauheet, saippuat, shampoot (SLS-vapaat)",
    details: "SLS/SLES-korvike. Hellävarainen ja vaahtoava. Käytetään erityisesti kiinteissä puhdistajissa.",
  },
  {
    name: "Candelilla Wax",
    aliases: ["Euphorbia Cerifera Wax"],
    categories: ["note"],
    description:
      "Kasviperäinen vaha, mehiläisvahan vegaaninen korvike. Koostumuksen antaja.",
    weight: 0,
    function: "Koostumuksen antaja, kalvonmuodostaja",
    source: "Candelilla-kasvi (Euphorbia cerifera)",
    commonIn: "Huulipunat, huulirasvat, vegaaniset kosmetiikkatuotteet",
    details: "Vegaani vaihtoehto mehiläisvahalle. Antaa kiiltoa ja koostumusta.",
  },
];

// ─── Indices ─────────────────────────────────────────────────────────────────

// O(1) exact lookup Map — includes both primary names and aliases
export const NAME_INDEX: Map<string, IngredientInfo> = (() => {
  const map = new Map<string, IngredientInfo>();
  for (const ing of INGREDIENT_DB) {
    map.set(ing.name.toLowerCase(), ing);
    if (ing.aliases) {
      for (const alias of ing.aliases) {
        map.set(alias.toLowerCase(), ing);
      }
    }
  }
  return map;
})();

// Fuse.js index for fuzzy searching
export const FUSE_INDEX: Fuse<{ term: string; info: IngredientInfo }> = new Fuse(
  (() => {
    const items: { term: string; info: IngredientInfo }[] = [];
    for (const ing of INGREDIENT_DB) {
      items.push({ term: ing.name, info: ing });
      if (ing.aliases) {
        for (const alias of ing.aliases) {
          items.push({ term: alias, info: ing });
        }
      }
    }
    return items;
  })(),
  {
    keys: ["term"],
    includeScore: true,
    threshold: 0.4,
    distance: 100,
  }
);