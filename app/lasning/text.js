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
 const defs=DATA[l].definitions.map((d,i)=>({...d,text:rows[i]}));
 if(rows.length!==defs.length)throw Error('Definitionerna i punkt 9 behöver kontrolleras.');
 const map=new Map(),lookup=new Map();
 defs.forEach(({text,term,aliases,id},i)=>{
   if(!text.includes(term))throw Error('Fel term i punkt 9 · '+term);
   for(const name of [term,...aliases]){
     const key=normalized(name);
     if(lookup.has(key)&&lookup.get(key)!==id)throw Error('Dubbel definition · '+name);
     lookup.set(key,id);
     map.set(esc(name).toLowerCase(),i)
   }
 });
 const terms=[...map.keys()].sort((a,b)=>b.length-a.length).map(k=>{
   // I "bedömningen av ÖUP-delarna" är det ÖUP-delarna som definieras.
   const end=k.endsWith(' av öup')?'(?!-)':k.endsWith('funding risk')?'(?!\\s+appetite\\b)':'';
   return rx(k).replace(/ /g,'\\s+')+end
 });
 return {defs,map,lookup,regex:new RegExp('(?<![\\p{L}\\p{N}])(?:'+terms.join('|')+')(?![\\p{L}\\p{N}])','giu')};
}
function definitionLinks(html,l,r){
 // Punkt 9 är utgångspunkten. Rubriker är redan länkar i innehållsförteckningen.
 if(!prefs.defs||r.id==='p9')return html;
 const {regex,map,defs}=DEF[l];
 return html.split(/(<a\b[^>]*>[\s\S]*?<\/a>|<[^>]+>)/g).map((part,i)=>{
   if(i%2||!part)return part;
   return part.replace(regex,(word,at)=>{
     const idx=map.get(word.toLowerCase().replace(/\s+/g,' '));
     if(idx==null)return word;
     const d=defs[idx],before=part.slice(0,at),after=part.slice(at+word.length);
     // Digital operativ motståndskraft är DORA:s term. U-TREA är ett annat mått.
     if(d.id==='p9-def16'&&/\bdigitala?\s+$/i.test(before))return word;
     if(d.id==='p9-def34'&&(/\b(?:U-|unfloored\s+)$/i.test(before)||/^\s+före golv\b/i.test(after)))return word;
     // Referensmått i likviditetsbedömningen avser inte kapitalbas enligt punkt 9.
     if(d.id==='p9-def32'&&(r.section==='t8'||r.id==='p483'))return word;
     if(d.id==='p9-def24'&&/^\s+(?:to (?:address|cover)|for) the risk of excessive leverage/i.test(after))return word;
     return '<a href="'+doclink(l,d.id)+'" data-def="'+idx+'" data-lang="'+l+'">'+word+'</a>'
   });
 }).join('')
}
function contents(l,r,aside=false){
 const pagesHTML=pageViews(l,r);
 if(r.kind==='visual'||r.kind==='annex'&&r.id!=='av'){
  const excerpt=r.id.startsWith('tab')?tokenMarkup(r.text,l,r):definitionLinks(linkEU(r.text,l,r.id,s=>nearTokens(s,l,r,x=>esc(plain(x)))),l,r);
  const kind=r.transcribed?'Sökbar avskrift av bilden':'Sökbart textutdrag';
  return pagesHTML+(r.text?'<details><summary>'+kind+' · kontrollera kolumner mot originalet</summary><pre class="table" tabindex="0">'+excerpt+'</pre></details>':'');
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
    return '<span class="line"'+id+'>'+tokenMarkup(text,l,r,start)+'</span>'
 });
 const warning=correction(l,r);
 return (warning?'<p class="conversion">Läsanmärkning · '+warning+'</p>':'')+pagesHTML+'<p>'+lines.join('')+'</p>';
}
// Lägena i externalRefs avser källtexten. Allt utanför dem går vidare till render.
function linkEU(raw,l,id,render,from=0){
 const out=[];let last=0;
 for(const [at,phrase,key,note] of externalRefs[l][id]||[]){
   const start=at-from;
   if(start<last||raw.slice(start,start+phrase.length)!==phrase)continue;
   out.push(render(raw.slice(last,start)),'<a data-law="'+esc(key)+'" data-lang="'+l+'"'+(note?' data-note="'+esc(note)+'"':'')+' href="'+esc(externalTexts[key][l][3])+'">'+esc(phrase)+'</a>');
   last=start+phrase.length;
 }
 return out.join('')+render(raw.slice(last))
}
// Förteckningar som kontrollerats som en enhet i just denna utgåva.
const series=/\b(?:Punkterna 102, 103, 239, 462, 463 och 470 f|Paragraphs 102, 103, 239, 462, 463 and 470\(f\)|punkterna 306–308|punkt 452 och 453|punkterna (?:325 och 326|302 och 303)|paragraphs 302 and 303|avsnitten 7\.2 och 7\.3|sections 7\.2 and 7\.3|[Bb]ilagorna I–IV|Annexes I-IV|avdelningarna (?:6 och 8|4–6|4– 8|2–11)|Titles (?:6 and 8|4 to 6|4 to 8|2, 3, 4, 5, 6, 7, 8, 9, 10, and 11))(?=[,.;\s]|$)/gi;
function tokenMarkup(raw,l,r,from=0){
 return definitionLinks(linkEU(raw,l,r.id,s=>nearTokens(s,l,r),from),l,r)
}
// "Föregående punkt" och liknande avser posten intill. Leden utan nummer är granskade var för sig.
const nearby=/(?:\bled ([a-z]) i |\bpoint \(?([a-z])\)? of )?(?:den |the )?\b((?:föregående|previous)|(?:följande|nästa|following|next)) (?:punkt(?:en)?|paragraph|point)\b(?! f)|\b(?:tabellen nedan|nästa tabell|(?:the )?(?:table below|next table))\b/gi;
const ownPart={
 sv:{p317:[/\bled b(?=, med)/g,'p317-b'],p452:[/\bled a(?= inte)/g,'p452-a'],av:[/\bled a(?=\.)/g,'av-a'],aii:[/\bavdelning 1(?=\))/g,'p9']},
 en:{p317:[/\bpoint \(b\)(?=, emph)/g,'p317-b'],p452:[/\bpoint \(a\)(?= has)/g,'p452-a'],av:[/\bpoint \(a\)/g,'av-a'],aii:[/\bTitle 1(?=\))/g,'p9']}
};
function neighbour(m,l,r){
 // I punkt 448 d avser uttrycket led c.
 if(r.id==='p448')return 'p448-c';
 const rows=DATA[l].records,at=rows.indexOf(r);
 if(!m[3])return rows.slice(at+1,at+3).find(x=>x.id.startsWith('tab'))?.id||'';
 const list=rows.filter(x=>x.kind==='point'),i=list.indexOf(r);if(i<0)return '';
 const id=list[i+(/^(?:föregående|previous)/i.test(m[3])?-1:1)]?.id,sub=(m[1]||m[2]||'').toLowerCase();
 return id?id+(sub?'-'+sub:''):''
}
// Hänvisningar där originalets nummer är fel eller saknar mål. Målet är jämfört med
// det andra språket och innehållet. Originalets text ändras inte.
const wrong=n=>'Originalet anger '+n+'. ';
const reviewedPoints={
 sv:[
  [/^/,/\bpunkt 12\b/g,'p13',wrong('punkt 12')+'I den svenska utgåvan har punkten nummer 13.'],
  [/^p70$/,/\bpunkt 56\b/g,'p57',wrong('punkt 56')+'Definitionerna finns i svenska punkt 57, som motsvarar engelska punkt 56.'],
  [/^p75$/,/\bleden a–f(?= i föregående punkt)/g,'p74'],
  [/^p233$/,/\bavdelning 6\.2\b/g,'s6-2',wrong('avdelning 6.2')+'Numret motsvarar avsnitt 6.2.'],
  [/^p321$/,/\bkapitel 8\b/g,'t8',wrong('kapitel 8')+'Den engelska texten anger avdelning 8.'],
  [/^p363$/,/\bavsnitt 8\.6\b/g,'s8-5',wrong('avsnitt 8.6')+'Tillsynsåtgärderna behandlas i avsnitt 8.5.'],
  [/^p36[37]$/,/\bavsnitt 8\.7\b/g,'s8-6',wrong('avsnitt 8.7')+'Kraven behandlas i avsnitt 8.6.'],
  [/^av$/,/\bförsta stycket i denna bilaga\b/g,'av']
 ],
 en:[
  [/^p75$/,/\bpoints \(a\) to \(f\)(?= of the previous paragraph)/g,'p74'],
  [/^p233$/,/\bTitle 6\.2\b/g,'s6-2',wrong('Title 6.2')+'Numret motsvarar avsnitt 6.2.'],
  [/^p363$/,/\bsection 8\.6\b/g,'s8-5',wrong('section 8.6')+'Tillsynsåtgärderna behandlas i avsnitt 8.5.'],
  [/^p36[37]$/,/\bsection 8\.7\b/g,'s8-6',wrong('section 8.7')+'Kraven behandlas i avsnitt 8.6.'],
  // Siffran efter punktens nummer hör till en korshänvisning i originalet.
  ...[['p67','paragraph 5963','p59'],['p174','paragraph 1733, point (a)','p173-a'],['p174','paragraph 1722','p172'],
   ['p302','paragraphs 3066 to 308','p306','punkterna 306–308'],['p308','paragraph 3066','p306'],['p319','paragraph 2944','p294'],
   ['p322','paragraphs 4522','p452'],['p328','paragraphs 3255','p325'],['p328','paragraph 3263, point b','p326-b'],
   ['p395','paragraph 911','p91'],['p477','paragraph 3266','p326'],['av','paragraph 1743, point (b)','p174-b']]
   .map(([id,phrase,to,meant])=>[new RegExp('^'+id+'$'),new RegExp(phrase.replace(/[()]/g,'\\$&')+'(?!\\w)','g'),to,wrong(phrase)+'Jämförelsen med den svenska texten visar att '+(meant||'punkt '+/\d+/.exec(to)[0])+' avses.']),
  [/^p322$/,/\b453\b/g,'p453'],[/^p328$/,/\b326\b(?= indicate)/g,'p326']
 ]
};
function nearTokens(raw,l,r,render=s=>ownTokens(s,l,r)){
 const found=[...raw.matchAll(nearby)].map(m=>[m.index,m[0],neighbour(m,l,r)]);
 const part=ownPart[l][r.id];
 if(part)for(const m of raw.matchAll(part[0]))found.push([m.index,m[0],part[1]]);
 for(const [unit,phrase,id,note] of reviewedPoints[l])if(unit.test(r.id))for(const m of raw.matchAll(phrase))found.push([m.index,m[0],id,note]);
 let html='',last=0;
 for(const [at,phrase,id,note] of found.sort((a,b)=>a[0]-b[0])){
   if(!id||at<last||!route(l,id)[0])continue;
   html+=render(raw.slice(last,at))+'<a href="'+doclink(l,id)+'" data-ref="'+l+'-'+id+'"'+(note?' data-note="'+esc(note)+'"':'')+'>'+esc(phrase)+'</a>';
   last=at+phrase.length
 }
 return html+render(raw.slice(last))
}
function ownTokens(raw,l,r){
 const result=[];let offset=0;
 for(const match of raw.matchAll(series)){
   const s=match[0],prefix=/^(avdelning|title)/i.test(s)?'t':/^(avsnitt|section)/i.test(s)?'s':'p';
   const id=n=>l+'-'+prefix+n.replace('.','-').replace(/(?: f|\(f\))$/,'-f');
   result.push(singleTokens(raw.slice(offset,match.index),l,r));
   const annexes=/^(?:bilagorna|annexes)/i.test(s);
   if(annexes||/–| to /.test(s)){
     const [a,b]=annexes?[]:s.match(/\d+/g).map(Number);
     const keys=annexes?['ai','aii','aiii','aiv'].map(x=>l+'-'+x):Array.from({length:b-a+1},(_,i)=>id(String(a+i)));
     result.push('<a href="#'+keys[0]+'" data-ref="'+keys[0]+'" data-range="'+keys.join(' ')+'">'+esc(s)+'</a>');
   }else{
     result.push(esc(s).replace(/\d+(?:\.\d+)?(?: f|\(f\))?/g,n=>'<a href="#'+id(n)+'" data-ref="'+id(n)+'">'+n+'</a>'));
   }
   offset=match.index+s.length;
 }
 return result.join('')+singleTokens(raw.slice(offset),l,r)
}
function externalPreview(key,l){
 const [title,date,text,url]=externalTexts[key][l],limit=9000;
 const state=!date?'':date.startsWith('till ')?'Upphävd · gällde '+date:date>new Date().toISOString().slice(0,10)?'Kommande lydelse · '+date:'Lydelse '+date;
 const site=url.startsWith(irk)?'IRK':url.includes('eur-lex')?'EUR-Lex':'EBA';
 return {title,state,body:text.length>limit?text.slice(0,limit).replace(/\s+\S*$/,'')+' […]':text,
   more:'<a href="'+esc(url)+'">Öppna i '+site+'</a> <button data-law-beside="'+esc(key)+'" data-lang="'+l+'">Visa intill</button> <a href="'+esc(url)+'" rel="noopener" target="_blank">Ny flik</a> '}
}
