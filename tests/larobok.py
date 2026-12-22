"""Kör med Playwright för Python och Chromium. CHROME kan ange egen binär."""

__version__ = "2026.12.22"

import os
from pathlib import Path
from playwright.sync_api import sync_playwright

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from threading import Thread

root = Path(__file__).resolve().parents[1]

server = ThreadingHTTPServer(
    ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(root))
)
Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"
keys = (
    "start utfall forluster historik banker roller delar underlag kapital krav "
    "p2r p2r-lr p2g p2g-lr likviditet likviditetskrav betyg atgarder beslut "
    "underskridanden test"
).split()
prefix = "larobok-oup-1-"


def run(browser, width, offline):
    ctx = browser.new_context(viewport={"width": width, "height": 820})
    page = ctx.new_page()
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    base = (root / "offline.html").as_uri() if offline else url
    if offline:
        ctx.set_offline(True)
    page.goto(base)
    q = page.locator
    assert "Bankrätt" in page.title() and "ÖUP-läsaren" not in page.title()
    assert q("h1").inner_text() == "EBA:s riktlinjer om ÖUP"
    assert q(".brand").get_attribute("href") == "https://intenze1337.github.io/bankrattsportalen/"
    assert q(".top").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
    page.goto(base + "#eba-gl-2026-06")
    assert q("#eba-gl-2026-06").count() == 1
    assert q("#sv-p22").evaluate("e=>!!e.parentElement.querySelector('#en-p21')")
    for key in ("#sv-p22", "#en-p21"):
        assert q(key + " .entry-label").evaluate("""e=>{
            const s=getComputedStyle(e);
            return s.fontFamily==="Georgia, serif" && s.fontSize==="21.12px"
              && s.fontWeight==="600" && s.color==="rgb(33, 76, 63)";
        }""")
        assert q(key).evaluate("""e=>{
            const s=getComputedStyle(e);
            return s.fontFamily==="Georgia, serif" && s.color==="rgb(23, 43, 39)"
              && s.fontSize===(innerWidth<=470 ? "16.64px" : "17.28px")
              && Math.abs(parseFloat(s.lineHeight)/parseFloat(s.fontSize)-1.65)<0.001
              && getComputedStyle(document.body).backgroundColor==="rgb(244, 243, 237)"
              && getComputedStyle(e.closest('.workspace')).backgroundColor
                ==="rgb(255, 254, 250)";
        }""")
    if width == 390:
        q("#settings").click()
        q("[data-pref=theme]").select_option("dark")
        q("#dlg-close").click()
    q("#oup-menu button").click()
    q("#oup-book[open]").wait_for()
    back = q("#oup-book header a").get_attribute("href")
    assert back.endswith("/bankrattsportalen/#book-oup")
    assert q(".ib-jump option").count() == len(keys)
    assert page.evaluate("window.oupCapital.length + window.oupSupervision.length") == 8
    for i, k in enumerate(keys):
        page.wait_for_url(
            "**/#" + prefix + k if not offline else base + "#" + prefix + k
        )
        assert q(".ib-jump select").input_value() == prefix + k
        assert q("#ib-lesson").inner_text()
        assert "behöver kontrolleras" not in q(".ib-sources").text_content()
        for button in q("#ib-lesson [data-choice]").all():
            button.click()
            assert button.get_attribute("aria-pressed") == "true"
        if k != "test":
            intro = q("#ib-lesson > .ob-background:first-child")
            assert intro.locator("h3").inner_text()
            assert len(intro.locator(".ib-lead").inner_text()) > 100
            assert len(intro.locator(".ob-purpose").inner_text()) > 40
            opening = q("#ib-heading").inner_text() + intro.inner_text()
            assert "åbank" not in opening.lower(), k
            if k != "historik":
                assert q(".ob-background ~ .ob-case p").is_visible()
        if k in {
            "utfall",
            "p2r",
            "p2r-lr",
            "p2g",
            "p2g-lr",
            "likviditetskrav",
            "beslut",
            "underskridanden",
        }:
            assert q(".ib-segments [data-choice]").count() >= 3
            q("#ib-lesson details").first.locator("summary").click()
            assert q("#ib-lesson details").first.locator("p").is_visible()
            picks = q("#ib-lesson [data-pick]")
            assert picks.count() == 3
            for pick in picks.all():
                pick.click()
                assert q(".ib-feedback").inner_text()
        if k == "utfall":
            assert q(".ob-matrix td").all_text_contents() == [
                "P2R",
                "P2G",
                "P2R-LR",
                "P2G-LR",
            ]
        if k == "start":
            assert "Problem kan spridas" in q(".ob-frame").inner_text()
        if k == "forluster":
            control = q("#ib-writedown")
            assert "12 miljarder" in q("#ob-balance").inner_text()
            control.fill("13")
            assert "1 miljard kronor" in q("#ob-balance").inner_text()
            control.press("ArrowRight")
            assert "förbrukat" in q("#ob-balance").inner_text()
            control.press("End")
            assert "större än tillgångarna" in q("#ob-balance").inner_text()
            q("[data-reset]").click()
            assert control.input_value() == "2"
        if k == "historik":
            assert q(".ob-history li").count() == 4
            assert "artikel 124" in q(".ob-history").inner_text()
            assert "jämföra banker" in q(".ob-frame").inner_text()
        if k == "banker":
            assert "2,5 gånger" in q("#ob-bank").inner_text()
        if k == "kapital":
            q("#ib-rate").press("Home")
            assert "14" in q(".ib-calculation").inner_text()
            q("#ib-rate").press("End")
            q("#ib-share").press("End")
            assert "7,6" in q(".ib-calculation").inner_text()
            q("[data-reset]").click()
        if k == "krav":
            text = q("#ib-lesson").inner_text().replace("\u00a0", " ")
            assert "12 % efter stress" in text
            assert "13,5" in text and "12 / 400 ger 3 %" in text
        if k == "likviditet":
            assert "saknas 2" in q(".ob-frame").inner_text()
            q("#ib-withdraw").press("Home")
            assert "betala i tid" in q(".ob-frame").inner_text()
        if k == "test":
            for j, a in enumerate((0, 0, 2, 1, 1, 1, 2, 0, 1, 0)):
                q(f'#ib-q{j} [data-pick="{a}"]').click()
            assert "10 av 10" in q("#ob-result").inner_text()
            q("#ob-retry").click()
            assert "0 av 10" in q("#ob-result").inner_text()
        q("#ib-page details").last.locator("summary").click()
        assert q('.ib-sources a[href^="#"]').evaluate_all(
            "aa=>aa.every(a=>document.getElementById(a.hash.slice(1)))"
        )
        assert q("#ib-sheet").evaluate("e=>e.scrollWidth<=e.clientWidth+1"), (width, k)
        if k == "atgarder":
            assert q('.ob-refs:has([href="#sv-p22"]) [href="#en-p21"]').count() == 1
            if width == 1280:
                with page.expect_popup() as popup:
                    q('.ob-refs a[href="#en-p21"]').click()
                popup.value.locator("#en-p21.flash").wait_for()
                popup.value.close()
                assert q("#oup-book").is_visible()
        q("[data-ib-next]").click()
    assert not q("#oup-book").is_visible()
    page.goto(base + "#" + prefix + "atgarder")
    page.reload()
    q("#oup-book[open]").wait_for()
    assert "ändra" in q("#ib-heading").inner_text()
    if width < 930:
        q(".ib-jump select").select_option(value=prefix + "kapital")
    else:
        q('nav [data-ib-to$="-kapital"]').click()
    q("#ib-share").wait_for()
    page.keyboard.press("Escape")
    q("#oup-book").wait_for(state="hidden")
    page.goto(base + "#sv-p448")
    q("#sv-p448.flash").wait_for()
    q("[data-pane=sv] [data-type=point]").fill("22")
    q("[data-pane=sv] [data-type=point]").press("Enter")
    q("#sv-p22.flash").wait_for()
    q("[data-mode=en]").click()
    q("#en-p21.flash").wait_for()
    q("[data-mode=compare]").click()
    q("#sv-p22 [data-act=pin]").click()
    q("#sv-p22 [data-act=note]").click()
    q("#note-form textarea").fill("Syntetisk provtext")
    q("#note-form button").click()
    page.reload()
    q("#sv-p22").wait_for(state="attached")
    q("#notes").click()
    with page.expect_download() as dl:
        q("#word").click()
    assert "Syntetisk provtext" in dl.value.path().read_text(encoding="utf-8")
    q("#dlg-close").click()
    if not offline:
        with page.expect_download() as dl:
            q("#offline").click()
        assert dl.value.path().read_bytes() == (root / "offline.html").read_bytes()
    assert not errors, errors
    print(width, "offline" if offline else "webb", "OK")
    ctx.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"))
    for width, offline in [(1280, False), (390, False), (320, True)]:
        run(browser, width, offline)
    browser.close()
server.shutdown()
