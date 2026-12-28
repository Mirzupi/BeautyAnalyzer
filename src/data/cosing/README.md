# CosIng-derived ingredient database

Tämä hakemisto sisältää laajennetun ainesosatietokannan, joka pohjautuu
EU:n CosIng-tietokantaan ja Cosmetics Regulation 1223/2009 -liitteisiin.

## Rakenne

| Tiedosto | Sisältö |
|----------|---------|
| `allergensEU.ts`     | EU 26 hajusteallergeenia (Annex III) + 2023-laajennus |
| `preservatives.ts`   | Yleisimmät säilöntäaineet (parabeenit, isothiatsolinonit, formaldehydiluovuttajat, miedot orgaaniset hapot) |
| `formulationBase.ts` | Tensidit, emulgaattorit, rasva-alkoholit, kasviöljyt, silikonit, kosteuttajat, sakeuttajat |
| `actives.ts`         | UV-suojat, vitamiinit (A/C/E), peptidit, AHA/BHA/PHA-hapot |
| `miscellaneous.ts`   | Eläinperäiset, väriaineet (CI-numerot), hiusten kvartiisuolat, mineraaliöljy |
| `basics.ts`          | Vesi, suolat, savet ja emulgaattorit ilman huolenaiheita |
| `index.ts`           | Yhdistää kaikki ja vie nimellä `COSING_DB` |

## Käyttö

`COSING_DB` yhdistetään `analyzeIngredients`-funktiossa
`INGREDIENT_DB`-tietokannan kanssa. Manuaalisesti kirjoitetut entryt
voittavat duplikaatit — eli `ingredients.ts`:n rikkaammat suomenkieliset
kuvaukset ja painoarvot säilyvät.

```ts
// src/utils/analyzeIngredients.ts
import { INGREDIENT_DB } from "@/data/ingredients";
import { COSING_DB } from "@/data/cosing";

const MERGED_DB = [...INGREDIENT_DB, ...COSING_DB]; // dedup nimellä
```

## Lähteet

Kaikki ainesosat on poimittu seuraavista virallisista lähteistä:

- **EU CosIng** — Komission ainesosatietokanta
  https://ec.europa.eu/growth/tools-databases/cosing/
- **Cosmetics Regulation (EC) 1223/2009** — Annexes II/III/V/VI
  https://eur-lex.europa.eu/eli/reg/2009/1223/oj
- **Commission Regulation (EU) 2023/1545** — Allergeenipakkausmerkintöjen
  laajennus (voimaan 2026, täysimittainen 2028)
  https://eur-lex.europa.eu/eli/reg/2023/1545/oj

## Lisäys: täysi CosIng (~25 000 ainesosaa)

Tällä hetkellä kanta sisältää ~150 huolellisesti valittua ainesosaa. Jos
haluat laajentaa täydellä CosIng-tietokannalla:

### 1. Lataa CSV

EU:n CosIng-portaali ei tarjoa massavientiä, mutta GitHubilla on
ylläpidettyjä peilejä. Esim:

```
https://github.com/EBISPOT/COMPlat/cosing.csv
```

(tai vastaava avoin peilaus — tarkista lisenssit.)

Sijoita ladattu tiedosto: `data/raw/cosing.csv` (älä committaa repoon
ilman lisenssitarkistusta).

### 2. Aja muunnoskripti

Luo `scripts/import-cosing.ts` -tiedosto seuraavalla logiikalla:

```ts
import { readFileSync, writeFileSync } from "node:fs";
import Papa from "papaparse";

const csv = readFileSync("data/raw/cosing.csv", "utf-8");
const { data } = Papa.parse<Record<string, string>>(csv, {
  header: true,
  skipEmptyLines: true,
});

// CosIng-CSV:n sarakkeet vaihtelevat lähteittäin. Yleisesti:
//   "INCI name", "INN name", "Ph. Eur. Name", "CAS No",
//   "EC No", "Chem/IUPAC name", "Restriction", "Function"
//
// Allergeenitilan voi päätellä sarakkeesta "Restriction"
// (esim. "Annex III, entry 67") tai erillisestä "Allergen" -lipusta.

const out = data
  .filter((r) => r["INCI name"]?.trim())
  .map((r) => {
    const name = r["INCI name"].trim();
    const restriction = (r["Restriction"] || "").toLowerCase();
    const fn = (r["Function"] || "").toLowerCase();
    const categories: string[] = [];

    if (restriction.includes("annex ii")) categories.push("harmful"); // kielletty
    if (restriction.includes("annex iii") && /67|68|69|7\d|8\d|9[012]/.test(restriction))
      categories.push("fragrance", "allergen");
    if (fn.includes("preservative")) categories.push("note");
    if (fn.includes("uv absorber") || fn.includes("uv filter")) categories.push("note");
    if (fn.includes("emollient")) categories.push("note");
    // ... laajenna oman tarpeesi mukaan

    return {
      name,
      categories,
      weight: categories.includes("harmful") ? 7
            : categories.includes("allergen") ? 4
            : 0,
      description: r["Function"] || "",
    };
  });

writeFileSync(
  "src/data/cosing/generated/full.ts",
  `export const COSING_FULL = ${JSON.stringify(out, null, 2)};`
);
```

### 3. Lisää aggregaattoriin

Päivitä `src/data/cosing/index.ts`:

```ts
import { COSING_FULL } from "./generated/full";
export const COSING_DB = [...EU_ALLERGENS, ...PRESERVATIVES, ...COSING_FULL];
```

Manuaaliset rikkaat kuvaukset säilyvät, koska `analyzeIngredients`-mergeri
laittaa `INGREDIENT_DB`:n ensin.

## Lisenssi

Tämän hakemiston sisältämä data on koottu virallisista, julkisista
EU-lähteistä ja se on jaeltavissa CC-BY-tyyppisellä lisenssillä.
Suomenkieliset kuvaukset on kirjoitettu tätä projektia varten ja ovat osa
saman repositorion lisenssiä.
