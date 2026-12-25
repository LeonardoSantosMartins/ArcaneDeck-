/* Passe de Batalha: progresso permanente no save existente, separado do ranking. */
(()=>{
'use strict';
const levels=[
 {gold:50},{pack:'howl'},{card:'c2',finish:'full'},{gold:75},{pack:'flora'},
 {card:'javali',finish:'full'},{pack:'dragoes'},{gold:125,boost:1},{card:'c3',finish:'full'},{card:'dragao_bebe',finish:'golden'},
 {pack:'mares'},{pack:'nuvens'},
 // Keep the original 12 reward IDs to preserve existing claims.
 {pack:'wild'},{card:'caveirinho',finish:'full'},{gold:150},{card:'ovos',finish:'full'},{pack:'serpentes'},
 {card:'vig_23',finish:'full'},{gold:200,boost:1},{card:'planta_broto',finish:'golden'},{pack:'rubra'},{card:'vig_10',finish:'full'},
 {card:'c4',finish:'full'},{gold:250},{pack:'elfos'},{card:'vig_13',finish:'full'},{card:'boto_cardume',finish:'golden'},
 {card:'vig_11',finish:'full'},{gold:350,boost:1},{card:'vig_5',finish:'full'},{pack:'rosas'},{card:'nuvens_rato',finish:'full'},
 {card:'c5',finish:'golden'},{card:'peixes',finish:'full'},{gold:500,boost:1},{card:'elfo_aprendiz',finish:'full'},
 {card:'i1',finish:'full'},{card:'oferta_floral',finish:'golden'},{card:'troca_suprimentos',finish:'full'},{card:'antidoto',finish:'full'},
 // New chapters: retain levels 1–40 and all already claimed rewards.
 {pack:'howl',count:5},{gold:250,boost:1},{pack:'wild',count:5},{card:'manada',finish:'full'},{pack:'flora',count:5},
 {gold:300},{pack:'serpentes',count:5},{card:'isca_pesca',finish:'golden'},{pack:'dragoes',count:5},{gold:400,boost:1},
 {pack:'mares',count:5},{gold:300},{pack:'nuvens',count:5},{card:'vitoria_regia',finish:'full'},{pack:'rubra',count:5},
 {gold:400,boost:1},{pack:'rosas',count:5},{card:'c2',finish:'golden'},{pack:'elfos',count:5},{gold:500,boost:1}
];
const step=200,max=step*levels.length;
let passPosition=null;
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
 const gain=Math.min(max-p.points,bot?100:200);
 // Caller persists this with the existing ranked-gold transaction.
 D.battlePass={...p,points:p.points+gain,matches:{...p.matches,[id]:gain}};
 return gain;
}
function pointsFor(id){return Object.hasOwn(state().matches,id)?state().matches[id]:0;}
function name(r){
 if(r.gold)return r.gold+' moedas'+(r.boost?' + Elixir da Fortuna (5h)':'');
 if(r.pack)return (r.count===5?'Lote de 5 · ':'')+PACKS[r.pack].name+' · '+(3*(r.count||1))+' cartas · sem ultra-raras';
 return CARDS[r.card].name+' · '+CardFinishes.labels[r.finish];
}
// Premium remains locked; fixed cosmetics are rare or super rare, never ultra rare.
const premiumCards=Object.freeze({"c2":"c9","javali":"saci","c3":"cuca","dragao_bebe":"dragao_brasa","caveirinho":"caveira_guerreira","ovos":"coral","vig_23":"vig_14","planta_broto":"mamba","vig_10":"vig_4","c4":"dragao_montanha","vig_13":"vig_2","boto_cardume":"mares_feiticeira","vig_11":"vig_18","vig_5":"vig_12","nuvens_rato":"nuvens_protetora","c5":"c6","peixes":"dragao_guardiao","elfo_aprendiz":"vig_15","i1":"vig_16","oferta_floral":"vig_21","troca_suprimentos":"gorgona_dunas","antidoto":"nuvens_correio","manada":"serpente_alquimista","isca_pesca":"planta_ancia","vitoria_regia":"vig_3"});
function premiumPreview(r){
 if(r.gold)return {gold:r.gold*2,boost:r.boost||0};
 if(r.pack)return {pack:r.pack,count:5};
 return {card:premiumCards[r.card],finish:r.finish==='golden'?'golden':'full'};
}
function bpIcon(id){return '<svg class="bp2Icon" viewBox="0 0 128 128" aria-hidden="true"><use href="./pass-icons.svg#'+id+'"></use></svg>';}
function bpNum(n){return n.toLocaleString('pt-BR');}
function bpTile(r,n,premium,p){
 const claimed=!premium&&!!p.claimed[n],locked=premium||p.points<n*step;
 const status=premium?'Inativo':claimed?'Resgatado':locked?'Bloqueado':'Resgatar';
 const label=r.boost?'Moedas + Elixir':r.gold?'Moedas':r.pack?(r.count===5?'Lote de 5 pacotes':'Pacote de cartas'):r.finish==='golden'?'Dourada':r.finish==='full'?'Full Art':'Brilhante';
 const title=r.pack?PACKS[r.pack].name:r.card?CARDS[r.card].name:r.boost?bpNum(r.gold)+' moedas + Elixir 5h':bpNum(r.gold)+' moedas';
 const art=r.card?'<button class="bp2Art" type="button" aria-label="Visualizar '+escDeck(name(r))+'" onclick="inspectCard(\''+r.card+'\',undefined,\''+r.finish+'\')">'+cardHTML(CARDS[r.card],null,undefined,r.finish)+'</button>':r.pack?'<div class="bp2Pack'+(r.count===5?' bp2Bundle':'')+'">'+packWrapper(r.pack)+(r.count===5?'<b class="bp2Count">×5</b>':'')+'</div>':'<div class="bp2Gold">'+bpIcon('coins')+(r.boost?'<span class="bp2Potion">'+bpIcon('potion')+'</span>':'')+'</div>';
 return '<article class="bp2Tile '+(premium?'bp2Premium':'bp2Free')+' '+(claimed?'isClaimed':locked?'isLocked':'isAvailable')+'" aria-label="'+escDeck(name(r)+' · '+status)+'"><div class="bp2Kind">'+label+'</div><div class="bp2Visual">'+art+'</div><strong class="bp2RewardTitle" title="'+escDeck(title)+'">'+escDeck(title)+'</strong>'+
 (!locked&&!claimed?'<button type="button" class="bp2Claim" data-bp-claim="'+n+'" '+(SAVE.blocked?'disabled':'')+'>Resgatar</button>':'<div class="bp2State">'+bpIcon(claimed?'check':'lock')+status+'</div>')+'</article>';
}
// Drag both reward lanes together. Only a horizontal gesture beyond the threshold
// captures the pointer; ordinary taps, card previews and keyboard clicks stay intact.
function bindPassDrag(track){
 let drag=null,suppress=false;
 const finish=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const d=drag;drag=null;
  track.classList.remove('bp2Dragging');
  if(track.hasPointerCapture(d.id))track.releasePointerCapture(d.id);
  if(d.moved)suppress=true;
 };
 track.addEventListener('pointerdown',e=>{
  if(e.isPrimary===false||e.button!==0||drag)return;
  suppress=false;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:track.scrollLeft,moved:false};
 });
 track.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved){
   if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){drag=null;return;}
   if(Math.abs(dx)<8)return;
   drag.moved=true;suppress=true;track.setPointerCapture(e.pointerId);
   track.classList.add('bp2Dragging');
  }
  const desired=drag.left-dx,max=Math.max(0,track.scrollWidth-track.clientWidth);
  const clamped=Math.min(max,Math.max(0,desired));
  track.scrollLeft=clamped;
  if(e.cancelable)e.preventDefault();
 },{passive:false});
 track.addEventListener('pointerup',e=>finish(e,true));
 track.addEventListener('pointercancel',e=>finish(e,false));
 track.addEventListener('lostpointercapture',e=>finish(e,false));
 track.addEventListener('pointerleave',e=>{if(drag&&!drag.moved&&e.pointerId===drag.id)drag=null;});
 track.addEventListener('dragstart',e=>e.preventDefault());
 track.addEventListener('click',e=>{
  if(suppress&&e.detail!==0){suppress=false;e.preventDefault();e.stopImmediatePropagation();}
 },true);
}

