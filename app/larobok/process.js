(function(){
  'use strict';
  // Belopp i miljarder kronor. Enbart konstruerade övningsuppgifter.
  const defaults={writedown:2,share:50,rate:4,cash:6,withdraw:8};
  const s={...defaults,impact:0,pillar:1,view:0,role:0,part:0,evidence:0,control:0,layer:1,action:1,follow:0,answers:{}};
  const fmt=n=>n.toLocaleString('sv-SE',{maximumFractionDigits:4});
  const pct=n=>fmt(n)+' %';
  const bn=n=>fmt(n)+' mdkr';
  const loss=()=>s.share*s.rate/100;
  const ratio=()=>Number((14-loss()).toFixed(4));
  const intro=t=>`<p class="ib-lead">${t}</p>`;
  function backgroundSection(lead,title,history,purpose) {
    return `<section class="ob-background">
      ${intro(lead)}
      <div class="ib-kicker">Bakgrund</div><h3>${title}</h3>
      ${history.map(p=>'<p>'+p+'</p>').join('')}
      <div class="ib-note ob-purpose"><div class="ib-kicker">Syfte</div>${purpose}</div>
    </section>`;
  }
  const example=t=>`<section class="ob-case"><div class="ib-kicker">Fallet Åbanken</div><p>${t}</p></section>`;
  const note=t=>`<div class="ib-note">${t}</div>`;
  const more=(label,t)=>`<details><summary>${label}</summary>${t}</details>`;
  const goto=(key,t)=>`<button class="ib-text" data-ib-to="larobok-oup-1-${key}">${t}</button>`;
  function choices(root,key,labels,update){
    const box=root.querySelector(`[data-set="${key}"]`);
    const sync=()=>[...box.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===s[key])));
    box.innerHTML=labels.map((t,i)=>`<button data-choice="${i}">${t}</button>`).join('');
    box.onclick=e=>{
      const b=e.target.closest('button');
      if(!b)return;
      s[key]=Number(b.dataset.choice);
      sync();update();
    };
    sync();update();
  }
  function range(key,label,min,max,step){
    return `<label class="ib-control"><span>${label}</span><output id="ib-${key}-out" for="ib-${key}"></output>
      <input id="ib-${key}" type="range" min="${min}" max="${max}" step="${step}" value="${s[key]}"></label>`;
  }
  function bind(root,key,format,update){
    const input=root.querySelector('#ib-'+key),out=root.querySelector('#ib-'+key+'-out');
    function sync(){
      const text=format(s[key]);
      input.value=s[key];input.setAttribute('aria-valuetext',text);out.value=text;
    }
    input.oninput=()=>{s[key]=Number(input.value);sync();update()};
    sync();return sync;
  }
  function quiz(root,id,question,options,right,after){
    const node=root.querySelector('#ib-'+id);
    node.innerHTML=`<fieldset><legend>${question}</legend><div class="ib-options">${options.map(([t],i)=>`<button data-pick="${i}">${t}</button>`).join('')}</div>
      <div class="ib-feedback" role="status"></div></fieldset>`;
    function explain(){
      const n=s.answers[id],correct=n===right;
      node.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
      node.querySelector(".ib-feedback").classList.toggle("wrong",n!==undefined&&!correct);
      node.querySelector('.ib-feedback').innerHTML=n===undefined?'':`<strong>${correct?'Rätt.':'Pröva igen.'}</strong> ${options[n][1]}`;
    }
    node.onclick=e=>{
      const b=e.target.closest('[data-pick]');
      if(!b)return;
      s.answers[id]=Number(b.dataset.pick);
      explain();after?.();
    };
    explain();
  }

  const scene=(label,html)=>`<section class="ib-scene"><div class="ib-kicker">${label}</div>${html}</section>`;
  const tabs=(key,grid=false)=>`<div class="${grid?'ob-grid':'ib-segments'}" data-set="${key}"></div>`;
  const panel='<div class="ob-frame" role="status"></div>';
  const put=(root,t)=>root.querySelector('.ob-frame').innerHTML=t;
  const rows=list=>`<div class="ib-record">${list.map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>`;
  const bars=(list,max)=>`<div class="ob-bars">${list.map(([k,v,unit,warm])=>`<div><span>${k}</span><b>${unit(v)}</b></div><div><i class="${warm?'warm':''}" style="width:${v/max*100}%"></i></div>`).join('')}</div>`;
  const svg=(w,h,label,art)=>`<svg class="ob-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" fill="currentColor" font-size="14">${art}</svg>`;
  const icon=d=>`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${d}"/></svg>`;
  function purpose(root){
    root.innerHTML=backgroundSection(
      'En bank håller ihop människors betalningar och företagens tillgång till lån. Om banken får problem kan även den som aldrig har varit kund drabbas. Den risken för spridning förklarar varför samhället har ett intresse av hur enskilda banker sköts.',
      'Varför behövs tillsyn utöver gemensamma regler?',
      ['De internationella reglerna om hur mycket kapital banker ska ha gav länderna en gemensam utgångspunkt. Men en gemensam gräns säger lite om hur en enskild bank upptäcker risker eller klarar en nedgång. I Basel II från 2004 fick den individuella granskningen en egen plats. I Sverige gör Finansinspektionen (FI) den genom översyns- och utvärderingsprocessen (ÖUP).'],
      'FI ska upptäcka sårbarheter medan banken ännu kan rätta dem. Det skyddar möjligheten att betala, spara och låna även när ekonomin försämras.'
    )+
      '<h3>Hur skyddas betalningar och lån?</h3>'+
      '<p>Om en bank tar stora risker kan vinsten tillfalla ägarna medan en del av kostnaderna vid en kris drabbar andra. Kapitalkraven anger hur mycket kapital banken minst måste ha och vilken typ av kapital som får räknas med. I översynen granskar FI också hur banken styr sina risker och om den kan betala i tid.</p>'+
      example('I den här boken följer vi den fiktiva Åbanken. Den har lånat ut mycket till fastighetsbolag i en och samma stad. En stor arbetsgivare flyttar, lokaler blir tomma och flera fastighetsbolag får samtidigt svårt att betala sina lån. Vilka berörs om banken får stora förluster?')+
      scene('Följ förlusten genom ekonomin',tabs('impact')+panel)+
      note('Om styrelsen saknar uppgifter om beroendet kan bättre rapportering behövas. Om banken underskattar möjliga förluster behöver FI också pröva om kapitalet räcker.')+
      `<p>I <a href="${overviewURL}" target="_blank" rel="noopener">kapitaltäckningsboken</a> räknar du på samma bank. Här undersöker du varför FI kan behöva agera och vad ett besked betyder.</p>`+
      more('Vad betyder SREP och vilka riktlinjer används?', '<p>SREP står för <i>Supervisory Review and Evaluation Process</i>. På svenska används ÖUP. Här följer vi en svensk bank. Modulen utgår från Europeiska bankmyndighetens (EBA) riktlinjer EBA/GL/2026/06, som i huvudsak börjar tillämpas den 1 januari 2027.</p>');
    choices(root,'impact',['Banken','Kunderna','Andra banker'],()=>{
      const [title,copy]=[
        ['Förlusten minskar ägarnas kapital','Ett lån är en tillgång för banken. När banken måste skriva ned värdet på lånet minskar dess eget kapital. Skulden till den som satt in pengar på ett konto är däremot lika stor som tidigare.'],
        ['Även ett lönsamt företag kan bli utan lån','Om banken har lite kapital kvar kan den dra ned på ny utlåning. Då kan ett lokalt bageri behöva skjuta upp ett köp av en ugn, trots att bageriet har betalat varje faktura i tid.'],
        ['Problem kan spridas','En annan bank kan ha lånat ut pengar till den drabbade banken. Om den första banken inte kan betala tillbaka kan även den andra göra en förlust. Om flera banker samtidigt drar ned på kreditgivningen påverkas fler företag och hushåll.']
      ][s.impact];
      put(root,`<h3>${title}</h3><p>${copy}</p>`);
    });
  }
  function balance(root){
    root.innerHTML=backgroundSection(
      'Det egna kapitalet är skillnaden mellan vad bankens tillgångar är värda och vad banken är skyldig andra. Det byggs bland annat upp av pengar som ägarna satt in och vinster som fått stå kvar.',
      'Varför ägarna får bära den första förlusten',
      ['En kreditförlust gör att värdet på bankens fordringar sjunker. Spararna har fortfarande rätt till sina pengar. Det är därför skillnaden mellan tillgångar och skulder som minskar först. Erfarenheterna från finanskrisen 2007–2009 gjorde frågan om vilket kapital som verkligen kan bära förluster särskilt viktig.'],
      'En marginal av eget kapital gör det möjligt att bära en förlust och ändå stå för skulderna till andra.'
    )+
      example('I den förenklade balansräkningen har Åbanken 100 miljarder kronor i lån, 86 miljarder i skulder och 14 miljarder i eget kapital. Här isolerar vi en kreditförlust. Senare gör vi en separat övning om betalningar. Vad händer om lånen förlorar i värde?')+
      scene('Förenklad balansräkning · miljarder kronor',
        '<p>Ändra förlusten. Lägg märke till vilken post som ligger kvar på 86.</p>'+
        range('writedown','Kreditförlust',0,16,1)+
        '<div id="ob-balance" role="status"></div><button data-reset>Återställ förlusten</button>')+
      note('Kapital är ingen särskild hög med pengar i ett kassavalv. I exemplet har banken använt hela finansieringen till lån. Om den kan få fram pengar för att betala i tid är en annan fråga. Den handlar om likviditet.')+
      '<h3>Hur hänger det ihop med ett kapitalkrav?</h3>'+
      '<p>Anta att banken i stället hade börjat med 1 miljard i eget kapital och 99 miljarder i skulder. En förlust på 2 miljarder hade då gjort det egna kapitalet negativt. Med 14 miljarder från början har banken 12 miljarder kvar efter samma förlust.</p>'+
      '<p>För att ge ett skydd måste det finnas en marginal redan innan förlusterna uppstår. Därför kan en bank underskrida ett kapitalkrav långt innan hela det egna kapitalet är förbrukat.</p>'+
      more('Är eget kapital och kapitalbas samma sak?', '<p>Nej. Eget kapital är en redovisningspost. <b>Kapitalbas</b> är ett mått i tillsynsreglerna. Reglerna bestämmer vilka poster som får räknas med och vilka avdrag banken ska göra. Vissa efterställda lån kan också få räknas med. Kapitalbasen består av primärkapital och supplementärkapital.</p><p>Här visar vi bara hur en förlust påverkar det egna kapitalet, utan skatter, andra intäkter eller tidigare reserveringar. De 14 miljarderna är ett räkneexempel. För att pröva ett riskbaserat kapitalkrav behöver du också veta hur riskfyllda tillgångarna är.</p>');
    sliders(root,[['writedown',bn]],()=>{
      const v=s.writedown,assets=100-v,equity=14-v;
      const line=(name,value)=>`<div><span>${name}</span><b>${value}</b></div>`;
      const bar=(label,amount,capital)=>`<div class="ob-ledger">
        <div class="ib-between"><b>${label}</b><span>${amount} mdkr</span></div>
        <div class="ob-rail" aria-hidden="true"><i style="width:${Math.min(amount,86)}%"></i>${capital>0?`<i style="width:${capital}%"></i>`:''}</div></div>`;
      const outcome=equity>0?`Banken har ${equity} ${equity===1?'miljard':'miljarder'} kronor kvar i eget kapital.`:
        equity===0?'Hela det egna kapitalet är förbrukat. Tillgångarna motsvarar precis skulderna.':
        'Skulderna är nu större än tillgångarna. En nedskrivning av lånen minskar inte vad banken är skyldig insättarna.';
      root.querySelector('#ob-balance').innerHTML=bar('Tillgångar före förlust',100,14)+bar('Tillgångar efter förlust',assets,equity)+
        '<div class="ob-keys"><b>Tillgångar som täcker skulder</b><b>Eget kapital</b></div>'+
        '<div class="ib-calculation">'+line('Tillgångar efter förlust',`100 − ${v} = ${assets}`)+line('Skulder','86')+line('Eget kapital',`${assets} − 86 = ${fmt(equity)}`)+'</div>'+
        `<p>${outcome}</p>`;
    });
  }
  function historyLesson(root){
    root.innerHTML=backgroundSection(
      'Banker lånar av varandra och verkar i flera länder. Problem i ett land kan därför få följder i ett annat. När tillsynen stannade vid nationsgränsen blev det svårt att få en samlad bild av riskerna.',
      'Varför länderna började samarbeta',
      ['Efter oron på valuta- och bankmarknaderna och den tyska banken Herstatts fall 1974 bildade centralbankscheferna i G10-länderna Baselkommittén. Ett tidigt problem var att avgöra vem som skulle granska en bank med verksamhet i flera länder.'],
      'Samarbetet skulle minska luckorna i tillsynen. Gemensamma mått skulle också göra det lättare att jämföra hur väl banker kunde bära förluster.'
    )+
      scene('Från gemensam miniminivå till två parallella krav',`<ol class="ob-history">
        <li><b>1988 · Basel I</b><p>Skuldkrisen i Latinamerika på 1980-talet väckte oro för att stora banker hade för lite kapital i förhållande till riskerna. Ett gemensamt minimikrav skulle stärka stabiliteten och minska konkurrensskillnaderna. Målet var 8 procent av de riskvägda tillgångarna, där mer riskfyllda tillgångar väger tyngre.</p></li>
        <li><b>2004 · Basel II</b><p>Bankernas verksamhet hade blivit mer komplex. De tidigare reglerna gjorde för liten skillnad mellan lån med olika risk. Dessutom kan två banker med liknande lån skilja sig åt i hur väl de upptäcker och hanterar risker. Basel II utvecklade riskberäkningen och gav tillsynsmyndighetens egen prövning en tydlig plats. I artikel 124 i EU:s kreditinstitutsdirektiv från 2006 fick tillsynsmyndigheten i uppgift att granska bankens styrning, risker och kapital.</p></li>
        <li><b>2010 · Basel III</b><p>Finanskrisen 2007–2009 visade att många banker hade för stora skulder, för lite likvida tillgångar och brister i riskhanteringen. Basel III skärpte kraven på kapitalets kvalitet och mängd och införde gemensamma likviditetsstandarder. Banker hade kunnat bygga upp stora exponeringar trots till synes goda riskvägda kapitalrelationer. Därför kompletterades riskvägningen med ett mått utan vanliga riskvikter.</p></li>
        <li><b>2019–2021 · EU och Sverige</b><p>EU:s bankpaket från 2019 förtydligade gränsen mellan bindande påslag och kapital som tillsynen bedömer lämpligt. I Sverige fick de två typerna av särskilda kapitalbaskrav och underrättelsen om lämpliga kapitalnivåer egna regler i 2 kap. tillsynslagen. Från 28 juni 2021 gällde också EU:s minimikrav på 3 procent för bruttosoliditet. Samma portfölj måste därför prövas med två mått.</p></li>
      </ol>`)+
      '<h3>Var hör ÖUP hemma?</h3><p>Basel II samlade reglerna i tre pelare. Välj en pelare för att se vilken fråga den besvarar.</p>'+
      scene('Tre pelare',tabs('pillar')+panel)+
      note('Tillsynens individuella prövning fanns alltså före finanskrisen. Baselkommitténs standarder är inte i sig bindande för svenska banker. För en svensk bank följer de rättsliga skyldigheterna av EU-rätt och svensk rätt. FI:s uppdrag att genomföra ÖUP framgår av 9 § förordningen om särskild tillsyn och kapitalbuffertar och artiklarna 97–101 i kapitaltäckningsdirektivet.');
    choices(root,'pillar',['1 · Minimikrav','2 · Tillsyn','3 · Insyn'],()=>{
      const [title,copy]=[
        ['Vad kräver de gemensamma reglerna?','Banken beräknar bland annat hur mycket kapital den måste ha för sina risker enligt gemensamma regler.'],
        ['Räcker skyddet för just den här banken?','Banken ska själv bedöma sitt kapitalbehov. FI granskar hur banken kommit fram till sin bedömning och gör en egen prövning genom ÖUP. Här hör också tillsynen över styrning och likviditet hemma.'],
        ['Vad kan andra se av bankens risker?','Banken offentliggör uppgifter som hjälper investerare och andra att bedöma riskerna och jämföra banker. Det ger dem möjlighet att ställa krav på banken.']
      ][s.pillar];
      put(root,`<h3>${title}</h3><p>${copy}</p>`);
    });
  }
  function opening(root){
    root.innerHTML=backgroundSection(
      'En kapitalrelation jämför bankens kapital med ett belopp som tar hänsyn till riskerna i verksamheten. Måttet gör det lättare att jämföra banker av olika storlek. Men det kan dölja hur nära låntagarnas inkomster hänger ihop.',
      'När många kunder är sårbara för samma sak',
      ['Den svenska fastighetskrisen i början av 1990-talet visade hur kreditförluster kunde uppstå samtidigt på många håll. Om en stor del av utlåningen är beroende av samma marknad har banken en koncentrationsrisk. Den blir tydligare först när man ser vilka intäkter som ska betala lånen.'],
      'En jämförelse mellan banker ska visa vilka gemensamma beroenden som kan göra den ena känsligare för en nedgång.'
    )+
      example('Två banker har samma totala kapitalrelation. Det betyder att de har lika mycket kapital i förhållande till sina riskvägda tillgångar. Ändå kan samma lågkonjunktur slå mycket hårdare mot den ena. Varför?')+
      '<p>Växla mellan bankerna. Jämför först hur stor del av lånen som är beroende av hyresintäkter. Välj sedan <b>Båda i lågkonjunktur</b> för att se hur stor förlusten blir i respektive bank.</p>'+
      scene('Två fiktiva banker · 100 miljarder i lån per bank',tabs('view')+'<div id="ob-bank" class="ib-opening" role="status"></div>')+
      '<p>När många lån kan drabbas av samma händelse talar man om <b>koncentrationsrisk</b>. Företagen kan ha olika namn, olika ägare och olika adresser. Ändå är de beroende av samma hyresmarknad.</p>'+
      note('Det är en av anledningarna till att FI behöver se vad som ligger bakom kapitalrelationen. I resten av modulen följer du Åbanken. Du får pröva en kreditförlust, ett uttag av pengar och ett förslag till rekommendation.');
    choices(root,'view',['Bank A','Åbanken','Båda i lågkonjunktur'],()=>{
      const amount=s.view===0?20:50;
      const buildings=Array.from({length:20},(_,i)=>{
        const office=i<amount/5;
        return `<g transform="translate(${6+43*(i%5)} ${5+37*Math.floor(i/5)})" fill="var(--ib-${office?'warm':'cool'})">
          ${office?'<path fill-rule="evenodd" d="M3 30V2h23v28h-9v-7h-5v7z M8 7v4h4V7z M17 7v4h4V7z M8 15v4h4v-4z M17 15v4h4v-4z"/>':'<path d="M0 30V14l10-6v8l10-6v7h3V3h5l2 27z"/><path d="M5 23h4m3 0h4m3 0h4" stroke="var(--paper)" stroke-width="3"/>'}</g>`;
      }).join('');
      root.querySelector('#ob-bank').innerHTML=s.view===2?
        `<div><h3>Om branschen tappar fart</h3><p>Anta att bankerna förlorar 4 % av sina hyresberoende lån och inget på övriga lån.</p></div><div>${bars([['Bank A',.8,bn],['Åbanken',2,bn,true]],2)}Åbanken förlorar <b>2,5 gånger</b> så mycket.</div>`:
        `<div>${svg(220,154,amount+' procent hyresberoende lån. Varje symbol är fem miljarder kronor.',buildings)}<div class="ob-keys"><b>Hyresberoende</b><b>Övriga</b></div></div>
        <div><div class="ib-big">${amount}<small> %</small></div><h3>av lånen beror på hyresintäkter</h3><p>Varje symbol står för fem miljarder kronor. Båda bankerna har en total kapitalrelation på 14 %.</p></div>`;
    });
  }
  function roles(root){
    root.innerHTML=backgroundSection(
      'Banken känner sina kunder och ser de egna besluten på nära håll. En tillsynsmyndighet kan jämföra flera banker och upptäcka antaganden som många har tagit för givna. De två perspektiven fyller olika funktioner.',
      'Varför banken måste göra en egen bedömning',
      ['I Basel II fick bankens egen bedömning av sitt kapitalbehov och myndighetens granskning var sin uppgift. I Sverige granskar Finansinspektionen (FI) bankens bedömning. Europeiska bankmyndigheten (EBA) ger vägledning för att tillsynsmyndigheternas arbete ska bli jämförbart i EU.'],
      'Banken ska ta ansvar för sina risker och kunna förklara sina antaganden. Tillsynen ska pröva om de håller.'
    )+
      example('Åbanken vill öka utlåningen till fastighetsbolag. Ledningen räknar med stabila hyror. Vem ska undersöka vad som händer om lokaler i stället blir stående tomma?')+
      scene('Samma fråga · olika ansvar',tabs('role')+panel)+
      `<p>Bankens interna kapital- och likviditetsutvärdering förkortas <strong>IKLU</strong>. Du möter också de engelska förkortningarna <b>ICAAP</b> för kapital och <b>ILAAP</b> för likviditet.</p>`+
      note('ÖUP pågår löpande. En ny risk kan behöva hanteras direkt, även om FI nyligen har kommunicerat sin samlade bedömning.')+
      more('Hur ofta görs bedömningen?',`<p>EBA skiljer mellan kontinuerlig bevakning, en årlig sammanfattning och hur ofta olika delar behöver granskas på djupet. Omfattningen anpassas bland annat efter bankens storlek, komplexitet och riskprofil. Se avsnitt 2.4 och tabell 1.</p>`);
    choices(root,'role',['Banken','FI','EBA'],()=>put(root,[
      '<h3>Banken ansvarar för sina risker</h3><p>Banken bedömer hur hyresbortfall påverkar låntagarnas betalningsförmåga. Den uppskattar möjliga förluster, sitt behov av kapital och om den har tillgång till pengar när betalningar förfaller.</p><b>Underlag i fallet</b> · Bankens stresstest antar oförändrad uthyrning.',
      '<h3>FI prövar bankens antaganden</h3><p>FI jämför bankens prognos med rapporterade lån, uppgifter från andra banker och utvecklingen på hyresmarknaden. Om vakanserna redan stiger behöver FI förstå hur känslig banken är för en fortsatt ökning.</p><b>Underlag i fallet</b> · Hyresgäster har sagt upp flera stora kontrakt.',
      '<h3>EBA ger myndigheterna gemensam vägledning</h3><p>Riktlinjerna beskriver hur tillsynsmyndigheter bör bedöma banker så att bedömningarna blir jämförbara. FI ansvarar för tillsynsbedömningen av den svenska bank vi följer.</p><b>Rättslig betydelse</b> · Myndigheter ska med alla tillgängliga medel söka följa riktlinjerna. En svensk beslutsbefogenhet behöver stöd i tillämpliga regler.'
    ][s.role]));
  }
  function parts(root){
    root.innerHTML=backgroundSection(
      'För att en bank ska klara sig över tid behöver den tjäna pengar, fatta genomtänkta beslut, tåla förluster och kunna betala i tid. Problem med någon av de förmågorna kan snabbt försvaga de andra.',
      'Varför granskningen omfattar fyra delar',
      ['Finanskrisen 2007–2009 visade hur snabbt banker kunde få svårt att finansiera sig när förtroendet för dem föll. I dagens översyn granskas därför flera sidor av verksamheten tillsammans. De fyra delarna är affärsmodell, styrning och kontroll, kapitaltäckning samt likviditet och finansiering.'],
      'Genom att följa en risk genom hela banken går det att skilja orsaken till ett problem från dess följder.'
    )+
      example('När fler lokaler står tomma kan Åbanken både förlora ränteintäkter och få svårare att låna upp pengar. Utforska hur samma händelse berör de fyra delarna av ÖUP.')+
      scene('Välj en del av bedömningen',tabs('part',true)+panel)+
      note('Kreditrisk är en risk som kan leda till förluster. Kapitaltäckning handlar om bankens förmåga att bära dessa förluster. Det är två olika bedömningar.');
    const data=[
      ['M3 27h26M5 22l7-9 5 5L28 5m-8 0h8v8','Affärsmodell','Hur tjänar banken pengar?','Räcker räntemarginalen när förlusterna ökar?','Banken finansierar lånen till en viss ränta och tar ut en högre ränta av kunderna. En liten marginal kan ätas upp av kreditförluster. EBA skiljer på avkastningen de kommande tolv månaderna och strategins hållbarhet på minst tre års sikt.'],
      ['M16 3l12 5v8q0 8-12 13Q4 24 4 16V8zM10 15l4 4 8-8','Styrning och kontroll','Vem ser och hanterar risken?','Når varningen styrelsen?','En kreditchef ser hur många hyresavtal som snart löper ut. Om styrelsen bara får totalsiffror kan den missa att problemen gäller flera stora låntagare. Granska rapporter, ansvarsfördelning och protokoll.'],
      ['M3 28h26M5 24V14h5v10zm9 0V4h5v20zm9 0V9h5v15z','Kapitaltäckning','Kan banken bära förluster?','Vad händer om flera kunder samtidigt slutar betala?','Analysera hur stora förluster som kan uppstå, hur väl risken fångas av befintliga krav och hur mycket kapital banken har kvar i ett ogynnsamt scenario.'],
      ['M16 2C14 7 6 14 6 19a10 10 0 0 0 20 0c0-5-8-12-10-17zM11 19q0 5 5 5','Likviditet och finansiering','Kan banken betala i tid?','Vad händer när en stor skuld förfaller?','Åbanken har lånat ut på fem år men behöver snart ersätta ett lån som finansierar utlåningen. Bedöm både tillgången till pengar på förfallodagen och möjligheten att behålla stabil finansiering över tid.']
    ];
    choices(root,'part',data.map(([d,k,t])=>icon(d)+`<span>${k}<small>${t}</small></span>`),()=>{
      const a=data[s.part];put(root,`<h3>${a[3]}</h3><p>${a[4]}</p>`);
    });
  }
  function evidence(root){
    root.innerHTML=backgroundSection(
      'En rapport är ett urval av verkligheten. Den som sammanställer den måste bestämma vilka uppgifter som hör ihop och vilka som ska räknas med. Två korrekta rapporter kan därför ge olika svar.',
      'Från uppgift till belagd risk',
      ['Efter finanskrisen uppmärksammades hur svårt stora banker hade att snabbt föra samman information från olika delar av verksamheten. En avvikelse mellan rapporter är en signal att undersöka. Först när man har jämfört definitioner och kontrollerat vilka uppgifter som ligger bakom går det att bedöma vad avvikelsen betyder.'],
      'Tillsynen behöver ett underlag som visar vad banken faktiskt är utsatt för och vad som ännu är osäkert.'
    )+
      example('Åbanken uppger att 30 % av lånen går till fastighetsbolag. FI:s genomgång visar att 50 % av lånen är beroende av hyror. Vilken siffra beskriver risken?')+
      scene('Åbanken · följ upp skillnaden',tabs('evidence')+panel)+
      '<div id="ib-fact"></div>';
    choices(root,'evidence',['1. Rapport','2. Lånelista','3. Avstämning'],()=>{
      const details=[
        ['Styrelsen ser en stabil andel','Rapporten sorterar kunder efter registrerad bransch. Lån till ägarbolag redovisas under finansiell verksamhet.'],
        ['Fler lån är beroende av hyror','Granskningen utgår från hur låntagarna finansierar ränta och amortering. Vissa ägarbolag är beroende av att dotterbolagen får in sina hyror.'],
        ['Två mått svarar på olika frågor','Av 100 miljarder avser 30 fastighetsbolag och ytterligare 20 ägarbolag som är beroende av hyror. Inga lån räknas två gånger. Styrelsens rapport missar en gemensam riskfaktor.']
      ][s.evidence];
      put(root,`<h3>${details[0]}</h3>${bars([['Branschklassificering',30,pct],...(s.evidence?[['Beroende av hyror',50,pct,true]]:[])],100)}<p>${details[1]}</p>`);
    });
    quiz(root,'fact','Vad kan FI dra för slutsats av skillnaden?',[
      ['Banken har brutit mot en gräns på 30 %.','30 % är en rapporterad andel. Det finns ingen sådan gräns i exemplet.'],
      ['FI behöver pröva om styrelsen får en tillräcklig bild av risken.','En gemensam riskfaktor kan döljas av branschindelningen. Undersök också vilka kompletterande rapporter styrelsen får.'],
      ['Kapitalbehovet har ökat med 20 procentenheter.','Skillnaden gäller andelen lån. Kapitalbehovet kräver en egen bedömning.']
    ],1);
  }

  function sliders(root,config,update){
    const sync=config.map(([key,format])=>bind(root,key,format,update));
    root.querySelector('[data-reset]').onclick=()=>{
      for(const [key] of config)s[key]=defaults[key];
      sync.forEach(f=>f());update();
    };
    update();
  }
  const reset='<button data-reset>Återställ reglagen</button>';
  function capital(root){
    root.innerHTML=backgroundSection(
      'Bankens senaste bokslut berättar vad som redan har hänt. För att hinna förbereda sig inför en nedgång behöver banken också bedöma hur stora förluster som kan uppstå framöver.',
      'Varför tillsynen använder stresstester',
      ['Ett stresstest visar vad som skulle hända under vissa antaganden om ekonomin. I de europeiska stresstesterna har fokus med tiden flyttats från en gemensam gräns för godkänt till hur känslig varje bank är. Både andelen lån som berörs och förlusten på dessa lån påverkar resultatet.'],
      'Stresstestet hjälper banken att bedöma hur mycket kapital som skulle återstå och om den behöver stärka sin beredskap.'
    )+
      example('Anta att en nedgång på hyresmarknaden leder till kreditförluster. Hur långt räcker bankens kapital? Ändra andelen lån som beror på hyror och hur mycket av dessa lån banken förlorar.')+
      scene('Stresstest · fiktivt och förenklat',
        rows([['Utlåning','100 mdkr'],['Kapital före förlust','14 mdkr'],['Riskvägt belopp','100 mdkr']])+
        range('share','Andel hyresberoende lån',10,80,5)+range('rate','Förlust på dessa lån',0,8,1)+reset+panel)+
      `<p><b>Så läser du bilden.</b> Den totala kapitalrelationen är kapitalbasen delad med det totala riskvägda exponeringsbeloppet. Exponeringar väger olika tungt beroende på risk. Vi håller nämnaren på 100 miljarder i hela övningen. Att den här råkar vara lika stor som utlåningen är ett antagande. I en verklig bank ingår även andra risker.</p>`+
      more('Hur räknar vi?',`<p>Före stress är kapitalrelationen 14 / 100 = 14 %. Varje miljard i ytterligare förlust minskar den med en procentenhet. Vi antar att hela nettoförlusten minskar kapitalet direkt och håller det riskvägda beloppet konstant. I verkligheten kan bland annat intjäning, reserveringar och riskvikter ändras.</p>`)+
      note('Reglagen visar alternativa scenarier. Det är samma bank i nästa steg, där du får jämföra utfallet med olika kapitalnivåer. Ett stresstest kan ge underlag för bedömningen men bestämmer inte i sig ett kapitalkrav.');
    sliders(root,[['share',pct],['rate',pct]],()=>{
      put(root,`<h3>Kapitalrelation efter förlust</h3>${bars([['Före',14,pct],['Efter',ratio(),pct,true]],16)}
      <div class="ib-calculation"><div><span>${bn(s.share)} × ${pct(s.rate)}</span><b>${bn(loss())} i förlust</b></div>
      <div><span>Kapital som återstår</span><b>${bn(14-loss())}</b></div>
      <div><span>${bn(14-loss())} / 100 mdkr</span><b>${pct(ratio())}</b></div></div>`);
    });
  }
  const levels=[
    ['Minimikrav','Pelare 1 är här 8 % för total kapitalbas. Det finns också minimikrav för olika slag av kapital.'],
    ['Pelare 2-krav','Ett särskilt kapitalbaskrav (P2R) är bindande. Här antar vi att FI har beslutat om 2 procentenheter för risker som inte täcks tillräckligt av minimikravet. Totalt ÖUP-kapitalkrav (TSCR) blir 8 + 2 = 10 %.'],
    ['Buffertar','Det kombinerade buffertkravet består av flera kapitalbuffertar och ska täckas med kärnprimärkapital. Här antar vi 3,5 procentenheter. Det samlade kapitalkravet (OCR) blir 10 + 3,5 = 13,5 %. Underskridande kan bl.a. begränsa utdelningar.'],
    ['Vägledning','Pelare 2-vägledningen (P2G) uttrycker FI:s förväntan på ytterligare kapital för att möta påfrestningar. Vi väljer 1,5 procentenheter för att öva på gränsen 15 %. Det är inget standardsteg i FI:s metodtabell från 2023. Ett underskridande är i sig ingen överträdelse av P2R. Det kan motivera dialog och en reviderad kapitalplan. Upprepade avvikelser kan få betydelse för ett särskilt kapitalbaskrav.']
  ];
  function stack(root){
    const r=ratio();
    const verdict=r<8?"Även minimikravet på 8 % underskrids.":r<10?'Under det totala ÖUP-kapitalkravet (TSCR).':r<13.5?'Det totala ÖUP-kapitalkravet (TSCR) är uppfyllt men kapitalet räcker inte till hela buffertkravet.':r<15?'Det samlade kapitalkravet är uppfyllt men banken når inte vägledningsnivån.':'Banken når även vägledningsnivån.';
    const art=[['Pelare 1',8,8],['P2R',2,10],['Buffertar',3.5,13.5],['P2G',1.5,15]].map(([k,v,end],i)=>{
      const y=212-12*end,h=12*v;
      return `<rect x="14" y="${y}" width="78" height="${h-1}" fill="${i===3?'none':'var(--ib-cool)'}" opacity="${[1,.76,.53,1][i]}" stroke="var(--ib-cool)" stroke-dasharray="${i===3?'4 3':'none'}"/>
      <path d="M92 ${y}h12" stroke="currentColor"/><text x="109" y="${y+4}" font-weight="650">${pct(end)}</text>`;
    }).join('');
    root.innerHTML=backgroundSection(
      'Kapitalet i en bank behöver fylla flera uppgifter. En del ska täcka risker som banken redan tar. En extra marginal ska göra det möjligt att hantera en nedgång. Skillnaden spelar roll för vad som händer om kapitalet minskar.',
      'Varför ett besked från FI kan ha olika verkan',
      ['EU:s bankpaket från 2019 förtydligade gränsen mellan ett bindande särskilt krav och tillsynens vägledning om en lämplig kapitalnivå. I Sverige ersatte vägledningen den tidigare kapitalplaneringsbufferten. Lagstadgade buffertar har egna regler om vad som händer när de tas i anspråk.'],
      'Genom att hålla isär nivåerna kan man avgöra om banken behöver se över sin planering, begränsa utdelningar eller hantera ett krav som den inte längre uppfyller.'
    )+
      example('Åbanken har 14 % före stress. Det räcker till de bindande riskbaserade kraven inklusive buffertar men ligger en procentenhet under nivån med vägledning. Det spelar roll vilken nivå den passerar när kapitalet minskar. Välj ett lager för att se varför.')+
      scene('Riskbaserade kapitalnivåer · räkneexempel',
      `<div class="ib-twin">${svg(328,238,'Nivåer på 8, 10, 13,5 och 15 procent. Stressutfall '+pct(r),art+
        `<rect x="220" y="${212-r*12}" width="78" height="${r*12}" fill="var(--ib-warm)" rx="2"/>
        <text x="259" y="${205-r*12}" font-weight="700" text-anchor="middle">${pct(r)}</text>
        <path stroke="currentColor" d="M8 212h300"/><text x="53" y="231" text-anchor="middle">Nivåer</text><text x="259" y="231" text-anchor="middle">Efter stress</text>`)}
      <div><h3>${pct(r)} efter stress</h3><p>${verdict}</p>${goto('kapital','Ändra förlusten')}</div></div>`+
      tabs('layer')+panel)+
      note('Här jämför vi ett hypotetiskt utfall med dagens nivåer. Banken har fortfarande 14 % i utgångsläget. Det simulerade utfallet innebär alltså inte att ett krav faktiskt har underskridits.')+
      '<p>För att pröva den andra gränsen dividerar du i stället kvarvarande primärkapital med 400 miljarder. '+fmt(14-loss())+' / 400 ger '+pct((14-loss())/4)+'. I grundfallet krävs 3 %, alltså 12 miljarder. I fördjupningen får du pröva särskilda påslag.</p>'+
      more('Vilka förenklingar gör vi?',`<p>Staplarna visar den riskbaserade beräkningen. Allt kapital antas vara kärnprimärkapital, det kapital som först bär förluster. Bruttosoliditet prövas separat. P2R, buffertar och P2G är antagna nivåer. Övningen beräknar inte hur FI fastställer dem.</p>`);
    choices(root,'layer',['8 % minimikrav','+ 2 % P2R','+ 3,5 % buffertar','+ 1,5 % P2G'],()=>{
      put(root,`<h3>${levels[s.layer][0]}</h3><p>${levels[s.layer][1]}</p>`);
    });
  }
  function liquidity(root){
    root.innerHTML=backgroundSection(
      'Utlåning kan ge banken inkomster i många år. Den som satt in pengar kan däremot ha rätt att få ut dem med kort varsel. Skillnaden i tid gör att en bank kan äga mer än den är skyldig och ändå få svårt att betala.',
      'Varför förfallodagen spelar roll',
      ['Under finanskrisen 2008 fick även svenska banker svårt att förnya delar av sin kortfristiga upplåning. Då blev det avgörande vilka tillgångar som snabbt gick att omvandla till pengar. Den förmågan att klara betalningarna när de förfaller kallas likviditet.'],
      'Likviditetsbedömningen ska visa om pengarna finns tillgängliga i tid, även när banken får svårt att låna nytt.'
    )+
      example('Nu är det måndag. En stor insättare vill ta ut pengar i dag. Banken får tillbaka ett lån på fyra miljarder på tisdag. Kan banken betala i tid?')+
      scene('Samma bank · ett separat likviditetsscenario',
        range('cash','Tillgängligt måndag morgon',2,12,1)+range('withdraw','Uttag på måndagen',1,12,1)+reset+panel)+
      note('Kapital beskriver förmågan att bära förluster. Likviditet beskriver förmågan att betala när skulder förfaller. En bank kan ha gott om kapital och ändå behöva låna pengar före dagens slut.')+
      `<p>På längre sikt prövar FI också hur stabil finansieringen är. Kan banken ersätta inlåning som försvinner? Hur beroende är banken av en enda insättare?</p><small>Övningen visar kassaflöden utan ny finansiering. Den beräknar ingen lagstadgad likviditetskvot.</small>`;
    sliders(root,[['cash',bn],['withdraw',bn]],()=>{
      const gap=s.cash-s.withdraw;
      const vals=[s.cash,gap,gap+4];
      const chart=svg(342,216,'Beräknade saldon i miljarder kronor '+vals.map(fmt).join(', '),
        '<path d="M4 123h334" stroke="currentColor" stroke-dasharray="4 3"/>'+
        vals.map((v,i)=>`<g transform="translate(${57+i*114} 0)"><rect x="-32" y="${123-Math.max(0,v)*6.5}" width="64" height="${Math.abs(v)*6.5}" fill="var(--ib-${v<0?'warm':'cool'})" rx="2"/>
        <text text-anchor="middle" y="${v<0?139-v*6.5:117-v*6.5}" font-weight="700">${v>0?'+':''}${fmt(v)}</text><text text-anchor="middle" y="210">${['Mån morgon','Efter uttag','Tis +4'][i]}</text></g>`).join(''));
      put(root,`<h3>${gap<0?'Det saknas '+bn(-gap)+' på måndagen':gap===0?'Uttaget tömmer hela kassan':'Banken kan betala i tid'}</h3>
      <small>Beräknat saldo i miljarder kronor</small>${chart}<p>${gap<0?'Minussaldot på måndagen visar hur mycket banken behöver få fram för att genomföra uttaget. Tisdagens inbetalning kommer för sent.':'Banken har '+bn(gap)+' kvar efter uttaget. Pröva vad som händer om mer pengar tas ut eller om färre tillgångar kan omsättas direkt.'}</p>`);
    });
  }

  function rating(root){
    root.innerHTML=backgroundSection(
      'En bank kan ha starka finanser men en svag förmåga att upptäcka nya risker. Andra banker kan ha identifierat riskerna men sakna tillräckliga marginaler. En samlad bedömning behöver väga in både nuläget och förmågan att hantera en försämring.',
      'Vad ett samlat betyg ska förmedla',
      ['Den individuella tillsynsprövning som fick en egen plats i Basel II kräver ett omdöme om banken som helhet. Bedömningen väger samman hur verksamheten fungerar, hur banken styr riskerna och vilka resurser den har. Allvarliga svagheter kan väga tyngre än flera goda delresultat.'],
      'Betyget ska sammanfatta bankens förutsättningar att fortsätta sin verksamhet och hjälpa tillsynen att prioritera rätt frågor.'
    )+
      example('Anta att hälften av utlåningen är beroende av hyror. I två versioner av fallet är lånen identiska. Det som skiljer dem åt är hur banken styr risken.')+
      scene('Pröva betydelsen av styrning',tabs('control')+panel)+
      `<h3>Tre olika nivåer av betyg</h3>
      <p><b>Riskbetyget</b> visar exempelvis hur sannolikt det är att kreditrisken får stor påverkan på banken, med hänsyn till riskhanteringen. <b>Delbetyget</b> för kapitaltäckning väger också in vilka resurser som finns för att bära riskerna.</p>
      <p><b>Det samlade ÖUP-betyget</b> gäller hela bankens bärkraft. FI väger samman de fyra delarna och hur de påverkar varandra. Den bedömningen kräver omdöme och kan inte utläsas ur ett medelvärde.</p>
      <div class="ob-scale" aria-label="Betygsskala"><span>1</span><span>2</span><span>3</span><span>4</span><span>F</span></div>
      <small>1 betyder låg risk, 2 medelhög till låg, 3 medelhög till hög och 4 hög risk. F används bara för det samlade betyget när bedömningen är att banken fallerar eller sannolikt kommer att fallera.</small>`+
      note('Bankens tillsynskategori är en annan indelning. Storlek och komplexitet påverkar hur intensiv tillsynen behöver vara. Kategori 1 säger alltså inte att banken har låg risk.');
    choices(root,'control',['Ofullständig rapportering','Fungerande kontroller'],()=>{
      put(root,s.control?
        '<h3>Styrelsen ser hela koncentrationen</h3><p>Styrelsen följer hyresberoendet varje månad. När en intern gräns passeras granskar banken nya lån särskilt och dokumenterar besluten. Risken finns kvar, men banken kan begränsa en fortsatt ökning.</p>':
        '<h3>Styrelsen ser bara en del av risken</h3><p>Styrelsen får enbart branschsiffran 30 %. Ägarbolagen saknas i uppföljningen. Om banken fortsätter att växa kan samma svaghet öka både kreditförlusterna och beroendet av kort finansiering.</p>');
    });
  }
  function measures(root){
    root.innerHTML=backgroundSection(
      'Att upptäcka en brist är bara början. För att skydda banken och dess kunder behöver tillsynen förstå varför problemet uppstod, hur allvarligt det är och vad som kan hindra att det upprepas.',
      'Från bedömning till åtgärd',
      ['Den individuella tillsynen har utvecklats för att fånga även svagheter som inte syns i ett kapitalkrav. Brister i information eller ansvarsfördelning kan finnas kvar även om banken skaffar mer kapital. Myndigheten behöver därför både förstå orsaken och avgöra vilket rättsligt stöd den har för att agera.'],
      'Åtgärden ska kunna minska den konstaterade risken. Uppföljningen ska visa om den fått avsedd effekt i bankens vardag.'
    )+
      example('FI har nu kontrollerat att styrelsen saknar en samlad bild av hyresberoendet. Målet är att styrelsen ska kunna upptäcka och hantera koncentrationen i tid. Hur kan FI gå vidare?')+
      scene('EBA · svensk punkt 22 och engelsk punkt 21',tabs('action')+panel)+
      note('Åtgärderna har ingen tvingande ordningsföljd. Bedöm hur allvarlig bristen är, hur snabbt den behöver rättas, vad banken redan gör och om ett mindre betungande alternativ är lika effektivt. Pröva rättsligt stöd och eventuella skyldigheter att ingripa för sig. Vid en konstaterad överträdelse som omfattas av 15 kap. 1 § lagen om bank- och finansieringsrörelse är huvudregeln att FI ska ingripa. I 1 b § finns undantag.')+
      `<h3>Vad får banken veta?</h3><p>Enligt EBA bör FI skriftligen informera bankens ledningsorgan om resultatet. Dit hör bland annat bedömningens datum och omfattning, väsentliga iakttagelser, samlat betyg, kapital- och likviditetsbedömning samt aktuella åtgärder. Krav och vägledning behöver framgå var för sig.</p>`+
      scene('Uppföljning · tre månader senare',tabs('follow')+'<div id="ob-follow" role="status"></div>');
    choices(root,'action',['Dialog','Rekommendation','Bindande krav','Sanktion'],()=>{
      const [title,copy,example]=[
        ['Intensifierad tillsynsdialog','Be styrelsen redogöra för hur den upptäcker att flera kunder är beroende av samma hyresmarknad. Det kan klarlägga orsaken till rapporteringsbristen.','Vilka beslut skulle ha blivit annorlunda om styrelsen hade sett den samlade exponeringen?'],
        ['Icke-bindande rekommendation','En rekommendation kan tydliggöra vilken förbättring FI förväntar sig. Ange gärna hur resultatet kan följas upp. En tid för återkoppling är i sig ingen bindande rättelsefrist.','FI rekommenderar att banken kompletterar styrelserapporteringen så att den visar hur stor del av utlåningen som är beroende av hyresintäkter, även via ägarbolag. FI avser att följa upp rapporteringen om tre månader.'],
        ['Bindande korrigerande åtgärd','Om förutsättningarna är uppfyllda kan ett föreläggande vara aktuellt. Identifiera skyldigheten, överträdelsen, befogenheten och vad banken ska göra. Ett särskilt kapitalbaskrav kräver en egen prövning.','Skulle mer kapital lösa problemet att styrelsen saknar information? Bedöm behovet av bättre rapportering och risktäckning var för sig.'],
        ['Pröva förutsättningarna för ingripande','Klargör vilken bindande bestämmelse banken kan ha överträtt och vilka ingripanden som står till buds enligt svensk rätt. Att banken avvikit från en rekommendation visar inte i sig att en sådan överträdelse föreligger.','Vilken skyldighet gällde, vilka omständigheter styrker en överträdelse och hur allvarlig är den?']
      ][s.action];
      put(root,`<h3>${title}</h3><p>${copy}</p><div class="ib-note"><b>${s.action===1?'Exempel på formulering':'Fråga att utreda'}</b><p>${example}</p></div>`);
    });
    choices(root,'follow',['En ny rutin','En ny rapport','Samma brist kvar'],()=>{
      root.querySelector('#ob-follow').innerHTML='<p>'+[
        'Banken skickar en beslutad rutin. Den visar vad banken avser att göra. Be att få se hur rutinen har använts i en faktisk rapport och hur styrelsen agerat.',
        'Rapporten omfattar även ägarbolagen. Stäm av urvalet mot lånelistan och kontrollera att styrelsen har behandlat resultatet. Om rättelsen fungerar kan en mindre intensiv uppföljning vara motiverad.',
        'Ingen ny information har nått styrelsen. Utred varför, bedöm konsekvenserna och om en annan åtgärd behövs. Vänta inte på nästa årliga sammanfattning om risken kräver snabbare agerande.'
      ][s.follow]+'</p>';
    });
  }
  // Lägg alltid tillbaka samma val och svar när läsaren byter avsnitt i öppet dokument.
  const deep = [...window.oupCapital, ...window.oupSupervision];
  const overviewURL = 'https://intenze1337.github.io/bankrattsportalen/larobok.html#kapital/uppbyggnad';
  const mapOfOutcomes = `<table class="ob-matrix">
    <caption>Två mått och två slags besked</caption>
    <thead><tr><th scope="col">Mått</th><th scope="col">Krav</th><th scope="col">Vägledning</th></tr></thead>
    <tbody>
      <tr><th scope="row">Riskvägt</th><td>P2R</td><td>P2G</td></tr>
      <tr><th scope="row">Bruttosoliditet</th><td>P2R-LR</td><td>P2G-LR</td></tr>
    </tbody>
  </table><p>R står för <i>requirement</i>, ett bindande krav. G står för <i>guidance</i>, en vägledning om vad banken bör hålla. Läs en rad i taget. Håll likviditet och styrning utanför tabellen.</p>`;
  function deeper(root,lesson) {
    const {key,lead,historyTitle,history,reason,scenario,body,task,cases,recall} = lesson;
    const memory = 'case-' + key;
    const question = 'question-' + key;
    const paragraphs = texts => texts.map(p=>`<p>${p}</p>`).join('');
    const [prompt,correct,a,b] = lesson.quiz;
    const position = deep.indexOf(lesson) % 3;
    const options = [a,b];
    options.splice(position,0,correct);
    const jump = ['utfall','p2r','p2r-lr','p2g','p2g-lr','underskridanden'].includes(key)
      ? `<p class="ob-cross"><a href="${overviewURL}" target="_blank" rel="noopener">Räkna på båda måtten i kapitaltäckningsboken ↗</a></p>` : '';
    root.innerHTML = backgroundSection(lead,historyTitle,history,reason) +
      (key==='utfall'?mapOfOutcomes:'') + example(scenario) +
      '<h3>Så gör du bedömningen</h3>' + paragraphs(body) +
      scene('Pröva olika fall','<p>'+task+'</p>'+tabs(memory)+panel) +
      `<div id="ib-${question}" class="ib-scene"></div>` +
      '<div class="ib-kicker">Återge med egna ord</div><h3>'+recall[0]+'</h3>'+
      more('Jämför med modellsvar','<p>'+recall[1]+'</p>') + jump;
    s[memory] ??= 0;
    choices(root,memory,cases.map(c=>c[0]),()=>{
      put(root,'<p>'+cases[s[memory]][1]+'</p>');
    });
    quiz(root,question,prompt,options,position);
  }

  function lesson(key){
    const data=deep.find(item=>item.key===key);
    return [key,data.label,data.title,root=>deeper(root,data),data.points,[]];
  }

  function test(root){
    const tasks=[
      ['Åbankens lån minskar i värde med 2 miljarder. Skulderna är oförändrade. Vad händer med 14 miljarder i eget kapital?',[
        ['12 miljarder återstår.','Tillgångarna minskar från 100 till 98. Efter avdrag för 86 i skulder återstår 12.'],
        ['14 miljarder återstår tills insättarna tar ut sina pengar.','Förlusten minskar det egna kapitalet även om insättarna låter pengarna stå kvar.']
      ],0,'forluster'],
      ['Vad visar skillnaden mellan 30 och 50 %?',[
        ['En risk kan vara större än vad branschrapporten visar.','Flera låntagare kan ha samma inkomstkälla trots olika branschkoder.'],
        ['En överträdelse är bevisad.','Först behöver man identifiera skyldigheten och bedöma vad banken faktiskt har gjort.']
      ],0,'underlag'],
      ['Anta att TSCR är 10 %, buffertkravet 3,5 procentenheter och P2G 1,5 procentenheter. Banken har 14 % i kärnprimärkapital. Vilken nivå når den inte?',[
        ['Det totala ÖUP-kapitalkravet','14 % är högre än 10 %. Lägg först till buffertarna och jämför sedan med vägledningen.'],
        ['Det samlade kapitalkravet','10 + 3,5 = 13,5 %. Vägledningen ligger ovanpå detta.'],
        ['Nivån inklusive vägledning','14 % täcker 13,5 % men understiger 15 %. Underskridandet bör följas upp.']
      ],2,'krav'],
      ['Banken kan bära förluster men saknar pengar i dag. Vad behöver du först veta?',[
        ['Vilket samlat ÖUP-betyg fick banken i fjol?','Ett tidigare betyg visar inte vilka betalningar som kan göras i dag.'],
        ['Vilka tillgångar kan banken omsätta före förfallotiden?','En tillgång är bara till hjälp i dag om banken kan få fram pengarna i tid.']
      ],1,'likviditet'],
      ['Måste FI alltid lämna en rekommendation före ett bindande krav?',[
        ['Ja, eftersom rekommendationer står före bindande krav i uppräkningen.','Punktens inledning anger uttryckligen att åtgärderna inte behöver följa en strikt ordning.'],
        ['Nej, FI måste pröva vilken åtgärd reglerna medger eller kräver.','EBA beskriver flera möjliga åtgärder. Rättsliga förutsättningar och omständigheterna i fallet avgör valet.']
      ],1,'atgarder'],
      ['Före finanskrisen kunde en bank växa snabbt trots en stark riskvägd kvot. Vilken kontroll fångar just storleken?',[
        ['Ett nytt branschurval i kreditportföljen.','Det kan synliggöra koncentration. Frågan gäller alla exponeringar, även lågriskposter.'],
        ['Ett separat mått för bruttosoliditet.','Det kompletterar riskvägningen och motverkar att skuldsättningen blir för hög även vid låga riskvikter.'],
        ['En extra avsättning för en enskild kund.','En kundförlust kan behöva bokföras men säger inte hur stor banken blivit i förhållande till sitt kapital.']
      ],1,'historik'],
      ['Efter en förlust återstår 12 miljarder i CET1. Det riskvägda beloppet är 100 och exponeringsmåttet 400. Vad visar grundfallet utan extra bruttosoliditetspåslag?',[
        ['Hela bufferten är täckt och banken klarar båda måtten.','Det saknas 1,5 till 13,5 trots att bruttosoliditeten är precis 3 %.'],
        ['Även det särskilda riskbaserade kravet underskrids.','Pelare 1 och det särskilda kravet kräver tillsammans 10.'],
        ['Bufferten är delvis förbrukad. Bruttosoliditeten är precis 3 %.','12 täcker 10 och två av buffertens 3,5. Samtidigt är 12/400 lika med 3 %.']
      ],2,'underskridanden'],
      ['FI bedömer att bankens befintliga risker täcks, men att en svår nedgång kan försämra bruttosoliditeten. Vilken vägledning avser just det måttet?',[
        ['P2G-LR.','LR anger bruttosoliditet och G anger vägledning. Det är en bedömning av den extra marginal som är lämplig.'],
        ['P2R-LR.','Detta är ett bindande särskilt krav för risken för alltför låg bruttosoliditet.'],
        ['Riskbaserad P2G.','Den bedömningen uttrycks i förhållande till det riskvägda beloppet.']
      ],0,'p2g-lr'],
      ['Ett stresstest visar en framtida förlust. Har banken därmed redan missat ett bindande krav?',[
        ['Ja, om den simulerade förlusten är större än bufferten.','En framtidssimulering visar sårbarhet. Jämför dagens kapital med de nivåer som gäller i dag.'],
        ['Nej, skilj det hypotetiska utfallet från dagens faktiska kapital.','Scenariot kan påverka vägledningen och kapitalplaneringen. Ett faktiskt underskridande behöver visas separat.']
      ],1,'p2g'],
      ['Vad behöver du veta för att avgöra vilken verkan ett brev från FI har?',[
        ['Vilken befogenhet FI har använt och vad FI faktiskt har beslutat eller meddelat.','Rättsgrunden och innehållet hjälper dig att skilja ett särskilt krav från en underrättelse om vägledning.'],
        ['Om beloppet står i kronor eller i procentenheter.','Enheten berättar hur beloppet uttrycks. Den avgör inte om FI ställer ett bindande krav.']
      ],0,'beslut']
    ];
    root.innerHTML=intro('Pröva bedömningen av Åbanken. Du kan ändra dina svar och gå tillbaka till det avsnitt som förklarar varje fråga.')+
      '<div id="ob-result" role="status"></div>'+tasks.map((t,i)=>`<div class="ib-scene" id="ib-q${i}"></div>`).join('')+
      '<button id="ob-retry">Gör om testet</button>';
    function update(){
      const n=tasks.filter((t,i)=>s.answers['q'+i]===t[2]).length;
      root.querySelector('#ob-result').innerHTML=`<p><b>${n} av ${tasks.length} rätt</b></p><div class="ob-progress"><i style="width:${100*n/tasks.length}%"></i></div>`+
        (n===tasks.length?note('Du har följt banken från en avvikande siffra till en prövning av vad FI kan göra. I ett nytt fall kan du börja med tre frågor. Vad är belagt? Hur påverkas bankens bärkraft? Vad behöver följas upp?'):'');
    }
    tasks.forEach(([q,options,right,key],i)=>{
      quiz(root,'q'+i,(i+1)+'. '+q,options,right,update);
      root.querySelector('#ib-q'+i).insertAdjacentHTML('beforeend',goto(key,'Läs förklaringen'));
    });
    root.querySelector('#ob-retry').onclick=()=>{
      tasks.forEach((_,i)=>delete s.answers['q'+i]);test(root);root.querySelector('[data-pick]').focus();
    };
    update();
  }

  const steps=[
    ['start','Varför ÖUP?','Varför ställer samhället krav på banker?',purpose,[1,10,11,13,14,37,443,444],['bank','crr','law']],
    lesson('utfall'),
    ['forluster','Kapitalets uppgift','Vem bär förlusten när ett lån tappar i värde?',balance,[292,333,'tab14'],['own','crr']],
    ['historik','Från Basel till ÖUP','Hur växte dagens regler fram?',historyLesson,[1,13,14,37],['crr']],
    ['banker','Två banker','Samma kapitalrelation, samma risk?',opening,[35,153,443],['crr','law']],
    ['roller','Vem gör vad?','Vem prövar bankens antaganden?',roles,[8,9,14,19,25,43,'tab1',445],['bank']],
    ['delar','Fyra delar','Hur hänger de fyra delarna av ÖUP ihop?',parts,[37,57,74,153,292,372,384,443],[]],
    ['underlag','Från signal till fynd','Varför visar rapporterna olika siffror?',evidence,[14,20,51,53,56,153],['bank']],
    ['kapital','Kapital under stress','Vad händer när lån ger förluster?',capital,[35,292,297,340,342],['crr']],
    ['krav','Krav och vägledning','Varför finns det flera kapitalnivåer?',stack,[298,332,333,'tab14',337,342,448,449,451,452],['crr','law','buffer','fi']],
    lesson('p2r'), lesson('p2r-lr'), lesson('p2g'), lesson('p2g-lr'),
    ['likviditet','Likviditet','Vad innebär det att kunna betala i tid?',liquidity,[372,374,380,384,391],['liq']],
    lesson('likviditetskrav'),
    ['betyg','Samlad bedömning','Hur bedömer FI bankens förmåga att klara sig över tid?',rating,[15,30,31,34,37,38,39,443,444,445],[]],
    ['atgarder','Åtgärder och uppföljning','Hur avgör FI vad banken behöver ändra?',measures,[20,21,22,23,24,25,27,447,448],['bank','law','liq','enforce']],
    lesson('beslut'), lesson('underskridanden'),
    ['test','Kunskapstest','Tio frågor om kapital och ÖUP',test,[22,53,153,333,337,372,451],['law','enforce']]
  ].map(([key,label,title,render,points,rules])=>({key,label,title,render,points,rules}));
  const riks='https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/';
  const lbf='https://data.riksdagen.se/dokument/sfs-2004-297.html';
  const tl=riks+'lag-2014968-om-sarskild-tillsyn-over_sfs-2014-968/';
  const background={
    start:['basel','ecb','stability'], forluster:['ecb','leverage'],
    historik:['basel','former','leverage','paket','startlr'],
    banker:['fastigheter'], roller:['basel','former'], delar:['leverage'],
    underlag:['kontroll'], kapital:['stress2014','stress2016'], krav:['paket','metod'],
    likviditet:['riksbanken'], betyg:['basel'], atgarder:['former']
  };
  const refs={
    fastigheter:['https://www.riksbank.se/globalassets/media/rapporter/fsr/fordjupningar/svenska/2017/kommersiella-fastigheter-och-finansiell-stabilitet-fordjupning-i-finansiell-stabilitetsrapport-maj-2017.pdf','Riksbanken · Kommersiella fastigheter och finansiell stabilitet, 2017'],
    kontroll:['https://www.fi.se/contentassets/6137dfb48719461d91ca23f569a14948/beslutspm-fffs-2014-1.pdf','FI · Nya regler om styrning, riskhantering och kontroll i kreditinstitut, 2014'],
    stress2014:['https://www.eba.europa.eu/sites/default/files/documents/10180/669262/0322dcfa-9f84-4430-b275-98388906676e/Methodological%20Note.pdf#page=10','EBA · Metoden för 2014 års stresstest, punkt 20'],
    stress2016:['https://www.eba.europa.eu/sites/default/files/documents/10180/1532819/e172dd14-4529-4da7-8ea3-46eaefa0d83f/2016-EU-wide-stress-test-FAQ.pdf#page=5','EBA · Frågor och svar om 2016 års stresstest, s. 5–6'],
    riksbanken:['https://www.riksbank.se/globalassets/media/avdelningar/svenska/afs/finanskrisen-2007-2009/rap_pov_artikel_1_121017_sve.pdf#page=3','Riksbanken · Riksbankens penningpolitiska åtgärder under finanskrisen, 2012'],
    ecb:['https://www.bankingsupervision.europa.eu/about/banking-supervision-explained/html/hold_capital.sv.html','ECB, Varför behöver banker kapital? · särskilt avsnittet om hur kapitalet skyddar banken (svenska, uppdaterad 21 juli 2025)'],
    stability:['https://www.fi.se/contentassets/b3be81e0a14a4119817a1428870e0fd6/finansiell-stabilitet-beredskap-261124n2.pdf#page=31','FI, Finansiell stabilitet och beredskap, 24 november 2026, s. 31 · bankernas samhällsfunktioner och spridningsrisker'],
    leverage:['https://www.bis.org/publications/fsi-summary-basel-iii-leverage-ratio-framework-executive-summary','BIS · Bankernas skuldsättning under finanskrisen'],
    paket:['https://www.riksdagen.se/sv/dokument-och-lagar/dokument/proposition/andringar-i-regelverket-om-kapitaltackning_h80336/html/','Prop. 2020/21:36 · Ändringar i regelverket om kapitaltäckning'],
    startlr:['https://www.fi.se/contentassets/41d3e2773cbb4fc2a5883cacd198b378/svenska-bankerns-kapitalkrav-2021-kv2n2.pdf#page=3','FI · Andra kvartalet 2021, s. 3'],
    metod:['https://www.fi.se/contentassets/f0c66baa139849afbf41953d0eca752b/beslutspm-uppdaterad-p2g-metod.pdf#page=13','FI · Metoden för pelare 2-vägledning, 2023, tabell 1 och 2'],
    basel:['https://www.bis.org/committees/bcbs/history','Baselkommitténs historik · inledningen och avsnitten om Basel I, II och III (engelska)'],
    former:['https://eur-lex.europa.eu/legal-content/SV/ALL/?uri=oj%3AJOL_2006_177_R_0001_01','Tidigare EU-rätt · direktiv 2006/48/EG, artikel 124.1 och 124.3 (svenska, ursprunglig lydelse, upphävt)'],
    own:['https://eur-lex.europa.eu/eli/reg/2013/575/2026-06-26/swe/pdf#page=103','Tillsynsförordningen (EU) nr 575/2013, särskilt artiklarna 26, 63 och 72 · kapitalbasens sammansättning (svensk konsolidering 26 juni 2026)'],
    crd:['https://eur-lex.europa.eu/legal-content/SV/TXT/?uri=CELEX:02013L0036-20260111','Kapitaltäckningsdirektivet 2013/36/EU, artiklarna 97–101, 104a och 104b (svensk konsolidering 11 januari 2026)'],
    swe:[riks+'forordning-2014993-om-sarskild-tillsyn-och_sfs-2014-993/','9 § förordningen (2014:993) om särskild tillsyn och kapitalbuffertar'],
    bank:[lbf,'6 kap. 1–3 §§ lagen (2004:297) om bank- och finansieringsrörelse · riskhantering och genomlysning'],
    enforce:[lbf,'15 kap. 1 och 1 b §§ lagen om bank- och finansieringsrörelse · ingripanden'],
    crr:['https://eur-lex.europa.eu/eli/reg/2013/575/2026-01-01/eng','Tillsynsförordningen (EU) nr 575/2013, artikel 92.1 c och 92.2 c · total kapitalrelation (engelsk konsolidering 1 januari 2026)'],
    law:[tl,'2 kap. 1–1 e §§ lagen (2014:968) om särskild tillsyn över kreditinstitut och värdepappersbolag · kapitalbaskrav och underrättelse'],
    liq:[tl,'2 kap. 2 § tillsynslagen · särskilt likviditetskrav'],
    buffer:[riks+'lag-2014966-om-kapitalbuffertar_sfs-2014-966/','2 kap. 2 § och 8 kap. lagen (2014:966) om kapitalbuffertar'],
    fi:['https://www.fi.se/sv/regler/hitta-regler/bank/kapitalkrav/','FI om kapitalkrav och pelare 2-vägledning']
  };
  function sources(step){
    const link=(url,t)=>`<a href="${url}" target="_blank" rel="noopener">${t} ↗</a>`;
    const external=k=>link(...refs[k]);
    const specific=deep.find(item=>item.key===step.key)?.links || [];
    const d=window.OUP_DATA;
    const points=step.points.map(n=>{
      const id=typeof n==='number'?'p'+n:n;
      const sv=d.sv.records.find(x=>x.id===id);
      const en=d.en.records.find(x=>x.id===sv?.pair);
      if(!sv||!en||en.pair!==id)return '<li>Kopplingen behöver kontrolleras.</li>';
      const label=r=>r.id.replace('tab','tabell ').replace(/^p/,'');
      return `<li class="ob-refs">${link('#sv-'+id,'SV '+label(sv))}${link('#en-'+en.id,'EN '+label(en))}${link(d.sv.pdf+'#page='+sv.page,'PDF s. '+sv.page+' (SV)')}${link(d.en.pdf+'#page='+en.page,'PDF s. '+en.page+' (EN)')}</li>`;
    }).join('');
    return more('Rättskällor till avsnittet',`<div class="ib-sources">
      <p>Egen pedagogisk framställning, uppdaterad den 19 december 2026. Avsnittet Beslut och underrättelser är uppdaterat den 25 december 2026. Åbanken, Bank A, övningsbeloppen och förslagen till formuleringar är fiktiva. Historiska händelser och verkliga banker anges med källor. De beskriver inte FI:s interna arbetssätt.</p>
      ${background[step.key]?`<b>Bakgrund och fördjupning</b><ul>${background[step.key].map(k=>`<li>${external(k)}</li>`).join('')}</ul>`:''}
      ${specific.length?`<b>Historik och rättsligt underlag för kapitlet</b><ul>${specific.map(([label,url])=>`<li>${link(url,label)}</li>`).join('')}</ul>`: ''}
      <b>Rättslig ram</b><ul>${['swe','crd',...step.rules.filter(k=>k!=='fi')].map(k=>`<li>${external(k)}</li>`).join('')}</ul>
      ${step.rules.includes('fi')?`<p><b>Myndighetsinformation</b> · ${external('fi')}</p>`:''}
      <b>EBA:s riktlinjer · EBA/GL/2026/06</b>
      <p>Svensk rättad version (SV COR) och engelsk slutrapport av den 26 juni 2026. Se ${link('#sv-intro','riktlinjernas status')}. Huvuddatum är 1 januari 2027, då bland annat EBA/GL/2022/03 upphävs. Avdelning 12 gäller från 11 januari 2027 och vissa delar om riktade ekonomiska sanktioner från 10 juli 2027. Se ${link('#sv-p10','punkt 10')} och ${link('#sv-p11','punkt 11')}.</p>
      <small>SV och EN öppnar motsvarande punkter i läsaren. Numreringen skiljer sig i delar av texten. Alla länkar öppnas i ny flik. Externa källor kräver internet.</small><ul>${points}</ul></div>`);
  }
  window.oupBook.add({number:1,key:'1',title:'Så fungerar ÖUP',steps,sources});
})();
