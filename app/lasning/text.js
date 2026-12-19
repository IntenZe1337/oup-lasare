// Referenser till andra rättsakter länkades tidigare till orelaterade ÖUP-punkter.
const externalArticle=new RegExp(Object.keys(euTargets).sort((a,b)=>b.length-a.length).map(rx).join('|'),'gu');
const irk='https://intenze1337.github.io/crr-rts-lasare/';
const uncertain={
 sv:{p9:['t2'],p18:['p145'],p70:['p56'],p168:['tab2'],p171:['tab2'],p283:['p124'],p357:['p41'],p423:['p41'],p482:['t8'],p508:['t5'],p509:['p90']},
 en:{p9:['t2'],p168:['tab2'],p171:['tab2'],p180:['t1'],p283:['p124'],p357:['p41'],p423:['p41'],p508:['t5'],p509:['p90']}
};
// Kontrollvägar utanför citatet. Det andra språkets hänvisning är inte en rättelse.
const compareTargets={
 p67:['p60'],p174:['p173-a','p172'],p302:['p306','p307','p308'],p308:['p306'],
 p319:['p294'],p322:['p452','p453'],p328:['p325','p326','p326-b'],p395:['p91'],p477:['p326'],av:['p174-b']
};
function correction(l,r){
 const to=(language,id)=>{
   const [item,sub]=route(language,id);
   const name=item.kind==='point'?label(language,item)+' '+sub.replaceAll('-',' '):label(language,item);
   return '<a href="'+doclink(language,id)+'" data-compare="'+language+'-'+id+'">'+language.toUpperCase()+' · '+esc(name.trim())+'</a>';
 };
 if(l==='sv'&&/punkt 12\b/.test(r.text))return 'Punkt 12 saknar svenskt mål. Jämför '+to('en','p12')+' och '+to('sv','p13')+'.';
 if(l==='sv'&&r.id==='p70')return 'Svenska punkt 56 gäller indikatorer. Jämför definitionerna i '+to('en','p56')+' och '+to('sv','p57')+'.';
 if(r.id==='p233')return 'Avdelning 6.2 saknas. Numret motsvarar ett avsnitt i avdelning 6. Jämför '+to(l,'s6-2')+'.';
 if(['p363','p367'].includes(r.id))return 'Avsnitt 8.7 saknas. Jämför rubrikerna i '+to(l,'s8-5')+' och '+to(l,'s8-6')+'.';
 if(l==='en'&&compareTargets[r.id])return 'Punktnummer utanför serien i originalet. Den svenska texten hänvisar till '+compareTargets[r.id].map(id=>to('sv',id)).join(', ')+'. Kontrollera båda texterna.';
 return '';
}
function prepDefs(l){
 const rows=IDX[l].get('p9').text.split('\n').filter(t=>t.trim()).slice(1);
 const defs=rows.map(text=>{
   const term=text.match(/^[^”‘]*[”‘](.*?)[”’](?=\s+(?:är|eller|or|means|mean)\b)/u)?.[1];
   if(!term)throw Error('Definition saknar rubrik '+text.slice(0,40));
   return {term,text}
 });
 const map=new Map();
 defs.forEach(({text,term},i)=>{
   const names=[term,term.replace(/ \([^)]+\)$/,'')];
   const short=text.match(/\(([A-Z]{2,6})\)[”’]|(?:eller|or) [”‘]?(P[12][RG](?:-LR)?)[”’]/);
   if(short)names.push(short[1]||short[2]);
   if(l==='sv'&&/risk$/.test(term))names.push(term+'en',term+'er',term+'erna');
   if(l==='sv'&&term==='Kapitalbuffertkrav')names.push('kapitalbuffertkravet','kapitalbuffertkraven');
   if(l==='en'&&term==='Pillar 2 requirement')names.push('Pillar 2 requirements');
   for(const name of names)map.set(esc(name).toLowerCase(),i)
 });
 const terms=[...map.keys()].sort((a,b)=>b.length-a.length).map(rx);
 return {defs,map,regex:new RegExp('(?<![\\p{L}\\p{N}])(?:'+terms.join('|')+')(?![\\p{L}\\p{N}])','giu')};
}
function contents(l,r,aside=false){
 const pagesHTML=pageViews(l,r);
 if(r.kind==='visual'||r.kind==='annex'&&r.id!=='av'){
  const excerpt=r.id.startsWith('tab')?tokenMarkup(r.text,l,r):linkEU(esc(plain(r.text)));
  return pagesHTML+(r.text?'<details><summary>Sökbart textutdrag · kontrollera kolumner mot originalet</summary><pre class="table" tabindex="0">'+excerpt+'</pre></details>':'');
 }
 if(!r.text)return '';
 const ranges=new Map(r.ranges?.map(x=>[x.at,x.sub]));
 const positions=new Set([0,...ranges.keys(),...[...r.text.matchAll(/\n/g)].map(m=>m.index+1)]);
 const starts=[...positions].sort((a,b)=>a-b);
 const lines=starts.map((start,i)=>{
    const line=r.text.slice(start,starts[i+1]).trimEnd();
    if(!line)return '<br>';
    const sub=ranges.get(start);
    const id=sub&&!aside?' id="'+keyFor(l,r,sub)+'"':'';
    const text=line.replace(/𝑇[^\n]*/gu,'[formel på s. '+(r.page+1)+']');
    return '<span class="line"'+id+'>'+tokenMarkup(text,l,r)+'</span>'
 });
 const warning=correction(l,r);
 return (warning?'<p class="conversion">Läsanmärkning · '+warning+'</p>':'')+pagesHTML+'<p>'+lines.join('')+'</p>';
}
function linkEU(html){
 return html.replace(externalArticle,m=>'<a data-law="'+esc(m)+'" href="'+esc(euTargets[m][3]||irk+'#'+euTargets[m][0])+'">'+m+'</a>')
}
// Förteckningar som kontrollerats som en enhet i just denna utgåva.
const series=/\b(?:Punkterna 102, 103, 239, 462, 463 och 470 f|Paragraphs 102, 103, 239, 462, 463 and 470\(f\)|punkterna 306–308|punkt 452 och 453|punkterna (?:325 och 326|302 och 303)|paragraphs 302 and 303|avsnitten 7\.2 och 7\.3|sections 7\.2 and 7\.3|avdelningarna (?:6 och 8|4–6|4– 8|2–11)|Titles (?:6 and 8|4 to 6|4 to 8|2, 3, 4, 5, 6, 7, 8, 9, 10, and 11))(?=[,.;\s]|$)/gi;
function tokenMarkup(raw,l,r){
 const result=[];let offset=0;
 for(const match of raw.matchAll(series)){
   const s=match[0],prefix=/^(avdelning|title)/i.test(s)?'t':/^(avsnitt|section)/i.test(s)?'s':'p';
   const id=n=>l+'-'+prefix+n.replace('.','-').replace(/(?: f|\(f\))$/,'-f');
   result.push(singleTokens(raw.slice(offset,match.index),l,r));
   if(/–| to /.test(s)){
     const [a,b]=s.match(/\d+/g).map(Number);
     const keys=Array.from({length:b-a+1},(_,i)=>id(String(a+i)));
     result.push('<a href="#'+keys[0]+'" data-ref="'+keys[0]+'" data-range="'+keys.join(' ')+'">'+esc(s)+'</a>');
   }else{
     result.push(esc(s).replace(/\d+(?:\.\d+)?(?: f|\(f\))?/g,n=>'<a href="#'+id(n)+'" data-ref="'+id(n)+'">'+n+'</a>'));
   }
   offset=match.index+s.length;
 }
 return result.join('')+singleTokens(raw.slice(offset),l,r)
}
function externalPreview(q){
 const [id,body,lang,sourceURL]=euTargets[q],label=id.startsWith('dcrd-')?'CRD · 2026-07-11':'CRR · 2026-06-26';
 if(sourceURL)return {title:q,body:'CRD · 2027-01-11 · utdrag '+lang.toUpperCase()+'\n'+body.slice(0,900)+(body.length>900?' …':''),
   more:'<a href="'+esc(sourceURL)+'">Artikel i EUR-Lex</a> <button data-law-beside="'+id+'">Visa intill</button> <a href="'+esc(sourceURL)+'" rel="noopener" target="_blank">Ny flik</a>'};
 const href=irk+'#'+id;
 const beside=location.protocol==='file:'?'':'<button data-law-beside="'+id+'">Visa intill</button>';
 return {title:q,body:label+' · utdrag på svenska\n'+body,more:'<a href="'+href+'">Öppna i IRK</a> '+beside+' <a href="'+href+'" rel="noopener" target="_blank">Öppna i ny flik</a>'}
}