function render(initial=false){
 const p=state(),level=Math.min(levels.length,Math.floor(p.points/step)),within=level===levels.length?step:p.points%step;
 const claimedCount=levels.filter((r,i)=>p.claimed[i+1]).length,available=levels.filter((r,i)=>!p.claimed[i+1]&&p.points>=(i+1)*step).length;
 const panel=$('#battlePassPage'),previous=panel.querySelector('.bp2Track')?.scrollLeft??passPosition;
 panel.classList.add('bpV2');
 const active=coinBoostMultiplier(D)===3,stock=D.coinBoostItems||0;
 panel.innerHTML='<header class="bp2Header"><button type="button" class="bp2Back" data-bp-back>‹ Voltar</button><div class="bp2Heading">'+bpIcon('crown')+'<div><h2>Passe de Batalha</h2><small>Temporada 1 · '+levels.length+' níveis</small></div></div><div class="bp2Elixir">'+bpIcon('potion')+'<div><b>Elixir da Fortuna · 5h</b><small>'+escDeck(active?coinBoostStatus():'Inativo')+' · Estoque: '+stock+'</small></div><button type="button" data-bp-elixir '+(!stock||SAVE.blocked||D.purchase?'disabled':'')+'>'+(active?'+5h':'Ativar 5h')+'</button></div></header>'+
 '<section class="bp2Progress"><div class="bp2Badge"><small>Nível</small><b>'+level+'</b></div><div class="bp2ProgressMain"><div><b>'+bpNum(p.points)+' / '+bpNum(max)+' pts</b><small>'+(level===levels.length?'Concluído':(step-within)+' pts para o próximo nível')+'</small></div><progress max="'+max+'" value="'+Math.min(p.points,max)+'" aria-label="Progresso do passe"></progress></div><div class="bp2Available">'+bpIcon('chest')+'<div><b>'+available+' disponíveis</b><small>'+claimedCount+' / '+levels.length+' resgatadas</small></div></div></section>'+
 '<div class="bp2Board"><aside class="bp2Lanes"><div class="bp2Lane bp2LanePremium">'+bpIcon('crown')+'<b>Passe<br>Premium</b><small>Prévia · Em breve</small><span class="bp2Inactive">'+bpIcon('lock')+' Inativo</span></div><div class="bp2LaneCenter">Nível</div><div class="bp2Lane bp2LaneFree">'+bpIcon('ticket')+'<b>Passe<br>Gratuito</b><small>Trilha disponível</small></div></aside><div class="bp2Viewport"><div class="bp2Track" tabindex="0" role="region" aria-label="Trilhas do passe">'+levels.map((r,i)=>{
 const n=i+1;return '<div class="bp2Column">'+bpTile(premiumPreview(r),n,true,p)+'<div class="bp2Milestone '+(p.claimed[n]?'isClaimed':n<=level?'isAvailable':'isLocked')+'"><b>'+n+'</b><small>'+bpNum(n*step)+' pts</small></div>'+bpTile(r,n,false,p)+'</div>';
 }).join('')+'</div><button type="button" class="bp2Nav bp2Prev" data-bp-prev aria-label="Recompensas anteriores">‹</button><button type="button" class="bp2Nav bp2Next" data-bp-next aria-label="Próximas recompensas">›</button></div></div>';
 panel.querySelector('[data-bp-back]').onclick=()=>menuPage('home');
 panel.querySelector('[data-bp-elixir]').onclick=()=>activateCoinBoost();
 const track=panel.querySelector('.bp2Track'),prev=panel.querySelector('[data-bp-prev]'),next=panel.querySelector('[data-bp-next]');
 const atStart=()=>track.scrollLeft<=1,atEnd=()=>track.scrollLeft+track.clientWidth>=track.scrollWidth-2;
 const update=()=>{prev.disabled=atStart();next.disabled=atEnd();passPosition=track.scrollLeft;};
 for(const b of panel.querySelectorAll('[data-bp-claim]'))b.onclick=()=>claim(Number(b.dataset.bpClaim));
 prev.onclick=()=>track.scrollBy({left:-Math.max(90,track.clientWidth*.8),behavior:'smooth'});
 next.onclick=()=>track.scrollBy({left:Math.max(90,track.clientWidth*.8),behavior:'smooth'});
 bindPassDrag(track);
 track.addEventListener('scroll',update,{passive:true});
 track.addEventListener('wheel',e=>{if(!e.ctrlKey&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){const before=track.scrollLeft;track.scrollLeft+=e.deltaY;if(before!==track.scrollLeft)e.preventDefault();}},{passive:false});
 if(previous!==null)track.scrollLeft=previous;
 else if(initial){const target=track.querySelector('.bp2Free.isAvailable')||track.querySelector('.bp2Free.isLocked');if(target)track.scrollLeft=Math.max(0,target.getBoundingClientRect().left-track.getBoundingClientRect().left-30);}
 update();
}
function open(){menuPage('battlePassPage');render(true);}
// Pass packs use the normal relative weights, excluding ultra rares only here.
function rollPassPack(key,random=Math.random){
 const groups=PACKS[key].tiers.map(ids=>ids.filter(id=>CARDS[id]?.rar!=='ultra raro'&&CARDS[id]?.type!=='king'));
 const weights=groups.map((ids,i)=>ids.length?(ODDS[i]||0):0),total=weights.reduce((a,b)=>a+b,0);
 if(!total)throw Error('Pacote do passe sem cartas elegíveis.');
 return Array.from({length:3},()=>{
  let r=random()*total;
  for(let i=0;i<groups.length;i++){r-=weights[i];if(r<0)return groups[i][Math.min(groups[i].length-1,Math.floor(random()*groups[i].length))];}
  return groups.flat()[0];
 });
}
function passPackFinish(id,finish){
 return CARDS[id].rar!=='comum'&&['full','golden'].includes(finish)?'shiny':finish;
}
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
  loot=Array.from({length:r.count||1},()=>rollPassPack(r.pack).map(id=>{
   const entry=acquire(id,null,r.pack),finish=passPackFinish(id,CardFinishes.roll(Math.random()));
   CardFinishes.grant(D,id,finish);
   return {...entry,finish};
  })).flat();
 }
 if(r.boost)grantCoinBoost(D,r.boost);
 D.battlePass={...p,claimed:{...p.claimed,[n]:true}};
 if(!save()){D=before;return false;}
 render();
 if(loot.length)openChoice('<h2>'+escDeck(name(r))+'</h2>'+(r.count===5?packBundleRewards(loot):'<div class="received">'+loot.map((x,i)=>rewardTile(x,i)).join('')+'</div>')+'<button onclick="closeChoice()">Continuar</button>',closeChoice);
 else toast('Recompensa recebida: '+name(r));
 return true;
}
window.BattlePass={open,credit,pointsFor,claim,refresh:()=>render()};
})();
