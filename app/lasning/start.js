(async()=>{
 try{
  DATA=window.OUP_DATA;
  for(const l of ['sv','en']){IDX[l]=new Map(DATA[l].records.map(r=>[r.id,r]));DEF[l]=prepDefs(l);prepareIndex(l)}
  makeGroups();events();draw();attach();
  $('#load-status').hidden=true;if(location.protocol==='file:' || location.pathname.endsWith('/offline.html'))$('#offline').hidden=true;
  openAddress();
  const n=validWork().length;if(n)$('#notes').textContent='Fästa & anteckningar ('+n+')';
 }catch(e){console.error(e);$('#load-status').textContent='Det gick inte att läsa in texten. Försök ladda om sidan.'}
})();
