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
| `common.ts`          | Oikeista tuotteista löytyneet yleiset aineet ja vuoden 2023 hajusteallergeeneja |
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

## Laajempi nimiluettelo

EU:n virallisten luetteloiden noin 27 000 nimeä ovat hakemistossa
`src/data/inventory`. Niillä aine tunnistetaan, mutta sitä ei arvioida. Katso
[aineiston kuvaus](../../../docs/ainesosa-aineisto.md).

## Lisenssi

Tämän hakemiston sisältämä data on koottu virallisista, julkisista
EU-lähteistä ja se on jaeltavissa CC-BY-tyyppisellä lisenssillä.
Suomenkieliset kuvaukset on kirjoitettu tätä projektia varten ja ovat osa
saman repositorion lisenssiä.
