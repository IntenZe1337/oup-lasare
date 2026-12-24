// Använd samma källutdrag i fristående läsning och jämförelse.
let sideKey='',sideTrigger,searchLang='sv';
const historyKey='oup-reader:2026-06-26:history';
function follow(l,id){
 const r=units[l].get(id)?.r;
 if(!r)return;
 const key=l+'-'+id;
 const items=fromStore(historyKey,[]);
 if(Array.isArray(items))save(historyKey,[key,...items.filter(x=>x!==key)].slice(0,40));
 const tocLang=mode==='en'?'en':'sv';
 const target=l===tocLang?r:IDX[tocLang].get(r.pair);
 if(!target)return;
 const prev=$('#toc [aria-current]');prev?.removeAttribute('aria-current');
 const head=DATA[tocLang].records.slice(0,DATA[tocLang].records.indexOf(target)+1).reverse().find(x=>['heading','title','annex','special'].includes(x.kind));
 const a=head&&document.querySelector('#toc [href="#'+tocLang+'-'+head.id+'"]');
 a?.setAttribute('aria-current','location');
}
function jumpList(){
 const list=fromStore(historyKey,[]);
 const rows=(Array.isArray(list)?list:[]).filter(k=>typeof k==='string'&&/^(sv|en)-/.test(k)&&route(...parts(k))[0]);
 dialog('Läshistorik','<p>De senaste 40 uppslagen på den här enheten. Delade länkar innehåller bara läsvyn.</p><p><button id="clear-history">Töm historik</button> <button id="share-view">Kopiera läsvy</button></p>'+
 rows.map(k=>'<article><a href="#'+esc(k)+'">'+esc(reference(k.slice(0,2),...route(...parts(k))))+'</a></article>').join(''));
 $('#clear-history').onclick=()=>{if(save(historyKey,[]))jumpList();else status('Historiken gick inte att rensa.')};
 $('#share-view').onclick=shareView;
}
function timeline(){
 const historyURL='https://www.eba.europa.eu/activities/single-rulebook/regulatory-activities/supervisory-review-and-evaluation-process-srep-and-pillar-2/guidelines-common-procedures-and-methodologies-supervisory-review-and-evaluation-process-srep-and';
 const history=[[2022,'03'],[2018,'03'],[2014,'13']].map(([year,number])=>'<a target="_blank" rel="noopener" href="'+historyURL+'?version='+year+'#activity-versions">EBA/GL/'+year+'/'+number+'</a>').join(' · ');
 dialog('Utgåva och tillämpning','<p>EBA/GL/2026/06 · publicerad 2026-06-26. '+
 '<a target="_blank" rel="noopener" href="'+esc(source('sv'))+'">Svensk text (SV COR)</a> och <a target="_blank" rel="noopener" href="'+esc(source('en',{page:23}))+'">engelsk slutrapport</a>.</p>'+
 '<label>Kontrollera ett datum <input id="asof" type="date" value="2027-01-01"></label><p id="timing"></p>'+
 '<p><a href="#sv-p10">Punkt 10 · tillämpning</a> · <a href="#sv-p11">Punkt 11 · upphävanden</a></p>'+
 '<p>Endast denna utgåva ingår. I <a href="'+historyURL+'" target="_blank" rel="noopener">EBA:s register</a> hittades 2026-12-19 ingen annan svensk eller engelsk lydelse av EBA/GL/2026/06 att jämföra med. Av den svenska filbeteckningen COR framgår inte vilka ändringar som gjorts. Kontrollera senare ändringar hos utgivaren.</p>'+
 '<p>Tidigare riktlinjer hos EBA</p><p>'+history+'</p>');
 const el=$('#asof');
 el.oninput=()=>$('#timing').textContent=!el.value?'Välj datum.':el.value<'2027-01-01'?
 'Före huvudsaklig tillämpning. Tidigare riktlinjer EBA/GL/2022/03 och EBA/GL/2017/05 ingår inte.':
 'Huvudregeln gäller från 2027-01-01. '+(el.value<'2027-01-11'?'Avdelning 12 tillämpas först 2027-01-11. ':'Avdelning 12 omfattas från 2027-01-11. ')+
 (el.value<'2027-07-10'?'Sanktionsriskerna i punkt 10 omfattas först 2027-07-10.':'Sanktionsriskerna i punkt 10 omfattas från 2027-07-10.');
 el.oninput()
}
function restorePreview(){
 const trigger=latestPreview;closePreview();
 if(trigger?.isConnected){trigger.focus({preventScroll:true});closePreview()}
}
// WebKit behåller annars pixelpositionen vid ombrytning av alla tidigare rader.
// Följ i stället samma länk eller läsrad, oberoende i de frikopplade rutorna.
function sideLayout(open,trigger){
 const panel=$('#side');
 if(panel.hidden!==open)return panel;
 const main=$('#text'),tracks=A('.track',main);
 const top=()=>Math.max(0,$('#dock').getBoundingClientRect().bottom);
 const places=(tracks.length?tracks:[main]).map(area=>{
   const y=top(),rect=area.getBoundingClientRect();
   const anchor=[trigger,document.getElementById(selected)].find(a=>{
     if(!a||!area.contains(a))return false;
     const box=a.getBoundingClientRect();return box.top>=y-1&&box.top<innerHeight
   });
   const visible=document.elementFromPoint(rect.left+rect.width/2,y+22)?.closest('.line,.cell');
   const node=anchor||(visible&&area.contains(visible)?visible:null);
   return node&&{area,node,gap:node.getBoundingClientRect().top-y}
 }).filter(Boolean);
 panel.hidden=!open;
 const restore=()=>{
   if(panel.hidden===open)return;
   for(const {area,node,gap} of places){
     if(!node.isConnected)continue;
     const delta=node.getBoundingClientRect().top-top()-gap;
     if(area===main)window.scrollBy(0,delta);
     else area.scrollTop+=delta
   }
 };
 restore();requestAnimationFrame(restore);
 return panel;
}
function readAlong(k,trigger){
 const [l,id]=parts(k),unit=units[l]?.get(id);
 if(!unit)return;
 if(trigger&&!trigger.closest('#side'))sideTrigger=trigger;
 sideKey=k;closePreview();
 const panel=sideLayout(true,sideTrigger);
 panel.innerHTML='<header><b>'+esc(reference(l,unit.r,unit.sub))+'</b> <button id="close-side">Stäng</button></header>'+
 '<p><a href="#'+k+'">Öppna i läsaren</a> · <a href="'+esc(sourcePage(l,unit.r,unit.sub))+'" target="_blank" rel="noopener">PDF</a></p>'+
 '<div class="sidebody" lang="'+l+'">'+(unit.sub?esc(plain(unit.text)):contents(l,unit.r,true))+'</div>';
 panel.scrollTop=0;$('#close-side').onclick=closeSide;
 $('#close-side').focus({preventScroll:true});
}
function closeSide(){
 sideLayout(false,sideTrigger).replaceChildren();sideKey='';
 sideTrigger?.focus({preventScroll:true});sideTrigger=null;closePreview()
}
function viewHash(){
 let hash='#'+selected+'@'+edition;
 if(sideKey)return hash+'~'+sideKey;
 if(free&&mode==='compare'){
   const t=A('.track').find(x=>!x.contains(document.getElementById(selected)));
   const top=t?.getBoundingClientRect().top;
   const cell=t&&A('.cell',t).find(c=>c.getBoundingClientRect().bottom>=top+12);
   if(cell)hash+='~'+cell.id;
 }
 return hash;
}
function shareView(){
 if(location.protocol==='file:'){status('Öppna webbversionen för en delbar länk.');return}
 const url=location.origin+location.pathname+viewHash();
 copyText(url).then(()=>{dlg.close();status('Länken kopierades.')},()=>dialog('Dela läsvy','<textarea readonly>'+esc(url)+'</textarea>'));
}
function openAddress(){
 const hash=location.hash;
 if(!hash||hash==='#eba-gl-2026-06'){if(sideKey)closeSide();window.scrollTo(0,0);return}
 if(!/^#(?:sv|en)-/.test(hash))return;
 const [main,right]=hash.slice(1).split('~'),[key,day]=main.split('@');
 if(day&&day!==edition || !route(...parts(key))[0] || right&&!route(...parts(right))[0]){
  dialog('Länken kan inte öppnas','<p>Angiven punkt, undernivå eller utgåva finns inte i denna läsare. En äldre länk med ett ensamt i kan behöva ett överordnat led. Kontrollera originalet.</p><a href="'+esc(source(hash.slice(1,3)))+'" target="_blank" rel="noopener">EBA:s original</a>');return
 }
 if(!$('#side').hidden)closeSide();
 if(dlg.open)dlg.close();
 go(...parts(key),{historyMode:null});
 if(right)readAlong(right)
}
function readMode(){
 root.classList.toggle('quiet');
 $('#quiet').setAttribute('aria-pressed',root.classList.contains('quiet'));
 go(...defaultTarget(),{historyMode:null})
}
function events(){
 const extras=document.querySelector('.view-extra');
 extras.insertAdjacentHTML('beforeend','<button id="quiet" title="Alt+L" aria-pressed="false">Läsläge</button><button id="history">Historik</button><button id="quotes">Citatsamling</button><button id="timeline">Datum</button>');
 document.body.insertAdjacentHTML('beforeend','<aside hidden id="side" aria-label="Läs intill"></aside>');
 extras.insertAdjacentHTML('beforeend','<button id="both-search">Sök i båda</button>');
 $('#both-search').onclick=combinedSearch;
 $('#quiet').onclick=readMode;$('#history').onclick=jumpList;$('#quotes').onclick=collect;$('#timeline').onclick=timeline;
 // På pekskärm kan fokus före klicket lägga förhandsvisningen över fingret.
 // Låt trycket fullbordas innan vi öppnar rutan.
 let touchTarget=null;
 document.addEventListener('pointerdown',e=>{touchTarget=e.pointerType==='touch'?e.target:null},true);
 for(const event of ['pointercancel','keydown','click']){
   document.addEventListener(event,()=>{touchTarget=null},true);
 }
 document.addEventListener('focusin',e=>{
   const a=e.target.closest('[data-def],[data-ref],[data-foot],[data-law]');
   if(a&&touchTarget&&a.contains(touchTarget))return;
   if(a)preview(a);
   else if(!e.target.closest('#preview'))closePreview();
   if(e.target.closest('[data-pane]'))searchLang=e.target.closest('[data-pane]').dataset.pane
 });
 document.addEventListener('keydown',e=>{
   if(dlg.open||$('#oup-book')?.open)return;
   if(e.altKey&&e.key.toLowerCase()==='l'){e.preventDefault();readMode()}
   if(e.key==='Escape'){
     if(latestPreview)restorePreview();
     else if(!$('#side').hidden)closeSide();
     else if(root.classList.contains('quiet'))readMode()
   }
   if(e.key==='F3'&&sessions[searchLang]?.results.length){e.preventDefault();advance(searchLang,e.shiftKey?-1:1)}
   if(e.key==='Tab'&&!e.shiftKey&&e.target===latestPreview){e.preventDefault();$('#preview a,#preview button')?.focus()}
   if(e.key==='Enter'&&e.target.matches('[data-type=full]')){
      e.preventDefault();e.stopImmediatePropagation();runSearch(e.target);advance(searchLang,1)
   }
 },true);
 document.addEventListener('click',e=>{
  if(e.target.matches('img[data-facsimile]'))e.target.classList.toggle('large');
  const b=e.target.closest('button,a');if(!b)return;
  if(b.dataset.step){advance(b.closest('[data-pane]').dataset.pane,Number(b.dataset.step));return}
  if(b.dataset.result){e.preventDefault();e.stopImmediatePropagation();showMatch(b.closest('[data-pane]').dataset.pane,+b.dataset.result);return}
  if(b.dataset.beside)readAlong(b.dataset.beside,latestPreview||b);
  if(b.dataset.lawBeside)openArticle(b.dataset.lawBeside,b.dataset.lang);
  if(b.dataset.act==='cite')cite(b.dataset.key);
  if(b.dataset.act==='dismiss')restorePreview();
  if(b.matches('[data-law]')&&!e.ctrlKey&&!e.metaKey){e.preventDefault();preview(b)}
 },true);
 document.addEventListener('change',e=>{
  if(e.target.matches('[data-filter]'))runSearch(e.target.closest('[data-pane]').querySelector('[data-type=full]'))
 });
}
function openArticle(key,l){
 const [title,date,text,url]=externalTexts[key][l],{state}=externalPreview(key,l);
 sideTrigger=latestPreview;closePreview();
 sideKey='';
 const panel=sideLayout(true,sideTrigger);
 // IRK-läsaren visar svensk text i gällande lydelse. Övriga utdrag läses ur sidans egen data.
 const frame=l==='sv'&&url.startsWith(irk)&&!date.startsWith('till ')&&location.protocol!=='file:';
 panel.innerHTML='<header><b>'+esc(title)+'</b><button id="close-side">Stäng</button></header>'+
 (frame?'<iframe title="IRK-läsaren" referrerpolicy="no-referrer" src="'+esc(url)+'"></iframe>':
 '<p>'+(state?esc(state)+' · ':'')+'<a href="'+esc(url)+'" target="_blank" rel="noopener">Öppna källan</a></p>'+
 '<div class="sidebody" lang="'+l+'">'+esc(text)+'</div>');
 panel.scrollTop=0;
 $('#close-side').onclick=closeSide;
 $('#close-side').focus({preventScroll:true})
}
