/* Image-only deck PDF. No CDN, external service, or browser print dialog. */
window.DeckPDF=(()=>{
'use strict';
const W=300,H=420,PW=750,PH=1050,MM=72/25.4;
const ascii=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
const stream=(dict,bytes)=>[ascii('<< '+dict+' /Length '+bytes.length+' >>\nstream\n'),bytes,ascii('\nendstream')];
const number=n=>n.toFixed(4);
function pdfParts(pages){
 if(!pages.length||pages.some(p=>!p.length||p.length>9))throw Error('Paginação inválida.');
 const objects=[null],reserve=()=>objects.push(null)-1;
 const catalog=reserve(),tree=reserve(),images=new Map(),children=[];
 const ref=n=>n+' 0 R';
 for(const page of pages){
  const pageId=reserve(),contentId=reserve(),resources=[],commands=[];
  children.push(pageId);
  for(const [i,image] of page.entries()){
   if(!images.has(image)){
    const id=reserve();images.set(image,id);
    objects[id]=stream('/Type /XObject /Subtype /Image /Width '+PW+' /Height '+PH+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode',image);
   }
   const key='I'+i;
   resources.push('/'+key+' '+ref(images.get(image)));
   const x=number((10.5+(i%3)*63)*MM),y=number((297-16.2-(Math.floor(i/3)+1)*88.2)*MM),w=number(63*MM),h=number(88.2*MM);
   commands.push('q '+w+' 0 0 '+h+' '+x+' '+y+' cm /'+key+' Do Q');
   commands.push('0.3 w 0.65 G '+x+' '+y+' '+w+' '+h+' re S');
  }
  objects[contentId]=stream('',ascii(commands.join('\n')));
  objects[pageId]=[ascii('<< /Type /Page /Parent '+ref(tree)+' /MediaBox [0 0 '+number(210*MM)+' '+number(297*MM)+'] /Resources << /XObject << '+resources.join(' ')+' >> >> /Contents '+ref(contentId)+' >>')];
 }
 objects[catalog]=[ascii('<< /Type /Catalog /Pages '+ref(tree)+' >>')];
 objects[tree]=[ascii('<< /Type /Pages /Count '+children.length+' /Kids ['+children.map(ref).join(' ')+'] >>')];
 const parts=[ascii('%PDF-1.4\n'),Uint8Array.of(37,226,227,207,211,10)],offsets=[0];
 let pos=parts.reduce((n,b)=>n+b.length,0);
 const push=b=>{parts.push(b);pos+=b.length;};
 for(let id=1;id<objects.length;id++){
  offsets.push(pos);push(ascii(id+' 0 obj\n'));for(const b of objects[id])push(b);push(ascii('\nendobj\n'));
 }
 const xref=pos;
 push(ascii('xref\n0 '+objects.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+objects.length+' /Root '+ref(catalog)+' >>\nstartxref\n'+xref+'\n%%EOF\n'));
 return parts;
}
function dataURL(blob){
 return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Não foi possível ler a imagem.'));reader.readAsDataURL(blob);});
}
function assetLoader(){
 const cache=new Map();
 return input=>{
  if(input.startsWith('data:')||input.startsWith('#'))return Promise.resolve(input);
  const url=new URL(input,document.baseURI).href;
  if(!cache.has(url))cache.set(url,(async()=>{
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
   try{
    const response=await fetch(url,{signal:controller.signal,credentials:'same-origin'});
    if(!response.ok)throw Error('Imagem indisponível.');
    const blob=await response.blob();
    if(!blob.type.startsWith('image/'))throw Error('Recurso não é uma imagem.');
    return await dataURL(blob);
   }finally{clearTimeout(timer);}
  })().catch(()=>null));
  return cache.get(url);
 };
}
async function inlineURLs(value,load){
 const found=[...value.matchAll(/url\("([^"]+)"\)|url\('([^']+)'\)|url\(([^)]+)\)/g)];
 if(!found.length)return value;
 const results=await Promise.all(found.map(m=>load(m[1]||m[2]||m[3])));
 if(results.every(x=>!x))throw Error('Uma imagem da carta não carregou.');
 let out='',at=0;
 found.forEach((m,i)=>{out+=value.slice(at,m.index)+(results[i]?'url("'+results[i]+'")':'none');at=m.index+m[0].length;});
 return out+value.slice(at);
}
async function copyStyle(src,dst,load,pseudo=null){
 const cs=getComputedStyle(src,pseudo);
 const jobs=[];
 for(const key of cs){
  if(key.startsWith('--')||key==='content'||key.startsWith('animation')||key.startsWith('transition')||key==='cursor')continue;
  const value=cs.getPropertyValue(key);
  if(value.includes('url('))jobs.push(inlineURLs(value,load).then(v=>dst.style.setProperty(key,v)));
  else dst.style.setProperty(key,value);
 }
 dst.style.setProperty('animation','none','important');
 dst.style.setProperty('transition','none','important');
 dst.style.setProperty('content-visibility','visible','important');
 await Promise.all(jobs);
}
async function cloneRendered(src,load){
 if(src.nodeType!==1)return src.cloneNode(false);
 const clone=src.cloneNode(false);
 for(const attr of [...clone.attributes])if(attr.name.startsWith('on')||['style','src','srcset','loading','decoding','data-framing-fallback'].includes(attr.name))clone.removeAttribute(attr.name);
 await copyStyle(src,clone,load);
 if(src.tagName==='IMG'){
  const url=await load(src.currentSrc||src.src)||await (src.dataset.framingFallback?load(src.dataset.framingFallback):Promise.resolve(null));
  if(!url)throw Error('Uma ilustração não carregou.');
  clone.setAttribute('src',url);
 }
 async function pseudo(which){
  if(src.namespaceURI!=='http://www.w3.org/1999/xhtml')return;
  const css=getComputedStyle(src,which),content=css.content;
  if(css.display==='none'||content==='none'||content==='normal')return;
  const node=document.createElement('span');
  await copyStyle(src,node,load,which);
  if(/^".*"$/.test(content))node.textContent=content.slice(1,-1);
  clone.append(node);
 }
 await pseudo('::before');
 for(const child of src.childNodes)await (async()=>{clone.append(await cloneRendered(child,load));})();
 await pseudo('::after');
 return clone;
}
async function loadImage(url){
 return new Promise((resolve,reject)=>{
  const image=new Image();let done=false;
  const finish=ok=>{if(done)return;done=true;clearTimeout(timer);ok?resolve(image):reject(Error('O navegador não conseguiu rasterizar a carta.'));};
  const timer=setTimeout(()=>finish(false),15000);
  image.onload=()=>finish(true);image.onerror=()=>finish(false);image.src=url;
 });
}
async function rasterCard(stage,html,load){
 stage.innerHTML=html;
 const card=stage.firstElementChild;if(!card)throw Error('Carta indisponível.');
 // Wait for the framing image's intrinsic dimensions, including its fallback.
 for(const img of card.querySelectorAll('img')){
  const url=await load(img.currentSrc||img.src)||await (img.dataset.framingFallback?load(img.dataset.framingFallback):Promise.resolve(null));
  if(!url)throw Error('Uma ilustração não carregou.');
  img.removeAttribute('onerror');img.src=url;
  await img.decode();
  if(img.closest('.framing-art-layer'))window.FullArtFraming?.artLoaded?.(img);
 }
 await document.fonts?.ready;
 const clone=await cloneRendered(card,load);
 clone.style.setProperty('width',W+'px','important');clone.style.setProperty('height',H+'px','important');
 clone.style.setProperty('margin','0','important');clone.style.setProperty('transform','none','important');
 const wrapper=document.createElement('div');wrapper.style.cssText='width:'+W+'px;height:'+H+'px;margin:0;overflow:hidden;position:relative';wrapper.append(clone);
 const markup=new XMLSerializer().serializeToString(wrapper);
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'"><foreignObject width="100%" height="100%">'+markup+'</foreignObject></svg>';
 // A self-contained SVG data URL remains origin-clean in compatible browsers.
 const image=await loadImage('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg));
 const canvas=document.createElement('canvas');canvas.width=PW;canvas.height=PH;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw Error('Canvas indisponível.');
 try{
  ctx.drawImage(image,0,0,PW,PH);
  const pixels=ctx.getImageData(0,0,PW,PH).data;
  let visible=0;for(let i=3;i<pixels.length;i+=4096)if(pixels[i]>0)visible++;
  if(!visible)throw Error('A imagem da carta saiu vazia.');
  ctx.globalCompositeOperation='destination-over';ctx.fillStyle='#fff';ctx.fillRect(0,0,PW,PH);
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Falha ao gerar JPEG.')),'image/jpeg',0.95));
  return new Uint8Array(await blob.arrayBuffer());
 }finally{canvas.width=canvas.height=1;}
}
async function generate(root,rows,render,progress=()=>{},cancel=()=>false){
 if(!rows.length)throw Error('Nenhuma carta para exportar.');
 const stage=document.createElement('div');stage.className='deckPrintCell deckRasterStage';stage.setAttribute('aria-hidden','true');
 stage.style.cssText='position:fixed!important;left:-10000px!important;top:0!important;width:'+W+'px!important;height:'+H+'px!important;overflow:hidden;pointer-events:none;contain:none;aspect-ratio:auto;';
 root.append(stage);
 const cache=new Map(),load=assetLoader(),pages=[];
 try{
  for(let i=0;i<rows.length;i++){
   if(cancel())throw Error('Exportação cancelada.');
   const row=rows[i],key=row.id+':'+row.finish;
   progress(i,rows.length);
   if(!cache.has(key)){
    try{cache.set(key,await rasterCard(stage,render(row),load));}
    catch(e){throw Error((row.id||'Carta')+': '+e.message);}
   }
   if(i%9===0)pages.push([]);
   pages.at(-1).push(cache.get(key));
  }
  if(cancel())throw Error('Exportação cancelada.');
  progress(rows.length,rows.length);
  return new Blob(pdfParts(pages),{type:'application/pdf'});
 }finally{stage.remove();}
}
return Object.freeze({generate,pdfParts});
})();