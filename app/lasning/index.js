// Ledgränserna kommer från källregistret. Hitta också underled mitt i en rad.
const units={sv:new Map(),en:new Map()}, searchIndex={}, edition='2026-06-26';
const keyFor=(l,r,s='')=>l+'-'+r.id+(s?'-'+s:'');
const plain=s=>s.replace(/⟦(\d+)⟧/g,'[$1]');
const subLabel=(l,r,sub)=>units[l].get(r.id+'-'+sub)?.term||sub.replaceAll('-',' ');
const pageNumber=(l,r,sub)=>units[l].get(r.id+'-'+sub)?.page||r.partPages?.[sub]||r.page;
const sourcePage=(l,r,sub)=>source(l,{page:pageNumber(l,r,sub)});
const canonical=(l,r,s='')=>location.protocol==='file:'?sourcePage(l,r,s):
  new URL(location.pathname+'#'+keyFor(l,r,s)+'@'+edition,location.origin).href;
function prepareIndex(l){
 const dict=units[l];
 searchIndex[l]=new Map();
 for(const r of DATA[l].records){
  dict.set(r.id,{r,sub:'',text:r.text});
  searchIndex[l].set(r.id,normalized(plain(label(l,r)+' '+r.text).replace(/\s+/g,' ')));
  if(r.id==='p9'){
    r.ranges=DEF[l].defs.map(({id,text,term,page})=>{
      const item={r,sub:id.slice(3),at:r.text.indexOf(text),term,text,page};
      if(item.at<0)throw Error('Saknad term '+term);
      dict.set(id,item);
      return item
    });
  }
  if(!r.parts)continue;
  const markers=r.id==='intro'?/\b[1-4]\. (?=\p{Lu})/gu:
   /^(?:[a-z]|i{2,3}|iv)[.)] |^► (?:Kategori|Category) \d|(?<= )\(?i{1,3}\) |\bI{1,3}\. /gmu;
  const matches=[...r.text.matchAll(markers)].filter(m=>
    /^I/.test(m[0])?['p414','p417'].includes(r.id):
    !m.index||r.text[m.index-1]!==' '||['intro','p17','p18','p77','p82','p85','p223','av'].includes(r.id));
  if(matches.length!==r.parts.length)throw Error('Kontrollera led i '+keyFor(l,r)+' '+matches.length);
  r.ranges=matches.map((m,i)=>{
   const sub=r.parts[i],prefix=sub+'-';
    const next=matches.find((n,j)=>j>i&&!r.parts[j].startsWith(prefix));
   const part={r,sub,at:m.index,text:r.text.slice(m.index,next?.index).trimEnd()};
   if(r.id==='intro'&&sub==='2')part.text=part.text.split('\n\n')[0];
   if(r.id==='av'&&sub==='d')part.text=part.text.split(/ (?=De behöriga myndigheterna får fastställa P2R|Competent authorities may set the P2R)/)[0];
   dict.set(r.id+'-'+sub,part);return part
  });
 }
}
function route(l,id){
 const u=units[l]?.get(id);
 return u?[u.r,u.sub]:[null,''];
}
function structured(l,q){
 const text=normalized(q.trim()).replace(/^(?:oup|srep|eba\/gl\/2026\/06)\s*/,'');
 const hit=id=>{const [r,s]=route(l,id);return r?[[r,s?'-'+s:'','']]:[]};
 const term=normalized(q.trim()).replace(/^(?:definition(?:en)?(?: av| of)?|term)\s+/,'').replace(/\s+/g,' ').replace(/^(p2[rg])(?: |–|‑)lr$/,'$1-lr');
 const name=DEF[l].lookup.get(term)||DEF[l].lookup.get(text);
 if(name)return hit(name);
 if(/^(?:termer|terminologi|terms|ordlista|definitions?)$/.test(term))return DEF[l].defs.flatMap(d=>hit(d.id));
 if(/^[a-z][a-z0-9-]+$/.test(text)&&units[l].has(text))return hit(text);
 const pattern=/^(?:(?:punkt(?:en)?|paragraph|p\.?)\s*)?(\d{1,3})\s*(?:[. -]?\s*\(?(ii|[a-z]|cat[1-4])\)?)?(?:\s*[-.]?\s*\(?(i{1,3}|iv)\)?)?$/;
 const point=text.replace(/kategori |category /,'cat').match(pattern);
 if(point){
   const id='p'+point[1]+(point[2]?'-'+point[2]:'')+(point[3]?'-'+point[3]:'');
   return l==='sv'&&id==='p73'?[...hit('p73'),...hit('p73-2')]:hit(id);
 }
 const section=text.match(/^(?:(?:avsnitt|section)\s*)?(\d+(?:\.\d+)+)\.?$/);
 if(section)return hit('s'+section[1].replaceAll('.','-'));
 const types={bilaga:'a',annex:'a',avdelning:'t',title:'t',tabell:'tab',table:'tab',figur:'fig',diagram:'fig',figure:'fig',inledning:'intro-',intro:'intro-'};
 const named=text.match(/^([a-z]+)\s*(\d+|iv|i{1,3}|v)(?:\s+([2a-di-]+))?$/);
 if(named&&Object.hasOwn(types,named[1])){
   const prefix=types[named[1]],n=named[2];
   const num=prefix==='a'?([null,'i','ii','iii','iv','v'][n]||n):n;
   return hit(prefix+num+(named[3]?'-'+named[3]:''));
 }
 if(/\d/.test(text)||!text)return [];
 return DATA[l].records.filter(r=>r.kind!=='point'&&normalized(label(l,r)).includes(text)).map(r=>[r,'',''])
}
const sessions={},searchTerms=q=>[...normalized(q).matchAll(/"([^"]+)"|([^\s"]+)/g)].map(m=>m[1]||m[2]);
function search(l,q,kind,filter=''){
 if(kind==='point')return structured(l,q);
 const terms=searchTerms(q);if(!terms.length)return [];
 return DATA[l].records.filter(r=>(!filter||r.kind===filter)&&terms.every(t=>searchIndex[l].get(r.id).includes(t))).map(r=>{
  const s=plain(r.text).replace(/\s+/g,' '),i=Math.max(0,normalized(s).indexOf(terms[0]));
  return [r,'',(i>40?'…':'')+s.slice(Math.max(0,i-40),i+105)+'…']
 });
}
function highlight(l){
 const prev=sessions[l]?.target;
 if(prev?.isConnected)for(const m of A('mark',prev)){const p=m.parentNode;m.replaceWith(m.textContent);p.normalize()}
}
function showMatch(l,i){
 const session=sessions[l];if(!session?.results.length)return;
 highlight(l);
 const {results,terms}=session;
 session.i=(i+results.length)%results.length;
 const r=results[session.i][0];
 go(l,r.id);
 const target=document.getElementById(keyFor(l,r));session.target=target;
 const walker=document.createTreeWalker(target,NodeFilter.SHOW_TEXT),nodes=[];
 while(walker.nextNode())if(walker.currentNode.parentElement.closest('.line,pre,.entry-label,h2,h3'))nodes.push(walker.currentNode);
 const pattern=new RegExp(terms.map(rx).join('|').replace(/ +/g,'\\s+'),'giu');
 for(const n of nodes){
  let j=0;const items=[];
  for(const m of normalized(n.data).matchAll(pattern)){
   items.push(n.data.slice(j,m.index));j=m.index+m[0].length;
   const mark=document.createElement('mark');mark.textContent=n.data.slice(m.index,j);items.push(mark)
  }
  if(j)n.replaceWith(...items,n.data.slice(j));
 }
 const first=target.querySelector('mark');
 if(first)requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(first.isConnected&&selected===keyFor(l,r)&&first.getBoundingClientRect().top>innerHeight-60)
      first.scrollIntoView({block:'center'});
 }));
 const count=document.querySelector('[data-pane="'+l+'"] output');
 if(count)count.textContent=(session.i+1)+' / '+results.length;
 $('#results-'+l).hidden=true;
}
function runSearch(input){
 const pane=input.closest('[data-pane]'),l=pane.dataset.pane,box=$('#results-'+l),q=input.value.trim();
 A('.results').filter(x=>x!==box).forEach(x=>x.hidden=true);
 const full=input.dataset.type==='full';
 box.hidden=!q;box.replaceChildren();
 const res=q?search(l,q,input.dataset.type,pane.querySelector('select').value):[];
 if(full){
   highlight(l);
   sessions[l]={i:-1,terms:searchTerms(q),results:res};
   pane.querySelector('output').textContent=q?'0 / '+res.length:'';
 }
 if(!q)return [];
 const missing=l==='sv'&&/^(?:oup\s*)?(?:punkt\s*)?12$/i.test(normalized(q));
 box.innerHTML=res.length?res.map(([r,s,txt],i)=>'<a '+(full?'data-result="'+i+'" ':'')+'href="'+doclink(l,r.id+s)+'"><b>'+esc(label(l,r)+(s?' '+subLabel(l,r,s.slice(1)):''))+'</b><small>'+esc(txt||plain(units[l].get(r.id+s).text).replace(/\s+/g,' ').slice(0,115))+'</small></a>').join(''):
   '<p>'+(missing&&!full?'Nummer 12 saknas i den svenska utgåvan. Den engelska punkten 12 motsvaras av svenska 13.':'Ingen träff i '+(l==='sv'?'den svenska':'den engelska')+' utgåvan.')+'</p>';
 return res;
}
function advance(l,delta){
 const s=sessions[l];if(!s?.results.length)return;
 showMatch(l,s.i===-1&&delta<0?-1:s.i+delta)
}
function combinedSearch(){
 dialog('Sök i båda språkversionerna','<label>Sökord eller fras <input type="search" id="both" maxlength="180" placeholder="t.ex. P2R"></label>'+
 '<label>Visa <select id="category"><option value="">All text</option><option value="point">Punkter</option><option value="visual">Tabeller och figurer</option><option value="annex">Bilagor</option></select></label>'+
 '<div aria-live="polite" id="match-count"></div><div id="both-list"></div>');
 const field=$('#both');
 const update=()=>{
   const q=field.value.trim(),filter=$('#category').value;
   const items=['sv','en'].map(l=>{
     const results=search(l,q,'full',filter);
     highlight(l);
     sessions[l]={i:-1,terms:searchTerms(q),results};
     return results.map(([r,s,txt],i)=>'<article><a href="'+doclink(l,r.id)+'" data-both="'+l+'" data-at="'+i+'">'+langName[l]+' · '+esc(label(l,r))+'</a><p>'+esc(txt)+'</p></article>');
   });
   $('#match-count').textContent=q?'Svenska '+items[0].length+' · Engelska '+items[1].length:'';
   $('#both-list').innerHTML=items.flat().join('')
 };
 field.oninput=update;$('#category').onchange=update;field.focus();
 $('#both-list').onclick=e=>{
   const a=e.target.closest('a');if(!a)return;
   e.preventDefault();e.stopPropagation();dlg.close();
   searchLang=a.dataset.both;
   showMatch(searchLang,Number(a.dataset.at))
 }
}
