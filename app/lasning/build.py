"""Bygg läsaren och offlinekopian från samma inbäddade källdata."""

__version__ = "2026.12.19.post3"

from pathlib import Path
import re

src = Path(__file__).parent
root = src.parents[1]
html = (root / "index.html").read_text("utf-8")
start = html.index("'use strict';", html.index(";window.OUP_PAGES="))
end = html.index("</script><script data-oup-book>", start)
files = ["reader", "word", "index", "eu", "text", "citat", "lasning", "start"]
js = "\n".join((src / f"{name}.js").read_text("utf-8") for name in files)
assert "</script" not in js.lower()
html = html[:start] + js + html[end:]
style = "<style data-oup-reader>"
css = (src / "reader.css").read_text("utf-8")
if style in html:
    a = html.index(style)
    html = html[:a] + html[html.index("</style>", a) + 8 :]
html = html.replace("</head>", style + "\n" + css + "</style></head>")
html = re.sub(r"Byggversion: [0-9 :-]+ · ", "", html)
if "Byggversion:" not in html:
    html = html.replace(
        "<footer><span>ÖUP-läsaren",
        "<footer><span>Byggversion: 2026-12-19 22:17:30 · ÖUP-läsaren",
    )
for filename in ("index.html", "offline.html"):
    (root / filename).write_text(html, "utf-8", newline="\n")
