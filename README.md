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

Kör `python tests/hanvisningar.py`, `python tests/olankade.py` och `python tests/larobok.py` med Playwright för Python och Chromium. Miljövariabeln CHROME kan ange en lokal webbläsare. Testerna använder en tillfällig profil, en lokal server och en syntetisk anteckning.

## Riktlinjer, uppslag och citat

Läsarens kod finns i app/lasning. Kör `python app/lasning/build.py` från projektroten efter ändringar. Ändra byggtid i samma skript vid ny version. Både index.html och offline.html skapas med källdata från index.html. Behåll index.html vid ombyggnad.

För att återskapa källrättningarna krävs PyMuPDF och Pillow samt de två EBA-originalen namngivna sv.pdf och en.pdf. Kör `python app/lasning/kallor.py KATALOG` med PDF-katalogen. Skriptet kontrollerar filernas SHA-256 mot `app/lasning/original.py` och utgår från den här versionens strukturerade text. Hänvisningar till andra rättsakter och deras utdrag på svenska och engelska skapas av `python app/lasning/hanvisningar.py ../crr-rts-lasare --cache KATALOG`. Skriptet hämtar texten i CRR och CRD ur IRK-läsaren och övriga EU-rättsakter från EU:s publikationsbyrå. Punkter i andra EBA-riktlinjer ligger ordagrant i `app/lasning/eba.json`. Ange `--lista` för att se varje länk. Hänvisningar som originalet skriver fel eller ofullständigt är granskade var för sig i listan REVIEWED och får en läsanmärkning. Kör därefter byggkommandot ovan.

Prova ÖUP 22 b, punkt 448 d ii och tabell 19. Riktlinjedelen i den engelska slutrapporten och den rättade svenska texten har delvis olika numrering. Endast 2026 års utgåva ingår. Kontrollera tillämpningsdatum och avvikelser i originalen. Sidbilderna bevarar tabeller och bråkstreck vid läsning och Word-export. Fullständiga externa dokument kräver uppkoppling.

Skriv `termer` i punktsökningen eller slå upp t.ex. `P2R-LR` direkt. Termen får en egen adress, t.ex. `#sv-p9-def25@2026-06-26`, som kan sparas och användas i ett avgränsat citat. Termnumret är en teknisk nyckel. Källhänvisningen visar termen i punkt 9. Källbyggaren hämtar termens ordalydelse ur punkt 9 och startsidan från originalet. Kontrollerade kortformer och böjningar finns i app/lasning/definitioner.py. I Datum finns länkar till tidigare riktlinjer med egna dokumentnummer.

## Tester och publicering

GitHub Pages ska visa grenen `gh-pages`. Varje ändring på main testas av arbetsflödet [Tester](https://github.com/IntenZe1337/oup-lasare/actions/workflows/tester.yml), som kör proven `hanvisningar.py`, `larobok.py` och `olankade.py` i `tests/`. När alla är gröna flyttar jobbet **Publicera** `gh-pages` till samma commit, jämför webbplatsen med den testade versionen och öppnar den i Chromium och WebKit. Faller ett test ligger den tidigare versionen kvar. Publiceringen är gemensam för alla fyra kodförråden och beskrivs i [portalens dokumentation](https://github.com/IntenZe1337/bankrattsportalen/blob/main/dokument/drift.md). Flytta inte `gh-pages` för hand.

## Källbevakning

Arbetsflödet [Källkontroll](https://github.com/IntenZe1337/oup-lasare/actions/workflows/kallkontroll.yml) jämför varje morgon läsarens underlag med [EBA:s sida om riktlinjerna](https://www.eba.europa.eu/activities/single-rulebook/regulatory-activities/supervisory-review-and-evaluation-process-srep-and-pillar-2/guidelines-common-procedures-and-methodologies-supervisory-review-and-evaluation-process-srep-and). Det kontrollerar

- kontrollsummorna för den svenska texten och den engelska slutrapporten,
- att sidan fortfarande länkar till samma två filer och inte visar nya dokument, till exempel en rättelse,
- tillämpningsdagen, sista dagen för myndigheternas besked om efterlevnad och riktlinjernas status.

Källfel och avvikelser redovisas i skilda jobb.

| Rött jobb | Betydelse | Åtgärd |
|---|---|---|
| EBA kan läsas | EBA svarade inte eller skickade ofullständiga uppgifter, även efter två och tio minuter. Jämförelsen hoppas över. | Kör om jobbet. Kontrollera sidan för hand om felet består. |
| Riktlinjerna är oförändrade | EBA har ändrat en fil, en adress, ett datum eller statusen. | Utred mot originalet innan något ändras. De hämtade filerna finns i körningen i 14 dagar. |

När en ny utgåva är granskad och införd uppdateras adresser, kontrollsummor och datum i `app/lasning/original.py`. Övriga språkversioner bevakas inte. FI:s besked om att följa riktlinjerna bevakas i [portalens källkontroll](https://github.com/IntenZe1337/bankrattsportalen/blob/main/dokument/drift.md#källbevakning). GitHub pausar schemalagda körningar i publika kodförråd efter 60 dagar utan aktivitet. De slås på igen under Actions.

Kör `python tests/kallkontroll.py` för att pröva reglerna utan nät. Hämta och jämför lokalt med `python tools/kallkontroll.py hamta KATALOG` och `python tools/kallkontroll.py jamfor KATALOG`, med en katalog utanför projektet.
