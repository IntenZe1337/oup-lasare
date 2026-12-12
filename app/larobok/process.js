(function(){
  'use strict';
  // Belopp i miljarder kronor. Enbart konstruerade övningsuppgifter.
  const defaults={share:50,rate:2,cash:6,withdraw:8};
  const s={...defaults,view:0,role:0,part:0,evidence:0,control:0,layer:1,action:1,follow:0,answers:{}};
  const fmt=n=>n.toLocaleString('sv-SE',{maximumFractionDigits:4});
  const pct=n=>fmt(n)+' %';
  const bn=n=>fmt(n)+' mdkr';
  const loss=()=>s.share*s.rate/100;
  const ratio=()=>Number(((12-loss())/80*100).toFixed(4));
  const intro=t=>`<p class="ib-lead">${t}</p>`;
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
  function opening(root){
    root.innerHTML=intro('Två banker har lika mycket kapital i förhållande till sina riskvägda tillgångar. Ändå kan samma lågkonjunktur slå mycket hårdare mot den ena. Vad behöver Finansinspektionen (FI) veta för att förstå skillnaden?')+
      `<p>I <strong>översyns- och utvärderingsprocessen (ÖUP)</strong> bedömer FI vilka risker en bank har och kan få, hur banken hanterar dem och om kapitalet och likviditeten räcker. På engelska heter processen <i>Supervisory Review and Evaluation Process</i> (SREP).</p>`+
      scene('Två fiktiva banker · 100 miljarder i lån per bank',tabs('view')+'<div id="ob-bank" class="ib-opening" role="status"></div>')+
      `<p>Gemensamma minimikrav kallas ofta <b>pelare 1</b>. Tillsynen inom <b>pelare 2</b> ger utrymme för en bankspecifik bedömning. En risk kan behöva mötas med bättre kontroller, mer kapital eller båda delarna.</p>`+
      note('Följ Bank B genom tio steg. Du får pröva en kreditförlust, ett uttag av pengar och ett förslag till rekommendation. Alla siffror och händelser är påhittade.')+
      '<small>Modulen utgår från Europeiska bankmyndighetens (EBA) riktlinjer EBA/GL/2026/06. De börjar i huvudsak tillämpas den 1 januari 2027.</small>';
    choices(root,'view',['Bank A','Bank B','Båda i lågkonjunktur'],()=>{
      const amount=s.view===0?20:50;
      const buildings=Array.from({length:20},(_,i)=>{
        const office=i<amount/5;
        return `<g transform="translate(${6+43*(i%5)} ${5+37*Math.floor(i/5)})" fill="var(--ib-${office?'warm':'cool'})">
          ${office?'<path fill-rule="evenodd" d="M3 30V2h23v28h-9v-7h-5v7z M8 7v4h4V7z M17 7v4h4V7z M8 15v4h4v-4z M17 15v4h4v-4z"/>':'<path d="M0 30V14l10-6v8l10-6v7h3V3h5l2 27z"/><path d="M5 23h4m3 0h4m3 0h4" stroke="var(--paper)" stroke-width="3"/>'}</g>`;
      }).join('');
      root.querySelector('#ob-bank').innerHTML=s.view===2?
        `<div><h3>Om branschen tappar fart</h3><p>Anta att bankerna förlorar 4 % av sina hyresberoende lån och inget på övriga lån.</p></div><div>${bars([['Förlust A',.8,bn],['Förlust B',2,bn,true]],2)}Bank B förlorar <b>2,5 gånger</b> så mycket.</div>`:
        `<div>${svg(220,154,amount+' procent hyresberoende lån. Varje symbol är fem miljarder kronor.',buildings)}<div class="ob-keys"><b>Hyresberoende</b><b>Övriga</b></div></div>
        <div><div class="ib-big">${amount}<small> %</small></div><h3>av lånen beror på hyresintäkter</h3><p>Varje symbol står för fem miljarder kronor. Båda bankerna har en total kapitalrelation på 15 %.</p></div>`;
    });
  }
  function roles(root){
    root.innerHTML=intro('Bank B vill öka utlåningen till fastighetsbolag. Ledningen räknar med stabila hyror. Vem ska undersöka vad som händer om lokaler i stället blir stående tomma?')+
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
    root.innerHTML=intro('När fler lokaler står tomma kan Bank B både förlora ränteintäkter och få svårare att låna upp pengar. Utforska hur samma händelse berör de fyra delarna av ÖUP.')+
      scene('Välj en del av bedömningen',tabs('part',true)+panel)+
      note('Kreditrisk är en risk som kan leda till förluster. Kapitaltäckning handlar om bankens förmåga att bära dessa förluster. Det är två olika bedömningar.');
    const data=[
      ['M3 27h26M5 22l7-9 5 5L28 5m-8 0h8v8','Affärsmodell','Hur tjänar banken pengar?','Räcker räntemarginalen när förlusterna ökar?','Banken finansierar lånen till en viss ränta och tar ut en högre ränta av kunderna. En liten marginal kan ätas upp av kreditförluster. EBA skiljer på avkastningen de kommande tolv månaderna och strategins hållbarhet på minst tre års sikt.'],
      ['M16 3l12 5v8q0 8-12 13Q4 24 4 16V8zM10 15l4 4 8-8','Styrning och kontroll','Vem ser och hanterar risken?','Når varningen styrelsen?','En kreditchef ser hur många hyresavtal som snart löper ut. Om styrelsen bara får totalsiffror kan den missa att problemen gäller flera stora låntagare. Granska rapporter, ansvarsfördelning och protokoll.'],
      ['M3 28h26M5 24V14h5v10zm9 0V4h5v20zm9 0V9h5v15z','Kapitaltäckning','Kan banken bära förluster?','Vad händer om flera kunder samtidigt slutar betala?','Analysera hur stora förluster som kan uppstå, hur väl risken fångas av befintliga krav och hur mycket kapital banken har kvar i ett ogynnsamt scenario.'],
      ['M16 2C14 7 6 14 6 19a10 10 0 0 0 20 0c0-5-8-12-10-17zM11 19q0 5 5 5','Likviditet och finansiering','Kan banken betala i tid?','Vad händer när en stor skuld förfaller?','Bank B har lånat ut på fem år men behöver snart ersätta ett lån som finansierar utlåningen. Bedöm både tillgången till pengar på förfallodagen och möjligheten att behålla stabil finansiering över tid.']
    ];
    choices(root,'part',data.map(([d,k,t])=>icon(d)+`<span>${k}<small>${t}</small></span>`),()=>{
      const a=data[s.part];put(root,`<h3>${a[3]}</h3><p>${a[4]}</p>`);
    });
  }
  function evidence(root){
    root.innerHTML=intro('Bank B uppger att 30 % av lånen går till fastighetsbolag. FI:s genomgång visar att 50 % av lånen är beroende av hyror. Vilken siffra beskriver risken?')+
      scene('Bank B · följ upp skillnaden',tabs('evidence')+panel)+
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
    root.innerHTML=intro('Anta att en nedgång på hyresmarknaden leder till kreditförluster. Hur långt räcker bankens kapital? Ändra andelen lån som beror på hyror och hur mycket av dessa lån banken förlorar.')+
      scene('Stresstest · fiktivt och förenklat',
        rows([['Utlåning','100 mdkr'],['Kapital före förlust','12 mdkr'],['Riskvägt belopp','80 mdkr']])+
        range('share','Andel hyresberoende lån',10,80,5)+range('rate','Förlust på dessa lån',0,8,1)+reset+panel)+
      `<p><b>Så läser du bilden.</b> Den totala kapitalrelationen är kapitalbasen delad med det totala riskvägda exponeringsbeloppet. Exponeringar väger olika tungt beroende på risk. Därför är nämnaren här 80 miljarder, trots att banken lånat ut 100.</p>`+
      more('Hur räknar vi?',`<p>Före stress är kapitalrelationen 12 / 80 = 15 %. En miljard i ytterligare förlust minskar den med 1,25 procentenheter. Vi antar att hela nettoförlusten minskar kapitalet direkt och håller det riskvägda beloppet konstant. I verkligheten kan bland annat intjäning, reserveringar och riskvikter ändras.</p>`)+
      note('Reglagen visar alternativa scenarier. Det är samma bank i nästa steg, där du får jämföra utfallet med olika kapitalnivåer. Ett stresstest kan ge underlag för bedömningen men bestämmer inte i sig ett kapitalkrav.');
    sliders(root,[['share',pct],['rate',pct]],()=>{
      put(root,`<h3>Kapitalrelation efter förlust</h3>${bars([['Före',15,pct],['Efter',ratio(),pct,true]],16)}
      <div class="ib-calculation"><div><span>${bn(s.share)} × ${pct(s.rate)}</span><b>${bn(loss())} i förlust</b></div>
      <div><span>Kapital som återstår</span><b>${bn(12-loss())}</b></div>
      <div><span>${bn(12-loss())} / 80 mdkr</span><b>${pct(ratio())}</b></div></div>`);
    });
  }
  const levels=[
    ['Minimikrav','Pelare 1 är här 8 % för total kapitalbas. Det finns också minimikrav för olika slag av kapital.'],
    ['Pelare 2-krav','Ett särskilt kapitalbaskrav (P2R) är bindande. Här antar vi att FI har beslutat om 2 procentenheter för risker som inte täcks tillräckligt av minimikravet. Totalt ÖUP-kapitalkrav (TSCR) blir 8 + 2 = 10 %.'],
    ['Buffertar','Det kombinerade buffertkravet består av flera kapitalbuffertar och ska täckas med kärnprimärkapital. Här antar vi 4 procentenheter. Det samlade kapitalkravet (OCR) blir 10 + 4 = 14 %. Underskridande kan bl.a. begränsa utdelningar.'],
    ['Vägledning','Pelare 2-vägledningen (P2G) uttrycker FI:s förväntan på ytterligare kapital för att möta påfrestningar. Här ger 1 procentenhet en nivå på 15 %. Ett underskridande är i sig ingen överträdelse av P2R. Det kan motivera dialog och en reviderad kapitalplan. Upprepade avvikelser kan få betydelse för ett särskilt kapitalbaskrav.']
  ];
  function stack(root){
    const r=ratio();
    const verdict=r<8?"Även minimikravet på 8 % underskrids.":r<10?'Under det totala ÖUP-kapitalkravet (TSCR).':r<14?'Det totala ÖUP-kapitalkravet (TSCR) är uppfyllt men kapitalet räcker inte till hela buffertkravet.':r<15?'Det samlade kapitalkravet är uppfyllt men banken når inte vägledningsnivån.':'Banken når även vägledningsnivån.';
    const art=[['Pelare 1',8,8],['P2R',2,10],['Buffertar',4,14],['P2G',1,15]].map(([k,v,end],i)=>{
      const y=212-12*end,h=12*v;
      return `<rect x="14" y="${y}" width="78" height="${h-1}" fill="${i===3?'none':'var(--ib-cool)'}" opacity="${[1,.76,.53,1][i]}" stroke="var(--ib-cool)" stroke-dasharray="${i===3?'4 3':'none'}"/>
      <path d="M92 ${y}h12" stroke="currentColor"/><text x="109" y="${y+4}" font-weight="650">${pct(end)}</text>`;
    }).join('');
    root.innerHTML=intro('Bank B hade en total kapitalrelation på 15 % före stress. Det spelar roll vilken nivå den passerar när kapitalet minskar. Välj ett lager för att se varför.')+
      scene('Riskbaserade kapitalnivåer · räkneexempel',
      `<div class="ib-twin">${svg(328,238,'Nivåer på 8, 10, 14 och 15 procent. Stressutfall '+pct(r),art+
        `<rect x="220" y="${212-r*12}" width="78" height="${r*12}" fill="var(--ib-warm)" rx="2"/>
        <text x="259" y="${205-r*12}" font-weight="700" text-anchor="middle">${pct(r)}</text>
        <path stroke="currentColor" d="M8 212h300"/><text x="53" y="231" text-anchor="middle">Nivåer</text><text x="259" y="231" text-anchor="middle">Efter stress</text>`)}
      <div><h3>${pct(r)} efter stress</h3><p>${verdict}</p>${goto('kapital','Ändra förlusten')}</div></div>`+
      tabs('layer')+panel)+
      note('Här jämför vi ett hypotetiskt utfall med dagens nivåer. Banken har fortfarande 15 % i utgångsläget. Det simulerade utfallet innebär alltså inte att ett krav faktiskt har underskridits.')+
      more('Vilka förenklingar gör vi?',`<p>Endast den riskbaserade beräkningen visas. Allt kapital antas vara kärnprimärkapital, det kapital som först bär förluster. Bruttosoliditet prövas separat. P2R, buffertar och P2G är antagna nivåer. Övningen beräknar inte hur FI fastställer dem.</p>`);
    choices(root,'layer',['8 % minimikrav','+ 2 % P2R','+ 4 % buffertar','+ 1 % P2G'],()=>{
      put(root,`<h3>${levels[s.layer][0]}</h3><p>${levels[s.layer][1]}</p>`);
    });
  }
  function liquidity(root){
    root.innerHTML=intro('Nu är det måndag. En stor insättare vill ta ut pengar i dag. Banken får tillbaka ett lån på fyra miljarder på tisdag. Kan banken betala i tid?')+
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
    root.innerHTML=intro('Anta att hälften av utlåningen är beroende av hyror. I två versioner av fallet är lånen identiska. Det som skiljer dem åt är hur banken styr risken.')+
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
    root.innerHTML=intro('FI har nu kontrollerat att styrelsen saknar en samlad bild av hyresberoendet. Målet är att styrelsen ska kunna upptäcka och hantera koncentrationen i tid. Hur kan FI gå vidare?')+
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
  function test(root){
    const tasks=[
      ['Vad visar skillnaden mellan 30 och 50 %?',[
        ['En risk kan vara större än vad branschrapporten visar.','Flera låntagare kan ha samma inkomstkälla trots olika branschkoder.'],
        ['En överträdelse är bevisad.','Först behöver man identifiera skyldigheten och bedöma vad banken faktiskt har gjort.']
      ],0,'underlag'],
      ['Anta att TSCR är 10 %, buffertkravet 4 procentenheter och P2G 1 procentenhet. Banken har 14,5 % i kärnprimärkapital. Vilken nivå når den inte?',[
        ['Det totala ÖUP-kapitalkravet','14,5 % är högre än 10 %. Lägg först till buffertarna och jämför sedan med vägledningen.'],
        ['Det samlade kapitalkravet','10 + 4 = 14 %. Vägledningen ligger ovanpå detta.'],
        ['Nivån inklusive vägledning','14,5 % täcker 14 % men understiger 15 %. Underskridandet bör följas upp.']
      ],2,'krav'],
      ['Banken kan bära förluster men saknar pengar i dag. Vad behöver du först veta?',[
        ['Vilket samlat ÖUP-betyg fick banken i fjol?','Ett tidigare betyg visar inte vilka betalningar som kan göras i dag.'],
        ['Vilka tillgångar kan banken omsätta före förfallotiden?','En tillgång är bara till hjälp i dag om banken kan få fram pengarna i tid.']
      ],1,'likviditet'],
      ['Måste FI alltid lämna en rekommendation före ett bindande krav?',[
        ['Ja, eftersom rekommendationer står före bindande krav i uppräkningen.','Punktens inledning anger uttryckligen att åtgärderna inte behöver följa en strikt ordning.'],
        ['Nej, FI måste pröva vilken åtgärd reglerna medger eller kräver.','EBA beskriver flera möjliga åtgärder. Rättsliga förutsättningar och omständigheterna i fallet avgör valet.']
      ],1,'atgarder']
    ];
    root.innerHTML=intro('Pröva bedömningen av Bank B. Du kan ändra dina svar och gå tillbaka till det avsnitt som förklarar varje fråga.')+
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
    ['start','Varför ÖUP?','Vad säger kapitalet om en banks risker?',opening,[1,10,11,13,14,37,443],['crr','law']],
    ['roller','Vem gör vad?','Vem prövar bankens antaganden?',roles,[8,9,14,19,25,43,'tab1',445],['bank']],
    ['delar','Fyra delar','Hur påverkar tomma lokaler banken?',parts,[37,57,74,153,292,372,384,443],[]],
    ['underlag','Från signal till fynd','Varför visar rapporterna olika siffror?',evidence,[14,20,51,53,56,153],['bank']],
    ['kapital','Kapital under stress','Vad händer när lån ger förluster?',capital,[35,292,297,340,342],['crr']],
    ['krav','Krav och vägledning','Vilken kapitalnivå passerar banken?',stack,[298,332,333,'tab14',337,342,448,449,451,452],['crr','law','buffer','fi']],
    ['likviditet','Likviditet','Kan banken vänta till i morgon?',liquidity,[372,374,380,384,391],['liq']],
    ['betyg','Samlad bedömning','Hur bedömer FI bankens bärkraft?',rating,[15,30,31,34,37,38,39,443,444,445],[]],
    ['atgarder','Åtgärder och uppföljning','Vad behöver banken ändra?',measures,[20,21,22,23,24,25,27,447,448],['bank','law','liq','enforce']],
    ['test','Kunskapstest','Fyra frågor om Bank B',test,[22,53,153,333,337,372,451],['law','enforce']]
  ].map(([key,label,title,render,points,rules])=>({key,label,title,render,points,rules}));
  const riks='https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/';
  const lbf='https://data.riksdagen.se/dokument/sfs-2004-297.html';
  const tl=riks+'lag-2014968-om-sarskild-tillsyn-over_sfs-2014-968/';
  const refs={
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
      <p>Egen pedagogisk framställning, kontrollerad den 12 december 2026. Bankerna, räkneexemplen och förslagen till formuleringar är fiktiva. De beskriver inte FI:s interna arbetssätt.</p>
      <b>Rättslig ram</b><ul>${['swe','crd',...step.rules.filter(k=>k!=='fi')].map(k=>`<li>${external(k)}</li>`).join('')}</ul>
      ${step.rules.includes('fi')?`<p><b>Myndighetsinformation</b> · ${external('fi')}</p>`:''}
      <b>EBA:s riktlinjer · EBA/GL/2026/06</b>
      <p>Svensk rättad version (SV COR) och engelsk slutrapport av den 26 juni 2026. Se ${link('#sv-intro','riktlinjernas status')}. Huvuddatum är 1 januari 2027, då bland annat EBA/GL/2022/03 upphävs. Avdelning 12 gäller från 11 januari 2027 och vissa delar om riktade ekonomiska sanktioner från 10 juli 2027. Se ${link('#sv-p10','punkt 10')} och ${link('#sv-p11','punkt 11')}.</p>
      <small>SV och EN öppnar motsvarande punkter i läsaren. Numreringen skiljer sig i delar av texten. Alla länkar öppnas i ny flik. Externa källor kräver internet.</small><ul>${points}</ul></div>`);
  }
  window.oupBook.add({number:1,key:'1',title:'Så fungerar ÖUP',steps,sources});
})();
