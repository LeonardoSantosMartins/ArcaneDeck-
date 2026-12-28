/* Approved Full Art crops live here, keyed by the stable card ID. */
(() => {
'use strict';
const presets=Object.freeze({
  "sereia_profundezas": {"xPct":29,"yPct":0,"zoom":1,"rotationDeg":0},
  "pescador_costa": {"xPct":34,"yPct":0,"zoom":1,"rotationDeg":0},
  "marinheira_real": {"xPct":-37,"yPct":0,"zoom":1,"rotationDeg":0},
  "lombre": {"xPct":10,"yPct":0,"zoom":1,"rotationDeg":0},
  "hrim": {"xPct":-5,"yPct":0,"zoom":1,"rotationDeg":0},
  "jovem_hrim": {"xPct":61,"yPct":0,"zoom":1,"rotationDeg":0},
  "historiadora_costeira": {"xPct":-10,"yPct":0,"zoom":1,"rotationDeg":0},
  "ferreiro_caranguejo": {"xPct":-24,"yPct":0,"zoom":1,"rotationDeg":0},
  "devota_oceano": {"xPct":25,"yPct":0,"zoom":1,"rotationDeg":0},
  "coracao_mar": {"xPct":-2,"yPct":0,"zoom":1,"rotationDeg":0},
  "arauto_diluvio": {"xPct":12,"yPct":0,"zoom":1,"rotationDeg":0},
  "reino_mares": {"xPct":0,"yPct":0,"zoom":1,"rotationDeg":0},
  "canhao_mar": {"xPct":5,"yPct":0,"zoom":1,"rotationDeg":0},
  "povo_costeiro": {"xPct":-34,"yPct":0,"zoom":1,"rotationDeg":0},
  "tartaruga_peregrina": {"xPct":25,"yPct":0,"zoom":1,"rotationDeg":0},
  "elf_king": {"xPct":0,"yPct":28.2,"zoom":1.59,"rotationDeg":0},
  "aureon": {"xPct":-66.8,"yPct":1.2,"zoom":1.17,"rotationDeg":0},
  "caipora": {"xPct":-16,"yPct":-0.6,"zoom":0.99,"rotationDeg":0},
  "c9": {"xPct":23.7,"yPct":17,"zoom":1.38,"rotationDeg":0},
  "vig_19": {"xPct":-2,"yPct":43.8,"zoom":1.88,"rotationDeg":0},
  "nimbelia": {"xPct":45.4,"yPct":-0.2,"zoom":1,"rotationDeg":0},
  "nagara": {"xPct":5.6,"yPct":8.8,"zoom":1.18,"rotationDeg":0},
  "vig_20": {"xPct":-1.2,"yPct":40.8,"zoom":1.88,"rotationDeg":0},
  "vig_12": {"xPct":28.5,"yPct":8.1,"zoom":1.18,"rotationDeg":0},
  "elfo_aprendiz": {"xPct":16.8,"yPct":0.6,"zoom":1.01,"rotationDeg":0},
  "planta_arvore": {"xPct":-29.1,"yPct":19.8,"zoom":1.38,"rotationDeg":0},
  "boitata": {"xPct":-20,"yPct":5.9,"zoom":1.18,"rotationDeg":0},
  "boto_cardume": {"xPct":-37.2,"yPct":0.5,"zoom":1.01,"rotationDeg":0},
  "planta_broto": {"xPct":-25.2,"yPct":0.9,"zoom":1.01,"rotationDeg":0},
  "c2": {"xPct":-30.6,"yPct":-0.1,"zoom":1.07,"rotationDeg":0},
  "vig_13": {"xPct":8,"yPct":0.2,"zoom":1.01,"rotationDeg":0},
  "caveira_guerreira": {"xPct":-8,"yPct":8.4,"zoom":1.18,"rotationDeg":0},
  "caveirinho": {"xPct":10.4,"yPct":-0.4,"zoom":1.01,"rotationDeg":0},
  "c4": {"xPct":-36,"yPct":3.1,"zoom":1.07,"rotationDeg":0},
  "planta_colosso": {"xPct":-30.8,"yPct":8.6,"zoom":1.18,"rotationDeg":0},
  "cuca": {"xPct":-13.2,"yPct":11.4,"zoom":1.25,"rotationDeg":0},
  "curupira": {"xPct":55.3,"yPct":3.7,"zoom":1.07,"rotationDeg":0},
  "dragao_montanha": {"xPct":-56,"yPct":6.8,"zoom":1.15,"rotationDeg":0},
  "dragao_brasa": {"xPct":-25.6,"yPct":9,"zoom":1.18,"rotationDeg":0},
  "dragao_ventos": {"xPct":-17.2,"yPct":0.4,"zoom":1.01,"rotationDeg":0},
  "dragao_guardiao": {"xPct":-52.2,"yPct":0.3,"zoom":1.01,"rotationDeg":0},
  "dragao_renascido": {"xPct":-49.1,"yPct":0.3,"zoom":1.07,"rotationDeg":0},
  "nuvens_escorpiao": {"xPct":31.9,"yPct":8.7,"zoom":1.18,"rotationDeg":0},
  "flor_renascer": {"xPct":-0.4,"yPct":-1,"zoom":0.97,"rotationDeg":0},
  "gorgona_dunas": {"xPct":-31.2,"yPct":0.6,"zoom":1.01,"rotationDeg":0},
  "vig_18": {"xPct":-30.2,"yPct":-0.8,"zoom":1.01,"rotationDeg":0},
  "serpente_guarda": {"xPct":0.4,"yPct":2.1,"zoom":1.01,"rotationDeg":0},
  "iara": {"xPct":-41.9,"yPct":0.1,"zoom":1.01,"rotationDeg":0},
  "c7": {"xPct":-30.2,"yPct":2.5,"zoom":1.07,"rotationDeg":0},
  "c6": {"xPct":-20,"yPct":0,"zoom":1.01,"rotationDeg":0},
  "mamba": {"xPct":-25.5,"yPct":-0.1,"zoom":1.01,"rotationDeg":0},
  "nuvens_correio": {"xPct":15.9,"yPct":-1,"zoom":1.01,"rotationDeg":0},
  "vig_21": {"xPct":-54.4,"yPct":0.8,"zoom":1.01,"rotationDeg":0},
  "mares_feiticeira": {"xPct":-13.2,"yPct":-1.2,"zoom":1.01,"rotationDeg":0},
  "nuvens_protetora": {"xPct":18,"yPct":0.6,"zoom":1.01,"rotationDeg":0},
  "nuvens_rato": {"xPct":22.4,"yPct":-0.9,"zoom":1.01,"rotationDeg":0},
  "ovos": {"xPct":-16.8,"yPct":1.2,"zoom":1.13,"rotationDeg":0},
  "vig_23": {"xPct":37.2,"yPct":-0.6,"zoom":1.01,"rotationDeg":0},
  "peixes": {"xPct":-30.3,"yPct":0,"zoom":1.01,"rotationDeg":0},
  "c8": {"xPct":-25.7,"yPct":-0.6,"zoom":1.07,"rotationDeg":0},
  "c1": {"xPct":-32.1,"yPct":3,"zoom":1.07,"rotationDeg":0},
  "saci": {"xPct":-16.8,"yPct":0.7,"zoom":1.01,"rotationDeg":0},
  "coral": {"xPct":-21.1,"yPct":-0.5,"zoom":1.01,"rotationDeg":0},
  "serpente_venenosa": {"xPct":-37.7,"yPct":0.3,"zoom":1.01,"rotationDeg":0},
  "vig_3": {"xPct":32.4,"yPct":0.6,"zoom":1.01,"rotationDeg":0},
  "nuvens_raposa": {"xPct":25,"yPct":0.8,"zoom":1.01,"rotationDeg":0},
  "vig_6": {"xPct":61.8,"yPct":-0.6,"zoom":1.01,"rotationDeg":0},
  "nuvens_batedora": {"xPct":44.4,"yPct":-0.9,"zoom":1.01,"rotationDeg":0},
  "chamado_dragoes": {"xPct":-37.5,"yPct":5.2,"zoom":1.13,"rotationDeg":0},
  "vig_1": {"xPct":-33.1,"yPct":-0.3,"zoom":1.01,"rotationDeg":0},
  "evolucao_guiada": {"xPct":44.8,"yPct":-4.3,"zoom":1.13,"rotationDeg":0},
  "renascer_flora": {"xPct":18.8,"yPct":4.1,"zoom":1.13,"rotationDeg":0},
  "nuvens_reprimenda": {"xPct":8.4,"yPct":0.6,"zoom":1.01,"rotationDeg":0},
  "m1": {"xPct":-37.1,"yPct":-1.2,"zoom":1.07,"rotationDeg":0},
  "i1": {"xPct":41.4,"yPct":-0.6,"zoom":1.07,"rotationDeg":0},
  "cinzas": {"xPct":-50.2,"yPct":1.7,"zoom":1.08,"rotationDeg":0},
  "farejar_ferramentas": {"xPct":-24,"yPct":0.6,"zoom":1.13,"rotationDeg":0},
  "troca_estrategica": {"xPct":70,"yPct":-0.7,"zoom":1.13,"rotationDeg":0},
  "nuvens_condutor": {"xPct":-26.8,"yPct":-0.5,"zoom":1.01,"rotationDeg":0},
  "vig_22": {"xPct":-48,"yPct":-0.6,"zoom":1.01,"rotationDeg":0}
});
const storageKey='arcane.fullArtFraming.v1';
const fields=[
  {key:'xPct',label:'Posição horizontal',min:-100,max:100,step:0.1,initial:0,unit:'%'},
  {key:'yPct',label:'Posição vertical',min:-100,max:100,step:0.1,initial:0,unit:'%'},
  {key:'zoom',label:'Zoom',min:0.05,max:8,step:0.01,initial:1,unit:'×'},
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
// Keep the entire intrinsic image on a movable layer. The old zoom=1
// still means cover, but pixels outside the card are no longer discarded.
function withArtLayer(html){
  if(html.includes('class="framing-art-layer"'))return html;
  return html.replace(/<div class="artw" style="background-image:([^"]*)">/, (tag,background)=>{
    const sources=Array.from(background.matchAll(/url\('([^']*)'\)/g),m=>m[1]);
    if(!sources.length)return tag;
    const attr=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    return tag+'<div class="framing-art-layer" aria-hidden="true"><img alt="" draggable="false" decoding="async" src="'+attr(sources[0])+'"'+(sources[1]?' data-framing-fallback="'+attr(sources[1])+'"':'')+' onload="FullArtFraming.artLoaded(this)" onerror="FullArtFraming.artFailed(this)"></div>';
  });
}
function artLoaded(img){
  if(!img.naturalWidth||!img.naturalHeight)return;
  img.style.setProperty('--framing-image-ratio',img.naturalWidth/img.naturalHeight);
  img.closest('.artw')?.classList.add('framing-source-ready');
}
function artFailed(img){
  const fallback=img.dataset.framingFallback;
  if(fallback){delete img.dataset.framingFallback;img.src=fallback;}
}
function fitValues(cardWidth,cardHeight,imageWidth,imageHeight){
  if(!cardWidth||!cardHeight||!imageWidth||!imageHeight)return normalize();
  const cover=Math.max(cardWidth/imageWidth,cardHeight/imageHeight);
  const fit=Math.min(cardWidth/imageWidth,cardHeight/imageHeight);
  const zoom=Math.max(0.05,Math.floor((fit/cover+1e-9)*100)/100);
  // Compensate the existing 44% vertical background anchor.
  const yPct=-6*(imageHeight*cover/cardHeight-1)*zoom;
  return normalize({xPct:0,yPct,zoom,rotationDeg:0});
}
function applyPreset(html,id){
  if(!Object.hasOwn(presets,id))return html;
  const style=Object.entries(properties(presets[id])).map(([key,value])=>key+':'+value+';').join('');
  return withArtLayer(html).replace(/^<div\b[^>]*>/,opening=>{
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
const drafts=Object.create(null);
function exportDrafts(){
  const cards=Object.entries({...readDrafts(),...drafts}).flatMap(([id,value])=>{
    if(!Object.hasOwn(CARDS,id)||!value||typeof value!=='object'||Array.isArray(value))return [];
    const framing=normalize(value),original=normalize(presets[id]);
    if(fields.every(({key})=>framing[key]===original[key]))return [];
    return [{id,name:CARDS[id].name,framing}];
  }).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR')||a.id.localeCompare(b.id));
  return {version:1,finish:'full',cards};
}
function open(c,back,finish='full'){
  const allowed=()=>window.ArcaneAccount?.canFrameArt?.()===true&&document.querySelector('#col')?.classList.contains('on');
  if(!allowed()||!['full','golden'].includes(finish))return false;
  const saved=readDrafts();
  let initialFit=!Object.hasOwn(drafts,c.id)&&!Object.hasOwn(saved,c.id)&&!Object.hasOwn(presets,c.id);
  let current=normalize(drafts[c.id]??saved[c.id]??presets[c.id]);
  displayInspection(`<section class="framing-workspace">
  <div class="framing-preview" aria-label="Prévia da carta ${CardFinishes.labels[finish]}">${withArtLayer(cardHTML(c,null,undefined,finish))}</div>
  <div class="framing-controls">
    <h2 id="inspectTitle">${escDeck(c.name)}</h2>
    <p>O ajuste vale para Full Art e Dourada. Arraste para mover e use a roda do mouse, a pinça ou o zoom para preencher a carta.</p>
    ${fields.map(({key,label,min,max,step})=>`<label><span>${label}<output data-framing-value="${key}"></output></span><input data-framing-key="${key}" type="range" min="${min}" max="${max}" step="${step}"></label>`).join('')}
    <div class="framing-actions">
      <button type="button" data-framing-export>Copiar todos os ajustes</button>
      <button type="button" data-framing-fit>Ver arte inteira</button>
      <button type="button" data-framing-reset>Restaurar padrão</button>
      <button type="button" data-close>Voltar à carta</button>
    </div>
    <p class="framing-status" role="status"></p>
    <textarea class="framing-export" aria-label="Ajustes de Full Art e Dourada" readonly hidden></textarea>
  </div>
 </section>`);
  const card=inspector.querySelector('.framing-preview .card');
  const status=inspector.querySelector('.framing-status');
  const exportText=inspector.querySelector('.framing-export');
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
    if(!allowed())return;
    drafts[c.id]=current;
    try{
      localStorage.setItem(storageKey,JSON.stringify({...readDrafts(),...drafts}));
      for(const id of Object.keys(drafts))delete drafts[id];
    }catch{status.textContent='Rascunho disponível nesta sessão. Copie os ajustes para conservar os valores.';}
  }
  function adjust(changes,save=false){
    if(!allowed())return;
    initialFit=false;
    current=normalize({...current,...changes});
    draw();
    if(save)saveDraft();
  }
  for(const {key,input} of controls)input.oninput=()=>adjust({[key]:input.valueAsNumber},true);

  const source=card.querySelector('.framing-art-layer>img');
  function fitSource(save=false){
    if(source&&(!source.naturalWidth||!source.naturalHeight))return false;
    current=source?fitValues(card.clientWidth,card.clientHeight,source.naturalWidth,source.naturalHeight):normalize();
    draw();
    if(save){initialFit=false;saveDraft();}
    return true;
  }
  function fitOnLoad(){
    if(source)artLoaded(source);
    if(initialFit&&fitSource())initialFit=false;
  }
  if(source){
    source.addEventListener('load',fitOnLoad);
    if(source.complete&&source.naturalWidth)fitOnLoad();
  }
  inspector.querySelector('[data-framing-fit]').onclick=()=>{
    if(!fitSource(true))status.textContent='A arte ainda não está disponível.';
  };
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
    initialFit=false;
    current=normalize(presets[c.id]);
    draw();
    saveDraft();
  };
  inspector.querySelector('[data-framing-export]').onclick=async()=>{
    if(!allowed())return;
    if(initialFit&&source&&!source.naturalWidth){status.textContent='A arte ainda não está disponível.';return;}
    saveDraft();
    const batch=exportDrafts();
    if(!batch.cards.length){
      exportText.hidden=true;
      status.textContent='Ajuste pelo menos uma carta para copiar.';
      return;
    }
    exportText.value=JSON.stringify(batch,null,2);
    exportText.hidden=false;
    try{
      await navigator.clipboard.writeText(exportText.value);
      status.textContent=batch.cards.length===1?'Ajuste copiado. Cole o texto no chat.':batch.cards.length+' ajustes copiados. Cole o texto no chat.';
    }catch{
      exportText.focus();
      exportText.select();
      status.textContent='Selecione e copie o texto abaixo para colar no chat.';
    }
  };
  draw();
}
globalThis.FullArtFraming={applyPreset,open,artLoaded,artFailed,fitValues};
})();
