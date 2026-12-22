/* Cosmetic unlocks; regular collection counts and the four-copy rule are untouched. */
(() => {
'use strict';
const labels={normal:'Normal',shiny:'Brilhante',full:'Full Art'};
const known=v=>v==='normal'||v==='shiny'||v==='full';
function roll(x){return x<.01?'full':x<.10?'shiny':'normal'}
function mask(value){return Number.isInteger(value)?value&3:0}
function grant(target,id,finish){
 if(!target||!Object.hasOwn(CARDS,id)||!known(finish)||finish==='normal')return false;
 const map=target.cardFinishes??={};const old=mask(map[id]),next=old|(finish==='full'?2:1);
 if(next===old)return false;map[id]=next;return true;
}
function merge(target,source){
 let changed=false;
 for(const [id,bits] of Object.entries(source||{})){
  if(mask(bits)&1)changed=grant(target,id,'shiny')||changed;
  if(mask(bits)&2)changed=grant(target,id,'full')||changed;
 }return changed;
}
function unlocked(data,id,finish){
 return finish==='normal'||(finish==='shiny'&&!!(mask(data?.cardFinishes?.[id])&1))||(finish==='full'&&!!(mask(data?.cardFinishes?.[id])&2));
}
function preferred(data,id){
 const v=data?.cardFinishSelected?.[id];if(known(v)&&unlocked(data,id,v))return v;
 return unlocked(data,id,'full')?'full':unlocked(data,id,'shiny')?'shiny':'normal';
}
function equip(data,id,v){
 if(!Object.hasOwn(CARDS,id)||!known(v)||!unlocked(data,id,v))return false;
 (data.cardFinishSelected??={})[id]=v;return true;
}
function decorate(html,finish){
 if(finish!=='shiny'&&finish!=='full')return html;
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
 for(const [id,v] of Object.entries(input))if(Object.hasOwn(CARDS,id)&&(v==='shiny'||v==='full'))out[id]=v;
 return out;
}
function controls(data,id,preview=preferred(data,id),canEquip=true){
 if(!known(preview))preview='normal';
 const available=canEquip&&unlocked(data,id,preview),selected=available&&preferred(data,id)===preview;
 const status=selected?'Equipada':available?'Desbloqueada':!canEquip?'Carta não disponível na coleção':preview==='shiny'?'Bloqueada · 9% ao conquistar a carta na História':preview==='full'?'Bloqueada · 1% ao conquistar a carta na História':'Bloqueada';
 return '<div class="finish-controls"><small>Variantes colecionáveis · mesmas regras</small>'+Object.keys(labels).map(v=>'<button type="button" data-finish="'+v+'" aria-pressed="'+(preview===v)+'">'+(v!=='normal'&&(!canEquip||!unlocked(data,id,v))?'🔒 ':'')+labels[v]+'</button>').join('')+'<small class="finish-label">'+status+'</small>'+(available&&!selected?'<button type="button" data-equip-finish>Equipar '+labels[preview]+'</button>':'')+'</div>';
}
globalThis.CardFinishes={labels,roll,grant,merge,unlocked,preferred,equip,decorate,snapshot,safeMap,controls};
})();
