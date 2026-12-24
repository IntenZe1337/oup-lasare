"""Sök efter hänvisningar som står utan länk. CHROME kan ange egen binär.

Sökningen i tests/olankade.js är fristående från koden som skapar länkarna. Träffar
som inte är hänvisningar står i UNDANTAG med skälet. Ett undantag som inte längre
behövs ger också fel.
"""

__version__ = "2026.12.24"

import os
from pathlib import Path
import re

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
# (post, sammanhang med träffen inom ⟦ ⟧, skäl)
UNDANTAG = [
    (r".*", r"^\s*(?:(?:SV|EN) · )?⟦(?:Punkt|Paragraph|Avdelning|Title|Bilaga|Annex) ", "Postens egen rubrik"),
    (r"(?:sv|en)-intro", r"⟦EBA/GL/2026/06⟧", "Riktlinjerna själva"),
    (r"(?:sv|en)-intro", r"28/⟦12/2026⟧", "Datum"),
    (r".*", r"eli/dir/2013/⟦36/2026⟧", "Del av webbadress"),
    (r"en-(?:p100|fn34)", r"⟦BCBS 239⟧", "Baselkommittén är ingen rättskälla i portalen"),
    (r"sv-fig3", r"⟦[Ll]ed i⟧", "Vanligt språk"),
]
COLLECT = """()=>{
  const out=[];let units=0;
  document.querySelectorAll('.cell .conversion').forEach(e=>e.remove());
  for(const c of document.querySelectorAll('.cell')){units++;for(const x of olankade(c,c.lang))out.push([c.id||c.parentElement.id,x.c])}
  const seen=new Set();
  for(const a of document.querySelectorAll('.cell [data-foot]')){
    const lang=a.closest('.cell').lang,key=lang+'-fn'+a.dataset.foot;if(seen.has(key))continue;
    seen.add(key);units++;closePreview();preview(a);
    for(const x of olankade(document.querySelector('#preview p:not(.conversion)'),lang))out.push([key,x.c])
  }
  closePreview();return {units,out}
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"))
    for name in ("index.html", "offline.html"):
        page = browser.new_page()
        page.goto((ROOT / name).as_uri())
        page.wait_for_selector(".cell")
        page.add_script_tag(path=str(ROOT / "tests/olankade.js"))
        result = page.evaluate(COLLECT)
        used, gaps = set(), []
        for unit, around in result["out"]:
            hit = next((i for i, (u, c, _) in enumerate(UNDANTAG) if re.fullmatch(u, unit) and re.search(c, around)), None)
            if hit is None:
                gaps.append(f"{unit}: {around.strip()}")
            else:
                used.add(hit)
        assert result["units"] > 1500, result["units"]
        assert not gaps, f"{len(gaps)} hänvisningar utan länk:\n" + "\n".join(gaps[:40])
        unused = [UNDANTAG[i] for i in range(len(UNDANTAG)) if i not in used]
        assert not unused, f"Undantag som inte behövs: {unused}"
        page.close()
        print(name, result["units"], "enheter utan luckor OK")
    browser.close()
