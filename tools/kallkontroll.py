"""Jämför EBA/GL/2026/06 i läsaren med EBA:s sida och original. Ändrar inga filer.

Två steg håller isär källfel och avvikelser:
  python tools/kallkontroll.py hamta KATALOG    misslyckas om EBA inte kan läsas
  python tools/kallkontroll.py jamfor KATALOG   misslyckas om EBA har ändrat något
"""

import argparse
from datetime import datetime
from hashlib import sha256
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import sys
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urljoin
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "app/lasning"))

from original import APPLIES, DATES, HASHES, OTHER, PAGE, URLS  # noqa: E402

__version__ = "2026.12.23"

# Tillfälliga källfel prövas om efter två och tio minuter.
WAITS = (0, 120, 600)
GONE = b"saknas"


class SourceError(Exception):
    """Källan kunde inte läsas. Det säger inget om riktlinjernas innehåll."""


class Page(HTMLParser):
    """Dokument, språk och uppgifter om tillämpning på EBA:s sida."""

    def __init__(self, html):
        super().__init__()
        self.languages, self.documents, self.facts = {}, [], {}
        self.inside = self.skip = 0
        self.code = self.label = None
        self.feed(html)
        self.close()

    def handle_starttag(self, tag, attrs):
        self.inside += tag == "main"
        self.skip += tag in ("script", "style")
        href = (dict(attrs).get("href") or "").split("?")[0]
        if self.inside and tag == "a" and href.lower().endswith(".pdf"):
            url = urljoin(PAGE, href)
            if self.code:
                self.languages[self.code] = url
            elif url not in self.documents:
                self.documents.append(url)
            self.code = None

    def handle_endtag(self, tag):
        self.inside -= tag == "main"
        self.skip -= tag in ("script", "style")

    def handle_data(self, data):
        text = " ".join(data.split())
        if not text or self.skip or not self.inside:
            return
        if self.label:
            self.facts.setdefault(self.label, []).append(text)
            self.label = None
        elif text.rstrip(":") in ("Status", *DATES):
            self.label = text.rstrip(":")
        elif len(text) == 2 and text.isalpha() and text.islower():
            self.code = text


def read(html):
    page = Page(html)
    if not page.documents or "sv" not in page.languages or not page.facts:
        raise SourceError("EBA:s sida har ett oväntat innehåll")
    return page


def fetch(url):
    request = Request(url, headers={"User-Agent": "Mozilla/5.0 (source comparison)"})
    with urlopen(request, timeout=90) as answer:
        return answer.read()


def get(name, url, fetch):
    try:
        body = fetch(url)
    except HTTPError as exc:
        if exc.code in (404, 410) and name != "sida":
            # EBA svarar, men dokumentet är borttaget. Det är en avvikelse.
            return GONE
        raise SourceError(f"EBA svarade med felkod {exc.code}") from exc
    except (URLError, TimeoutError, ConnectionError, OSError) as exc:
        raise SourceError(f"EBA svarade inte ({exc})") from exc
    if name == "sida":
        read(body.decode("utf8", "replace"))
    elif not body.startswith(b"%PDF") or b"%%EOF" not in body[-2048:]:
        raise SourceError("EBA skickade inte en fullständig PDF-fil")
    return body


def download(folder, fetch=fetch, waits=WAITS, pause=time.sleep):
    """Spara sidan och originalen. Returnera de källor som inte kunde läsas."""
    left, faults = {"sida": PAGE, **URLS}, {}
    for wait in waits:
        if left and wait:
            print(f"Försöker igen om {wait} sekunder.", flush=True)
            pause(wait)
        for name, url in list(left.items()):
            try:
                body = get(name, url, fetch)
            except SourceError as exc:
                faults[name] = str(exc)
                print(name, exc, file=sys.stderr, flush=True)
            else:
                (folder / name).write_bytes(body)
                del left[name]
            # EBA:s robots.txt anger tio sekunder mellan anropen.
            pause(10)
    return [f"{name}: {faults[name]}. {url}" for name, url in left.items()]


def compare(folder, day):
    result = []
    page = read((folder / "sida").read_text("utf8", "replace"))
    shown = {"sv": page.languages["sv"], "en": URLS["en"]}
    if URLS["en"] not in page.documents:
        shown["en"] = page.documents[0]
    names = {"sv": "Den svenska texten", "en": "Den engelska slutrapporten"}
    for lang, name in names.items():
        if shown[lang] != URLS[lang]:
            result.append(f"{name} har en ny adress hos EBA: {shown[lang]}")
        body = (folder / lang).read_bytes()
        if body == GONE:
            result.append(f"{name} finns inte kvar på adressen {URLS[lang]}")
        elif (digest := sha256(body).hexdigest()) != HASHES[lang]:
            result.append(f"{name} har ändrats. Ny kontrollsumma: {digest}")
    known = {URLS["en"], shown["en"], *OTHER}
    result += [f"Nytt dokument: {url}" for url in page.documents if url not in known]
    gone = [url for url in OTHER if url not in page.documents]
    result += [f"Dokumentet visas inte längre: {url}" for url in gone]
    for name, expected in DATES.items():
        if (found := page.facts.get(name)) != [expected]:
            result.append(f"{name}: {found}. Tidigare: {expected}")
    # EBA kan byta status några dagar efter att riktlinjerna börjar tillämpas.
    allowed = {"Not yet applicable"} | ({"Applicable"} if day >= APPLIES else set())
    status = page.facts.get("Status", [None])[-1]
    if status not in allowed:
        result.append(f"EBA anger statusen {status}")
    return result


def report(title, faults, good):
    lines = [f"## {title}", "", *(f"- {fault}" for fault in faults or [good])]
    for fault in faults:
        if os.environ.get("GITHUB_ACTIONS"):
            print(f"::error title={title}::{fault}")
    text = "\n".join(lines) + "\n"
    print(text)
    if path := os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(path, "a", encoding="utf8") as file:
            file.write(text)
    return int(bool(faults))


def main():
    cli = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    cli.add_argument("steg", choices=("hamta", "jamfor"))
    cli.add_argument("katalog", type=Path)
    cli.add_argument("--utan-omprov", action="store_true")
    args = cli.parse_args()
    if args.steg == "hamta":
        args.katalog.mkdir(parents=True, exist_ok=True)
        waits = WAITS[:1] if args.utan_omprov else WAITS
        faults = download(args.katalog, waits=waits)
        (args.katalog / "hamtat.json").write_text(
            json.dumps({"sources": [PAGE, *URLS.values()], "faults": faults}, indent=1),
            "utf8",
        )
        return report(
            "EBA kunde inte läsas" if faults else "EBA kunde läsas",
            faults,
            "Sidan och båda originalen är hämtade.",
        )
    day = datetime.now(ZoneInfo("Europe/Stockholm")).date().isoformat()
    faults = compare(args.katalog, day)
    return report(
        "Avvikelse i EBA/GL/2026/06" if faults else "EBA/GL/2026/06 stämmer",
        faults,
        f"Texterna, datumen och dokumenten hos EBA är oförändrade {day}.",
    )


if __name__ == "__main__":
    sys.exit(main())
