#!/usr/bin/env python3
"""Rakentaa ainesosaluettelon EU:n virallisista säädösliitteistä.

Lähteet (EU:n säädöksiä, ladataan legislation.gov.uk-palvelusta):
  * Päätös 2006/257/EY  - INCI-nimi, kuvaus, rajoitusviite ja käyttötarkoitus
  * Päätös (EU) 2019/701 - uudempi nimiluettelo ilman käyttötarkoituksia

Tulos on src/data/inventory/inventory.json, jota sovellus käyttää
tunnistamiseen. Luettelo ei kerro, onko aine turvallinen, joten siitä ei
johdeta riskiarvioita. Ainoa päätelty tieto on eläinperäisyys, ja sekin vain
silloin, kun luettelon oma kuvaus sanoo sen.

Käyttö:  python3 scripts/build_inventory.py [--cache KANSIO]
Vaatii vain Pythonin (3.9+), ei lisäkirjastoja.
"""
from __future__ import annotations

import argparse
import json
import re
import urllib.request
import xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path

SOURCES = {
    "2006-257.xml": "https://www.legislation.gov.uk/eudn/2006/257/data.xml",
    "2019-701.xml": "https://www.legislation.gov.uk/eudn/2019/701/data.xml",
}
OUTPUT = Path(__file__).resolve().parent.parent / "src/data/inventory/inventory.json"

# Pidemmät nimet ovat kymmenien kasvien käymisseoksia, joita ei tuotteissa näy.
MAX_NAME_LENGTH = 80

FUNCTIONS = {
    "abrasive": "hioma-aine",
    "absorbent": "imeyttävä aine",
    "anticaking": "paakkuuntumisen estoaine",
    "anticorrosive": "korroosion estoaine",
    "antidandruff": "hilseen hoito",
    "antifoaming": "vaahdonestoaine",
    "antimicrobial": "mikrobien kasvua estävä aine",
    "antioxidant": "antioksidantti",
    "antiperspirant": "hikoilun estoaine",
    "antiplaque": "plakin estoaine",
    "antiseborrhoeic": "talineritystä säätelevä aine",
    "antistatic": "sähköisyyden poistoaine",
    "astringent": "supistava aine",
    "binding": "sideaine",
    "bleaching": "vaalennusaine",
    "buffering": "pH:n säätöaine",
    "bulking": "täyteaine",
    "chelating": "kelatoiva aine",
    "cleansing": "puhdistava aine",
    "cosmetic colorant": "väriaine",
    "denaturant": "denaturointiaine",
    "deodorant": "deodorantti",
    "depilatory": "karvanpoistoaine",
    "detangling": "hiusten selvitysaine",
    "emollient": "ihoa pehmentävä aine",
    "emulsifying": "emulgointiaine",
    "emulsion stabilising": "emulsion vakauttaja",
    "film forming": "kalvonmuodostaja",
    "firming": "kiinteyttävä aine",
    "foam boosting": "vaahdon vahvistaja",
    "foaming": "vaahtoava aine",
    "gel forming": "geelin muodostaja",
    "hair conditioning": "hiuksia hoitava aine",
    "hair dyeing": "hiusväri",
    "hair fixing": "hiusten muotoiluaine",
    "hair waving or straightening": "permanentti- tai suoristusaine",
    "humectant": "kosteutta sitova aine",
    "hydrotrope": "liukoisuuden parantaja",
    "keratolytic": "ihoa kuoriva aine",
    "masking": "hajun peittäjä",
    "moisturising": "kosteuttava aine",
    "nail conditioning": "kynsiä hoitava aine",
    "opacifying": "samentava aine",
    "oral care": "suun hoitoaine",
    "oxidising": "hapettava aine",
    "pearlescent": "helmiäisaine",
    "plasticiser": "pehmitin",
    "preservative": "säilöntäaine",
    "propellant": "ponneaine",
    "reducing": "pelkistävä aine",
    "refatting": "rasvaa palauttava aine",
    "refreshing": "raikastava aine",
    "skin conditioning": "ihoa hoitava aine",
    "skin protecting": "ihoa suojaava aine",
    "smoothing": "ihoa silottava aine",
    "solvent": "liuotin",
    "soothing": "rauhoittava aine",
    "stabilising": "vakauttaja",
    "surfactant": "pinta-aktiivinen aine",
    "tanning": "ruskettava aine",
    "tonic": "virkistävä aine",
    "uv absorber": "UV-säteilyä imevä aine",
    "uv filter": "UV-suoja",
    "viscosity controlling": "koostumuksen säätöaine",
}

# Kirjoitusasun vaihtelut ja virheet alkuperäisessä luettelossa.
FUNCTION_FIXES = {
    "sufactant": "surfactant",
    "skin protectant": "skin protecting",
    "hair waving": "hair waving or straightening",
    "foaming cleansing": "foaming/cleansing",
    "tonic, masking": "tonic/masking",
    "oral care, antiplaque": "oral care/antiplaque",
    "oral care, soothing": "oral care/soothing",
    "skin protecting; gel forming": "skin protecting/gel forming",
    "viscosity": "viscosity controlling",
}

