// Citat hämtas ur valt källobjekt. PDF-sidor visas separat från text och egna anteckningar.
const quotes=new Set();
function pages(l,r,sub=''){
 if(r.id==='p448')return (!sub||['d','d-i','d-ii'].includes(sub))?[r.page+1]:[];
 if(!['visual','annex'].includes(r.kind))return [];
 return Array.from({length:r.end-r.page+1},(_,i)=>r.page+i)
}
function pageViews(l,r,sub){
 const nums=pages(l,r,sub);
 if(!nums.length)return '';
 return '<details class="original"><summary>Visa originalsidor · '+nums.join(', ')+'</summary>'+
  nums.map(n=>'<figure><figcaption>EBA · '+l.toUpperCase()+' · s. '+n+' · <a target="_blank" rel="noopener" href="'+esc(source(l,{page:n}))+'">Öppna PDF</a></figcaption><img loading="lazy" alt="Originalsida '+n+'" data-facsimile="'+l+'-'+n+'"></figure>').join('')+'</details>';
}
document.addEventListener('toggle',e=>{
 if(e.target.matches('details.original[open]'))for(const img of A('img[data-facsimile]',e.target)){
   if(!img.hasAttribute('src'))img.src=window.OUP_PAGES[img.dataset.facsimile]
 }
},true);
function quote(k){
 const [l,id]=parts(k),{r,sub,text}=units[l].get(id);
 const nums=pages(l,r,sub);
 const refs=[...new Set([...text.matchAll(/⟦(\d+)⟧/g)].map(m=>m[1]))].map(n=>{
  const note=DATA[l].footnotes[n];return '['+n+'] '+note.text+' (s. '+note.page+')'
 });
 // Förlorad tabellgeometri eller matematik ska aldrig följa med som en löpande mening.
 const literal=r.kind==='visual'||r.kind==='annex'&&r.id!=='av'?'':plain(text||r.title).replace(/𝑇[^\n]*/gu,'[formel på s. '+(r.page+1)+']');
 const pageLabel=sub?'från s. '+pageNumber(l,r,sub):'s. '+r.page+(r.end!==r.page?'–'+r.end:'');
 const heading=reference(l,r,sub)+' · '+edition+(l==='sv'?' · SV COR':' · Final Report')+' · '+pageLabel;
 const body=[literal,...refs].filter(Boolean).join('\n\n');
 const links=[canonical(l,r,sub),sourcePage(l,r,sub)].filter((s,i,a)=>a.indexOf(s)===i);
 if(nums.length)links.unshift('Kontrollera layout och formler mot EBA:s originalsidor '+nums.join(', ')+'.');
 return {l,r,sub,heading,body,nums,links,full:[heading,body,...links].join('\n')}
}
function quoteMarkup(k){
 const c=quote(k);
 return '<article><a href="#'+k+'"><b>'+esc(c.heading)+'</b></a><p class="excerpt">'+esc(c.body)+'</p>'+pageViews(c.l,c.r,c.sub)+'<p class="sources">'+esc(c.links.join('\n'))+'</p></article>';
}
function copyQuotes(list){
 const value=list.map(k=>quote(k).full).join('\n\n');
 copyText(value).then(()=>status('Citat och källa kopierades.'),()=>dialog('Kopiera med källuppgift','<textarea readonly>'+esc(value)+'</textarea>'));
}
function collect(){
 dialog('Citatsamling','<p>Urvalet finns i fliken tills du laddar om. Anteckningar ingår inte.</p>'+
  (quotes.size?'<button id="copy-list">Kopiera alla</button> <button id="export-list">Exportera till Word</button>'+
   [...quotes].map(k=>quoteMarkup(k)+'<button data-remove="'+k+'">Ta bort citat</button>').join(''):'<p>Välj Citat vid en bestämmelse.</p>'));
 if(!quotes.size)return;
 $('#copy-list').onclick=()=>copyQuotes([...quotes]);
 $('#export-list').onclick=()=>wordQuotes([...quotes]);
 A('[data-remove]').forEach(x=>x.onclick=()=>{quotes.delete(x.dataset.remove);collect()});
}
function cite(k){
 const [lang,id]=parts(k),[r]=route(lang,id);
 const choice=selected.startsWith(k+'-')&&units[lang].has(selected.slice(3))?selected:k;
 dialog('Citat ur riktlinjerna','<label>Nivå <select id="level">'+['',...(r.ranges||[]).map(x=>x.sub)].map(s=>'<option value="'+keyFor(lang,r,s)+'">'+esc(label(lang,r)+(s?' · '+subLabel(lang,r,s):''))+'</option>').join('')+
 '</select></label><div class="quote-actions"><button id="copy-quote">Kopiera citat</button><button id="add-quote">Lägg till i citatsamling</button><button id="word-quote">Word</button><button id="collection">Visa samling</button></div><div id="quote-view"></div>');
 const level=$('#level');level.value=choice;
 level.onchange=()=>{$('#quote-view').innerHTML=quoteMarkup(level.value)};level.onchange();
 $('#add-quote').onclick=()=>{quotes.add(level.value);$('#collection').textContent='Visa samling ('+quotes.size+')'};
 $('#collection').onclick=collect;
 $('#copy-quote').onclick=()=>copyQuotes([level.value]);
 $('#word-quote').onclick=()=>wordQuotes([level.value]);
}
function wordQuotes(list){
 const pictures=wordPictures(),body=[wp('ÖUP · Utdrag ur EBA:s riktlinjer',{b:true,sz:30})];
 for(const k of list){
  const c=quote(k);
  body.push(wp(c.heading,{sz:24,b:true,keep:true}),wp(c.body),wp(c.links.join('\n'),{sz:18,i:true}));
  for(const n of c.nums){
   const src=window.OUP_PAGES[c.l+'-'+n];
   const header=new DataView(Uint8Array.from(atob(src.slice(src.indexOf(',')+1,src.indexOf(',')+33)),ch=>ch.charCodeAt(0)).buffer);
   const ratio=header.getUint32(16)/header.getUint32(20);
   const height=Math.min(740,550/ratio),width=height*ratio;
   const pic={src,ext:'png',width:Math.floor(width),height:Math.floor(height),alt:'EBA original s. '+n};
   body.push(wp('Originalsida '+n+' · hela sidan som underlag',{i:true,keep:true}),wp(wordRuns([pic],pictures)));
  }
 }

  const doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body.join('')+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1418" w:right="1418" w:bottom="1418" w:left="1418" w:header="709" w:footer="709" w:gutter="0"/></w:sectPr></w:body></w:document>';
  const styles='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="21"/><w:lang w:val="sv-SE"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="80" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults></w:styles>';
  const files=[
    ['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
    ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ['word/_rels/document.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'+pictures.rels.join('')+'</Relationships>'],
    ['word/document.xml',doc],['word/styles.xml',styles],...pictures.files];

 dl(zip(files),'OUP-'+edition+'.docx');
}
