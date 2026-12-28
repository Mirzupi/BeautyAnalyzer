# Ainesosa-aineisto: puuttuvista aineista EU:n luetteloihin

## Ongelma

Sovelluksen oma tietokanta on koottu käsin. Kun sillä analysoi oikean
kosmetiikkatuotteen, yli puolet 42 ainesosasta jäi tunnistamatta. Mittasin,
kuinka yleistä tämä on, ja täydensin tietoja virallisesta aineistosta.

## Tulos

Osuus ainesosamerkinnöistä, jotka sovellus tunnistaa:

| Erä | Tuotteita | Merkintöjä | Ennen | Nyt | Näistä arvioitu |
|---|---:|---:|---:|---:|---:|
| Kehityserä | 416 | 9 554 | 64,2 % | 91,2 % | 73,4 % |
| **Testierä** | 412 | 7 676 | 61,1 % | **87,3 %** | 68,2 % |

Yleisimmät puuttuvat aineet valittiin kehityserästä. Siksi luotettava tulos on
testierän luku: sen tuotteita ei katsottu aineita valittaessa.

Tulos ei voi nousta sataan. Open Beauty Facts on käyttäjien täyttämä palvelu,
ja jäljelle jäävissä merkinnöissä on paljon muuta kuin aineita, esimerkiksi
käyttöohjeita ja lukuvirheitä. Tuotteet on poimittu hakusanoilla, joten ne
eivät ole satunnaisotos kaikesta kosmetiikasta.

## Lähteet

| Lähde | Sisältö | Käyttö |
|---|---|---|
| [Päätös 2006/257/EY](https://www.legislation.gov.uk/eudn/2006/257) | 7 660 riviä: nimi, kuvaus ja käyttötarkoitus | Nimet, käyttötarkoitukset ja eläinperäisyys |
| [Päätös (EU) 2019/701](https://www.legislation.gov.uk/eudn/2019/701) | 26 491 nimeä | Uudemmat nimet |
| [Open Beauty Facts](https://world.openbeautyfacts.org) (ODbL) | Oikeiden tuotteiden ainesosalistat | Vain mittaus, ei tallennettu tähän repoon |

Päätökset ovat EU:n säädöksiä, joita saa käyttää uudelleen, kun lähde
mainitaan. © Euroopan unioni. Aineistoa on muokattu: käyttötarkoitukset on
suomennettu ja nimet ryhmitelty.

## Käsittely

`scripts/build_inventory.py` tekee vaiheet, eikä se tarvitse lisäkirjastoja:

1. **Lataus.** Säädösten XML-tiedostot haetaan ja säilytetään välimuistissa.
2. **Poiminta.** Taulukoista otetaan ainesosarivit. Otsikot ja selitteet, yhteensä
   105 riviä, jäävät pois.
3. **Siivous.** Käyttötarkoitusten kirjoitusvirheet ja vaihtelevat merkinnät,
   kuten `sufactant` ja `tonic, masking`, korjataan. Viisi kaksoiskappaletta
   yhdistetään.
4. **Eläinperäisyys.** Aine merkitään mahdollisesti eläinperäiseksi vain, jos
   luettelon oma kuvaus sanoo niin. Tulos (326 ainetta) on käyty läpi, ja väärät
   osumat, kuten hevoskastanja ja opuntiakaktus *Opuntia tuna*, on poistettu.
5. **Yhdistäminen.** Luettelot liitetään nimen perusteella. Yli 80 merkin nimet
   jätetään pois, koska ne ovat kymmenien kasvien seoksia.

Tuloksena on 27 206 nimeä, joista 7 642:lla on käyttötarkoitus.

## Tunnistettu ei tarkoita arvioitua

Luettelo kertoo, mikä aine on, mutta ei sitä, onko siitä haittaa. Siksi
sovellus erottaa kolme tilannetta:

- **Arvioitu:** aine on sovelluksen omassa tietokannassa kuvauksineen.
- **Ei arvioitu:** nimi löytyy EU:n luettelosta. Aine ei vaikuta pisteisiin,
  ellei se ole eläinperäinen ja käyttäjä vältä eläinperäisiä aineita.
- **Ei tunnistettu:** nimeä ei löydy kummastakaan.

Jos tuotteesta on arvioitu alle 70 %, sovellus kertoo pisteiden olevan suuntaa
antavia.

## Rajoitukset

- Käyttötarkoitukset ovat vuodelta 2006. Uudemmista nimistä niitä ei ole.
- Rajoitukset ja kiellot ovat muuttuneet vuoden 2006 jälkeen, joten luettelon
  rajoitustietoja ei käytetä.
- Eläinperäisyys tiedetään vain vuoden 2006 luettelon aineista.

## Toista itse

```bash
python3 scripts/build_inventory.py              # rakentaa luettelon
npx vite-node scripts/measure_coverage.ts       # mittaa tunnistuksen
```

Open Beauty Facts muuttuu jatkuvasti, joten uusi mittaus voi antaa hieman eri
luvut. Tämän sivun luvut on mitattu 28.12.2026.
