export type Severity = "harmful" | "allergen" | "fragrance" | "alcohol" | "silicone" | "comedogenic" | "animal" | "pregnancy" | "note";

/**
 * Positiiviset edut joita ainesosa voi tuoda tuotteeseen. Aggregoidaan
 * analyzerissä ja näytetään yhteenvetokortilla muodossa esim.
 * "☀️ Sisältää UV-suojaa". Helppo laajentaa lisäämällä uusi avain
 * `BENEFIT_META`-objektiin.
 */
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
  /** Lyhyt yhden lauseen kuvaus, näytetään korteissa ja huomiolistoissa. */
  description: string;
  /** 0-10, contributes to score deduction */
  weight: number;

  // ---- Educational fields (optional) ----
  // Näytetään ainesosamodaalissa kun käyttäjä klikkaa ainesosaa.
  // Kaikki valinnaisia — tyhjät kentät yksinkertaisesti piilotetaan UI:sta.

  /** Mitä se tekee tuotteessa. Esim. "kosteuttaja", "säilöntäaine", "UV-suoja". */
  function?: string;
  /** Mistä se on peräisin. Esim. "kasviperäinen", "synteettinen", "biotekninen", "mineraali", "eläinperäinen". */
  source?: string;
  /** Tyypilliset tuoteryhmät joissa esiintyy. Esim. "kasvovoiteet, hoitoaineet, seerumit". */
  commonIn?: string;
  /** Vaihtoehtoiset ainesosat (esim. eläinperäisille kasvipohjainen vaihtoehto). */
  alternatives?: string[];
  /** Pidempi 2-3 lauseen oppimiskuvaus. Käytä kun haluat selittää enemmän kuin lyhyt `description`. */
  details?: string;
  /**
   * Positiiviset edut joita ainesosa tuo tuotteeseen. Käytetään
   * aggregoinnissa: jos esim. tuotteessa on UV-suojaa antava ainesosa,
   * yhteenvetokortilla näytetään "☀️ Sisältää UV-suojaa" -merkintä.
   */
  benefits?: Benefit[];
  /**
   * Nimi tunnetaan EU:n luettelosta, mutta kukaan ei ole arvioinut aineen
   * riskejä tähän sovellukseen. Näytetään käyttäjälle erikseen.
   */
  unassessed?: boolean;
}

