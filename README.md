# Kosmetiikkaseula

Suomenkielinen verkkosovellus, joka lukee kosmetiikkatuotteen ainesosaluettelon
(INCI-listan) ja kertoo selkokielellä, mitä tuotteessa on ja mihin kannattaa
kiinnittää huomiota.

**Kokeile:** https://kosmetiikkaseula.vercel.app

<p>
  <img src="docs/aloitus.png" width="270" alt="Aloitusnäkymä puhelimella: profiilit ja ainesosalistan syöttö">
  <img src="docs/analyysi.png" width="270" alt="Analyysi raskausprofiililla: pisteet, varoitus retinolista ja huomioitavat ainesosat">
  <img src="docs/ainesosa.png" width="270" alt="Retinolin tietokortti: kuvaus, käyttötarkoitus ja vaihtoehdot">
</p>

## Mihin tarpeeseen

Ainesosaluettelot ovat pitkiä, ja niissä käytetään kemiallisia nimiä.
Allergikon, raskaana olevan tai vegaanin on vaikea nähdä kaupassa, sopiiko
tuote hänelle. Kosmetiikkaseula vastaa kysymykseen käyttäjän oman profiilin
näkökulmasta ja selittää, miksi jokin aine nostettiin esiin.

## Ominaisuudet

- Ainesosalista tekstinä, valokuvasta (tekstintunnistus), viivakoodilla tai
  tuotehaulla Open Beauty Facts -tietokannasta
- Profiilit: herkkä iho, raskaus, vegaani, akne ja omat asetukset. Tulos
  vaihtuu heti profiilin mukana, ja omista allergeeneista varoitetaan aina
- Ainesosakortit: mitä aine tekee, mistä se tulee ja mitä vaihtoehtoja on
- Suosikit omine arvosanoineen ja muistiinpanoineen

Tiedot tallentuvat vain käyttäjän omaan selaimeen.

## Näin analyysi toimii

1. Lista jaetaan ainesosiksi. `1,2-Hexanediol` ja `Aqua/Water/Eau` pysyvät
   yhtenä ainesosana.
2. Jokainen nimi haetaan lähes 300 ainesosan tietokannasta kolmessa vaiheessa:
   täsmällinen nimi, tunnettu nimi osana pidempää nimeä ja lopuksi yhden tai
   kahden kirjaimen lukuvirhe.
3. Pisteet lasketaan sadasta alaspäin. Vähennykseen vaikuttavat aineen
   painoarvo ja paikka listalla, koska luettelo alkaa aineista, joita on eniten.
4. Profiilin tulos perustuu aina itse ainesosiin eikä pisteisiin.

### Ratkaisuja, joihin päädyttiin testaamalla

| Havainto | Ratkaisu |
|---|---|
| Kamomillauute tunnistui voimakkaaksi allergeeniksi, koska lyhenne "MI" löytyi nimen sisältä | Lyhenteet hyväksytään vain täsmällisinä osumina |
| Väljä sumea haku muutti kaoliinin lanoliiniksi | Lukuvirheitä sallitaan vain pitkissä sanoissa, ja epävarma aine näytetään tuntemattomana |
| Retinolia sisältävä tuote sai raskausprofiililla 100 pistettä | Poissulkeva aine estää arvion "Hyvä" ja nimetään tuloksessa |

Virheet on kirjattu testeiksi, joten ne eivät pääse palaamaan huomaamatta.

## Rajoitukset

- Sovellus on suuntaa antava apuväline eikä korvaa lääkärin, neuvolan tai
  valmistajan ohjeita.
- Ainesosaluettelo ei kerro pitoisuuksia, joten sovellus ei tiedä, ylittyykö
  jokin raja-arvo.
- Painoarvot ovat tekijän oma arvio eivätkä virallinen riskiluokitus.
- Tekstintunnistus toimii selkeistä kuvista. Kaarevat ja kiiltävät pakkaukset
  ovat sille vaikeita.

## Tekniikka

React, TypeScript, Vite, Tailwind CSS, Zustand, Tesseract.js, Capacitor ja
Vitest. Tuotetiedot: [Open Beauty Facts](https://world.openbeautyfacts.org).
Ainesosatietojen lähteinä EU:n CosIng-tietokanta ja kosmetiikka-asetus
1223/2009, katso [tietokannan kuvaus](src/data/cosing/README.md).

Sovellus on toteutettu tekoälyavusteisesti (Lovable, Claude Code ja Cursor).

## Käynnistys

```bash
npm install
npm run dev      # http://localhost:8080
npm test         # testit
npm run build    # tuotantoversio dist-kansioon
```
