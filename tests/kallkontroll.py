"""Pröva källkontrollen mot påhittade källfel och ändringar. Kräver inget nät."""

from contextlib import redirect_stderr, redirect_stdout
from hashlib import sha256
import io
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
from urllib.error import HTTPError, URLError

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))

import kallkontroll as kk  # noqa: E402

__version__ = "2026.12.23"

BEFORE, AFTER = "2026-12-23", "2027-01-05"


def html(
    sv=kk.URLS["sv"], docs=(kk.URLS["en"], *kk.OTHER), status="Not yet applicable"
):
    links = "".join(
        f'<p>Titel</p><p>(1 MB - PDF)</p><a href="{d}">Ladda</a>' for d in docs
    )
    return f"""<nav><a href="/annat.pdf">x</a></nav><main>
      <p>Status: <b>Final and translated into the EU official languages</b></p>
      <li>Status: <b>{status}</b></li>
      <li>Application date: <b>01/01/2027</b></li>
      <li>Compliance deadline: <b>28/12/2026</b></li>
      <b>fi</b> Suomi <a href="/sites/default/files/fi.pdf">x</a>
      <b>sv</b> Svenska <a href="{sv}">x</a>{links}
      <a href="/sites/default/files/tabell.xlsx">Compliance table</a></main>"""


class Check(unittest.TestCase):
    def setUp(self):
        self.temp = TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.folder = Path(self.temp.name)
        self.pdf = {k: b"%PDF-1.7 " + k.encode() + b" %%EOF" for k in ("sv", "en")}
        hashes = {k: sha256(v).hexdigest() for k, v in self.pdf.items()}
        mock = patch.object(kk, "HASHES", hashes)
        mock.start()
        self.addCleanup(mock.stop)

    def download(self, page=None, waits=(0, 1), **answers):
        """Ett svar är innehåll, ett fel eller en lista med svar i tur och ordning."""
        answers = {"sida": page or html(), **self.pdf, **answers}
        names = {kk.PAGE: "sida", **{v: k for k, v in kk.URLS.items()}}

        def fetch(url):
            answer = answers[names[url]]
            if isinstance(answer, list):
                answer = answer.pop(0)
            if isinstance(answer, Exception):
                raise answer
            return answer.encode() if isinstance(answer, str) else answer

        with redirect_stdout(io.StringIO()), redirect_stderr(io.StringIO()):
            return kk.download(self.folder, fetch, waits, lambda _: None)

    def compare(self, day=BEFORE, **answers):
        self.assertEqual(self.download(**answers), [])
        return kk.compare(self.folder, day)

    def test_unchanged(self):
        self.assertEqual(self.compare(), [])

    def test_temporary_fault_is_retried(self):
        for fault in (
            URLError("tid"),
            TimeoutError(),
            HTTPError("", 503, "", {}, None),
        ):
            self.assertEqual(self.compare(sv=[fault, self.pdf["sv"]]), [])

    def test_lasting_fault_is_not_a_deviation(self):
        faults = self.download(en=URLError("tid"))
        self.assertEqual(len(faults), 1)
        self.assertIn("svarade inte", faults[0])
        self.assertTrue(self.download(sv=b"<html>blockerad</html>"))
        self.assertTrue(self.download(sv=b"%PDF-1.7 avbruten"))
        self.assertTrue(self.download(page="<main>Underhåll</main>"))
        self.assertTrue(self.download(sida=HTTPError("", 404, "", {}, None)))

    def test_changed_text(self):
        faults = self.compare(sv=b"%PDF-1.7 rattad %%EOF")
        self.assertEqual(len(faults), 1)
        self.assertIn("svenska texten har ändrats", faults[0])

    def test_new_address(self):
        faults = self.compare(page=html(sv="/sites/default/files/ny_SV_COR2.pdf"))
        self.assertEqual(len(faults), 1)
        self.assertIn("https://www.eba.europa.eu/sites/default/files/ny_SV", faults[0])

    def test_removed_file(self):
        faults = self.compare(en=HTTPError("", 404, "", {}, None))
        self.assertEqual(len(faults), 1)
        self.assertIn("finns inte kvar", faults[0])

    def test_new_document(self):
        docs = (kk.URLS["en"], *kk.OTHER, "/sites/default/files/Corrigendum.pdf")
        faults = self.compare(page=html(docs=docs))
        self.assertEqual(len(faults), 1)
        self.assertIn("Corrigendum.pdf", faults[0])

    def test_dates(self):
        page = html().replace("01/01/2027", "01/07/2027")
        self.assertIn("01/07/2027", self.compare(page=page)[0])

    def test_status(self):
        for status, day, count in (
            ("Applicable", BEFORE, 1),
            ("Applicable", AFTER, 0),
            ("Not yet applicable", AFTER, 0),
            ("Repealed", AFTER, 1),
        ):
            with self.subTest(status=status, day=day):
                self.assertEqual(
                    len(self.compare(day, page=html(status=status))), count
                )

    def test_reader_uses_the_watched_originals(self):
        with open(ROOT / "index.html", encoding="utf8") as file:
            text = file.read()
        for url in kk.URLS.values():
            self.assertIn(url, text)


if __name__ == "__main__":
    unittest.main()
