# ÖUP-läsaren

Jämför EBA:s SREP-riktlinjer EBA/GL/2026/06 på svenska och engelska.

## Lärobok om ÖUP

[Delmodul 1 – Så fungerar ÖUP](https://intenze1337.github.io/oup-lasare/#larobok-oup-1-start) öppnas från sidomenyn. Alla banker och belopp är fiktiva. Svar och reglage finns bara i minnet och ingår inte i länkar eller anteckningar. Hänvisningar mellan svenska och engelska punkter följer läsarens befintliga mappning.

Redigera läroboken i app/larobok. Filen bok.js sköter navigeringen och bok.css styr utseendet. Processen och källorna finns i process.js. Nya moduler registreras med window.oupBook.add och egna stabila nycklar för modulen och varje steg. Lägg till nya skript efter process.js i build.py.

Kör `python app/larobok/build.py` från projektets rot för att bädda in aktuell kod i index.html och offline.html. Båda behåller sina källtexter. Inga externa skript krävs vid läsning.

Kör `python tests/larobok.py` med Playwright för Python och Chromium. Miljövariabeln CHROME kan ange en lokal webbläsare. Testerna använder en tillfällig profil, en lokal server och en syntetisk anteckning.
