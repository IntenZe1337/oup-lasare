"""Härled källindex ur ÖUP:s HTML och verifierade EBA-filer. Kör från projektroten."""

__version__ = "2026.12.19.post3"

import base64
import hashlib
import io
import json
import re
import sys
from pathlib import Path

import pymupdf
from PIL import Image
from definitioner import definitions

HASHES = {
    "sv": "59257f9da315b103e54293c911b8d987a2fddb79e3f44f83d70976fa01e5a16b",
    "en": "5d6a789dcf32f3ec7db69e5af27a17180cd0b48bf23bdafe2cd8cd65f1f21804",
}


def units(r):
    # Samma radindelning för visning, citat, språkbyte och portal.
    parent = ""
    if r["id"] == "intro":
        yield from ("1", "2", "3", "4")
        return
    if r["id"] == "av":
        yield from ("a", "b", "b-i", "b-ii", "c", "d", "2-a", "2-b", "2-c")
        return
    if r["kind"] != "point":
        return
    for line in r["text"].splitlines():
        item = re.match(r"^([a-z]|[ivxl]{2,5})[.)]\s", line)
        cat = re.match(r"^► (?:Kategori|Category) (\d)", line)
        if cat:
            parent = "cat" + cat[1]
            yield parent
        if item:
            sub = item[1]
            if sub in ("i", "ii", "iii", "iv") and parent != "h":
                yield parent + "-" + sub
            else:
                parent = sub
                yield parent
        if r["id"] in {"p17", "p18", "p77", "p82", "p85", "p223"}:
            for marker in re.finditer(r" (?<!\w)\(?(i{1,3})\) ", line):
                yield (parent + "-" if parent else "") + marker[1]
        if r["id"] in {"p414", "p417"}:
            for marker in re.finditer(r"\b(I{1,3})\. ", line):
                yield parent + "-" + marker[1].lower()


def headings(data, texts):
    """Skilj följande mellanrubrik från punktens sista led före citat."""
    numbers = {"p146": "s6-2-3", "p157": "s6-2-4", "p178": "s6-3-3", "p189": "s6-3-4"}
    for lang, source in data.items():
        if any(r["id"] == "s6-5-2-2" for r in source["records"]):
            continue
        out = []
        for r in source["records"]:
            out.append(r)
            id_ = r["id"]
            if (
                r["kind"] == "point"
                and "\n\n" in r["text"]
                and not re.search(r"[.,;⟧:]$", r["text"])
            ):
                body, title = r["text"].rsplit("\n\n", 1)
                assert "\n" not in title and len(title) < 165
                assert body[-1] in ".;⟧"
                r["text"] = body
            elif id_ in {"s6-2-2", "s6-4-2-3"}:
                title, r["text"] = r["text"], ""
            elif id_ == "s8-6":
                marker = "Fastställande av" if lang == "sv" else "Determination of"
                index = r["title"].index(marker)
                title = r["title"][index:]
                r["title"] = r["title"][:index].strip()
            else:
                continue
            page = r["end"]
            assert compact(title) in compact(texts[lang][page]), (id_, title)
            if page != r["page"] and compact(r["text"][-35:]) not in compact(
                texts[lang][page]
            ):
                assert compact(r["text"][-35:]) in compact(texts[lang][page - 1])
                r["end"] -= 1
                r.pop("partPages", None)
            key = "h-" + id_
            if id_ == "p264":
                assert title.startswith("6.5.2.2 ")
                key = "s6-5-2-2"
            out.append(
                {
                    "id": key,
                    "kind": "heading",
                    "page": page,
                    "end": page,
                    "title": title,
                    "section": r["section"],
                    "text": "",
                }
            )
        source["records"] = out
    en = {r["id"]: r for r in data["en"]["records"]}
    for r in data["sv"]["records"]:
        if r["kind"] != "heading" or "pair" in r:
            continue
        key = r["id"]
        other = numbers.get(key[2:], "h-p62" if key == "h-p63" else key)
        assert en[other].get("pair", key) == key
        r["pair"] = other
        en[other]["pair"] = key
    for lang, source in data.items():
        titles = [r for r in source["records"] if r["kind"] == "heading"]
        assert len(titles) == 152 and all(r.get("pair") for r in titles), len(titles)