export const INGREDIENT_DB: IngredientInfo[] = [
  // ============================================================
  // Harmful / endocrine disruptors / restricted
  // ============================================================
  {
    name: "Methylparaben",
    aliases: ["methyl paraben"],
    categories: ["harmful"],
    weight: 7,
    description: "Säilöntäaine, epäilty hormonihäiritsijä.",
    function: "Säilöntäaine",
    source: "Synteettinen",
    commonIn: "Voiteet, shampoot, hoitoaineet, meikit",
    details: "Parabeenit ovat synteettisiä säilöntäaineita, jotka estävät bakteerien ja homeen kasvua. Tutkimuksissa on havaittu lieviä estrogeenisia vaikutuksia, joten EU rajoittaa erityisesti pidempiketjuisia parabeeneja. Methylparaben on edelleen sallittu mutta monet brändit korvaavat sen vaihtoehdoilla kuluttajatoiveiden takia.",
    alternatives: ["Sodium Benzoate", "Potassium Sorbate", "Phenoxyethanol", "Caprylyl Glycol"],
  },
  {
    name: "Propylparaben",
    categories: ["harmful"],
    weight: 7,
    description: "Parabeeni, mahdollinen hormonihäiritsijä.",
    function: "Säilöntäaine",
    source: "Synteettinen",
    commonIn: "Voiteet, hoitoaineet",
    alternatives: ["Sodium Benzoate", "Phenoxyethanol"],
  },
  {
    name: "Butylparaben",
    categories: ["harmful"],
    weight: 8,
    description: "Parabeeni, EU-rajoitettu pitoisuuksissa.",
    function: "Säilöntäaine",
    source: "Synteettinen",
    details: "Pidempiketjuinen parabeeni jolla on voimakkaammat estrogeeniset vaikutukset kuin lyhyemmillä. EU:n raja-arvo: 0,14 % yksinään tai yhdistelmänä isobutyyliparabeenin kanssa.",
  },
  {
    name: "Ethylparaben",
    categories: ["harmful"],
    weight: 6,
    description: "Yleinen säilöntäaine, parabeeni.",
    function: "Säilöntäaine",
    source: "Synteettinen",
  },
  {
    name: "Formaldehyde",
    categories: ["harmful", "allergen"],
    weight: 10,
    description: "Karsinogeeni, vältettävä.",
    function: "Säilöntäaine (vapaa muoto)",
    source: "Synteettinen",
    commonIn: "Pikkulasten kosmetiikkaa lukuun ottamatta vanhat formulat, kynsilakat",
    details: "WHO:n IARC luokittelee formaldehydin Group 1 -karsinogeeniksi. EU:ssa kielletty kosmetiikassa vapaana muotona. Ei pidä sekoittaa formaldehydiä vapauttaviin säilöntäaineisiin (DMDM Hydantoin, Imidazolidinyl Urea), jotka ovat vielä sallittuja mutta vapauttavat pieniä määriä formaldehydiä tuotteessa.",
  },
  {
    name: "DMDM Hydantoin",
    categories: ["harmful", "allergen"],
    weight: 8,
    description: "Vapauttaa formaldehydiä.",
    function: "Säilöntäaine (formaldehydiluovuttaja)",
    source: "Synteettinen",
  },
  {
    name: "Quaternium-15",
    categories: ["harmful", "allergen"],
    weight: 8,
    description: "Formaldehydiä vapauttava säilöntäaine.",
    function: "Säilöntäaine",
    source: "Synteettinen",
  },
  {
    name: "Triclosan",
    categories: ["harmful"],
    weight: 9,
    description: "Antibakteerinen, ympäristö- ja hormoniriski.",
    function: "Antibakteerinen",
    source: "Synteettinen",
    details: "Käytetty hammastahnoissa ja saippuoissa. EU rajoittaa pitoisuuksia voimakkaasti hormonivaikutusten ja bakteeriresistenssin riskien takia. Kerääntyy ympäristöön ja häiritsee vesieliöitä.",
  },
  {
    name: "BHA",
    aliases: ["butylated hydroxyanisole"],
    categories: ["harmful"],
    weight: 7,
    description: "Antioksidantti, mahdollinen karsinogeeni.",
    function: "Antioksidantti / säilöntäteho",
    source: "Synteettinen",
  },
  {
    name: "BHT",
    aliases: ["butylated hydroxytoluene"],
    categories: ["harmful"],
    weight: 5,
    description: "Synteettinen antioksidantti.",
    function: "Antioksidantti",
    source: "Synteettinen",
  },
  {
    name: "Oxybenzone",
    aliases: ["benzophenone-3"],
    categories: ["harmful", "allergen"],
    weight: 8,
    description: "Aurinkosuoja-aine, hormoniriski ja korallien vahingoittaja.",
    function: "Kemiallinen UV-suoja",
    source: "Synteettinen",
    commonIn: "Aurinkovoiteet, päivävoiteet UV-suojalla",
    details: "Tehokas UVB-suoja mutta tutkimuksissa todettu hormonivaikutuksia ja merkittäviä haittoja korallien valkenemiselle. Hawaii ja useat saaret ovat kieltäneet sen aurinkovoiteissa. EU rajoittaa pitoisuuksia.",
    alternatives: ["Zinc Oxide", "Titanium Dioxide", "Tinosorb S", "Avobenzone"],
    benefits: ["uv-protection"],
  },
  {
    name: "Octinoxate",
    aliases: ["ethylhexyl methoxycinnamate"],
    categories: ["harmful"],
    weight: 7,
    description: "UV-suoja, hormonivaikutuksia.",
    function: "Kemiallinen UV-suoja (UVB)",
    source: "Synteettinen",
    alternatives: ["Zinc Oxide", "Titanium Dioxide", "Tinosorb M"],
    benefits: ["uv-protection"],
  },
  {
    name: "Sodium Lauryl Sulfate",
    aliases: ["sls"],
    categories: ["allergen"],
    weight: 4,
    description: "Voimakas pesuaine, voi ärsyttää.",
    function: "Tensidi (pesuaine, vaahdottaja)",
    source: "Kookospalmusta tai synteettinen",
    commonIn: "Shampoot, suihkugeelit, hammastahnat",
    details: "Tehokas anioninen tensidi joka tuottaa runsasta vaahtoa. Voi kuivattaa ihoa ja ärsyttää herkkiä silmiä, etenkin pidemmillä altistuksilla. Itsessään ei karsinogeeninen huolimatta yleisistä huhuista.",
    alternatives: ["Sodium Cocoyl Isethionate", "Decyl Glucoside", "Cocamidopropyl Betaine"],
  },
  {
    name: "Sodium Laureth Sulfate",
    aliases: ["sles"],
    categories: ["allergen"],
    weight: 3,
    description: "Pesuaine, miedompi kuin SLS.",
    function: "Tensidi",
    source: "Synteettinen (etoksyloitu)",
    commonIn: "Shampoot, suihkugeelit",
    details: "Etoksyloitu versio SLS:stä, lievemmin ärsyttävä. Mahdollinen 1,4-dioksaani-epäpuhtaus tuotantoprosessista — laadukkaat brändit suodattavat sen pois.",
  },
  {
    name: "PEG-40",
    aliases: ["peg 40"],
    categories: ["harmful"],
    weight: 4,
    description: "PEG-yhdiste, epäpuhtausriski.",
    function: "Liuotin / emulgaattori",
    source: "Synteettinen (etoksyloitu)",
  },
  {
    name: "Phenoxyethanol",
    categories: ["allergen"],
    weight: 3,
    description: "Säilöntäaine, voi ärsyttää herkkää ihoa.",
    function: "Säilöntäaine",
    source: "Synteettinen",
    commonIn: "Lähes kaikki kosmetiikkatuotteet — yleisin parabeenivapaa säilöntäaine",
    details: "EU:n hyvin tutkittu ja sallima säilöntäaine pitoisuuteen 1 % asti. Pidetään yleisesti turvallisena myös raskaudessa. Voi ärsyttää erittäin herkkää ihoa tai aiheuttaa kosketusallergiaa harvinaisilla tapauksilla. EU rajoittaa pitoisuuksia vauvojen vaippaihotuotteissa.",
  },
  {
    name: "Retinol",
    categories: ["pregnancy", "note"],
    weight: 6,
    description: "A-vitamiini, vältä raskauden aikana.",
    function: "Anti-age aktiivi (solujen uusiutuminen)",
    source: "Synteettinen tai biotekninen",
    commonIn: "Anti-age seerumit ja yövoiteet",
    details: "Voimakas A-vitamiinin muoto joka kiihdyttää ihon solujen uusiutumista, vähentää juonteita ja kirkastaa pigmentaatiota. Suun kautta otettuna A-vitamiinin yliannostus aiheuttaa sikiövaurioita, joten varovaisuusperiaate suosittaa välttämään myös ihonhoitotuotteissa raskauden ajan. Voi ärsyttää alussa — käytä iltaisin ja aurinkovoidetta päivisin.",
    alternatives: ["Bakuchiol (raskausajan turvallisuudesta ei ole riittävästi tutkimusta)", "Niacinamide", "Vitamin C"],
  },
  {
    name: "Retinyl Palmitate",
    categories: ["pregnancy"],
    weight: 6,
    description: "A-vitamiinin muoto, vältä raskauden aikana.",
    function: "A-vitamiinijohdannainen",
    source: "Synteettinen",
    alternatives: ["Bakuchiol", "Niacinamide"],
  },
  {
    name: "Salicylic Acid",
    categories: ["pregnancy", "note"],
    weight: 4,
    description: "BHA-happo, raskaudessa rajoita pitoisuutta.",
    function: "Kemiallinen kuoriva (BHA), aknehoito",
    source: "Synteettinen tai pajusta uutettu",
    commonIn: "Akneseerumit, kuorintatuotteet, hilseshampoot",
    details: "Öljyliukoinen BHA-happo joka tunkeutuu huokosiin ja puhdistaa niitä. Tehokas akneen ja juuttuneisiin huokosiin. Pieninä pitoisuuksina (alle 2 %) ihonhoidossa raskaudessakin yleensä turvallinen, mutta korkeat kuorinta-annokset (>20 %) kannattaa välttää. Suun kautta otettuna sukulaisaine asetyylisalisyylihapolle (Aspirin).",
    alternatives: ["Mandelic Acid", "Lactic Acid", "Azelaic Acid"],
  },
  {
    name: "Hydroquinone",
    categories: ["harmful", "pregnancy"],
    weight: 9,
    description: "Vaalentava aine, vältettävä raskaudessa.",
    function: "Pigmentaation vaalennus",
    source: "Synteettinen",
    details: "EU:ssa kielletty kosmetiikassa, sallittu vain reseptilääkkeenä tiukoissa olosuhteissa. Yhdysvalloissa edelleen OTC-myynnissä. Voi aiheuttaa ochronosista (sinimustaa pigmentaatiota) pitkäaikaiskäytössä.",
    alternatives: ["Niacinamide", "Vitamin C", "Tranexamic Acid", "Azelaic Acid"],
  },

  // ============================================================
  // Fragrance & EU 26 allergens
  // ============================================================
  {
    name: "Parfum",
    aliases: ["fragrance", "perfume"],
    categories: ["fragrance", "allergen"],
    weight: 5,
    description: "Hajustesekoitus, sisältää usein useita allergeeneja.",
    function: "Tuoksu",
    source: "Synteettinen tai eteerisistä öljyistä",
    commonIn: "Lähes kaikki tuoksulliset kosmetiikkatuotteet",
    details: "Yhteinen INCI-nimi mille tahansa hajustekompositiolle, joka voi sisältää kymmeniä eri kemikaaleja. EU vaatii erikseen merkitsemään 26 yleisintä hajusteallergeenia (laajennetaan 81:een 2026 alkaen). Hajusteet ovat yleisin kosketusallergian aiheuttaja kosmetiikassa.",
    alternatives: ["Hajusteettomat (\"fragrance free\") tuotteet"],
  },
  {
    name: "Limonene",
    categories: ["fragrance", "allergen"],
    weight: 4,
    description: "Hajustekomponentti, EU-listattu allergeeni.",
    function: "Tuoksu (sitruksinen)",
    source: "Sitruskuoriöljyt tai synteettinen",
    commonIn: "Hajusteet, kosteuttavat voiteet, suihkugeelit",
    details: "Yksi 26 alkuperäisestä EU-allergeenista jonka pakkausmerkintä on pakollinen yli tietyn pitoisuuden. Hapettuneena vahvempi sensitisoija — vanhentuneissa tuotteissa enemmän reaktioita.",
  },
  {
    name: "Linalool",
    categories: ["fragrance", "allergen"],
    weight: 4,
    description: "Hajusteallergeeni.",
    function: "Tuoksu (laventelimainen, kukkainen)",
    source: "Eteerisistä öljyistä (laventeli, basilika) tai synteettinen",
    commonIn: "Voiteet, suihkutuotteet, parfyymit",
    details: "EU 26 -allergeenilistalla. Ei itsessään merkittävä allergeeni mutta hapettuessaan muodostaa allergisia johdannaisia. Vältä hajusteherkkien iho-oireissa.",
  },
  {
    name: "Citronellol",
    categories: ["fragrance", "allergen"],
    weight: 4,
    description: "Hajusteallergeeni.",
    function: "Tuoksu (ruusumainen, sitruksinen)",
    source: "Eteerisistä öljyistä (ruusu, geraniumi) tai synteettinen",
  },
  {
    name: "Geraniol",
    categories: ["fragrance", "allergen"],
    weight: 4,
    description: "Hajusteallergeeni.",
    function: "Tuoksu (ruusumainen)",
    source: "Eteerisistä öljyistä (ruusu, palmarosa) tai synteettinen",
  },
  {
    name: "Eugenol",
    categories: ["fragrance", "allergen"],
    weight: 5,
    description: "Hajusteallergeeni, neilikkaöljyn komponentti.",
    function: "Tuoksu (mausteinen, neilikkainen)",
    source: "Mausteneilikkaöljy tai synteettinen",
    details: "Voimakas sensitisoija. Käytetty perinteisesti hammashoitotuotteissa puudutusominaisuuksien takia.",
  },
  {
    name: "Citral",
    categories: ["fragrance", "allergen"],
    weight: 4,
    description: "Hajusteallergeeni.",
    function: "Tuoksu (sitruunamainen)",
    source: "Sitruunaruohosta tai synteettinen",
  },
  {
    name: "Coumarin",
    categories: ["fragrance", "allergen"],
    weight: 4,
    description: "Hajusteallergeeni.",
    function: "Tuoksu (vaniljainen, makea)",
    source: "Tonkapavusta tai synteettinen",
  },
  {
    name: "Benzyl Alcohol",
    categories: ["fragrance", "alcohol"],
    weight: 3,
    description: "Voi toimia säilöntäaineena ja hajusteena.",
    function: "Säilöntäaine + tuoksu",
    source: "Synteettinen tai eteerisistä öljyistä",
    details: "Kaksoiskäyttöinen aine: pieninä pitoisuuksina (alle 1 %) toimii säilöntäaineena, suuremmissa pitoisuuksissa tuoksuna. Mieto, hyvin siedetty mutta EU 26 -allergeenilistalla.",
  },
  {
    name: "Benzyl Salicylate",
    categories: ["fragrance", "allergen"],
    weight: 4,
    description: "Hajusteallergeeni.",
    function: "Tuoksu + UV-suoja-apuaine",
    source: "Synteettinen",
  },

  // ============================================================
  // Alcohol
  // ============================================================
  {
    name: "Alcohol Denat",
    aliases: ["denatured alcohol", "sd alcohol"],
    categories: ["alcohol"],
    weight: 5,
    description: "Denaturoitu alkoholi, voi kuivattaa ihoa.",
    function: "Liuotin, antimikrobi, tunneparantaja",
    source: "Synteettinen tai biotekninen (käymisestä)",
    commonIn: "Toonerit, geelit, hiusmuotoilutuotteet, parfyymit",
    details: "Etanoli johon on lisätty katkeria denaturointiaineita verovapautuksen takia. Pieninä pitoisuuksina haihtuu nopeasti antaen \"raikkaan\" tunteen. Pitkäaikainen käyttö voi häiritä ihon barrieria ja kuivattaa.",
    alternatives: ["Witch hazel (alkoholiton)", "Fermentoidut hydrolaatit"],
  },
  {
    name: "Ethanol",
    aliases: ["alcohol", "ethyl alcohol"],
    categories: ["alcohol"],
    weight: 4,
    description: "Alkoholi, kuivattava.",
    function: "Liuotin, antimikrobi",
    source: "Biotekninen (käymisestä)",
  },
  {
    name: "Isopropyl Alcohol",
    categories: ["alcohol"],
    weight: 5,
    description: "Kuivattava alkoholi.",
    function: "Liuotin, antimikrobi",
    source: "Synteettinen",
  },

  // ============================================================
  // Silicones
  // ============================================================
  {
    name: "Dimethicone",
    categories: ["silicone"],
    weight: 2,
    description: "Yleinen silikoni, peittävä.",
    function: "Pehmentäjä, hiusten silottaja, vedenpitävä kalvo",
    source: "Synteettinen (silikoniyhdiste)",
    commonIn: "Hiustenhoitoaineet, primerit, kosteusvoiteet",
    details: "Yleisin silikoni kosmetiikassa. Muodostaa hengittävän, sileän kalvon iholle ja hiuksiin — tasoittaa karheutta, vähentää kosteuden haihtumista. Ei imeydy ihoon eikä ole biokertyvä. Ei aiheuta aknea suoraan, mutta voi vangita epäpuhtauksia jos puhdistus on puutteellista.",
    alternatives: ["Squalane", "Caprylic/Capric Triglyceride", "Jojoba Oil"],
  },
  {
    name: "Cyclopentasiloxane",
    aliases: ["d5"],
    categories: ["silicone"],
    weight: 3,
    description: "Haihtuva silikoni, ympäristöriski.",
    function: "Haihtuva pehmentäjä",
    source: "Synteettinen",
    details: "Antaa hetkellisesti silkkimäisen tunteen mutta haihtuu nopeasti. EU on luokitellut sen biokertyväksi (PBT/vPvB) ja rajoittaa pitoisuuden alle 0,1 prosenttiin: poishuuhdeltavissa tuotteissa jo nyt, iholle jätettävissä 6.6.2027 alkaen.",
  },
  {
    name: "Cyclomethicone",
    categories: ["silicone"],
    weight: 3,
    description: "Haihtuva silikoni.",
    function: "Haihtuva pehmentäjä",
    source: "Synteettinen",
  },
  {
    name: "Phenyl Trimethicone",
    categories: ["silicone"],
    weight: 2,
    description: "Silikoni.",
    function: "Pehmentäjä, hiusten kiilto",
    source: "Synteettinen",
  },
  {
    name: "Amodimethicone",
    categories: ["silicone"],
    weight: 2,
    description: "Hiussilikoni.",
    function: "Hiusten kvartisilikoni, suoristava",
    source: "Synteettinen",
  },

  // ============================================================
  // Comedogenic
  // ============================================================
  {
    name: "Coconut Oil",
    aliases: ["cocos nucifera oil"],
    categories: ["comedogenic"],
    weight: 5,
    description: "Komedogeeninen, voi tukkia huokoset.",
    function: "Pehmentäjä, kosteuden suojaaja",
    source: "Kookospalmu (kasviperäinen)",
    commonIn: "Vartalonhoitotuotteet, hiusöljyt, luonnonkosmetiikka",
    details: "Komedogeenisuusarvio 4/5 — useimmilla aknealttiilla iholla aiheuttaa pattereita kasvoilla. Vartalokäytössä yleensä siedetty. Sisältää lauriinihappoa joka on antimikrobinen mutta huokoshenkilöille riskialtis.",
    alternatives: ["Squalane", "Jojoba Oil", "Hemp Seed Oil"],
  },
  {
    name: "Isopropyl Myristate",
    categories: ["comedogenic"],
    weight: 5,
    description: "Erittäin komedogeeninen.",
    function: "Pehmentäjä, levitettävyyden parantaja",
    source: "Synteettinen",
  },
  {
    name: "Myristyl Myristate",
    categories: ["comedogenic"],
    weight: 5,
    description: "Komedogeeninen.",
    function: "Pehmentäjä",
    source: "Synteettinen tai kasviperäinen",
  },
  {
    name: "Lanolin",
    categories: ["comedogenic", "animal"],
    weight: 4,
    description: "Lampaanvillarasva, eläinperäinen.",
    function: "Voimakas pehmentäjä, kosteuden lukkija",
    source: "Eläinperäinen (lampaanvillan rasva)",
    commonIn: "Huulivoiteet, kuivien käsien hoitotuotteet",
    details: "Erittäin tehokas okklusiivinen ainesosa joka muistuttaa rakenteeltaan ihon omaa talia. Vältettävä jos vegaani tai allerginen lampaalle.",
    alternatives: ["Shea Butter", "Squalane", "Petrolatum"],
  },
  {
    name: "Cocoa Butter",
    aliases: ["theobroma cacao"],
    categories: ["comedogenic"],
    weight: 4,
    description: "Voi tukkia huokoset.",
    function: "Ravitseva pehmentäjä",
    source: "Kaakaopapu (kasviperäinen)",
  },

  // ============================================================
  // Animal-derived
  // ============================================================
  {
    name: "Beeswax",
    aliases: ["cera alba"],
    categories: ["animal"],
    weight: 2,
    description: "Mehiläisvaha.",
    function: "Sakeuttaja, koostumuksenparantaja",
    source: "Eläinperäinen (mehiläiset)",
    commonIn: "Huulivoiteet, voidemaiset meikit, balsamit",
    alternatives: ["Candelilla Wax", "Carnauba Wax", "Sunflower Wax"],
  },
  {
    name: "Honey",
    aliases: ["mel"],
    categories: ["animal"],
    weight: 1,
    description: "Hunaja, eläinperäinen.",
    function: "Kosteuttaja, antimikrobi",
    source: "Eläinperäinen (mehiläiset)",
    alternatives: ["Hyaluronic Acid", "Glycerin", "Aloe Vera"],
  },
  {
    name: "Carmine",
    aliases: ["ci 75470", "cochineal"],
    categories: ["animal"],
    weight: 3,
    description: "Hyönteisistä saatava väriaine.",
    function: "Punainen pigmentti",
    source: "Eläinperäinen (kosenilliasinikilpikirvasta)",
    commonIn: "Huulipunat, poskipunat, ripsivärit",
    details: "Yksi vanhimmista luonnollisista pigmenteistä. Ei vegaaninen — vegaanit kannattaa etsiä \"vegan\"-merkittyjä huulipunia jotka käyttävät rautaoksideja tai synteettisiä pigmenttejä.",
    alternatives: ["Iron Oxides (CI 77491)", "Synteettiset pigmentit"],
  },
  {
    name: "Collagen",
    categories: ["animal"],
    weight: 2,
    description: "Yleensä eläinperäinen.",
    function: "Kosteudenpidättäjä, kalvonmuodostaja",
    source: "Yleensä eläinperäinen (nauta, kala, sika); biotekninen versio harvinainen",
    details: "Iholle topisesti sovellettuna molekyyli on liian suuri imeytyäkseen — toimii lähinnä pintakosteuttajana. Ei voi \"täyttää\" ihon kollageenia ulkokautta. Vegaaneille usein korvataan biotekniseksi tai pseudokollageenipeptideiksi.",
    alternatives: ["Vegan Collagen (biotekninen)", "Hyaluronic Acid"],
  },
  {
    name: "Keratin",
    categories: ["animal"],
    weight: 2,
    description: "Yleensä eläinperäinen.",
    function: "Hiusten ja kynsien vahvistaja",
    source: "Eläinperäinen (lampaanvilla, höyhenet)",
    alternatives: ["Vegaaninen keratiini (biotekninen)", "Soijaproteiini"],
  },

  // ============================================================
  // Beneficial / notable actives
  // ============================================================
  {
    name: "Hyaluronic Acid",
    aliases: ["sodium hyaluronate"],
    categories: ["note"],
    weight: 0,
    description: "Kosteuttava aktiivi, hyödyllinen.",
    function: "Kosteuttaja (humektantti)",
    source: "Biotekninen (mikrobifermentaatio); harvemmin kalanruodoista tai kukon harjasta",
    commonIn: "Seerumit, kasvovoiteet, silmänympärysvoiteet",
    details: "Voi sitoa jopa 1000-kertaisen määrän vettä omaan painoonsa. Eri molekyylipaino vaikuttavat eri ihokerroksiin: matalampi painoinen tunkeutuu syvemmälle, korkeampi painoinen muodostaa pintakosteuttavan kalvon. Toimii parhaiten kostealla iholla.",
    benefits: ["moisturizing"],
  },
  {
    name: "Niacinamide",
    aliases: ["nicotinamide", "vitamin b3"],
    categories: ["note"],
    weight: 0,
    description: "B3-vitamiini, hyödyllinen.",
    function: "Monikäyttöinen aktiivi: kirkastava, talinmuodostuksen säätely, barrierin vahvistus",
    source: "Synteettinen tai biotekninen",
    commonIn: "Seerumit, kasvovoiteet, akneystävälliset tuotteet",
    details: "Yksi tutkituimmista ja monipuolisimmista aktiiveista. Pienentää huokosten näkymistä, tasoittaa pigmentaatiota, vahvistaa ihon barrieria. Hyvin siedetty kaikilla ihotyypeillä, sopii myös raskaudessa. Tehokkaita pitoisuuksia 4–10 %.",
    benefits: ["brightening", "barrier-support"],
  },
  {
    name: "Glycerin",
    aliases: ["glycerol"],
    categories: ["note"],
    weight: 0,
    description: "Kosteuttava.",
    function: "Humektantti — vetää vettä ihoon",
    source: "Kasviperäinen (palmu, soija) tai synteettinen",
    commonIn: "Lähes kaikki kosteuttavat tuotteet — yleisin humektantti",
    details: "Yksinkertaisin ja edullisin humektantti. Vetää vettä joko ympäristöstä (kosteissa olosuhteissa) tai syvemmistä ihokerroksista (kuivissa olosuhteissa, jolloin voi pinnallisesti kuivattaa). Toimii parhaiten kun yhdistetty okklusiivin kanssa joka lukitsee kosteuden.",
    benefits: ["moisturizing"],
  },
  {
    name: "Panthenol",
    aliases: ["d-panthenol", "dexpanthenol", "provitamin b5"],
    categories: ["note"],
    weight: 0,
    description: "B5-pro, rauhoittava.",
    function: "Kosteuttaja, rauhoittaja, ihon paranemista nopeuttava",
    source: "Synteettinen (B5-vitamiinin esiaste)",
    commonIn: "Hoitavat voiteet, tatuointihoidot, suihkugeelit, hiustenhoito",
    details: "Imeytyy ihon ja muuttuu pantoteenihapoksi (B5-vitamiini). Tukee solujen uusiutumista ja barrierin korjaantumista. Erityisen hyödyllinen herkälle, ärsyyntyneelle tai tulehtuneelle iholle.",
    benefits: ["soothing", "moisturizing", "barrier-support"],
  },
  {
    name: "Squalane",
    categories: ["note"],
    weight: 0,
    description: "Kevyt kosteuttava öljy.",
    function: "Pehmentäjä, kosteuden lukkija",
    source: "Yleisimmin kasviperäinen (oliivi, sokeriruoko); historiallisesti haiperäinen, nykyään harvoin",
    commonIn: "Kasvoöljyt, seerumit, anti-age tuotteet",
    details: "Squalanin (vakaa muoto) on lähes identtinen ihon oman talin kanssa, joten imeytyy hyvin tukkimatta huokosia. Erityinen plus: ei-komedogeeninen kasvoöljy. Tarkista vegaaneista \"plant-derived\".",
    alternatives: ["Jojoba Oil"],
    benefits: ["moisturizing"],
  },
  {
    name: "Centella Asiatica",
    aliases: ["cica", "tiger grass"],
    categories: ["note"],
    weight: 0,
    description: "Rauhoittava aktiivi.",
    function: "Rauhoittava, parantava, antioksidanttinen",
    source: "Kasviperäinen (Aasian rohkokasvi)",
    commonIn: "K-beauty rauhoittavat tuotteet, herkän ihon hoitotuotteet",
    details: "Sisältää madekassosidia ja asiatikosidia, jotka tukevat ihon paranemista ja vähentävät tulehdusta. Erityisesti suosittu Korean kosmetiikassa. Hyvä rosaceaan ja punoitukseen.",
    benefits: ["soothing", "antioxidant"],
  },
  {
    name: "Allantoin",
    categories: ["note"],
    weight: 0,
    description: "Rauhoittava.",
    function: "Rauhoittaja, kuolleiden solujen kuorija (mieto)",
    source: "Synteettinen tai kasviperäinen (lopperikko/comfrey)",
    commonIn: "Herkän ihon tuotteet, vauvojen voiteet, parturi-aftershave",
    benefits: ["soothing"],
  },
  {
    name: "Aloe Barbadensis Leaf Juice",
    aliases: ["aloe vera"],
    categories: ["note"],
    weight: 0,
    description: "Rauhoittava.",
    function: "Rauhoittaja, kosteuttaja",
    source: "Kasviperäinen (aloe vera -kasvi)",
    commonIn: "Auringon jälkeiset hoidot, herkän ihon tuotteet, geelit",
    details: "Sisältää polysakkarideja jotka auttavat ihon paranemisessa ja kosteuttamisessa. Tehokkain tuoreessa muodossa; pitkälle prosessoitu aloe vera menettää osan aktiiveista.",
    benefits: ["soothing", "moisturizing"],
  },
];

export const SEVERITY_META: Record<Severity, { label: string; color: string; emoji: string }> = {
  harmful: { label: "Haitallinen", color: "destructive", emoji: "⚠️" },
  allergen: { label: "Allergeeni", color: "warning", emoji: "🌿" },
  fragrance: { label: "Hajuste", color: "warning", emoji: "🌸" },
  alcohol: { label: "Alkoholi", color: "warning", emoji: "🥃" },
  silicone: { label: "Silikoni", color: "muted", emoji: "💧" },
  comedogenic: { label: "Komedogeeninen", color: "warning", emoji: "🔴" },
  animal: { label: "Eläinperäinen", color: "muted", emoji: "🐝" },
  pregnancy: { label: "Raskaus-riski", color: "destructive", emoji: "🤰" },
  note: { label: "Positiivinen huomio", color: "primary", emoji: "✨" },
};
