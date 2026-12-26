/* Cosmetic unlocks and individual collection quantities; the four-copy rule is shared across finishes. */
(() => {
'use strict';
const labels={normal:'Normal',shiny:'Brilhante',full:'Full Art',golden:'Dourada'};
const known=v=>Object.hasOwn(labels,v);
const finishBits={shiny:1,full:2,golden:4};
// Exactly 1 in 100,000 per randomly awarded card; preserve Full Art and shiny rates.
function roll(x){return x<.00001?'golden':x<.01001?'full':x<.10001?'shiny':'normal'}
function mask(value){return Number.isInteger(value)?value&7:0}
function grant(target,id,finish){
 if(!target||!Object.hasOwn(CARDS,id)||!known(finish)||finish==='normal')return false;
 const map=target.cardFinishes??={};const old=mask(map[id]),next=old|finishBits[finish];
 if(next===old)return false;map[id]=next;return true;
}
function merge(target,source){
 let changed=false;
 for(const [id,bits] of Object.entries(source||{})){
  if(mask(bits)&1)changed=grant(target,id,'shiny')||changed;
  if(mask(bits)&2)changed=grant(target,id,'full')||changed;
  if(mask(bits)&4)changed=grant(target,id,'golden')||changed;
 }return changed;
}
function unlocked(data,id,finish){
 return finish==='normal'||(Object.hasOwn(finishBits,finish)&&!!(mask(data?.cardFinishes?.[id])&finishBits[finish]));
}

// Collection quantities are independent of the legacy cosmetic-unlock bitmask.
// Normal copies are the remainder of col[id]; special copies are stored explicitly.
const copyOrder=['golden','full','shiny'];
function copyCounts(data,id){
 const total=Number.isSafeInteger(data?.col?.[id])&&data.col[id]>0?data.col[id]:0;
 const out={normal:total,shiny:0,full:0,golden:0};
 const saved=data?.cardFinishCounts;
 const selected=data?.cardFinishSelected?.[id];
 const order=copyOrder.includes(selected)?[selected,...copyOrder.filter(v=>v!==selected)]:copyOrder;
 for(const v of order){
   const raw=saved===undefined?(unlocked(data,id,v)?1:0):saved?.[id]?.[v];
   const n=Number.isSafeInteger(raw)&&raw>0?Math.min(raw,out.normal):0;
   out[v]=n;out.normal-=n;
 }
 return out;
}
function initializeCounts(data){
 const map={};
 for(const id of Object.keys(data.col||{})){
   if(!Object.hasOwn(CARDS,id))continue;
   const counts=copyCounts(data,id),special={};
   for(const v of copyOrder)if(counts[v])special[v]=counts[v];
   if(Object.keys(special).length)map[id]=special;
 }
 data.cardFinishCounts=map;return data;
}
// Called before col[id] is incremented, so migration never treats a new copy as legacy.
function recordCopy(data,id,finish='normal'){
 if(!Object.hasOwn(CARDS,id)||!known(finish))return false;
 if(data.cardFinishCounts===undefined)initializeCounts(data);
 if(finish!=='normal'){
   const copies=(data.cardFinishCounts[id]??={});
   copies[finish]=(copies[finish]||0)+1;
 }
 return true;
}
// Existing dismantling consumes normal copies first; the actual finish is disclosed.
function removeCopy(data,id){
 if(data.cardFinishCounts===undefined)initializeCounts(data);
 const counts=copyCounts(data,id);
 const finish=['normal','shiny','full','golden'].find(v=>counts[v]>0);
 if(!finish)return null;
 if(finish!=='normal'){
   const copies=data.cardFinishCounts[id];
   if(--copies[finish]===0)delete copies[finish];
   if(!Object.keys(copies).length)delete data.cardFinishCounts[id];
 }
 return finish;
}
// Older pending loot did not save per-copy finishes. Recover at most one of each
// known unlock for unlabelled entries; new loot records the exact finish.
function runEntries(run){
 const loot=Array.isArray(run?.loot)?run.loot:[];
 const seen={};
 for(const item of loot)if(!item.converted&&known(item.finish)&&item.finish!=='normal')
   (seen[item.id]??=new Set()).add(item.finish);
 return loot.map(item=>{
   if(known(item.finish))return item;
   const used=(seen[item.id]??=new Set());
   const finish=!item.converted?copyOrder.find(v=>unlocked(run,item.id,v)&&!used.has(v))||'normal':'normal';
   used.add(finish);
   return {...item,finish};
 });
}
function collectionCounts(data,id,run=null){
 const counts=copyCounts(data,id);
 for(const item of runEntries(run))if(!item.converted&&item.id===id)counts[item.finish]++;
 return counts;
}

function preferred(data,id){
 const v=data?.cardFinishSelected?.[id];if(known(v)&&unlocked(data,id,v))return v;
 return unlocked(data,id,'golden')?'golden':unlocked(data,id,'full')?'full':unlocked(data,id,'shiny')?'shiny':'normal';
}
function equip(data,id,v){
 if(!Object.hasOwn(CARDS,id)||!known(v)||!unlocked(data,id,v))return false;
 (data.cardFinishSelected??={})[id]=v;return true;
}
function decorate(html,finish){
 if(!Object.hasOwn(finishBits,finish))return html;
 return html.replace('class="card ','class="card finish-'+finish+' ');
}
function snapshot(data,deck){
 const out={};for(const id of new Set([deck.king,...Object.keys(deck.cards||{})])){
  if(!Object.hasOwn(CARDS,id))continue;
  const v=preferred(data,id);if(v!=='normal')out[id]=v;
 }return out;
}
function safeMap(input){
 const out={};if(!input||typeof input!=='object'||Array.isArray(input))return out;
 for(const [id,v] of Object.entries(input))if(Object.hasOwn(CARDS,id)&&Object.hasOwn(finishBits,v))out[id]=v;
 return out;
}
// Fixed cosmetic allocation by enemy profile and effective AI rank.
// Quotas refer to different card IDs, not individual copies. Basic and special
// energies retain their normal appearance to avoid large stacks of rare finishes.
const enemyQuotas=[[1,0],[2,0],[2,1],[3,2],[4,3],[5,4]];
function enemyHash(seed){
 let h=2166136261;
 for(let i=0;i<seed.length;i++)h=Math.imul(h^seed.charCodeAt(i),16777619);
 return h>>>0;
}
function enemyFinishes(profile,rank=profile?.rank,cards=profile?.cards){
 const out={};if(!profile)return out;
 // The flagship Master is entirely Full Art, including energy and king.
 if(profile.allFullArt){
   for(const [id,n] of Object.entries(cards||{}))if(n>0&&Object.hasOwn(CARDS,id))out[id]='full';
   if(CARDS[profile.king]?.type==='king')out[profile.king]='full';
   return out;
 }
 if(profile.dragonShowcase){
   for(const [id,n] of Object.entries(cards||{}))if(n>0&&Object.hasOwn(CARDS,id))out[id]=CARDS[id].type==='creature'&&CARDS[id].classifications?.includes('Dragão')?'full':'shiny';
   if(CARDS[profile.king]?.type==='king')out[profile.king]='shiny';
   return out;
 }
 const n=Math.max(0,Math.min(5,Math.floor(Number(rank)||0)));
 const [shiny,full]=enemyQuotas[n];
 const seed=String(profile.id||profile.king||'enemy');
 const ids=Object.keys(cards||{}).filter(id=>cards[id]>0&&Object.hasOwn(CARDS,id)&&!['energy','king'].includes(CARDS[id].type));
 ids.sort((a,b)=>Number(b===profile.icon)-Number(a===profile.icon)||enemyHash(seed+':'+a)-enemyHash(seed+':'+b)||(a<b?-1:a>b?1:0));
 for(const id of ids.slice(0,full))out[id]='full';
 for(const id of ids.slice(full,full+shiny))out[id]='shiny';
 if(CARDS[profile.king]?.type==='king'&&n>=3)out[profile.king]=n>=4?'full':'shiny';
 return out;
}
function controls(data,id,preview=preferred(data,id),canEquip=true,run=null,basicEnergy=false){
 const counts=collectionCounts(data,id,run);
 if(basicEnergy)counts.normal='∞';
 if(!known(preview))preview='normal';
 const available=canEquip&&unlocked(data,id,preview),selected=available&&preferred(data,id)===preview;
 const status=selected?'Equipada':available?'Desbloqueada':!canEquip?(unlocked(data,id,preview)?'Desbloqueada · obtenha uma cópia para jogar':'Bloqueada · carta não disponível na coleção'):preview==='shiny'?'Bloqueada · 9% por carta de um pacote':preview==='full'?'Bloqueada · 1% por carta de um pacote':preview==='golden'?'Bloqueada · 0,001% por carta de um pacote':'Bloqueada';
 return '<div class="finish-controls"><small>Variantes colecionáveis · mesmas regras</small>'+Object.keys(labels).map(v=>'<button type="button" data-finish="'+v+'" aria-pressed="'+(preview===v)+'">'+(v!=='normal'&&(!unlocked(data,id,v))?'🔒 ':'') +labels[v]+' <span class="finish-copy-count" aria-label="'+(counts[v]==='∞'?'cópias ilimitadas':counts[v]+' cópia(s)')+'">×'+counts[v]+'</span></button>').join('')+'<small class="finish-label">'+status+'</small>'+(available&&!selected?'<button type="button" data-equip-finish>Equipar '+labels[preview]+'</button>':'')+'</div>';
}
globalThis.CardFinishes={labels,roll,grant,merge,unlocked,preferred,equip,decorate,snapshot,safeMap,enemyFinishes,controls,copyCounts,initializeCounts,recordCopy,removeCopy,runEntries,collectionCounts};
})();