def correct(lang, source, notes):
    refs = source["footnotes"]
    records = {r["id"]: r for r in source["records"]}
    misplaced = {
        "26": "tab2",
        "27": "p79",
        "28": "p79",
        "29": "p84",
        "30": "p88",
        "33": "p98",
        "34": "p103",
        "42": "p210",
    }
    if lang == "en":
        for key, entry in misplaced.items():
            if key in refs:
                continue
            text = records[entry]["text"]
            pattern = r"\s*".join(
                re.escape(c) for c in compact(key + notes[key]["text"])
            )
            text, count = re.subn(pattern, "", text)
            assert count == 1, (key, entry)
            records[entry]["text"] = text.strip()
            refs[key] = notes[key]
    # PDF-hänvisningar i upphöjd stil som råkat bli brödtext.
    fixes = (
        {"p39": "8", "p85": "21", "p167": "31"}
        if lang == "sv"
        else {"p38": "17", "p85": "30", "p167": "40"}
    )
    for entry, n in fixes.items():
        r = records[entry]
        if f"⟦{n}⟧" not in r["text"]:
            r["text"], count = re.subn(r"(?<=[”’)])" + n + r"\b", f"⟦{n}⟧", r["text"])
            assert count == 1
    # Det andra exemplet i 434 har hamnat bland figurerna i båda PDF-utdragen.
    example = records["fig4"]
    point = records["p434"]
    if "b" not in point.get("parts", []):
        start = re.search(r"\bb\. (Exempel|Example) 2", example["text"]).start()
        point["text"] += "\n" + " ".join(example["text"][start:].split())
        point["end"] = example["end"]
        example["text"] = example["text"][:start].rstrip()
    assert refs.keys() == notes.keys()
    for key, note in notes.items():
        assert compact(note["text"]) == compact(refs[key]["text"])
        assert note["page"] == refs[key]["page"]
    for r in records.values():
        parts = list(units(r))
        if parts:
            assert len(set(parts)) == len(parts), (lang, r["id"], parts)
            r["parts"] = parts


def compact(s):
    return re.sub(r"[\s⟦⟧\u00ad]", "", s)


def subpages(source, pages):
    """Bestäm startsida för varje led i punkter som löper över en sidbrytning."""
    for r in source["records"]:
        if not r.get("parts") or r["page"] == r["end"]:
            continue
        starts = list(
            re.finditer(
                r"^(?:[a-z]|i{2,3}|iv)[.)] |^► (?:Kategori|Category) \d"
                r"|(?<= )\(?i{1,3}\) "
                + (r"|\bI{1,3}\. " if r["id"] in {"p414", "p417"} else ""),
                r["text"],
                re.M,
            )
        )
        assert len(starts) == len(r["parts"]), r["id"]
        pages_for_parts = {}
        for marker, sub in zip(starts, r["parts"], strict=True):
            term = compact(r["text"][marker.start() :].splitlines()[0])[:40]
            loc = [
                i for i in range(r["page"], r["end"] + 1) if term in compact(pages[i])
            ]
            assert len(loc) == 1, (r["id"], term, loc)
            pages_for_parts[sub] = loc[0]
        r["partPages"] = pages_for_parts


