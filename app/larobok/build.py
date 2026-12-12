"""Bädda in läroboken i läsaren. Lämna övrigt innehåll orört."""
from pathlib import Path
import re

src = Path(__file__).resolve().parent
root = src.parents[1]
def read(name):
    return (src / name).read_text(encoding="utf-8")

def update(path):
    html = path.read_bytes().decode("utf-8")
    if 'class="oup-home"' not in html:
        start = html.index('<section class="masthead">')
        end = html.index('</section>', start) + len('</section>')
        html = html[:start] + '<div class="oup-home">\n' + html[start:end] + '\n</div>' + html[end:]
    scripts = '\n'.join(read(file) for file in ('bok.js', 'process.js'))
    for tag, text in [('style', read('bok.css')), ('script', scripts)]:
        node = f'<{tag} data-oup-book>\n{text}</{tag}>'
        marker = '</head>' if tag == 'style' else '</body>'
        if f'<{tag} data-oup-book>' in html:
            html = re.sub(f'<{tag} data-oup-book>.*?</{tag}>', lambda _: node, html, count=1, flags=re.S)
        else:
            assert html.count(marker) == 1
            html = html.replace(marker, node + '\n' + marker)
    path.write_bytes(html.encode('utf-8'))

for file in ('index.html','offline.html'):
    update(root / file)
