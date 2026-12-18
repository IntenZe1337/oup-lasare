"""Bygg namn- och förhandsvisningsindex ur den verifierade IRK-läsaren."""

__version__ = "2026.12.19"

import gzip
import html
import json
from pathlib import Path
import re
import sys

pattern = (
    r"\b(?:artikel|article)\s+(\d+)\s*([a-z]{0,2})"
    r"(?:(?:\.(\d+)(?:\s+([a-z])\b)?)|(?:\((\d+)\)(?:\(([a-z])\))?))?"
    r" (?:i|of) (?:direktiv|directive|förordning|regulation)"
    r"(?: \(EU\))?(?: nr| no)? (2013/36/EU|575/2013)\b"
)


def build(irk):
    raw = Path("index.html").read_text("utf-8").split("window.OUP_DATA=", 1)[1]
    data = json.JSONDecoder().raw_decode(raw)[0]
    matches = {}
    for source in data.values():
        for r in source["records"]:
            for m in re.finditer(pattern, r["text"], re.I):
                a, b, d, e, f, g, act = m.groups()
                law = "dcrd" if act.lower() == "2013/36/eu" else "crr"
                key = "-".join(x for x in (law, a + b.lower(), d or f, e or g) if x)
                matches[m[0]] = key
    result = {}
    for law in ("crr", "dcrd"):
        files = sorted(irk.glob(law + ".gz*"))
        text = gzip.decompress(b"".join(x.read_bytes() for x in files)).decode()
        ids = set(re.findall(' id="([^"]+)"', text))
        articles = dict(
            re.findall(
                r'<article class="art" id="([^"]+)"[^>]*>(.*?)</article>', text, re.S
            )
        )
        for query, key in matches.items():
            if not key.startswith(law) or key not in ids:
                continue
            main = "-".join(key.split("-")[:2])
            if main not in articles:
                continue
            article = articles[main]
            article = re.sub(r'<a class="mod" .*?</a>', "", article, flags=re.S)
            article = re.sub(r"<[^>]*>", " ", article)
            clean = " ".join(html.unescape(article).split())
            result[query] = [key, clean[:520] + (" …" if len(clean) > 520 else "")]
    print("Mål", len(result), "av", len(matches))
    out = Path("app/lasning/eu.js")
    script = "const euTargets=" + json.dumps(result, ensure_ascii=False, indent=1) + ";"
    out.write_text(script + "\n", "utf-8", newline="\n")


if __name__ == "__main__":
    build(Path(sys.argv[1]))
