window.oupSupervision = [
  {
    key: 'utfall',
    label: 'ÖUP:s möjliga utfall',
    title: 'Vad kan en översyn av en bank leda till?',
    lead: 'Det finns flera skäl till att en bank kan bli sårbar. Den kan ta större risker än den har råd med, sakna pengar när en skuld förfaller eller få veta för sent att något har gått fel. Valet av åtgärd beror på vilket problem som ligger bakom.',
    scenario: 'Åbanken har lånat ut pengar till tre fastighetsbolag. Handläggarna ser tre olika låntagare. Men alla tre hyr ut sina lokaler till samma fabrik. Vad händer med lånen om fabriken stänger?',
    historyTitle: 'Från den svenska 1990-talskrisen till Basel II och svensk tillsyn 2007',
    history: [
      'Under den svenska bankkrisen i början av 1990-talet bidrog problem på marknaden för kommersiella fastigheter till stora kreditförluster i bankerna. Ett fallande fastighetspris kunde samtidigt minska värdet på många av bankens säkerheter. Att granska ett lån i taget gav en ofullständig bild av bankens sårbarhet.',
      'Ett gemensamt minimikrav kan ge samma resultat för banker med helt olika beroenden. I Basel II gav Baselkommittén därför tillsynens individuella prövning en egen plats i pelare 2. År 2007 genomförde Sverige EU-regler som byggde på den standarden. Banken ska själv bedöma hur mycket kapital den behöver. Finansinspektionen (FI) granskar sedan hur banken har räknat. Dagens uppdelning mellan krav och vägledning utvecklades senare.'
    ],
    reason: 'Tillsynen ska leda till en åtgärd som hjälper mot den risk som upptäckts. Mer kapital kan täcka förluster. Bättre kontroller kan göra att banken upptäcker risken i tid.',
    body: [
      'I översyns- och utvärderingsprocessen (ÖUP) behöver du ställa två frågor om kapitalet. Hur mäts risken? Vilken verkan har beskedet? Svaren ger fyra möjliga utfall.',
      'I den riskvägda beräkningen kan FI besluta om ett bindande särskilt kapitalbaskrav (P2R) för exempelvis otillräckligt täckt koncentrationsrisk. FI kan också ange en vägledning (P2G) om ytterligare kapital som banken bör hålla för att tåla påfrestningar.',
      'För risken för alltför låg bruttosoliditet finns ett eget särskilt krav (P2R-LR) och en egen vägledning (P2G-LR). LR står för leverage ratio. Här jämförs primärkapitalet med ett exponeringsmått utan riskvikter. Det kan avslöja en stor skuldfinansierad expansion även när de nya lånen har låga riskvikter.',
      'Åbankens 14 miljarder kronor består helt av kärnprimärkapital. Det ger 14 procent av 100 miljarder i riskvägda exponeringar och 3,5 procent av 400 miljarder i bruttosoliditetsmåttet. Det senare beloppet kan även omfatta åtaganden utanför balansräkningen. Pröva varje kvot för sig. I grundfallet gäller enbart minimikravet på 3 procent för bruttosoliditeten. En bank kan alltså få en vägledning för det ena måttet även om FI inte finner skäl att ange något påslag för det andra.',
      'ÖUP kan också leda till ett särskilt likviditetskrav eller till åtgärder som förändrar hur banken styr och följer upp sina risker. Flera åtgärder kan behövas samtidigt.'
    ],
    task: 'Följ tre fynd i granskningen. Välj först själv vilken åtgärd som skulle påverka problemet.',
    cases: [
      ['Styrelsen ser aldrig sambandet mellan lånen', 'Undersök bankens interna kontroll. FI kan vid en konstaterad brist exempelvis förelägga banken att rätta rapporteringen. Då kan styrelsen upptäcka nästa koncentration innan nya lån beviljas.'],
      ['Sambandet syns men förlusten kan bli för stor', 'Utred vilken del av koncentrationsrisken som redan täcks. Om det behövs ytterligare kapital för risken kan ett riskvägt P2R bli aktuellt även efter att banken rättat rapporteringen.'],
      ['Stora uttag förfaller före nästa hyresbetalning', 'Kartlägg när banken får tillgång till betalningsmedel. FI kan behöva besluta om ett särskilt likviditetskrav. Mer kapital i kvotberäkningen säger i sig inget om när pengarna blir tillgängliga.']
    ],
    quiz: [
      'FI anger hur mycket extra kärnprimärkapital banken bör hålla för att klara stress i förhållande till exponeringarna utan riskvikter. Vilket besked beskrivs?',
      ['P2G-LR', 'Ordet bör pekar på vägledning. Måttet utan riskvikter pekar på bruttosoliditet.'],
      ['P2R-LR', 'Du har hittat rätt mått. Ett särskilt kapitalbaskrav skulle dessutom vara bindande.'],
      ['Riskvägd P2G', 'Du har hittat rätt verkan. En riskvägd vägledning skulle uttryckas i förhållande till riskvägda exponeringar.']
    ],
    recall: ['Hur får du fram de fyra kapitalutfallen ur två frågor?', 'Korsa riskvägda exponeringar och bruttosoliditet med bindande krav och vägledning. Då får du P2R, P2G, P2R-LR och P2G-LR. Pröva även behovet av likviditet och bättre riskhantering.'],
    links: [
      ['Riksbanken, Kommersiella fastigheter och finansiell stabilitet (2017), s. 35', 'https://www.riksbank.se/globalassets/media/rapporter/fsr/fordjupningar/svenska/2017/kommersiella-fastigheter-och-finansiell-stabilitet-fordjupning-i-finansiell-stabilitetsrapport-maj-2017.pdf#page=1'],
      ['Baselkommittén, Basel II (2006), punkterna 720–724', 'https://www.bis.org/publications/200606-standards-basel-ii-international-convergence-capital-measurement-and-capital-standards-revised-framework.pdf#page=218'],
      ['FI och Riksgälden, FI dnr 17-6857, s. 8 om Basel II i Sverige', 'https://www.fi.se/contentassets/5a95de0980c44f6085af51556de5bceb/fi-rgk_rapport_17-6857.pdf#page=8'],
      ['Lagen (2014:968) om särskild tillsyn, 2 kap. 1–3 §§', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2014968-om-sarskild-tillsyn-over_sfs-2014-968/'],
      ['Lagen (2004:297) om bank- och finansieringsrörelse, 6 kap. 2 § och 15 kap. 1 §', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2004297-om-bank-och-finansieringsrorelse_sfs-2004-297/'],
      ['FI, Kapitalkrav för svenska banker', 'https://www.fi.se/sv/regler/hitta-regler/bank/kapitalkrav/']
    ],
    points: [22, 333, 334, 337, 338, 342, 448]
  },
  {
    key: 'likviditetskrav',
    label: 'Särskilda likviditetskrav',
    title: 'Varför kan det spela roll i vilken valuta banken har pengar?',
    lead: 'En bank måste kunna betala när en skuld förfaller. Om den har pengarna i en annan valuta behöver den också kunna växla dem i tid. Under en kris kan just den möjligheten försvinna när behovet är som störst.',
    scenario: 'På måndag ska kunderna ta ut 8 miljarder kronor. Åbanken har 6 miljarder i kassan och får in 4 på tisdag. Ekonomichefen visar att veckans pengar räcker. Vad behöver du veta innan du kan hålla med?',
    historyTitle: 'Hösten 2008 blev dollar en bristvara också i Sverige',
    history: [
      'När amerikanska Lehman Brothers gick i konkurs i september 2008 blev banker osäkra på om de skulle få tillbaka pengar som de lånade ut till varandra. Även svenska banker fick svårt att låna amerikanska dollar. Riksbanken erbjöd lån i dollar. En bank kunde ha gott om tillgångar men ändå sakna den valuta som långivaren krävde på förfallodagen.',
      'En lärdom var att banken behövde kunna klara en tid utan att förnya alla lån som vanligt. År 2013 införde FI ett svenskt krav på likviditetstäckning för större företag. När EU:s krav nådde 100 procent 2018 ersatte det de svenska föreskrifterna. Men en enda kvot för alla valutor tillsammans kunde dölja just den sorts dollarbrist som hade vållat problem 2008.'
    ],
    reason: 'Ett särskilt likviditetskrav ska göra det möjligt för banken att möta betalningar även när det blir svårt att låna nytt, sälja tillgångar eller växla pengar i tid.',
    body: [
      'EU:s likviditetstäckningskvot (LCR) jämför bankens likviditetsbuffert med beräknade nettoutflöden under 30 dagars stress. Bufferten kan exempelvis innehålla värdepapper som snabbt kan omsättas i pengar. EU kräver också att valutorna i bufferten svarar mot utflödena. Det gemensamma procentkravet gäller sammantaget.',
      'Sedan oktober 2019 tillämpar FI i ÖUP särskilda nivåer för banker i tillsynskategori 1 och 2. För varje valuta som är tillräckligt viktig för banken, en så kallad signifikant valuta, anger FI minst 100 procent för euro respektive amerikanska dollar och minst 75 procent för var och en av de övriga, även svenska kronor.',
      'Varför behöver det finnas dollar i reserv om banken kan växla kronor? När många banker behöver dollar samtidigt kan det vara både dyrt och svårt att hitta en motpart. Krav per valuta minskar beroendet av den marknaden men begränsar också bankens frihet att välja vilka likvida tillgångar den vill hålla.',
      'Enligt 2 kap. 2 § tillsynslagen ska FI besluta om ett särskilt likviditetskrav när det behövs för att täcka bankens nuvarande eller möjliga likviditetsrisker. Läs bankens beslut för att se vilket krav som gäller i det enskilda fallet.'
    ],
    task: 'Pröva tre uppgifter var för sig. Anta i valutaexemplen att Åbanken tillhör kategori 2 och har fått beslut enligt FI:s metod för båda valutorna.',
    cases: [
      ['Måndagens uttag förfaller nu', 'Utan andra betalningsmedel saknas 2 miljarder på måndagen. Fråga vilka värdepapper som kan säljas eller belånas i tid. De två dagarnas kassaflöden räcker inte för att beräkna en LCR för 30 dagar.'],
      ['LCR är 80 procent i svenska kronor', 'Kronor är här en signifikant valuta. Åbanken ligger över beslutets 75 procent. Du behöver fortfarande kontrollera övriga valutor och EU:s samlade kvot.'],
      ['LCR är 80 procent i amerikanska dollar', 'Dollar är här en signifikant valuta. Åbanken ligger 20 procentenheter under beslutets nivå. Ett överskott i kronor kan få den samlade kvoten att se bra ut samtidigt som dollar saknas.']
    ],
    quiz: [
      'Åbanken redovisar en samlad LCR på 106 procent. Vilken uppgift hjälper dig att avgöra om banken uppfyller ett särskilt krav i euro?',
      ['Bankens eurokvot och vad FI har beslutat för euro', 'Jämför samma valuta och mått. Den samlade kvoten kan dölja skillnader mellan valutorna.'],
      ['Bankens riskvägda kapitalrelation', 'Den visar bankens förmåga att bära förluster. Du behöver veta hur banken möter utflöden i euro.'],
      ['Storleken på tisdagens samtliga inbetalningar', 'Både valuta och förfallodag spelar roll. En dags inbetalningar visar för lite om en månad i stress.']
    ],
    recall: ['Varför kan en bank med tillräckligt kapital och god samlad LCR ändå behöva ett särskilt likviditetskrav?', 'Betalningarna kan förfalla innan tillgångarna ger pengar, eller i en annan valuta. Vid stress kan banken få svårt att låna eller växla i tid.'],
    links: [
      ['Riksbanken, Penning- och valutapolitik 2012:3, Riksbankens penningpolitiska åtgärder under finanskrisen, PDF-s. 3', 'https://www.riksbank.se/globalassets/media/avdelningar/svenska/afs/finanskrisen-2007-2009/rap_pov_artikel_1_121017_sve.pdf#page=3'],
      ['FI, FFFS 2012:6 om likviditetstäckningsgrad, numera upphävd', 'https://www.fi.se/sv/regler/fis-forfattningssamling-fffs/sok-fffs/2012/20126/'],
      ['Kommissionens delegerade förordning (EU) 2015/61, artiklarna 4 och 8.6', 'https://eur-lex.europa.eu/legal-content/SV/TXT/?uri=CELEX%3A32015R0061'],
      ['FI, Likviditet, avsnitten om LCR i pelare 1 och i enskilda valutor', 'https://www.fi.se/sv/bank/tillsyn/likviditet/'],
      ['Lagen (2014:968) om särskild tillsyn, 2 kap. 2 och 3 §§', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2014968-om-sarskild-tillsyn-over_sfs-2014-968/']
    ],
    points: [372, 380, 391, 410, 425, 426, 430]
  },
  {
    key: 'beslut',
    label: 'Beslut och underrättelser',
    title: 'Kan banken få en vägledning prövad?',
    lead: 'Ett besked från en myndighet kan få stor betydelse för hur ett företag agerar. För att förstå beskedet behöver man skilja mellan två frågor. Vilka rättsliga skyldigheter skapar det? Vilka praktiska följder kan det få för den som tar emot det?',
    scenario: 'FI skriver till Åbanken att den ska hålla ytterligare 2 procent av det riskvägda exponeringsbeloppet och bör ha ytterligare 1,5 procent utöver kraven och buffertarna. Styrelsen vill invända mot båda beloppen. Vad ska juristen läsa först?',
    historyTitle: 'År 2020 ändrades betydelsen av FI:s besked',
    history: [
      'Före genomförandet av EU:s bankpaket kunde FI meddela sin bedömning av bankens kapitalbehov i pelare 2 utan att alltid fatta ett formellt beslut om ett särskilt krav. Skillnaden fick praktisk betydelse. Var skulle banken börja räkna sin buffert när den ville veta hur mycket den fick dela ut?',
      'De svenska reglerna om vägledning trädde i huvudsak i kraft den 29 december 2020. För bruttosoliditeten kom motsvarande regler den 28 juni 2021. FI övergick till att formellt besluta om särskilda kapitalbaskrav i samband med respektive banks ÖUP. När beslutet började gälla måste banken täcka även det kravet innan kapital kunde räknas mot den riskvägda bufferten. Den tidigare kapitalplaneringsbufferten ersattes av pelare 2-vägledning.',
      'Lagstiftaren lämnade en fråga åt domstolarna. Kunde en vägledning ändå ha så stor betydelse för bankens agerande att banken fick överklaga? Den 1 december 2022 upphävde Förvaltningsrätten i Stockholm FI:s vägledning för Klarna på gruppnivå. FI hade inte bemött bankens invändningar tillräckligt tydligt och fick göra en ny prövning.',
      'Tre andra mål låg vilande i väntan på att överinstanserna skulle ta ställning till om FI:s underrättelser får överklagas. Den 17 juni 2026 redovisade förvaltningsrätten att den hade prövat de tre vägledningarna i sak. Där stod FI:s bedömning fast. Utgången kan alltså skilja sig åt mellan bankerna.'
    ],
    reason: 'Banken måste kunna utläsa vad den är skyldig att göra, varför FI kommit fram till nivån och hur den kan få en bedömning med stora praktiska följder granskad.',
    body: [
      'Börja med handlingens innehåll. Ett beslut om särskilt kapitalbaskrav enligt 2 kap. 1 § tillsynslagen ska vara skriftligt och bygga på ÖUP. Identifiera vilken risk som motiverar påslaget, hur FI räknat och från vilken dag kravet gäller. Om FI exempelvis räknat med ett lån som banken redan sålt kan ett daterat avtal få betydelse för prövningen.',
      'I en underrättelse enligt 1 c § i samma kapitel anger FI skillnaden mellan lämplig kapitalnivå och kraven inklusive tillämpliga buffertar. Åbankens vägledning på 1,5 procentenheter kan påverka planerade lån och utdelningar när styrelsen planerar för stress. Ett underskridande i sig utlöser inga automatiska utdelningsrestriktioner.',
      'Skilj därför frågan om bundenhet från frågan om överklagande. Beslut enligt tillsynslagen får överklagas till allmän förvaltningsdomstol. För en underrättelse behöver juristen bedöma vilka faktiska verkningar beskedet kan få och om det går banken emot. Dokumentera effekterna och kontrollera överklagandetiden genast. Förvaltningsrättens redovisning från 2026 återger inte vad överinstanserna kom fram till. Läs deras avgöranden innan du tar ställning till om vägledningen får överklagas.'
    ],
    task: 'Du företräder banken. Vad behöver du göra när du får var och en av de här handlingarna?',
    cases: [
      ['Ett preliminärt underlag för synpunkter', 'Granska siffrorna och bemöt fel innan FI avgör ärendet. Huvudregeln i 25 § förvaltningslagen ger parten möjlighet att yttra sig om material som har betydelse för beslutet.'],
      ['Ett beslut om 2 procent i P2R', 'Kontrollera lagstöd, avgörande omständigheter, beräkningsunderlag och hur du överklagar. Se om FI bestämt att beslutet gäller omedelbart. Då kan banken behöva begära att domstolen tills vidare stoppar verkställigheten.'],
      ['En underrättelse om 1,5 procentenheter i P2G', 'Säkra underlag om hur beskedet påverkar exempelvis bankens kapitalplan. Undersök möjligheten till prövning även om nivån är vägledande. I mål 18005-24 prövade förvaltningsrätten både nivån och invändningen att FI:s motivering var otillräcklig.']
    ],
    quiz: [
      'Förvaltningsrätten prövar en banks invändningar mot en vägledning men låter nivån stå fast. Vad kan du dra för slutsats?',
      ['Domstolen har bedömt om FI haft fog för vägledningen i det målet', 'En prövning i sak och en ändring av nivån är två skilda saker.'],
      ['Vägledningen har nu blivit ett bindande särskilt krav', 'Ett bindande P2R förutsätter ett eget beslut enligt 2 kap. 1 § tillsynslagen.'],
      ['Domstolen har avvisat överklagandet', 'Vid avvisning hade domstolen stannat före prövningen i sak.']
    ],
    recall: ['Varför räcker det inte att läsa rubriken ”underrättelse”?', 'Du måste bedöma både vad banken är skyldig att göra och hur beskedet kan påverka banken i praktiken. Förvaltningsrätten har prövat vägledningar i sak och i ett fall upphävt en.'],
    links: [
      ['FI, Nya kapitalkrav för svenska banker, dnr 20-20990, s. 1–2', 'https://www.fi.se/globalassets/media/dokument/diverse/2020/nya-kapitalkrav-svenska-banker-20-20990.pdf#page=1'],
      ['FI, Pelare 2-vägledning, dnr 20-28036, avsnitt 1.3, s. 6–7', 'https://www.fi.se/contentassets/bcc58ad3579a4cdc8ce932ab6ba48cf5/pelare-2-vagledning-besluts-pm.pdf#page=6'],
      ['Prop. 2020/21:36, s. 113–114 om underrättelsens verkningar', 'https://data.riksdagen.se/fil/8ACEFCC4-2B21-4DDE-9FD4-300D1309E208#page=114'],
      ['Lagen (2014:968) om särskild tillsyn, 2 kap. 1 och 1 c §§, 11 kap. 1 § och SFS 2020:1213', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2014968-om-sarskild-tillsyn-over_sfs-2014-968/'],
      ['Förvaltningslagen (2017:900), 25, 32, 33 och 41–44 §§', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/forvaltningslag-2017900_sfs-2017-900/'],
      ['Förvaltningsprocesslagen (1971:291), 28 §', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/forvaltningsprocesslag-1971291_sfs-1971-291/'],
      ['Förvaltningsrätten i Stockholm, mål 30357-21, 2022-12-01', 'https://www.domstol.se/nyheter/2022/12/finansinspektionen-maste-gora-en-ny-bedomning-av-lamplig-pelare-2-vagledning-for-klarna-bank-ab/'],
      ['Förvaltningsrätten i Stockholm, mål 25279-24, 6315-24 och 18005-24, 2026-06-17', 'https://www.domstol.se/nyheter/2026/06/finansinspektionen-har-haft-fog-for-sina-pelare-2-vagledningar/']
    ],
    points: [447, 448, 451]
  },
  {
    key: 'underskridanden',
    label: 'Underskridanden',
    title: 'När måste en bank begränsa utdelningen?',
    lead: 'Vinst som får stå kvar i banken kan möta framtida förluster. När vinsten delas ut till ägarna minskar den möjligheten. Under en nedgång kan varje bank ändå ha starka skäl att vilja fortsätta dela ut pengar för att signalera att den är stabil.',
    scenario: 'Åbanken har 14 miljarder kronor i kärnprimärkapital. FI:s vägledning pekar mot 15. Styrelsen frågar om banken redan av den anledningen måste begränsa utdelningen. Börja med att hitta den gräns som just den rättsföljden är knuten till.',
    historyTitle: 'Varför fortsatte banker att dela ut pengar under finanskrisen 2007–2009?',
    history: [
      'När utsikterna försämrades fortsatte flera banker att betala utdelningar och stora bonusar. En bank som ensam sänkte utdelningen riskerade att ge marknaden intrycket att den hade större problem än konkurrenterna. Varje styrelse kunde ha skäl att vänta, samtidigt som pengar lämnade ett banksystem som behövde stärkas.',
      'Baselkommittén föreslog 2010 i Basel III att banker skulle bygga upp kapital under goda år och möta gemensamma begränsningar av utbetalningar när bufferten behövde användas. Då kunde banken förklara en sänkt utdelning med att samma regel gällde för alla. Genom EU:s kapitaltäckningsregler fick Sverige 2014 lagen om kapitalbuffertar.'
    ],
    reason: 'Bufferten ska kunna ta förluster så att banken kan fortsätta låna ut i en nedgång. När bufferten minskar ska en större del av vinsten stanna kvar och hjälpa banken att återhämta sig.',
    body: [
      'Enbart under vägledningen? Det utlöser i sig inga automatiska utdelningsrestriktioner. Utred varför kapitalet fallit. Om banken upprepade gånger låter bli att följa en underrättelse finns en särskild laglig grund för FI att besluta om P2R. Ett separat beslut krävs.',
      'Klarar banken minimikraven och de särskilda kapitalbaskraven men underskrider buffertkravet? Då gäller 8 kap. lagen om kapitalbuffertar. Banken ska rapportera högsta förfogandebelopp till FI och lämna en kapitalkonserveringsplan normalt inom fem arbetsdagar från att bristen konstaterades. FI kan under vissa förutsättningar medge upp till tio arbetsdagar.',
      'Det högsta förfogandebeloppet begränsar bland annat utdelningar och viss rörlig ersättning. Banken ska underrätta FI i förväg om den vill använda undantaget för utbetalningar inom beloppet. Kontrollera också om en planerad utdelning skulle få en bank som klarar buffertkravet att falla under det.',
      'Underskrids ett minimikrav på kapital är huvudregeln att FI ska ingripa. Vid brott mot ett särskilt kapitalbas- eller likviditetskrav får FI använda ingripandena i lagen om bank- och finansieringsrörelse, exempelvis ett föreläggande att rätta bristen.',
      'För EU:s samlade LCR gäller egna regler. Banken får använda likviditetsbufferten under stress. Om kvoten faller eller rimligen väntas falla under 100 procent ska banken genast underrätta FI och utan onödigt dröjsmål lämna en plan för att återställa kvoten.'
    ],
    task: 'Pröva tre faktiska kapitalnivåer i grundfallet. Behåll riskvägda exponeringar på 100 miljarder och bruttosoliditetsexponeringar på 400 miljarder. Allt kapital är kärnprimärkapital.',
    cases: [
      ['14 miljarder kronor', 'Minimikravet på 8 miljarder och P2R på 2 miljarder ger tillsammans 10 miljarder. Med bufferten på 3,5 krävs 13,5. Vägledningen höjer den förväntade nivån till 15. Endast vägledningen underskrids. En utdelning på 1 miljard skulle däremot sänka kapitalet till 13 och föra banken under buffertgränsen. Därför måste styrelsen pröva själva utdelningen mot 8 kap. 3 § buffertlagen.'],
      ['12 miljarder kronor', 'Banken klarar de riskvägda kraven på 10 och precis bruttosoliditetskravet på 3 procent av 400. Av kapitalet återstår bara 2 till en buffert på 3,5. Banken ska nu tillämpa buffertlagens regler om bland annat plan och utbetalningar.'],
      ['9 miljarder kronor', 'Banken klarar det riskvägda minimikravet på 8 men saknar 1 för att också klara P2R. Bruttosoliditeten är bara 2,25 procent. Här aktualiseras ingripanden både för det särskilda kravet och för EU:s minimikrav på bruttosoliditet.']
    ],
    quiz: [
      'Åbanken håller i dag 14 miljarder. Ett stresstest visar att kapitalet skulle sjunka till 12 om fabriken stänger. När börjar femdagarsfristen för kapitalkonserveringsplanen löpa?',
      ['När banken konstaterar att buffertkravet faktiskt underskrids', 'Ett tänkt framtida utfall är relevant för planeringen. I dag täcker 14 miljarder buffertgränsen på 13,5.'],
      ['När styrelsen får stresstestet', 'Förlusten i scenariot har ännu inte inträffat. Styrelsen bör redan nu ta ställning till hur den kan begränsa risken.'],
      ['Först när FI har beslutat om ett nytt P2R', 'Det befintliga buffertkravet kan underskridas utan att FI ändrar något beslut.']
    ],
    recall: ['Varför kan en brist på 1 miljard leda till helt olika rättsföljder?', 'Identifiera först om det är vägledning, buffert, särskilt krav eller minimikrav som underskrids. Kontrollera båda kapitalmåtten och bedöm likviditetskraven separat.'],
    links: [
      ['Baselkommittén, Basel III (2010), punkterna 27–28 och 122–127', 'https://www.bis.org/publications/201012-standards-basel-iii-global-regulatory-framework-more-resilient-banks-and-banking-systems.pdf#page=14'],
      ['Lagen (2014:967) om införande av lagen om kapitalbuffertar, 1 §', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2014967-om-inforande-av-lagen-2014966-om_sfs-2014-967/'],
      ['Lagen (2014:966) om kapitalbuffertar, 8 kap. 1–6 §§', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2014966-om-kapitalbuffertar_sfs-2014-966/'],
      ['Lagen (2014:968) om särskild tillsyn, 2 kap. 1 § andra stycket 4, 1 e och 3 §§', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2014968-om-sarskild-tillsyn-over_sfs-2014-968/'],
      ['Lagen (2004:297) om bank- och finansieringsrörelse, 15 kap. 1 och 1 b §§', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2004297-om-bank-och-finansieringsrorelse_sfs-2004-297/'],
      ['Tillsynsförordningen (EU) nr 575/2013, artiklarna 92 och 414', 'https://eur-lex.europa.eu/legal-content/SV/TXT/?uri=CELEX%3A02013R0575-20260626'],
      ['Kommissionens delegerade förordning (EU) 2015/61, artikel 4.3–4.4', 'https://eur-lex.europa.eu/legal-content/SV/TXT/?uri=CELEX%3A32015R0061']
    ],
    points: [449, 450, 451, 452, 453]
  }
];
