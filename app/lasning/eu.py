"""Bygg namn- och förhandsvisningsindex ur den verifierade IRK-läsaren."""

__version__ = "2026.12.19.post1"

import gzip
import hashlib
import html
import json
from pathlib import Path
import re
import sys
import xml.etree.ElementTree as ET

pattern = (
    r"\b(?:artikel|article)\s+(\d+)\s*([a-z]{0,2})"
    r"(?:(?:\.(\d+)(?:\s+([a-z])\b)?)|(?:\((\d+)\)(?:\s*\(([a-z])\))?)|\(([a-z])\))?"
    r"\s+(?:i|of)\s+(?:direktiv|directive|förordning|regulation)"
    r"(?: \(EU\))?(?: nr| no)? (2013/36/EU|575/2013)\b"
    r"|\b(?:48g\.8|48g\(8\)|48h\.3|48h\(3\)|artikel 48i|Article 48i"
    r"|artikel 48k\.3|Article 48k\(3\))(?=[ .])"
)

hashes = {
    "sv": "7538625474d55d431e8c0841a1f0e3180145a661a754a2f735054246b07ede32",
    "en": "c2affd0c6f861516ea8762a07b9ae22387d1fc2345feca26cdf72b30afb836fb",
}


def new_crd(directory, lang):
    source = (directory / f"dcrd_20270111-{lang}.html").read_bytes()
    assert hashlib.sha256(source).hexdigest() == hashes[lang]
    return ET.fromstring(source)


def plain(node):
    return " ".join("".join(node.itertext()).split())


def future(document, key, lang):
    """Avdelning 12 börjar tillämpas först 2027-01-11. Använd denna konsolidering."""
    _, article, *units = key.split("-")
    anchor = "art_" + article
    (node,) = document.findall(f".//*[@id='{anchor}']")
    title = plain(node.find("./*[@class='eli-title']"))
    if units:
        n = units[0]
        (node,) = (
            x
            for x in node
            if x.get("class") == "norm" and plain(x).startswith(n + ". ")
        )
        if len(units) == 2:
            sub = units[1] + ")" if lang == "sv" else "(" + units[1] + ")"
            (node,) = (
                x
                for x in node.iter()
                if x.get("class") == "grid-container grid-list"
                and plain(x).startswith(sub + " ")
            )
    full = plain(node)
    if units:
        full = title + "\n" + full
    assert full
    url = f"https://eur-lex.europa.eu/legal-content/{lang.upper()}/TXT/HTML/"
    return [
        key + "-" + lang,
        full,
        lang,
        url + "?uri=CELEX:02013L0036-20270111#" + anchor,
    ]


def fragment(article, key):
    """Välj bara den div som bär ledets id, inklusive dess egna underled."""
    at = article.index(f' id="{key}"')
    start = article.rindex("<div ", 0, at)
    depth = 0
    for token in re.finditer(r"</?div\b[^>]*>", article[start:]):
        depth += -1 if token[0].startswith("</") else 1
        if not depth:
            return article[start : start + token.end()]
    raise ValueError(f"Oavslutad artikel för {key}")


def build(irk, originals):
    raw = Path("index.html").read_text("utf-8").split("window.OUP_DATA=", 1)[1]
    data = json.JSONDecoder().raw_decode(raw)[0]
    matches = {}
    result = {}
    for lang, source in data.items():
        document = new_crd(originals, lang)
        for r in source["records"]:
            for m in re.finditer(pattern, r["text"], re.I):
                a, b, d, e, f, g, sub, act = m.groups()
                if act is None:
                    assert r["id"] in {"p502", "p503", "p526"}
                    article, n = re.search(r"(48[a-z])(?:[.(](\d+))?", m[0]).groups()
                    key = "dcrd-" + article + ("-" + n if n else "")
                else:
                    law = "dcrd" if act.lower() == "2013/36/eu" else "crr"
                    key = "-".join(x for x in (law, a + b.lower(), d or f, e or g) if x)
                    if sub or key == "dcrd-18d":
                        assert r["id"] == "p449" and (sub or b) == "d"
                        key = "dcrd-18-0-d"
                if re.match("dcrd-48[a-z]", key):
                    assert r["section"] == "t12"
                    result[m[0]] = future(document, key, lang)
                matches[m[0]] = key
    for law in ("crr", "dcrd"):
        files = sorted(irk.glob(law + ".gz*"))
        text = gzip.decompress(b"".join(x.read_bytes() for x in files)).decode()
        version = "26.6.2026" if law == "crr" else "11.7.2026"
        assert f"Konsoliderad version {version}" in text[:800]
        ids = set(re.findall(' id="([^"]+)"', text))
        articles = dict(
            re.findall(
                r'<article class="art" id="([^"]+)"[^>]*>(.*?)</article>', text, re.S
            )
        )
        for query, key in matches.items():
            if query in result or not key.startswith(law) or key not in ids:
                continue
            main = "-".join(key.split("-")[:2])
            if main not in articles:
                continue
            article = articles[main]
            if key != main:
                article = fragment(article, key)
            article = re.sub(r'<a class="mod" .*?</a>', "", article, flags=re.S)
            article = re.sub(r"<img\b[^>]*>", " [bild i originalet] ", article)
            article = re.sub(r"<[^>]*>", " ", article)
            clean = " ".join(html.unescape(article).split())
            assert clean
            result[query] = [key, clean[:900] + (" …" if len(clean) > 900 else "")]
    print("Mål", len(result), "av", len(matches))
    assert result.keys() == matches.keys(), matches.keys() - result.keys()
    out = Path("app/lasning/eu.js")
    script = "const euTargets=" + json.dumps(result, ensure_ascii=False, indent=1) + ";"
    out.write_text(script + "\n", "utf-8", newline="\n")


if __name__ == "__main__":
    build(Path(sys.argv[1]), Path(sys.argv[2]))
