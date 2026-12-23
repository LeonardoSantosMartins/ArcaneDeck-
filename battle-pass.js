/* Passe de Batalha: progresso permanente no save existente, separado do ranking. */
(()=>{
'use strict';
const levels=[
 {gold:50},{pack:'howl'},{card:'c9',finish:'shiny'},{gold:75},{pack:'flora'},
 {card:'cuca',finish:'shiny'},{pack:'dragoes'},{gold:125},{card:'cuca',finish:'full'},{card:'dragao_prisma',finish:'full'},
 {pack:'mares'},{pack:'nuvens'}
];
const step=200,max=step*levels.length;
const empty=()=>({season:1,points:0,matches:{},claimed:{}});
function state(){
 const p=D.battlePass;
 if(!p||p.season!==1)return empty();
 return p;
}
function credit(id,outcome,bot){
 if(outcome!=='win'||typeof id!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))return 0;
 const p=state();
 if(Object.hasOwn(p.matches,id)||p.points>=max)return 0;
 const gain=Math.min(max-p.points,bot?50:100);
 // Caller persists this with the existing ranked-gold transaction.
 D.battlePass={...p,points:p.points+gain,matches:{...p.matches,[id]:gain}};
 return gain;
}
function pointsFor(id){return Object.hasOwn(state().matches,id)?state().matches[id]:0;}
function name(r){
 if(r.gold)return r.gold+' moedas';
 if(r.pack)return PACKS[r.pack].name+' · 3 cartas';
 return CARDS[r.card].name+' · '+CardFinishes.labels[r.finish];
}
function render(initial=false){
 const p=state(),level=Math.min(levels.length,Math.floor(p.points/step));
 const within=level===levels.length?step:p.points%step;
 const panel=$('#battlePassPage'),previous=panel.querySelector('.bpRewards')?.scrollLeft||0;
 panel.innerHTML='<header class="bpHeader"><div><small class="sub">Temporada 1 · Gratuito</small><h2>Passe de Batalha</h2></div><button type="button" class="bpBack" data-bp-back>‹ Voltar ao menu</button></header>'+
  '<div class="bpProgress"><strong>Nível '+level+' / '+levels.length+'</strong><progress max="'+step+'" value="'+within+'" aria-label="Progresso do próximo nível"></progress><small>'+p.points+' / '+max+' pontos · '+(level===levels.length?'Passe concluído':(step-within)+' para o próximo nível')+'</small></div>'+
  '<p class="bpHint">Vitória contra jogador: +100 · contra bot: +50. Deslize para ver as recompensas.</p>'+
  '<div class="bpTrack"><button class="bpNav" data-bp-prev aria-label="Recompensas anteriores">‹</button><div class="bpRewards" role="region" aria-label="Trilha de recompensas" tabindex="0">'+levels.map((r,i)=>{
    const n=i+1,claimed=!!p.claimed[n],locked=p.points<n*step;
    const icon=r.card?'<button class="bpArt" aria-label="Visualizar '+escDeck(name(r))+'" onclick="inspectCard(\''+r.card+'\',undefined,\''+r.finish+'\')">'+cardHTML(CARDS[r.card],null,undefined,r.finish)+'</button>':r.pack?'<div class="bpPack">'+packWrapper(r.pack)+'</div>':'<span class="bpSymbol" aria-hidden="true">'+coin('')+'</span>';
    return '<article class="bpReward '+(claimed?'claimed':locked?'locked':'available')+'"><small>Nível '+n+' · '+(n*step)+' pts</small>'+icon+'<strong>'+escDeck(name(r))+'</strong><button '+(claimed||locked||SAVE.blocked?'disabled ':'')+'data-bp-claim="'+n+'">'+(claimed?'Resgatado':locked?'Bloqueado':'Resgatar')+'</button></article>';
  }).join('')+'</div><button class="bpNav" data-bp-next aria-label="Próximas recompensas">›</button></div>';
 panel.querySelector('[data-bp-back]').onclick=()=>menuPage('home');
 for(const b of panel.querySelectorAll('[data-bp-claim]'))b.onclick=()=>claim(Number(b.dataset.bpClaim));
 const track=panel.querySelector('.bpRewards'),prev=panel.querySelector('[data-bp-prev]'),next=panel.querySelector('[data-bp-next]');
 const update=()=>{prev.disabled=track.scrollLeft<=1;next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-1;};
 prev.onclick=()=>track.scrollBy({left:-Math.max(100,track.clientWidth*.8),behavior:'smooth'});
 next.onclick=()=>track.scrollBy({left:Math.max(100,track.clientWidth*.8),behavior:'smooth'});
 track.addEventListener('scroll',update,{passive:true});
 track.addEventListener('wheel',e=>{if(!e.ctrlKey&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){const before=track.scrollLeft;track.scrollLeft+=e.deltaY;if(before!==track.scrollLeft)e.preventDefault();}},{passive:false});
 if(initial){
  const target=track.querySelector('.available')||track.querySelector('.locked');
  if(target)track.scrollLeft+=target.getBoundingClientRect().left-track.getBoundingClientRect().left-2;
 }else track.scrollLeft=previous;
 update();
}
function open(){menuPage('battlePassPage');render(true);}
function claim(n){
 const p=state(),r=levels[n-1];
 if(!Number.isInteger(n)||!r||p.claimed[n]||p.points<n*step||SAVE.blocked)return false;
 const before=structuredClone(D);
 let loot=[];
 if(r.gold)D.gold=Math.min(Number.MAX_SAFE_INTEGER,D.gold+r.gold);
 else if(r.card){
  const entry=acquire(r.card);
  CardFinishes.grant(D,r.card,r.finish);
  loot=[{...entry,finish:r.finish}];
 }else{
  // Free reward packs do not increment the shop's guaranteed-king counter.
  loot=rollPack(r.pack).map(id=>{
   const entry=acquire(id),finish=CardFinishes.roll(Math.random());
   CardFinishes.grant(D,id,finish);
   return {...entry,finish};
  });
 }
 D.battlePass={...p,claimed:{...p.claimed,[n]:true}};
 if(!save()){D=before;return false;}
 render();
 if(loot.length)openChoice('<h2>'+escDeck(name(r))+'</h2><div class="received">'+loot.map((x,i)=>rewardTile(x,i)).join('')+'</div><button onclick="closeChoice()">Continuar</button>',closeChoice);
 else toast('Recompensa recebida: '+name(r));
 return true;
}
window.BattlePass={open,credit,pointsFor,claim};
})();