def read_pdf(lang, doc):

    pages = {}
    footnotes = {}
    for page in doc:
        number = page.number + 1
        if not (2 <= number <= 182 if lang == "sv" else 23 <= number <= 191):
            continue
        body = []
        foot = None
        for block in page.get_text("dict", flags=0)["blocks"]:
            for line in block["lines"]:
                for s in line["spans"]:
                    text = s["text"].strip()
                    x, y = s["bbox"][:2]
                    if not text or y >= 790:
                        continue
                    if 5 <= s["size"] <= 7 and x < 90 and text.isdigit():
                        assert text not in footnotes
                        footnotes[text] = foot = {"text": "", "page": number}
                    elif foot:
                        foot["text"] += s["text"]
                    else:
                        body.append(s["text"])
                if foot:
                    foot["text"] = foot["text"].rstrip() + "\n"
        pages[number] = "".join(body)
    for v in footnotes.values():
        v["text"] = v["text"].strip()
    return pages, footnotes


def tables(lang, source, pages):
    for r in source["records"]:
        # I de två radbrutna rubrikerna låg slutet först i sökutdraget.
        if r["id"] in {"tab5", "tab11"}:
            first, rest = r["text"].split("\n", 1)
            if not first.startswith("Potenti"):
                r["title"] += " " + first
                r["text"] = rest.lstrip()
            assert compact(r["title"]) in compact(pages[r["page"]])
            assert r["text"].startswith("Potenti")
        if lang == "en" and r["id"] == "tab19":
            # EBA återger siffrorna som raster. Citatet använder alltid sidbilden.
            assert r["page"] == r["end"] == 150
            file = Path(__file__).with_name("tabell19-en.txt")
            r["text"] = file.read_text("utf-8").strip()
            r["transcribed"] = True


def build(source_dir):
    path = Path("index.html")
    html = path.read_text("utf-8")
    leading, tail = html.split("window.OUP_DATA=", 1)
    data, length = json.JSONDecoder().raw_decode(tail)
    facsimiles = {}
    texts = {}
    for lang, source in data.items():
        raw = (source_dir / (lang + ".pdf")).read_bytes()
        assert hashlib.sha256(raw).hexdigest() == HASHES[lang]
        with pymupdf.open(stream=raw, filetype="pdf") as doc:
            pages, notes = read_pdf(lang, doc)
            texts[lang] = pages
            correct(lang, source, notes)
            tables(lang, source, pages)
            p9 = next(r for r in source["records"] if r["id"] == "p9")
            source["definitions"] = definitions(lang, p9, pages)
            # Kolumngeometri och bråkstreck får inte återskapas ur lösryckta ord.
            images = set()
            for r in source["records"]:
                if r["kind"] in ("annex", "visual"):
                    images.update(range(r["page"], r["end"] + 1))
                if r["id"] == "p448":
                    images.add(r["page"] + 1)
            for number in sorted(images):
                pix = doc[number - 1].get_pixmap(dpi=128)
                img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
                buffer = io.BytesIO()
                # Tabell 19 markerar negativa belopp i rött.
                if (lang, number) in {("sv", 137), ("en", 150)}:
                    img.save(buffer, "PNG")
                else:
                    img.quantize(colors=16).save(buffer, "PNG", bits=4)
                raw_image = buffer.getvalue()
                facsimiles[f"{lang}-{number}"] = (
                    "data:image/png;base64," + base64.b64encode(raw_image).decode()
                )
            print(
                lang,
                len(pages),
                len(notes),
                sum(len(r.get("parts", [])) for r in source["records"]),
            )
    headings(data, texts)
    for lang, source in data.items():
        subpages(source, texts[lang])
    body = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    assert tail[length:].startswith((";window.OUP_FIGURES=", ";window.OUP_PAGES="))
    suffix = tail[tail.index(";\n", length) :]
    pics = json.dumps(facsimiles, separators=(",", ":\n"), indent=0)
    content = leading + "window.OUP_DATA=" + body + ";window.OUP_PAGES=" + pics + suffix
    assert "</script" not in body.lower()
    path.write_text(content, "utf-8", newline="\n")


if __name__ == "__main__":
    build(Path(sys.argv[1]))
