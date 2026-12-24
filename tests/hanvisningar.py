"""Pröva att varje hänvisning i riktlinjerna visar sin text. CHROME kan ange egen binär."""

__version__ = "2026.12.24"

import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
script = (ROOT / "app/lasning/hanvisningar.js").read_text("utf-8")
decode = json.JSONDecoder().raw_decode
refs = decode(script.split("externalRefs=", 1)[1])[0]
texts = decode(script.split("externalTexts=", 1)[1])[0]
data = decode((ROOT / "index.html").read_text("utf-8").split("window.OUP_DATA=", 1)[1])[0]


def utf16(text, at, size):
    return text.encode("utf-16-le")[2 * at : 2 * (at + size)].decode("utf-16-le")


count = {}
for lang, source in data.items():
    originals = {r["id"]: r["text"] for r in source["records"]}
    originals |= {"fn" + n: note["text"] for n, note in source["footnotes"].items()}
    end = {}
    for record, rows in refs[lang].items():
        for at, phrase, key, *_ in rows:
            assert at >= end.get(record, 0), (lang, record, phrase, "överlappar")
            assert utf16(originals[record], at, len(phrase)) == phrase, (lang, record, phrase)
            label, date, body, url = texts[key][lang]
            assert label and len(body) > 20 and url.startswith("https://"), (lang, key)
            end[record] = at + len(phrase)
    count[lang] = sum(len(v) for k, v in refs[lang].items() if not k.startswith("fn"))
assert min(count.values()) > 700, count

CHECK = """()=>{
  const bad=[];
  for(const a of document.querySelectorAll('.cell [data-law],.cell [data-ref],.cell [data-foot]')){
    closePreview();preview(a);
    const box=document.querySelector('#preview'),p=box.querySelector('p:not(.conversion)');
    const lang=a.closest('.cell').lang;
    if(box.hidden||!p||p.textContent.trim().length<4)bad.push(a.textContent);
    if(a.dataset.law&&p.lang!==lang)bad.push('språk '+a.textContent)
  }
  closePreview();return bad
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"))
    for name in ("index.html", "offline.html"):
        page = browser.new_page()
        page.set_default_timeout(8000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto((ROOT / name).as_uri())
        page.wait_for_selector(".cell")
        for lang, number in count.items():
            shown = page.locator(f".cell[lang={lang}] [data-law]").count()
            assert shown == number, (name, lang, shown, number)
        assert not page.evaluate(CHECK)
        # Länkar i en fotnot öppnas i samma ruta.
        page.goto((ROOT / name).as_uri() + "#en-p508")
        page.locator("#en-p508 [data-foot]").first.hover()
        inner = page.locator("#preview [data-law]").first
        inner.hover()
        page.locator("#preview p[lang=en]").wait_for()
        assert "intern" in page.locator("#preview").inner_text().lower()
        # En upphävd bestämmelse får aldrig framstå som gällande.
        page.locator("[data-law=crr-362]").first.scroll_into_view_if_needed()
        page.evaluate("()=>preview(document.querySelector('[data-law=\"crr-362\"]'))")
        assert "Upphävd" in page.locator("#preview small").inner_text()
        page.locator("#preview [data-law-beside]").click()
        assert "Upphävd" in page.locator("#side").inner_text()
        assert not errors, errors
        page.close()
        print(name, count, "OK")
    browser.close()
