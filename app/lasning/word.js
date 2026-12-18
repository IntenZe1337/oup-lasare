// ÖUP. Återanvänder IRK-läsarens Word- och ZIP-rutiner från 87ab1e8.
function dl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(u){let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&0xFF]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
function zip(files){
  const enc=new TextEncoder(),parts=[],cd=[];let off=0;
  const u16=n=>[n&255,(n>>>8)&255],u32=n=>[n&255,(n>>>8)&255,(n>>>16)&255,(n>>>24)&255];
  files.forEach(([name,str])=>{const nm=enc.encode(name),data=str instanceof Uint8Array?str:enc.encode(str),c=crc32(data);
    const lh=new Uint8Array([...u32(0x04034b50),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(c),...u32(data.length),...u32(data.length),...u16(nm.length),...u16(0)]);
    parts.push(lh,nm,data);
    cd.push(new Uint8Array([...u32(0x02014b50),...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(c),...u32(data.length),...u32(data.length),...u16(nm.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),nm);
    off+=lh.length+nm.length+data.length});
  const cdl=cd.reduce((s,x)=>s+x.length,0);
  const end=new Uint8Array([...u32(0x06054b50),...u16(0),...u16(0),...u16(files.length),...u16(files.length),...u32(cdl),...u32(off),...u16(0)]);
  return new Blob([...parts,...cd,end],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}
function xe(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'')}
function wp(text,o={}){
  const rp=(o.b?'<w:b/>':'')+(o.i?'<w:i/>':'')+(o.sz?'<w:sz w:val="'+o.sz+'"/><w:szCs w:val="'+o.sz+'"/>':'')+(o.c?'<w:color w:val="'+o.c+'"/>':'');
  const pp=(o.style?'<w:pStyle w:val="'+o.style+'"/>':'')+(o.keep?'<w:keepNext/>':'')+'<w:spacing w:before="'+(o.before||0)+'" w:after="'+(o.after==null?80:o.after)+'"/>'+(o.ind?'<w:ind w:left="'+o.ind+'"'+(o.hang?' w:hanging="'+o.hang+'"':'')+'/>':'');
  const runs=(Array.isArray(text)?text:[[text,{}]]).map(([t,ro])=>{
    if(ro?.drawing)return ro.drawing;
    const r2=rp+(ro?.script?'<w:vertAlign w:val="'+(ro.script==='sup'?'superscript':'subscript')+'"/>':'')+(ro&&ro.b?'<w:b/>':'')+(ro&&ro.i?'<w:i/>':'');return String(t).split('\n').map((ln,i)=>(i?'<w:r><w:br/></w:r>':'')+'<w:r>'+(r2?'<w:rPr>'+r2+'</w:rPr>':'')+'<w:t xml:space="preserve">'+xe(ln)+'</w:t></w:r>').join('')}).join('');
  return '<w:p><w:pPr>'+pp+'</w:pPr>'+runs+'</w:p>';
}
function wordPictures(){
  const files=[],rels=[],seen=new Map();
  let count=0;
  function drawing(r){
    let rel=seen.get(r.src);
    if(!rel){
      const file='media/image'+(seen.size+1)+'.'+r.ext;
      rel='rId'+(seen.size+2);seen.set(r.src,rel);
      const data=atob(r.src.slice(r.src.indexOf(',')+1));
      files.push(['word/'+file,Uint8Array.from(data,ch=>ch.charCodeAt(0))]);
      rels.push('<Relationship Id="'+rel+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="'+file+'"/>')
    }
    const size='cx="'+r.width*9525+'" cy="'+r.height*9525+'"',id=++count;
    return '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent '+size+'/>'+
      '<wp:docPr id="'+id+'" name="Bild '+id+'" descr="'+xe(r.alt)+'"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'+
      '<pic:pic><pic:nvPicPr><pic:cNvPr id="'+id+'" name="Bild '+id+'"/><pic:cNvPicPr/></pic:nvPicPr>'+
      '<pic:blipFill><a:blip r:embed="'+rel+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'+
      '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext '+size+'/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic>'+
      '</a:graphicData></a:graphic></wp:inline></w:drawing></w:r>'
  }
  return {files,rels,drawing}
}
function wordRuns(runs,pictures){
  return runs.map(r=>r.src?['',{drawing:pictures.drawing(r)}]:r.script?[r.value,{script:r.script}]:[r.text??r,{}])
}