ANIMAL = re.compile(
    r"\b(animals?|bovine|cow|cow's|cattle|calf|pig|porcine|swine|lard|tallow|sheep|ovine|wool|"
    r"lanolin|goat|goat's|horses|fish|sharks?|tuna|dogfish|cuttlefish|cod|codfish|milk|buttermilk|whey|"
    r"egg|eggs|chicken|honey|honeycomb|beeswax|silk|silk-amino-acids|mink|mink-oil|oyster|crustacean|laccifer|"
    r"shellac|cochineal|milk-fat|fish-oil|shark-liver|egg-white)\b",
    re.I,
)
# Kasvit, joiden kuvauksessa on eläimeen viittaava sana, ja aineet, joiden
# alkuperä on nykyisin yleensä kasvi.
NOT_ANIMAL = re.compile(r"\b(horse chestnut|zea mays|pinaceae|leguminosae|gramineae|soybean|cactaceae)\b", re.I)
NOT_ANIMAL_NAMES = {"PHOSPHATIDYLCHOLINE", "OPUNTIA TUNA EXTRACT", "SYNTHETIC BEESWAX"}


def clean(text: str) -> str:
    return " ".join(text.split())


def table_rows(path: Path):
    for element in ET.parse(path).iter():
        if element.tag.rsplit("}", 1)[-1] == "tr":
            yield [clean("".join(cell.itertext())) for cell in element]


def parse_functions(raw: str) -> tuple[list[str], list[str]]:
    """Palauttaa tunnetut käyttötarkoitukset ja erikseen ne, joita ei tunnettu."""
    known: list[str] = []
    unknown: list[str] = []
    for part in raw.lower().split("/"):
        part = part.strip(" .;,")
        for name in FUNCTION_FIXES.get(part, part).split("/"):
            if not name:
                continue
            target = known if name in FUNCTIONS else unknown
            if name not in target:
                target.append(name)
    return known, unknown


def is_animal(name: str, description: str) -> bool:
    if name in NOT_ANIMAL_NAMES or NOT_ANIMAL.search(description):
        return False
    return bool(ANIMAL.search(description))


def fetch(cache: Path) -> dict[str, Path]:
    cache.mkdir(parents=True, exist_ok=True)
    paths = {}
    for filename, url in SOURCES.items():
        path = cache / filename
        if not path.exists():
            print(f"Ladataan {url}")
            with urllib.request.urlopen(url, timeout=180) as response:
                path.write_bytes(response.read())
        paths[filename] = path
    return paths


def build(paths: dict[str, Path]) -> tuple[dict, Counter, list[str]]:
    stats: Counter = Counter()
    items: dict[str, dict] = {}
    unknown_functions: Counter = Counter()

    for row in table_rows(paths["2006-257.xml"]):
        if len(row) != 8 or row[0] == "INCI name":
            stats["2006: muu kuin ainesosarivi"] += 1
            continue
        name, description, functions = row[0].upper(), row[5], row[7]
        stats["2006: ainesosarivejä"] += 1
        known, unknown = parse_functions(functions)
        unknown_functions.update(unknown)
        if name in items:
            stats["2006: kaksoiskappaleita"] += 1
            known = list(dict.fromkeys(items[name]["functions"] + known))
        items[name] = {"functions": known, "animal": is_animal(name, description)}

    for row in table_rows(paths["2019-701.xml"]):
        if len(row) != 2 or not row[0].isdigit():
            continue
        stats["2019: nimiä"] += 1
        if row[1].upper() not in items:
            stats["2019: uusia nimiä"] += 1
            items[row[1].upper()] = {"functions": [], "animal": False}

    for name in [n for n in items if len(n) > MAX_NAME_LENGTH or len(n) < 2]:
        stats["pois liian pitkinä tai lyhyinä"] += 1
        del items[name]

    stats["tuloksessa yhteensä"] = len(items)
    stats["käyttötarkoitus tiedossa"] = sum(bool(i["functions"]) for i in items.values())
    stats["eläinperäinen kuvauksen mukaan"] = sum(i["animal"] for i in items.values())

    # Nimet ryhmitellään käyttötarkoitusten mukaan, jotta tiedosto pysyy pienenä.
    order = sorted(FUNCTIONS)
    groups: dict[str, list[str]] = {}
    for name, item in sorted(items.items()):
        key = ",".join(str(order.index(f)) for f in item["functions"])
        groups.setdefault(key + ("a" if item["animal"] else ""), []).append(name)
    data = {"functions": [FUNCTIONS[f] for f in order], "groups": groups}
    animals = [n for n, i in sorted(items.items()) if i["animal"]]
    if unknown_functions:
        print("Tunnistamattomat käyttötarkoitukset:", dict(unknown_functions))
    return data, stats, animals


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--cache", type=Path, default=Path("data-raw"))
    parser.add_argument("--list-animals", action="store_true", help="tulosta eläinperäisiksi päätellyt")
    args = parser.parse_args()

    data, stats, animals = build(fetch(args.cache))
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    for label, count in stats.items():
        print(f"{count:>7}  {label}")
    print(f"{OUTPUT.stat().st_size / 1024:>7.0f}  kt")
    if args.list_animals:
        print("\n".join(animals))


if __name__ == "__main__":
    main()
