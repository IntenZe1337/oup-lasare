# Bankrätt · EBA:s riktlinjer om ÖUP

> **Senaste version:** Ej taggad än.
> Versionshistorik: [CHANGELOG.md](CHANGELOG.md)

Jämför [EBA:s riktlinjer om ÖUP](https://intenze1337.github.io/oup-lasare/#eba-gl-2026-06) på svenska och engelska. [Bankrätt](https://intenze1337.github.io/bankrattsportalen/) länkar direkt till riktlinjerna och lärobokens avsnitt. Den äldre rotadressen, punktlänkarna och de lokala lagringsnycklarna används fortfarande.

## Lärobok om ÖUP

[Delmodul 1 – Så fungerar ÖUP](https://intenze1337.github.io/oup-lasare/#larobok-oup-1-start) öppnas från [Läroböcker](https://intenze1337.github.io/bankrattsportalen/#book-oup) eller från riktlinjernas rubrikrad. Övningsbankerna och deras belopp är fiktiva. Historiska exempel har egna källor. Svar och reglage finns bara i minnet och ingår inte i länkar eller anteckningar. Hänvisningar mellan svenska och engelska punkter följer läsarens befintliga mappning.

Börja i [ÖUP:s möjliga utfall](https://intenze1337.github.io/oup-lasare/#larobok-oup-1-utfall) för att skilja mellan bindande krav och vägledning i den riskbaserade beräkningen och för bruttosoliditet. De 20 undervisningsavsnitten börjar med en introduktion, bakgrund och syfte. Därefter följer tillämpningen. I fördjupningarna ligger den allmänna introduktionen i `lead` och fallet i `scenario`. Avsnitt 21 är ett kunskapstest med tio frågor.

[Kapitaltäckningsboken](https://intenze1337.github.io/bankrattsportalen/larobok.html#kapital/uppbyggnad) använder samma Åbank. Grundfallet räknar med 14 miljarder kronor i kärnprimärkapital, ett riskvägt belopp på 100 och ett exponeringsmått på 400. Vi antar 1,5 procentenheter i riskbaserad vägledning för att visa gränsen vid 15 procent. Det är inget standardsteg i FI:s tabell 1 från 2023. I fördjupningen tillkommer separata antaganden om 0,25 procentenheter i P2R-LR och 0,5 i P2G-LR.

Redigera läroboken i app/larobok. Filen bok.js sköter navigeringen och bok.css styr utseendet. Processen och de gemensamma källorna finns i process.js. Fördjupningarna med egna källor ligger i kapitalkrav.js och tillsyn.js. Nya moduler registreras med window.oupBook.add och egna stabila nycklar för modulen och varje steg. Lägg till nya skript efter process.js i build.py.

Kör `python app/larobok/build.py` och därefter `python app/lasning/build.py` från projektets rot för att bädda in aktuell kod i index.html och offline.html. Båda behåller sina källtexter. Inga externa skript krävs vid läsning.

Kör `python tests/larobok.py` med Playwright för Python och Chromium. Miljövariabeln CHROME kan ange en lokal webbläsare. Testerna använder en tillfällig profil, en lokal server och en syntetisk anteckning.

## Riktlinjer, uppslag och citat

Läsarens kod finns i app/lasning. Kör `python app/lasning/build.py` från projektroten efter ändringar. Ändra byggtid i samma skript vid ny version. Både index.html och offline.html skapas med källdata från index.html. Behåll index.html vid ombyggnad.

För att återskapa källrättningarna krävs PyMuPDF och Pillow samt de två EBA-originalen namngivna sv.pdf och en.pdf. Kör `python app/lasning/kallor.py KATALOG` med PDF-katalogen. Skriptet kontrollerar filernas SHA-256 och utgår från den här versionens strukturerade text. För att uppdatera utdrag kör `python app/lasning/eu.py ../crr-rts-lasare/data/2026-12-12 ORIGINAL` med IRK:s datumkatalog och en katalog med EUR-Lex HTML för CELEX 02013L0036-20270111, dcrd_20270111-sv.html och dcrd_20270111-en.html. Kör därefter byggkommandot ovan.

Prova ÖUP 22 b, punkt 448 d ii och tabell 19. Riktlinjedelen i den engelska slutrapporten och den rättade svenska texten har delvis olika numrering. Endast 2026 års utgåva ingår. Kontrollera tillämpningsdatum och avvikelser i originalen. Sidbilderna bevarar tabeller och bråkstreck vid läsning och Word-export. Fullständiga externa dokument kräver uppkoppling.

Skriv `termer` i punktsökningen eller slå upp t.ex. `P2R-LR` direkt. Termen får en egen adress, t.ex. `#sv-p9-def25@2026-06-26`, som kan sparas och användas i ett avgränsat citat. Termnumret är en teknisk nyckel. Källhänvisningen visar termen i punkt 9. Källbyggaren hämtar termens ordalydelse ur punkt 9 och startsidan från originalet. Kontrollerade kortformer och böjningar finns i app/lasning/definitioner.py. I Datum finns länkar till tidigare riktlinjer med egna dokumentnummer.
