// Åbankens procentsatser är pedagogiska antaganden. Metodexemplen från FI anges separat.
{
  const lag = 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2014968-om-sarskild-tillsyn-over_sfs-2014-968/';
  const reform = 'https://www.fi.se/globalassets/media/dokument/diverse/2020/nya-kapitalkrav-svenska-banker-20-20990.pdf';
  const metod = 'https://www.fi.se/contentassets/f0c66baa139849afbf41953d0eca752b/beslutspm-uppdaterad-p2g-metod.pdf';
  const kapital = 'https://www.fi.se/sv/regler/hitta-regler/bank/kapitalkrav/';
  const eu = 'https://intenze1337.github.io/crr-rts-lasare/#';
  window.oupCapital = [
    {
      key: 'p2r',
      label: 'Riskbaserat P2R',
      title: 'Vad missar banken när den granskar ett lån i taget?',
      lead: 'Risken i en låneportfölj beror både på hur sannolikt det är att varje låntagare får problem och på hur ofta flera av dem får problem samtidigt. Det senare är svårare att upptäcka i en granskning av enskilda lån.',
      scenario: 'Åbankens låntagare har olika namn och olika fastigheter som säkerhet. Ändå är nästan alla beroende av samma stad. Vad händer med värdet på säkerheterna den dag stadens största arbetsgivare flyttar?',
      historyTitle: '1990 · När fastighetslånen föll tillsammans',
      history: [
        'Den 3 oktober 1990 ställde finansbolaget Nyckeln in sina betalningar. När den svenska fastighetsmarknaden föll drabbades också bankerna. Riksbanken beskriver hur varje fastighetslån hade bedömts för sig. Det var svårare att upptäcka hur mycket av bankens samlade utlåning som nu berodde på en enda marknad. Under 1990–1993 motsvarade Gota Banks förluster 37 procent av bankens totala utlåning.',
        'Under en nedgång kan säkerheterna sjunka i värde just när låntagarna får svårt att betala. Många lån sprider risken dåligt om samma händelse kan fälla dem alla. Det kallas koncentrationsrisk.',
        'I Basel II från 2004 behandlade Baselkommittén sådana koncentrationer i pelare 2. Gemensamma beräkningar ger jämförbara minimikrav, men de kan förutsätta bättre riskspridning än banken faktiskt har. FI utvecklade svenska metoder för bland annat branschkoncentration. I samband med EU:s bankpaket 2020–2021 gick FI över till att regelmässigt fatta formella beslut om bankernas särskilda krav.'
      ],
      reason: 'Ett bindande tillägg kan täcka den del av en banks risk som de gemensamma reglerna lämnar otillräckligt täckt.',
      body: [
        'Börja med underlaget för ett sådant beslut. Hur stor är utlåningen till den berörda marknaden? Vad förlorar banken om flera låntagare samtidigt får problem? Jämför bankens egen bedömning med vad minimikravet redan täcker. En hög andel fastighetslån ger i sig inget bestämt kapitalpåslag. Om ett särskilt krav är nödvändigt för att täcka risken ska FI dock besluta om det enligt 2 kap. 1 § andra stycket 2 tillsynslagen.',
        'Anta att FI efter sin översyn och utvärdering skriftligen beslutat om ett riskbaserat särskilt kapitalbaskrav (P2R) på 2 procent av det totala riskvägda exponeringsbeloppet, TREA. Här är TREA 100 miljarder. Minimikravet på totalt kapital är 8 miljarder. Tillsammans blir det 8 + 2 = 10 miljarder före buffertar.',
        'Av tillägget måste minst tre fjärdedelar vara primärkapital. Minst tre fjärdedelar av den delen ska vara kärnprimärkapital (CET1). FI kan kräva högre andelar. Åbankens 14 miljarder består helt av CET1.',
        'Läs punkterna 300 och 303 tillsammans i EBA:s riktlinjer som börjar tillämpas 2027. Vilken risk återstår, och hur tillförlitligt är bankens eget underlag?'
      ],
      task: 'Vad behöver du veta för att kunna bedöma ett påslag? Välj ett underlag och pröva hur långt det räcker.',
      cases: [
        ['Hundra låntagare', 'Det säger något om spridningen mellan enskilda låntagare. Kontrollera också vilka kunder, branscher och orter som står för pengarna som ska betala lånen.'],
        ['Samma hyresgäst', 'Nu finns en konkret gemensam risk. Spåra bortfallet av hyra genom samtliga lån. Undersök vilka andra intäkter och säkerheter som finns.'],
        ['Bankens kapitalberäkning', 'Granska antagandena om samtidiga förluster. Jämför med redan täckta risker och FI:s bedömningsunderlag. Samma förlust ska inte räknas två gånger.']
      ],
      quiz: [
        'Hur mycket av tillägget på 2 miljarder måste minst vara CET1 om FI använder lagens lägsta andelar?',
        ['1,125 miljarder', '2 × 0,75 × 0,75 = 1,125. Det andra andelskravet gäller primärkapitaldelen.'],
        ['1,5 miljarder', 'Det är lägsta beloppet primärkapital. En del får här vara annat primärkapital än CET1.'],
        ['2 miljarder', 'Åbanken använder enbart CET1. Frågan gäller hur lite av just tillägget som enligt grundregeln måste ha den kvaliteten.']
      ],
      recall: ['Hur kan fler låntagare ändå göra portföljen mer koncentrerad?', 'Om de nya låntagarna beror på samma marknad som de gamla kan bankens sammanlagda känslighet för ett enda prisfall öka.'],
      links: [
        ['Riksbanken, Sveriges riksbank – en resa under 350 år, s. 42–43', 'https://www.riksbank.se/globalassets/media/riksbanken-350-ar/digital-skrift/sveriges-riksbank-en-resa-under-350-ar.pdf#page=43'],
        ['Basel II, 2005 års version, punkterna 770–777', 'https://www.bis.org/publications/200511-standards-basel-ii-international-convergence-capital-measurement-and-capital-standards-revised-framework.pdf#page=184'],
        ['FI:s metod för kreditrelaterad koncentrationsrisk, avsnitt 2.1', 'https://www.fi.se/contentassets/8946a99aad884de6a7bfc3bb2b914e06/pelare-2-metod-kapitalpaslag-koncentrationsrisk.pdf#page=7'],
        ['FI, Nya kapitalkrav för svenska banker (2020), sammanfattning punkt 2', reform],
        ['Tillsynslagen, 2 kap. 1 och 1 b §§', lag],
        ['CRD, artikel 104a om särskilda kapitalbaskrav', eu + 'dcrd-104a']
      ],
      points: [298, 300, 303, 304, 332, 333]
    },
    {
      key: 'p2r-lr',
      label: 'P2R-LR',
      title: 'Kan en bank växa sig för stor för sitt kapital?',
      lead: 'Banken kan finansiera sin tillväxt genom att själv låna mer. Då får den större skulder utan att ägarnas kapital växer i samma takt. Till slut kan små förluster på en stor mängd tillgångar hota bankens förmåga att klara sina åtaganden.',
      scenario: 'Åbanken lånar ut pengar med värdepapper som säkerhet. Strax före kvartalsskiftet låter den många lån löpa ut. Veckan därpå är affärerna tillbaka. Vilken vecka visar bäst hur stora åtaganden banken normalt har?',
      historyTitle: '2007–2009 · När många banker behövde sälja samtidigt',
      history: [
        'Inför den globala finanskrisen kunde banker låna för att köpa stora mängder tillgångar med låga riskvikter. Den riskvägda kapitalrelationen såg fortfarande stark ut. Men en liten värdeminskning på mycket stora innehav kunde förbruka en stor del av ägarnas kapital.',
        'När flera banker försökte minska sin skuldsättning samtidigt pressade försäljningarna priserna. Det skapade nya förluster. Företag och hushåll fick samtidigt svårare att låna.',
        'Baselkommittén lade därför 2010 till ett mått utan vanliga riskvikter i Basel III. I EU blev minimikravet på 3 procent bindande den 28 juni 2021 genom tillsynsförordningen, CRR. En låg riskvikt kan vara motiverad. Bruttosoliditeten fångar hur mycket banken ändå har åtagit sig.'
      ],
      reason: 'Ett särskilt krav ska täcka den sårbarhet för hög skuldsättning som finns kvar hos den enskilda banken när grundkravet inte räcker.',
      body: [
        'Bruttosoliditetsgraden (LR) jämför primärkapitalet med ett särskilt exponeringsmått som också fångar åtaganden utanför balansräkningen. Åbanken har 14 miljarder i primärkapital och exponeringar på 400 miljarder. Kvoten är 3,5 procent. Grundkravet är 0,03 × 400 = 12 miljarder.',
        'Anta nu att FI jämför dagsvärden med rapportdagarna. Beror skillnaden på kundernas normala betalningar eller på att banken tillfälligt flyttar bort stora affärer? I punkt 326 i EBA:s riktlinjer för 2027 beskrivs hur sådana tillfälliga minskningar kan dölja en sårbarhet. Baselkommittén ville göra detta synligt redan 2019. Den kompletterade upplysningsstandarden med krav på genomsnitt för vissa exponeringar från värdepappersfinansiering.',
        'Anta i fördjupningen att FI bedömer ett särskilt krav som nödvändigt. Då ska FI besluta om det. Vi väljer ett fiktivt tillägg på 0,25 procentenheter för risken för alltför låg bruttosoliditet (P2R-LR). Det ger ytterligare 0,0025 × 400 = 1 miljard. Det totala ÖUP-bruttosoliditetskravet blir 3,25 procent, alltså 13 miljarder i primärkapital. FI kan i ett enskilt fall kräva högre andel CET1.',
        'Jämför samma 14 miljarder med båda beräkningarna var för sig. Inom bruttosoliditetskravet behöver banken däremot en hel miljard utöver de tolv som täcker grundkravet.'
      ],
      task: 'Behåll 14 miljarder i primärkapital och ett beslut om 0,25 procentenheter. Vad visar olika mättillfällen? Alla belopp är i miljarder kronor.',
      cases: [
        ['Rapportdag · 400', '14 / 400 = 3,5 %. Det är 0,25 procentenheter över 3,25 %. Marginalen är 1 miljard.'],
        ['Normal dag · 450', '14 / 450 ≈ 3,11 %. Vid denna exponering motsvarar 3,25 % hela 14,625 miljarder. Undersök hur representativ rapportdagen är och vilka mätregler som gäller.'],
        ['Efter varaktig minskning · 350', '14 / 350 = 4 %. Allt annat lika ökar marginalen. Jämför nya dagsvärden över tid och kontrollera om risken bara har flyttats till andra åtaganden.']
      ],
      quiz: [
        'På vilket underlag beräknas P2R-LR när Åbankens TREA är 100 miljarder och exponeringsmåttet för bruttosoliditet är 400 miljarder?',
        ['400 miljarder', 'Risken gäller skuldsättning. Det extra kravet använder samma nämnare som grundkravet på bruttosoliditet.'],
        ['100 miljarder', 'Detta är det riskvägda beloppet. Använder du det här blir tillägget bara en fjärdedel så stort.'],
        ['500 miljarder', 'De två måtten beskriver delvis samma affärer. En summering skulle räkna exponeringar flera gånger.']
      ],
      recall: ['Varför kan en bank med hög riskvägd kapitalrelation ändå behöva ett särskilt bruttosoliditetskrav?', 'Låga riskvikter kan dölja stor volym. FI behöver bedöma vilken särskild sårbarhet som återstår efter grundkravet på bruttosoliditet.'],
      links: [
        ['BIS, Basel III leverage ratio framework, avsnittet Why is there a leverage ratio in Basel III?', 'https://www.bis.org/publications/fsi-summary-basel-iii-leverage-ratio-framework-executive-summary'],
        ['Baselkommittén, rapportdagar och genomsnittsvärden (2019)', 'https://www.bis.org/publications/201906-standards-revisions-leverage-ratio-disclosure-requirements'],
        ['FI, Nya kapitalkrav för svenska banker (2020), avsnitt 1.4.2 och s. 53', reform + '#page=53'],
        ['CRR, artikel 92.1 d om minimikravet', eu + 'crr-92'],
        ['CRR, artikel 429 om exponeringsmåttet', eu + 'crr-429'],
        ['Tillsynslagen, 2 kap. 1 och 1 a §§', lag]
      ],
      points: [324, 325, 326, 327, 331, 334]
    },
    {
      key: 'p2g',
      label: 'Riskbaserad P2G',
      title: 'Hur kan banken fortsätta låna ut genom en kris?',
      lead: 'I en lågkonjunktur får fler kunder svårt att betala samtidigt som andra kan behöva nya lån. Om banken redan har en marginal för förluster behöver den inte lika snabbt dra ned sin utlåning. Men hur stor marginal är rimlig att planera för?',
      scenario: 'Åbanken uppfyller sina riskbaserade krav. Samtidigt räknar styrelsen med att flera fastighetskunder kan förlora hyresintäkter. Kan banken bära förlusterna och ändå finansiera livskraftiga företag genom nedgången?',
      historyTitle: '2014–2016 · Från godkändgräns till individuell bedömning',
      history: [
        'I EU:s stresstest 2014 var den gemensamma lägsta gränsen för kärnprimärkapitalrelationen i det negativa scenariot 5,5 procent. Den gemensamma gränsen gjorde det lätt att se vilka banker som klarade testet. Den sa mindre om hur stor del av sin marginal varje bank hade förbrukat.',
        'I stresstestet 2016 avstod Europeiska bankmyndigheten (EBA) från en gemensam gräns för godkänt. Resultaten skulle vägas in i tillsynen av varje bank. Ett möjligt svar var att ange hur stort extra kapital banken förväntades hålla inför en påfrestning.',
        'Genom EU:s bankpaket fick vägledningen en uttrycklig plats i kapitaltäckningsdirektivet, CRD. I Sverige trädde reglerna om underrättelse i tillsynslagen i kraft den 29 december 2020. FI presenterade sin första metod 2021.'
      ],
      reason: 'Riskbaserad pelare 2-vägledning (P2G) ska hjälpa banken att i förväg bygga utrymme för förluster i ett svårt scenario.',
      body: [
        'Se först vad en gemensam gräns kan dölja. Två banker har båda 6 procent efter stress. Den ena började på 12 procent och tappade 6 procentenheter. Den andra började på 8 och tappade 2. Båda hade klarat gränsen i 2014 års test, trots att den första förlorade tre gånger så många procentenheter.',
        'Följ nu Åbankens kärnprimärkapitalrelation genom scenariot. Den kan falla både när förluster minskar kapitalet och när fler lån får hög riskvikt. Övningen håller det riskvägda beloppet fast för att isolera förlusten.',
        'FI:s metod tar hänsyn till att kapitalkonserveringsbufferten på 2,5 procent redan ska absorbera förluster. FI placerar utfallet efter avräkning i ett intervall och gör sedan en samlad bedömning. För en risk som ingår i P2R får P2G bara omfatta aspekter som kravet lämnar öppna.',
        'Vi antar ett kombinerat buffertkrav på 3,5 procent för Åbanken. Då uppgår de bindande riskbaserade kraven inklusive buffertar till 8 + 2 + 3,5 = 13,5 miljarder. Anta att FI underrättar banken om att den bör hålla ytterligare 1,5 miljarder. Vid TREA på 100 miljarder motsvarar det 1,5 procent. Den nivån är ett räkneexempel och saknas bland standardstegen i FI:s tabell 1.',
        'Med 14 miljarder uppfyller banken kraven och saknar 1 miljard till nivån 15 med vägledning. FI förväntar sig CET1 för vägledningen. Ett underskridande av enbart P2G utlöser i sig inga automatiska utdelningsrestriktioner. I punkt 451 i EBA:s riktlinjer för 2027 ser du vad tillsynsmyndigheten då bör förvänta sig av banken, bland annat en reviderad kapitalplan.'
      ],
      task: 'Pröva nu FI:s tabell 1 från 2023 separat. Välj hur mycket kärnprimärkapitalrelationen sjunker, dra av 2,5 procentenheter och jämför utgångsvärdena före den samlade bedömningen.',
      cases: [
        ['Fall med 2,5', '2,5 − 2,5 = 0. Den antagna påfrestningen ryms inom kapitalkonserveringsbufferten. Tabellens utgångsvärde är 0 %.'],
        ['Fall med 4,0', '4,0 − 2,5 = 1,5 procentenheter. Intervallet sträcker sig till och med 1,5. Tabellens vägledning är 1,0 % av TREA. Håll isär utfallet och den nivå det pekar på.'],
        ['Fall med 4,1', '4,1 − 2,5 = 1,6 procentenheter. Här ger nästa intervall 2,0 %. En liten resultatförändring kan alltså ge ett stort steg i tabellen. FI måste också bedöma bankens omständigheter.']
      ],
      quiz: [
        'Åbanken har 14 miljarder. Ett stresstest visar en möjlig framtida förlust på 3 miljarder. Vilken slutsats håller?',
        ['Styrelsen behöver pröva sin kapitalplan.', 'Vid oförändrade krav skulle 11 miljarder innebära ett buffertunderskott. Banken har tid att granska scenariot och möjliga åtgärder.'],
        ['Banken har redan underskridit buffertkravet.', 'I dag har banken 14 miljarder mot kravet på 13,5. De tre miljarderna är en simulerad framtida förlust.'],
        ['Vägledningen måste bli 3 miljarder.', 'Ett stressutfall är ett underlag. FI beaktar bland annat överlapp med kapitalkonserveringsbufferten och individuella faktorer.']
      ],
      recall: ['Varför kan en bank uppfylla alla riskbaserade krav och samtidigt ha en fråga att diskutera med FI?', 'Krav och buffertar kan vara täckta i dag, samtidigt som vägledningen visar att det fattas kapital för den motståndskraft FI bedömer lämplig.'],
      links: [
        ['EBA, 2014 EU-wide stress test, metodnot avsnitt 1.8, punkt 20', 'https://www.eba.europa.eu/sites/default/files/documents/10180/669262/0322dcfa-9f84-4430-b275-98388906676e/Methodological%20Note.pdf#page=10'],
        ['EBA, 2016 EU-wide stress test, frågor och svar s. 5–6', 'https://www.eba.europa.eu/sites/default/files/documents/10180/1532819/e172dd14-4529-4da7-8ea3-46eaefa0d83f/2016-EU-wide-stress-test-FAQ.pdf#page=5'],
        ['CRD, artikel 104b.3–6 om vägledning och överlapp', eu + 'dcrd-104b'],
        ['Tillsynslagen, 2 kap. 1 c–1 d §§ samt övergångsbestämmelser till SFS 2020:1213', lag],
        ['FI:s metod 2023, s. 3–4, 7–9 och 13–15, särskilt tabell 1', metod + '#page=13'],
        ['FI om riskbaserad vägledning och kalibrering i ÖUP 2026', kapital]
      ],
      points: [340, 342, 343, 348, 350, 352, 354, 451]
    },
    {
      key: 'p2g-lr',
      label: 'P2G-LR',
      title: 'Varför behövs en andra vägledning för samma förlust?',
      lead: 'När en bank förlorar pengar minskar det kapital som skyddar både mot riskerna i utlåningen och mot hög skuldsättning. De två måtten jämför kapitalet med olika belopp. Därför kan banken ha gott om utrymme enligt det ena måttet men ligga nära gränsen enligt det andra.',
      scenario: 'Anta att Åbanken förlorar 2 miljarder. Den riskvägda kapitalrelationen faller med 2 procentenheter. Bruttosoliditetsgraden faller bara med 0,5 procentenheter. Vad behöver du veta för att avgöra vilken marginal som tar slut först?',
      historyTitle: '2021–2023 · När bankerna inte passade in i tabellen',
      history: [
        'När bruttosoliditetskravet blev bindande i EU 2021 fick svenska banker en andra gräns att bevaka i sin kapitalplanering. En bank med många lågriskexponeringar kunde ha gott om riskvägt kapital men ändå behöva minska verksamheten efter en förlust.',
        'FI behövde bedöma hur stor marginal som var rimlig och ville att banker med liknande resultat skulle behandlas lika. I 2021 års metod sorterades stressutfallen i intervall. Erfarenheten visade att få banker hamnade i de lägre intervallen medan många fick en särskilt anpassad bedömning.',
        'År 2023 införde FI färre och bredare intervall samt fler nivåer för de största fallen. Bredare intervall gör vägledningen stabilare när resultat varierar från år till år. Priset är att två banker på var sin sida om en gräns kan få olika utgångsvärden trots nästan lika stora förluster.'
      ],
      reason: 'Bruttosoliditetsvägledningen (P2G-LR) ska ge utrymme för stress innan banken riskerar att underskrida kraven i förhållande till sina samlade exponeringar.',
      body: [
        'Räkna från 14 / 400 = 3,5 procent till 12 / 400 = 3 procent. Om exponeringarna hålls fasta är fallet en halv procentenhet. I grundfallet återstår precis tillräckligt för minimikravet.',
        'FI:s tabell 2 från 2023 placerar ett sådant fall i intervallet över 0,30 till och med 1,00 procentenhet. Utgångsvärdet är 0,5 procent. Kapitalkonserveringsbufferten hör till den riskvägda beräkningen. Här finns därför inget sådant avdrag. Den slutliga vägledningen beror även på andra bedömningar.',
        'I fördjupningen antar vi P2R-LR på 0,25 procentenheter, ingen bruttosoliditetsbuffert och P2G-LR på 0,5 procentenheter. Kravet blir 3,25 procent, eller 13 miljarder. Nivån med vägledning blir 3,75 procent, eller 15 miljarder. I sin beskrivning av tillsynen anger FI att även den här vägledningen ska täckas av CET1. Lagkravet på primärkapital i 2 kap. 1 a § tillsynslagen avser i stället det bindande tillägget P2R-LR.',
        'Även den riskbaserade beräkningen landar på 15 miljarder med vägledning. Åbanken har enbart CET1. Samma kapital kan prövas i båda beräkningarna. I punkterna 349 och 355 i EBA:s riktlinjer för 2027 kan du följa skillnaden mellan att mäta påfrestningen och att jämföra nivåerna.'
      ],
      task: 'Pröva tre kapitalnivåer i fördjupningen. Håll exponeringsmåttet på 400 miljarder. När underskrider banken ett bindande bruttosoliditetskrav?',
      cases: [
        ['15 miljarder', '15 / 400 = 3,75 %. Banken når även vägledningen. Två av de femton miljarderna behövs för marginalen över bruttosoliditetskravet.'],
        ['14 miljarder', '14 / 400 = 3,5 %. Banken ligger 1 miljard över det bindande kravet och 1 miljard under nivån med vägledning. Det är Åbankens läge före stress.'],
        ['12 miljarder', '12 / 400 = 3 %. Om förlusten inträffar räcker kapitalet precis till grundkravet. Det fattas då 1 miljard till kravet inklusive P2R-LR. Detta är mer än en avvikelse från vägledning.']
      ],
      quiz: [
        'Båda beräkningarna visar 15 miljarder med vägledning. Hur mycket mer CET1 behöver Åbanken utöver sina 14 miljarder för att nå båda nivåerna, allt annat lika?',
        ['1 miljard', 'Samma tillskott höjer båda relationerna. Efter tillskottet är de 15 % respektive 3,75 %.'],
        ['2 miljarder', 'Du har räknat samma underskott två gånger. Varje ny krona i CET1 kan räknas i båda beräkningarna samtidigt.'],
        ['0 miljarder', 'De bindande kraven är uppfyllda. Frågan gäller hur mycket som behövs för att även nå vägledningarna.']
      ],
      recall: ['Vad betyder 0,5 procentenheter när nämnaren är 400 miljarder? Vilken kapitaltyp förväntar sig FI för vägledningen?', '0,005 × 400 = 2 miljarder i kärnprimärkapital. Håll isär kravet på primärkapital och FI:s förväntan på ytterligare CET1.'],
      links: [
        ['FI:s metod 2023, s. 8 och 15–17, särskilt tabell 2 och skälen till ändringen', metod + '#page=16'],
        ['FI om bruttosoliditetskravet och kapitaltypen för P2G-LR', kapital],
        ['Tillsynslagen, 2 kap. 1 a, 1 c och 1 d §§', lag],
        ['CRD, artikel 104b om ytterligare kapitalbas', eu + 'dcrd-104b']
      ],
      points: [338, 342, 343, 349, 351, 352, 355]
    }
  ];
}
