/* Approved Full Art crops live here, keyed by the stable card ID. */
(() => {
'use strict';
const presets=Object.freeze({});
const storageKey='arcane.fullArtFraming.v1';
const fields=[
  {key:'xPct',label:'Posição horizontal',min:-100,max:100,step:0.1,initial:0,unit:'%'},
  {key:'yPct',label:'Posição vertical',min:-100,max:100,step:0.1,initial:0,unit:'%'},
  {key:'zoom',label:'Zoom',min:0.5,max:4,step:0.01,initial:1,unit:'×'},
  {key:'rotationDeg',label:'Rotação',min:-180,max:180,step:1,initial:0,unit:'°'}
];
function normalize(value){
  return Object.fromEntries(fields.map(({key,min,max,step,initial})=>{
    const input=Number.isFinite(value?.[key])?value[key]:initial;
    const bounded=Math.min(max,Math.max(min,input));
    return [key,Number(bounded.toFixed(step===1?0:step===0.1?1:2))];
  }));
}
function properties(value){
  const {xPct,yPct,zoom,rotationDeg}=normalize(value);
  return {'--full-art-x':xPct+'%','--full-art-y':yPct+'%','--full-art-zoom':zoom,'--full-art-angle':rotationDeg+'deg'};
}
function applyPreset(html,id){
  if(!Object.hasOwn(presets,id))return html;
  const style=Object.entries(properties(presets[id])).map(([key,value])=>key+':'+value+';').join('');
  return html.replace(/^<div\b[^>]*>/,opening=>{
    const tag=opening.replace('class="card ','class="card art-framing ');
    return tag.includes(' style="')?tag.replace(' style="',' style="'+style):tag.slice(0,-1)+' style="'+style+'">';
  });
}
function readDrafts(){
  try{
    const data=JSON.parse(localStorage.getItem(storageKey)||'{}');
    if(data&&typeof data==='object'&&!Array.isArray(data))return data;
  }catch{}
  return {};
}
const drafts=readDrafts();
function open(c,back){
  const saved=readDrafts();
  let current=normalize(saved[c.id]??drafts[c.id]??presets[c.id]);
  displayInspection(`<section class="framing-workspace">
  <div class="framing-preview" aria-label="Prévia da carta Full Art">${cardHTML(c,null,undefined,'full')}</div>
  <div class="framing-controls">
    <h2 id="inspectTitle">${escDeck(c.name)}</h2>
    <p>Arraste para mover a arte. Use a roda do mouse, o gesto de pinça ou o controle de zoom.</p>
    ${fields.map(({key,label,min,max,step})=>`<label><span>${label}<output data-framing-value="${key}"></output></span><input data-framing-key="${key}" type="range" min="${min}" max="${max}" step="${step}"></label>`).join('')}
    <div class="framing-actions">
      <button type="button" data-framing-export>Exportar ajuste</button>
      <button type="button" data-framing-reset>Restaurar padrão</button>
      <button type="button" data-close>Voltar à carta</button>
    </div>
    <p class="framing-status" role="status"></p>
  </div>
 </section>`);
  const card=inspector.querySelector('.framing-preview .card');
  const status=inspector.querySelector('.framing-status');
  const controls=fields.map(field=>({...field,input:inspector.querySelector('[data-framing-key="'+field.key+'"]'),output:inspector.querySelector('[data-framing-value="'+field.key+'"]')}));
  inspector.querySelector('[data-close]').onclick=back;
  inspector.scrollTop=0;
  card.classList.add('art-framing');

  function draw(){
    for(const [key,value] of Object.entries(properties(current)))card.style.setProperty(key,value);
    for(const {key,unit,input,output} of controls){
      input.value=current[key];
      output.textContent=current[key].toLocaleString('pt-BR')+unit;
    }
  }
  function saveDraft(){
    drafts[c.id]=current;
    try{localStorage.setItem(storageKey,JSON.stringify({...readDrafts(),[c.id]:current}));}
    catch{status.textContent='Rascunho disponível nesta sessão. Exporte para conservar os valores.';}
  }
  function adjust(changes,save=false){
    current=normalize({...current,...changes});
    draw();
    if(save)saveDraft();
  }
  for(const {key,input} of controls)input.oninput=()=>adjust({[key]:input.valueAsNumber},true);

  const pointers=new Map();
  const gesture=()=>{
    const [a,b]=pointers.values();
    return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.hypot(a.x-b.x,a.y-b.y)}:a;
  };
  card.addEventListener('pointerdown',event=>{
    if(event.button!==0||pointers.size===2)return;
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    card.setPointerCapture(event.pointerId);
    card.classList.add('framing-dragging');
  });
  card.addEventListener('pointermove',event=>{
    if(!pointers.has(event.pointerId))return;
    const before=gesture();
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    const after=gesture(),bounds=card.getBoundingClientRect();
    const scale=before.distance>1?after.distance/before.distance:1;
    if(!bounds.width||!bounds.height)return;
    adjust({xPct:current.xPct+100*(after.x-before.x)/bounds.width,
      yPct:current.yPct+100*(after.y-before.y)/bounds.height,zoom:current.zoom*scale});
  });
  function endGesture(event){
    if(!pointers.delete(event.pointerId))return;
    if(!pointers.size)card.classList.remove('framing-dragging');
    saveDraft();
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])card.addEventListener(type,endGesture);
  card.addEventListener('wheel',event=>{
    event.preventDefault();
    const pixels=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?card.clientHeight:1);
    adjust({zoom:current.zoom*Math.exp(-Math.min(240,Math.max(-240,pixels))/650)},true);
  },{passive:false});
  inspector.querySelector('[data-framing-reset]').onclick=()=>{
    current=normalize(presets[c.id]);
    draw();
    saveDraft();
  };
  inspector.querySelector('[data-framing-export]').onclick=()=>{
    saveDraft();
    const data={version:1,id:c.id,name:c.name,finish:'full',framing:current};
    const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'}));
    const link=document.createElement('a');
    link.href=url;
    link.download=c.id.replace(/[^a-z0-9_-]/gi,'-')+'-full-art.json';
    inspector.appendChild(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    status.textContent='Arquivo '+link.download+' exportado. Envie o JSON para incorporar o ajuste.';
  };
  draw();
}
globalThis.FullArtFraming={applyPreset,open};
})();
