'use strict';
const $=s=>document.querySelector(s), A=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const optsKey='oup-reader:v1:settings', workKey='oup-reader:v1:work', root=document.documentElement;
const fromStore=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
let prefs={theme:'light',font:'serif',size:'normal',hover:true,defs:true,...fromStore(optsKey,{})},work=fromStore(workKey,{});
let DATA, IDX={}, DEF={}, groups=[], mode='compare', flipped=false, free=false, popTimer, toastTimer, selected='sv-t1', latestPreview=null;

const langName={sv:'Svenska',en:'Engelska'};
const labels={sv:'Punkt',en:'Paragraph'};
const source=(l,r)=>DATA[l].pdf+(r?'#page='+r.page:'');
const doclink=(l,id)=>'#'+l+'-'+id;
const status=(t)=>{clearTimeout(toastTimer);$('#toast').textContent=t;$('#toast').hidden=false;toastTimer=setTimeout(()=>$('#toast').hidden=true,2400)};
function applyPrefs(){
 root.dataset.theme=['light','dark','contrast'].includes(prefs.theme)?prefs.theme:'light';
 root.dataset.font=prefs.font==='serif'?'serif':'sans';
 root.style.setProperty('--reading-font',({small:'.95rem',large:'1.18rem',xl:'1.33rem'})[prefs.size]||'var(--normal-size)');
}
applyPrefs();
function label(l,r){
 if(!r)return '';
 if(r.kind==='point')return labels[l]+' '+r.n+(l==='sv'&&r.n===73?(r.id==='p73-2'?' (avd. 5)':' (avd. 4)'):'');
 return r.title.replace(/^\d+\. (?=(?:Title|Avdelning) )/,'');
}
function reference(l,r,sub=''){
 const section=l==='sv'&&r.n===73?', '+(r.id==='p73'?'avd. 4':'avd. 5'):'';
 return 'EBA/GL/2026/06, '+(r.kind==='point'?(l==='sv'?'punkt ':'paragraph ')+r.n+(sub?' '+subLabel(l,r,sub):'')+section:label(l,r)+(sub?' · '+sub:''))+', '+l.toUpperCase();
}
function updateButtons(){
 A('[data-mode]',document.body).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 $('#swap').hidden=mode!=='compare';$('#independent').hidden=mode!=='compare';
 $('#independent').setAttribute('aria-pressed',String(free));$('#independent').textContent=free?'Koppla ihop':'Frikoppla';
}
function go(l,id,{historyMode='push',scroll=true}={}){
 const [r,sub]=route(l,id);if(!r)return;
 if(mode!=='compare'&&mode!==l){mode=l;draw()}
 if(historyMode)history[historyMode+'State'](null,'',doclink(l,id));
 selected=l+'-'+id;
 const el=document.getElementById(selected);follow(l,id);
 if(!el)return;
 A('.flash').forEach(e=>e.classList.remove('flash'));el.classList.add('flash');
 if(scroll){
   const scrollOn=()=>{
    if(!el.isConnected||selected!==l+'-'+id)return;
    const track=el.closest('.track');
    if(track){
      const pin=$('#paneheads'),gap=pin.getBoundingClientRect().bottom+2;
      if(Math.abs(track.getBoundingClientRect().top-gap)>1)window.scrollBy(0,track.getBoundingClientRect().top-gap);
      track.scrollTop+=el.getBoundingClientRect().top-track.getBoundingClientRect().top-9;
    }else{
      const head=$('#dock').getBoundingClientRect(),nav=$('.top').offsetHeight;
      window.scrollBy(0,el.getBoundingClientRect().top-nav-head.height-12)
    }
   };
   scrollOn();requestAnimationFrame(()=>requestAnimationFrame(scrollOn));
 }
 if($('#sidebar').hidden===false && innerWidth<=900)toggleToc(false);
}
function defaultTarget(){return parts(selected)}
function toggleToc(on){$('#sidebar').hidden=!on;$('#contents').setAttribute('aria-expanded',on)}
function normalized(q){return q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function singleTokens(raw,l,r){
 const t=String(raw),out=[];let last=0;
 const pat=/(⟦(\d{1,2})⟧)|(\b(?:punkt(?:en|erna|er)?|paragraphs?|p\.)\s+(\d+)\b(?:\s*\(([a-z])\)|\s+([a-hj-z])(?=[,.;:)\s]|$))?)|(\b(?:tabell(?:en|er)?|tables?|figur(?:er)?|figures?|diagram|bilaga|annex|avdelning|title|avsnitt|section)\s+(\d+(?:\.\d+)*|IV|III|II|I|V)\b)/gi;
 for(const m of t.matchAll(pat)){
  out.push(esc(t.slice(last,m.index)));last=m.index+m[0].length;
  let id='', note=m[2];
  if(note){const fn=DATA[l].footnotes[note];out.push(fn?'<sup><a href="'+esc(source(l,fn))+'" data-foot="'+note+'" data-lang="'+l+'" aria-label="Fotnot '+note+'">'+note+'</a></sup>':'<sup>'+note+'</sup>');continue}
  if(m[4]){
    id='p'+m[4];if(l==='sv'&&m[4]==='73'&&r.section==='t5')id='p73-2';
    const sub=m[5]||m[6];if(sub&&sub!=='i')id+='-'+sub.toLowerCase();
  }else if(m[8]){
    const p=m[7].toLowerCase(),n=m[8].toLowerCase();
    id=/^(tabell|table)/.test(p)?'tab'+n:/^(figur|figu|diagram)/.test(p)?'fig'+n:/^(bilaga|annex)/.test(p)?'a'+n:/^(avdelning|title)/.test(p)?'t'+n:'s'+n.replaceAll('.','-');
  }
  if(uncertain[l][r.id]?.includes(id.split('-')[0]))id='';
  if(r.id==='p363'&&id==='s8-6')id='';
  out.push(id&&route(l,id)[0]?'<a href="'+doclink(l,id)+'" data-ref="'+esc(l+'-'+id)+'">'+esc(m[0])+'</a>':esc(m[0]));
 }
 out.push(esc(t.slice(last)));
 return out.join('');
}
function cell(l,r){
 if(!r)return '<section class="cell missing" lang="'+l+'">Ingen direkt motsvarighet i den andra språkversionen.</section>';
 const key=l+'-'+r.id,p=IDX[l==='sv'?'en':'sv'].get(r.pair);
 const delta=r.kind==='point'&&p&&(p.n!==r.n||(r.n===73&&l==='sv'))?'<span class="delta">Motsvarar '+esc(label(l==='sv'?'en':'sv',p))+'</span>':'';
 const title=esc(label(l,r)),heading=r.id.startsWith('tab')?definitionLinks(title,l,r):title;
 const main=['heading','title','annex','special','visual'].includes(r.kind)?'<'+(r.kind==='title'?'h2':'h3')+'>'+heading+'</'+(r.kind==='title'?'h2':'h3')+'>':'<span class="entry-label">'+esc(label(l,r))+'</span>';
 const toolbar='<div class="tools"><button data-act="cite" data-key="'+key+'">Citat</button><button data-act="copy"  data-key="'+key+'" title="Kopiera hänvisning och direktlänk">Kopiera</button><button data-act="pin" data-key="'+key+'" '+(work[key]?.pinned?'class="current-pin"':'')+' aria-pressed="'+Boolean(work[key]?.pinned)+'">'+(work[key]?.pinned?'Fäst':'Fäst')+'</button><button data-act="note" data-key="'+key+'">'+(work[key]?.note?'Anteckning •':'Anteckna')+'</button><a title="Öppna originalets sida '+r.page+'" href="'+esc(source(l,r))+'" target="_blank" rel="noopener">PDF</a></div>';
 return '<section class="cell" lang="'+l+'" id="'+key+'"><div class="entry-head">'+main+toolbar+'</div>'+delta+contents(l,r)+'</section>';
}
function pane(l){
 const n=l==='sv'?'Sök text på svenska':'Sök text på engelska';
 return '<section class="panehead" data-pane="'+l+'"><div class="pane-label"><b>'+langName[l]+'</b><a href="'+esc(source(l))+'" target="_blank" rel="noopener">EBA:s original (PDF)</a></div><div class="searches"><label>Punktsök<input type="search" data-type="point" aria-controls="results-'+l+'" placeholder="'+(l==='sv'?'t.ex. 22 b, avsnitt 9.3':'t.ex. 21 b, section 9.3')+'"></label><label>Fritext<input type="search" data-type="full" aria-controls="results-'+l+'" placeholder="'+n+'"></label></div><div class="matchbar"><select data-filter aria-label="Filtrera fritext"><option value="">All text</option><option value="point">Punkter</option><option value="visual">Tabeller och figurer</option><option value="annex">Bilagor</option><option value="heading">Rubriker</option></select><button data-step="-1" aria-label="Föregående träff">↑</button><button data-step="1" aria-label="Nästa träff">↓</button><output></output></div><div class="results" id="results-'+l+'" hidden></div></section>'
}
function draw(){
 root.dataset.mode=mode;root.dataset.independent=String(mode==='compare'&&free);
 const langs=mode==='compare'?(flipped?['en','sv']:['sv','en']):[mode];
 $('#paneheads').innerHTML=langs.map(pane).join('');
 if(mode==='compare'&&free)$('#text').innerHTML=langs.map(l=>'<div class="track" tabindex="0" aria-label="'+langName[l]+'">'+DATA[l].records.map(r=>cell(l,r)).join('')+'</div>').join('');
 else {
  const rows=mode==='compare'?groups:DATA[mode].records.map(r=>({[mode]:r}));
  $('#text').innerHTML=rows.map(g=>'<div class="row r-'+(g.sv||g.en).kind+'">'+langs.map(l=>cell(l,g[l])).join('')+'</div>').join('');
 }
 updateButtons();drawToc();
}
function drawToc(){
 const l=mode==='en'?'en':'sv',q=normalized($('#tocfilter').value.trim()),items=DATA[l].records;
 const chapters=items.filter(r=>['title','special','annex'].includes(r.kind));
 $('#toc').innerHTML=chapters.map(h=>{
  const sub=items.filter(r=>r.section===h.section&&r.kind==='heading'&&normalized(label(l,r)).includes(q));
  if(q&&!sub.length&&!normalized(label(l,h)).includes(q))return '';
  const a=r=>'<a class="'+(r===h?'':'sub')+'" href="'+doclink(l,r.id)+'">'+esc(label(l,r))+'</a>';
  return sub.length?'<details '+(q?'open':'')+'><summary>'+esc(label(l,h))+'</summary>'+a(h)+sub.map(a).join('')+'</details>':a(h)
 }).join('');
}
function makeGroups(){
 const ix=new Map(DATA.en.records.map((r,i)=>[r.id,i]));let j=0;
 for(const sv of DATA.sv.records){
  const at=ix.get(sv.pair);
  if(at===undefined||at<j){groups.push({sv});continue}
  for(;j<at;j++)if(!DATA.en.records[j].pair)groups.push({en:DATA.en.records[j]});
  groups.push({sv,en:DATA.en.records[j++]});
 }
 for(;j<DATA.en.records.length;j++)if(!DATA.en.records[j].pair)groups.push({en:DATA.en.records[j]});
 const seen=new Set(groups.flatMap(g=>g.en?[g.en.id]:[]));
 for(const en of DATA.en.records)if(!seen.has(en.id)){const next=groups.findIndex(g=>g.en&&ix.get(g.en.id)>ix.get(en.id));groups.splice(next<0?groups.length:next,0,{en})}
}
function offlineDownload(v,type,name){const url=URL.createObjectURL(new Blob([v],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1200)}
function updateWork(k,patch){
 const before={...work[k]};const after={...before,...patch};
 if(!after.note&&!after.pinned)delete work[k];else work[k]=after;
 if(!save(workKey,work)){if(Object.keys(before).length)work[k]=before;else delete work[k];status('Webbläsaren kunde inte spara lokalt.');return false}
 for(const b of A('button[data-key="'+CSS.escape(k)+'"]')){
   if(b.dataset.act==='pin'){b.classList.toggle('current-pin',!!after.pinned);b.setAttribute('aria-pressed',Boolean(after.pinned))}
   if(b.dataset.act==='note')b.textContent=after.note?'Anteckning •':'Anteckna';
 }
 $('#notes').textContent='Fästa & anteckningar'+(Object.keys(work).length?' ('+Object.keys(work).length+')':'');
 return true;
}
const dlg=$('#dialog');
function dialog(title,html){$('#dlg-title').textContent=title;$('#dlg-body').innerHTML=html;if(!dlg.open)dlg.showModal()}
$('#dlg-close').onclick=()=>dlg.close();
const parts=k=>[k.slice(0,2),k.slice(3)];
function noteEdit(k){
 const [l,id]=parts(k),[r]=route(l,id);
 dialog('Anteckning · '+label(l,r),'<p>Anteckningen sparas bara i den här webbläsaren.</p><form id="note-form"><textarea aria-label="Anteckning" maxlength="16000">'+esc(work[k]?.note)+'</textarea><p><button type="submit">Spara</button></p></form>');
 $('#note-form').onsubmit=e=>{e.preventDefault();if(updateWork(k,{note:$('#note-form textarea').value.trim()})){dlg.close();status('Anteckningen sparades.')}};
}
function validWork(){return Object.entries(work).filter(([k,v])=>['sv','en'].includes(k.slice(0,2))&&route(...parts(k))[0]&&v&&(v.note||v.pinned))}
function showWork(){
 const rows=validWork();
 dialog('Fästa bestämmelser och anteckningar','<p>Det du sparar här delas inte via länken.</p><p><button id="word">Exportera till Word</button> <button id="backup">Spara säkerhetskopia</button> <button id="restore">Läs in säkerhetskopia</button><input id="restore-file" type="file" accept=".json,application/json" hidden></p>'+
 (rows.length?rows.map(([k,v])=>{const [l,id]=parts(k),[r]=route(l,id);return '<article><a href="#'+esc(k)+'"><b>'+esc(label(l,r))+' · '+l.toUpperCase()+'</b></a>'+ (v.note?'<p>'+esc(v.note)+'</p>':'')+'<button data-act="note" data-key="'+esc(k)+'">Redigera</button> '+(v.pinned?'<button data-act="unpin" data-key="'+esc(k)+'">Lossa</button>':'')+'</article>'}).join(''):'<p>Du har ännu inte fäst eller antecknat något.</p>'));
 $('#word').onclick=()=>offlineDownload('<!doctype html><meta charset="utf-8"><h1>ÖUP · Fästa bestämmelser och anteckningar</h1>'+rows.map(([k,v])=>{const [l,id]=parts(k),[r]=route(l,id);return '<h2>'+esc(reference(l,r))+'</h2><p>'+esc(quote(k).body).replaceAll('\n','<br>')+'</p><p><strong>Egen anteckning</strong></p><p>'+esc(v.note||'').replaceAll('\n','<br>')+'</p><p><a href="'+esc(source(l,r))+'">EBA:s original</a></p>'}).join(''),'application/msword','OUP-anteckningar.doc');
 $('#backup').onclick=()=>offlineDownload(JSON.stringify({version:1,source:'EBA/GL/2026/06',edition,items:work},null,2),'application/json','OUP-sakerhetskopia.json');
 $('#restore').onclick=()=>$('#restore-file').click();
 $('#restore-file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try {
   if(file.size>5000000)throw Error();
   const data=JSON.parse(await file.text());if(data.version!==1||(data.source&&data.source!=='EBA/GL/2026/06')||(data.edition&&data.edition!==edition)||!data.items||Array.isArray(data.items)||typeof data.items!=='object')throw Error();
   const merged={...work};
   for(const [k,v] of Object.entries(data.items)){
    if(!/^(sv|en)-[a-z0-9-]+$/.test(k)||!route(...parts(k))[0]||!v||typeof v!=='object')throw Error();
    const note=v.note??'';
    const old=work[k]?.note||'';
    if(typeof note!=='string'||note.length>16000||old&&note&&old!==note){
      status('Konflikt eller för lång anteckning. Inget har ändrats.');return
    }
    if(note||v.pinned===true)merged[k]={pinned:work[k]?.pinned||v.pinned===true,note:old||note};
   }
   if(!save(workKey,merged))throw Error();
   work=merged;draw();go(...defaultTarget(),{historyMode:null});
   showWork();status('Säkerhetskopian lästes in.');
  }catch{status('Kunde inte läsa säkerhetskopian.')}
 }
}
function copyText(t){if(navigator.clipboard)return navigator.clipboard.writeText(t);const el=document.createElement('textarea');el.value=t;document.body.appendChild(el);el.select();const ok=document.execCommand('copy');el.remove();return ok?Promise.resolve():Promise.reject()}
function copyRef(k){
 const [l,id]=parts(k),[r,sub]=route(l,id);
 const url=canonical(l,r,sub);
 const value=reference(l,r,sub)+' · '+edition+'\n'+[...new Set([url,sourcePage(l,r,sub)])].join('\n');
 copyText(value).then(()=>status('Hänvisningen kopierades.'),()=>dialog('Kopiera hänvisning','<textarea readonly>'+esc(value)+'</textarea>'));
}
function closePreview(){clearTimeout(popTimer);$('#preview').hidden=true;latestPreview=null}
function preview(a){
 clearTimeout(popTimer);
 // En länk i själva rutan byter innehåll men behåller läge och utgångspunkt.
 const nested=$('#preview').contains(a),focused=nested&&a===document.activeElement;
 if(!nested)latestPreview=a;
 let title,body,html,state='',more='',l=a.dataset.lang;
 if(a.dataset.law)({title,state,body,more}=externalPreview(a.dataset.law,l));
 if(a.dataset.foot){const n=a.dataset.foot;title='Fotnot '+n;body=DATA[l].footnotes[n]?.text;if(body)html=linkEU(body,l,'fn'+n,s=>singleTokens(plain(s),l,{id:'fn'+n}));more='<a href="'+esc(a.href)+'" target="_blank" rel="noopener">Visa PDF</a>'}
 if(a.dataset.def){
   const d=DEF[l].defs[Number(a.dataset.def)];
   title=d.term;body='EBA/GL/2026/06 · punkt 9 · '+l.toUpperCase()+' · s. '+d.page+'\n'+d.text;
   more='<a href="'+doclink(l,d.id)+'">Gå till definitionen</a> <button data-beside="'+l+'-'+d.id+'">Visa intill</button> <a href="'+esc(source(l,d))+'" target="_blank" rel="noopener">PDF</a>'
 }
 if(a.dataset.ref){const [lang,id]=parts(a.dataset.ref),[r,sub]=route(lang,id);if(!r)return;title=reference(lang,r,sub);body=plain(units[lang].get(id).text)||label(lang,r);more='<a href="#'+esc(a.dataset.ref)+'">Gå till texten</a> <button data-beside="'+esc(a.dataset.ref)+'">Visa intill</button> <button data-act="pin" data-key="'+esc(lang+'-'+r.id)+'">Fäst</button>'}
 if(a.dataset.range){
   const targets=a.dataset.range.split(' '),items=targets.map(k=>route(...parts(k))[0]);
   title=a.textContent;
   body=items.map((r,i)=>label(targets[i].slice(0,2),r)).join('\n');
   more=targets.map((k,i)=>'<a href="#'+k+'">'+esc(items[i].id.slice(1))+'</a>').join(' ')+more;
 }
 if(!body)return;
 const box=$('#preview');box.innerHTML='<b>'+esc(title)+'</b>'+(state?'<small>'+esc(state)+'</small>':'')+(a.dataset.note?'<p class="conversion">Läsanmärkning · '+esc(a.dataset.note)+'</p>':'')+
  '<p'+(a.dataset.law?' lang="'+l+'"':'')+'>'+(html||esc(plain(body)))+'</p><div>'+more+'<button data-act="dismiss">Stäng</button></div>';
 box.scrollTop=0;box.hidden=false;
 if(nested){if(focused)$('#preview a,#preview button').focus();return}
 const p=a.getBoundingClientRect(),x=Math.max(8,Math.min(p.left,innerWidth-box.offsetWidth-8)),below=p.bottom+8;
 box.style.left=x+'px';box.style.top=Math.max(8,below+box.offsetHeight<=innerHeight-8?below:p.top-box.offsetHeight-8)+'px';
}
function about(){
 dialog('Om riktlinjerna','<p><strong>EBA/GL/2026/06</strong> · EBA:s riktlinjer om gemensamma förfaranden och metoder för översyns- och utvärderingsprocessen och stresstester för tillsynsändamål.</p>'+
  '<p>Huvuddatum är <strong>1 januari 2027</strong>. Avdelning 12 tillämpas från 11 januari 2027. De delar som anges i punkt 10 om risker kopplade till riktade ekonomiska sanktioner börjar tillämpas den 10 juli 2027.</p>'+
  '<p>Sök ”termer” i punktsökningen för hela listan eller ange en term som P2R-LR för att öppna definitionen i punkt 9. Länkarna gäller riktlinjernas egna definitioner i denna utgåva. Ytterligare termer kan ha den betydelse som följer av <a href="#sv-p9">de rättsakter som punkt 9 hänvisar till</a>.</p>'+
 '<ul><li><a href="'+esc(source('sv'))+'" target="_blank" rel="noopener">Svensk rättad språkversion (SV COR)</a></li><li><a href="'+esc(source('en'))+'" target="_blank" rel="noopener">Engelsk slutrapport (riktlinjerna börjar på s. 23)</a></li></ul>'+
 '<p>Från avdelning 2 till slutet av avdelning 4 ligger de numrerade svenska punkterna ett steg före de engelska. Den svenska utgåvan har två punkter med nummer 73. Läsaren behåller båda numren och jämför innehåll, inte bara nummer. I avdelning 5 sammanfaller numreringen igen.</p>'+
 '<p>HTML-texten är ett läshjälpmedel. PDF-länken vid varje punkt visar sidan i källan. Kontrollera alltid tabeller, matematik och citerad lydelse mot EBA:s original. Figurer visar respektive originalsida.</p>'+
 '<p>Kortkommandon: <kbd>/</kbd> öppnar punktsökningen och <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> fritextsökningen. Peka på en länk för förhandsvisning. På pekskärm: tryck på en länk i texten för att förhandsvisa den.</p>');
}
function settings(){
 dialog('Inställningar','<label>Tema<select data-pref="theme"><option value="light">Ljust</option><option value="dark">Mörkt</option><option value="contrast">Hög kontrast</option></select></label>'+
 '<label>Textstorlek<select data-pref="size"><option value="small">Mindre</option><option value="normal">Normal</option><option value="large">Större</option><option value="xl">Störst</option></select></label>'+
 '<label>Typsnitt<select data-pref="font"><option value="sans">Sans serif</option><option value="serif">Serif</option></select></label>'+
 '<label>Förhandsvisa vid hovring<input type="checkbox" data-pref="hover"></label><label>Länka definierade begrepp<input type="checkbox" data-pref="defs"></label>');
 for(const x of A('[data-pref]')){
  const k=x.dataset.pref;if(x.type==='checkbox')x.checked=prefs[k];else x.value=prefs[k];
  x.onchange=()=>{prefs[k]=x.type==='checkbox'?x.checked:x.value;save(optsKey,prefs);applyPrefs();if(k==='defs'){const [l,id]=defaultTarget();draw();go(l,id,{historyMode:null})}}
 }
}
function attach(){
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(b?.dataset.mode){
    const [l,id]=defaultTarget(),[r,sub]=route(l,id);mode=b.dataset.mode;draw();
    const target=mode==='compare'?l:mode;
    if(r){const k=target===l?r.id:r.pair;const subid=k+(sub?'-'+sub:'');if(k&&route(target,subid)[0])go(target,subid,{historyMode:'replace'});else{mode='compare';draw();go(l,id,{historyMode:null});status('Ingen motsvarande rubrik eller del på det andra språket.')}}
    return
  }
  if(b?.dataset.act){
   const {act,key}=b.dataset;
   if(act==='pin'||act==='unpin'){if(updateWork(key,{pinned:act==='pin'?!work[key]?.pinned:false}))status(work[key]?.pinned?'Bestämmelsen fästes.':'Bestämmelsen lossades.');if(dlg.open)showWork()}
   if(act==='copy')copyRef(selected.startsWith(key+'-')&&route(...parts(selected))[0]?.id===key.slice(3)?selected:key);
   if(act==='note')noteEdit(key);
   if(act==='dismiss')closePreview();
   return
  }
  const a=e.target.closest('a');
  if(a?.matches('[data-foot],[data-def],[data-ref],[data-law]')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&matchMedia('(hover:none)').matches){e.preventDefault();preview(a);return}
  if(a?.getAttribute('href')?.match(/^#(?:sv|en)-/)&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
   e.preventDefault();if(dlg.open)dlg.close();closePreview();A('.results').forEach(x=>x.hidden=true);
   go(...parts(a.getAttribute('href').slice(1)));return
  }
  if(!e.target.closest('.panehead'))A('.results').forEach(x=>x.hidden=true);
  if(!e.target.closest('#preview,[data-foot],[data-def],[data-ref],[data-law]'))closePreview()
 });
 document.addEventListener('input',e=>{if(e.target.matches('[data-type]'))runSearch(e.target)});
 document.addEventListener('keydown',e=>{
  if(e.target.matches('[data-type]')&&e.key==='Enter'){
    const a=e.target.closest('.panehead').querySelector('.results a');if(a){e.preventDefault();a.click();e.target.blur()}
  }
  if(e.target.matches('[data-type]')&&e.key==='ArrowDown'){const a=e.target.closest('.panehead').querySelector('.results:not([hidden]) a');if(a){e.preventDefault();a.focus()}}
  if(e.key==='Escape'){A('.results').forEach(x=>x.hidden=true);closePreview()}
  if(!e.target.matches('input,textarea,select')&&!dlg.open&&e.key==='/'){e.preventDefault();$('#paneheads [data-type=point]')?.focus()}
  if(!dlg.open&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#paneheads [data-type=full]')?.focus()}
 });
 document.addEventListener('pointerover',e=>{if(e.pointerType==='touch'||!prefs.hover)return;const a=e.target.closest('[data-foot],[data-def],[data-ref],[data-law]');if(!a)return;clearTimeout(popTimer);popTimer=setTimeout(()=>preview(a),220)});
 document.addEventListener('pointerout',e=>{if(e.pointerType==='touch'||!e.target.closest('[data-foot],[data-def],[data-ref],[data-law],#preview'))return;if(e.relatedTarget?.closest?.('#preview')||$('#preview').contains(document.activeElement))return;clearTimeout(popTimer);popTimer=setTimeout(closePreview,260)});
 // Körs före lyssnaren på dokumentet, så att en länk i rutan får sin egen fördröjning.
 $('#preview').addEventListener('pointerover',()=>clearTimeout(popTimer));
 $('#swap').onclick=()=>{
   const [l,id]=defaultTarget(),offsets=A('.track').map(t=>[t.getAttribute('aria-label'),t.scrollTop]);
   flipped=!flipped;draw();
   if(!offsets.length)go(l,id,{historyMode:null});
   else{
     for(const [lang,pos] of offsets)document.querySelector('.track[aria-label="'+lang+'"]').scrollTop=pos;
     go(l,id,{historyMode:null,scroll:false})
   }
 };
 $('#independent').onclick=()=>{
   const [l,id]=defaultTarget(),[r]=route(l,id);free=!free;draw();
   go(l,id,{historyMode:null});
   if(free&&r?.pair){
     const other=l==='sv'?'en':'sv',el=document.getElementById(other+'-'+r.pair),track=el?.closest('.track');
     if(track)track.scrollTop+=el.getBoundingClientRect().top-track.getBoundingClientRect().top-9;
   }
 };
 $('#about').onclick=about;$('#settings').onclick=settings;$('#notes').onclick=showWork;$('#contents').onclick=()=>toggleToc($('#sidebar').hidden);
 $('#tocfilter').oninput=drawToc;
 addEventListener('hashchange',openAddress);
 const observer=new ResizeObserver(()=>{root.style.setProperty('--nav',$('.top').offsetHeight+'px');root.style.setProperty('--head',$('#dock').offsetHeight+'px')});
 observer.observe($('.top'));observer.observe($('#dock'));
}
