/* Passe de Batalha: progresso permanente no save existente, separado do ranking. */
(()=>{
'use strict';
const originalLevels=[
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
// Keep claim IDs and premium previews stable. The free track has only five
// guaranteed showcase cards (Full Art or Golden); all others become packs/coins.
const keepFreeSpecial=new Set([3,10,30,48,54]);
const freeReplacements={
 6:{pack:'wild'},9:{gold:150},14:{pack:'rubra'},16:{gold:200},
 18:{pack:'elfos'},22:{gold:250},23:{pack:'howl'},26:{gold:300},
 28:{pack:'rosas'},32:{pack:'nuvens'},34:{pack:'mares'},36:{gold:500},
 37:{pack:'flora'},39:{gold:500},40:{pack:'serpentes'},44:{pack:'wild',count:5}
};
const goldenReplacements={20:{pack:'flora'},27:{pack:'mares'},33:{gold:350},38:{pack:'rosas'},58:{gold:500}};
const levels=originalLevels.map((r,i)=>['full','golden'].includes(r.finish)&&!keepFreeSpecial.has(i+1)?(goldenReplacements[i+1]||freeReplacements[i+1]||{gold:250}):r);
const step=200,max=step*levels.length;
const bonusDuration=6*60*60*1000,bonusLimit=10,premiumBonusLimit=30,bonusMax=bonusLimit*step;
function bonusPackKeys(){
 return Object.keys(PACKS).filter(key=>PACKS[key].tiers.some((ids,i)=>(ODDS[i]||0)>0&&ids.some(id=>CARDS[id]&&CARDS[id].rar!=='ultra raro'&&CARDS[id].type!=='king')));
}
// A six-hour earning window begins on the first extra point. Earned packs
// persist until opened. Only the earning cap resets at expiry; partial points carry over.
function bonusState(value,now=Date.now(),limit=bonusLimit){
 const b=value&&typeof value==='object'?value:{};
 const ends=Number.isSafeInteger(b.ends)&&b.ends>now?b.ends:0;
 const saved=Number.isSafeInteger(b.points)?Math.max(0,Math.min(limit*step,b.points)):0;
 const points=ends?saved:saved%step;
 const pending=Array.isArray(b.pending)?b.pending.filter(key=>typeof key==='string'&&Object.hasOwn(PACKS,key)):[];
 return {ends,points,pending};
}
function advanceBonus(value,requested,now=Date.now(),random=Math.random,limit=bonusLimit){
 const b=bonusState(value,now,limit),keys=bonusPackKeys();
 const gain=keys.length?Math.max(0,Math.min(limit*step-b.points,requested)):0;
 if(!gain)return {bonus:b,gain:0,packs:0};
 if(!b.ends)b.ends=now+bonusDuration;
 const packs=Math.floor((b.points+gain)/step)-Math.floor(b.points/step);
 b.points+=gain;
 for(let i=0;i<packs;i++)b.pending.push(keys[Math.min(keys.length-1,Math.floor(random()*keys.length))]);
 return {bonus:b,gain,packs};
}
let passPosition=null,disposePassView=null;
const empty=()=>({season:1,points:0,totalPoints:0,matches:{},claimed:{},bonus:bonusState(null)});
function state(){
 const p=D.battlePass;
 if(!p||p.season!==1)return empty();
 const points=Number.isSafeInteger(p.points)?Math.min(max,Math.max(0,p.points)):0;
 const matches=p.matches&&typeof p.matches==='object'?p.matches:{};
 // Legacy saves capped the regular counter. Recover recorded extra earnings
 // without awarding any of their packs a second time.
 const recorded=Object.values(matches).reduce((sum,n)=>Number.isSafeInteger(n)&&n>0?Math.min(Number.MAX_SAFE_INTEGER,sum+n):sum,0);
 const oldBonus=Number.isSafeInteger(p.bonus?.points)?Math.min(bonusMax,Math.max(0,p.bonus.points)):0;
 const totalPoints=Number.isSafeInteger(p.totalPoints)?Math.max(points,p.totalPoints):Math.max(points,recorded,points===max?max+oldBonus:points);
 return {...p,points,totalPoints,matches,
  claimed:p.claimed&&typeof p.claimed==='object'?p.claimed:{},bonus:bonusState(p.bonus)};
}
function credit(id,outcome,bot){
 if(outcome!=='win'||typeof id!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))return 0;
 const p=state();
 if(Object.hasOwn(p.matches,id))return 0;
 const requested=bot?100:200,regular=Math.min(max-p.points,requested);
 const extra=advanceBonus(p.bonus,requested-regular);
 const gain=regular+extra.gain;
 // Even capped matches are marked processed: a replay cannot earn after reset.
 // The existing ranked reward transaction persists points and pending packs.
 D.battlePass={...p,points:p.points+regular,totalPoints:Math.min(Number.MAX_SAFE_INTEGER,p.totalPoints+gain),bonus:extra.bonus,matches:{...p.matches,[id]:gain}};
 return gain;
}
function grantDevPoints(){
 if(!devResources()||SAVE.blocked||D.purchase||$('#battlePassPage').hidden||!$('#menu').classList.contains('on'))return false;
 const p=state(),gain=Math.min(50,max-p.points);
 if(!gain)return false;
 const before=structuredClone(D);D.battlePass={...p,points:p.points+gain,totalPoints:Math.min(Number.MAX_SAFE_INTEGER,p.totalPoints+gain)};
 if(!save()){D=before;render();toast('Não foi possível salvar os pontos.');return false;}
 render();toast('+'+gain+' pontos do Passe · DEV');return true;
}
function pointsFor(id){return Object.hasOwn(state().matches,id)?state().matches[id]:0;}
function name(r){
 if(r.gold)return r.gold+' moedas'+(r.boost?' + Elixir da Fortuna (5h)':'');
 if(r.pack)return (r.count===5?'Lote de 5 · ':'')+PACKS[r.pack].name+' · '+(3*(r.count||1))+' cartas · sem ultra-raras';
 return CARDS[r.card].name+' · '+CardFinishes.labels[r.finish];
}
// Premium remains locked; fixed cosmetics are rare or super rare, never ultra rare.
const premiumCards=Object.freeze({"c2":"c9","javali":"saci","c3":"cuca","dragao_bebe":"dragao_brasa","caveirinho":"caveira_guerreira","ovos":"coral","vig_23":"vig_14","planta_broto":"mamba","vig_10":"vig_4","c4":"dragao_montanha","vig_13":"vig_2","boto_cardume":"mares_feiticeira","vig_11":"vig_18","vig_5":"vig_12","nuvens_rato":"nuvens_protetora","c5":"c6","peixes":"dragao_guardiao","elfo_aprendiz":"vig_15","i1":"vig_16","oferta_floral":"vig_21","troca_suprimentos":"gorgona_dunas","antidoto":"nuvens_correio","manada":"serpente_alquimista","isca_pesca":"planta_ancia","vitoria_regia":"vig_3"});
const keepPremiumFull=new Set([3,6,9,14,18,22,23,28,30,32,34,36,39,44,54]);
const keepPremiumGolden=new Set([10,27,58]);
const premiumReplacements={16:{pack:'serpentes',count:5},20:{gold:600},26:{pack:'elfos',count:5},33:{pack:'dragoes',count:5},37:{gold:750},38:{pack:'rosas',count:5},40:{gold:1000},48:{pack:'mares',count:5}};
function premiumPreview(r,i){
 if(r.gold)return {gold:r.gold*2,boost:r.boost||0};
 if(r.pack)return {pack:r.pack,count:5};
 const keep=r.finish==='golden'?keepPremiumGolden:keepPremiumFull;
 if(!keep.has(i+1))return premiumReplacements[i+1]||{gold:600};
 return {card:premiumCards[r.card],finish:r.finish==='golden'?'golden':'full'};
}
function bpIcon(id){return '<svg class="bp2Icon" viewBox="0 0 128 128" aria-hidden="true"><use href="./pass-icons.svg#'+id+'"></use></svg>';}
function bpNum(n){return n.toLocaleString('pt-BR');}
function bpTile(r,n,premium,p){
 const claimed=!premium&&!!p.claimed[n],locked=premium||p.points<n*step;
 const status=premium?'Em breve':claimed?'Resgatado':locked?'Bloqueado':'Resgatar';
 const label=r.boost?'Moedas + Elixir':r.gold?'Moedas':r.pack?(r.count===5?'5 pacotes · 15 cartas':'1 pacote · 3 cartas'):r.finish==='golden'?'Dourada':r.finish==='full'?'Full Art':'Brilhante';
 const title=r.pack?PACKS[r.pack].name.replace(/^Pacote (?:d[ao]s?|·) /,''):r.card?CARDS[r.card].name:r.boost?bpNum(r.gold)+' moedas + Elixir 5h':bpNum(r.gold)+' moedas';
 const art=r.card?'<button class="bp2Art" type="button" aria-label="Visualizar '+escDeck(name(r))+'" onclick="inspectCard(\''+r.card+'\',undefined,\''+r.finish+'\')"><span class="bp2Thumb bp2Thumb-'+r.finish+'" style="background-image:'+escDeck(artBackground(CARDS[r.card]))+'" aria-hidden="true"></span></button>':r.pack?'<div class="bp2Pack'+(r.count===5?' bp2Bundle':'')+'">'+packWrapper(r.pack)+(r.count===5?'<b class="bp2Count">×5</b>':'')+'</div>':'<div class="bp2Gold">'+bpIcon('coins')+(r.boost?'<span class="bp2Potion">'+bpIcon('potion')+'</span>':'')+'</div>';
 return '<article class="bp2Tile '+(premium?'bp2Premium':'bp2Free')+' '+(claimed?'isClaimed':locked?'isLocked':'isAvailable')+'" aria-label="'+escDeck(name(r)+' · '+status)+'"><div class="bp2Kind">'+label+'</div><div class="bp2Visual">'+art+'</div><strong class="bp2RewardTitle" title="'+escDeck(title)+'">'+escDeck(title)+'</strong>'+
 (!locked&&!claimed?'<button type="button" class="bp2Claim" data-bp-claim="'+n+'" '+(SAVE.blocked?'disabled':'')+'>Resgatar</button>':'<div class="bp2State">'+bpIcon(claimed?'check':'lock')+status+'</div>')+'</article>';
}
// Drag both reward lanes together. Only a horizontal gesture beyond the threshold
// captures the pointer; ordinary taps, card previews and keyboard clicks stay intact.
function bindPassDrag(track,nativeTouch=false){
 let drag=null,suppress=false;
 const finish=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const d=drag;drag=null;
  track.classList.remove('bp2Dragging');
  if(track.hasPointerCapture(d.id))track.releasePointerCapture(d.id);
  if(d.moved)suppress=true;
 };
 track.addEventListener('pointerdown',e=>{
  if(nativeTouch&&e.pointerType==='touch'){suppress=false;return;}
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

// Keep sixty reward levels plus the repeatable bonus slot; mount only nearby visuals.
// No chapter changes, scroll snapping or forced repositioning.
function passVisibleRange(left,width,first,pitch,count,buffer=2){
 if(!(pitch>0)||!(width>0)||count<1)return [0,-1];
 const start=Math.max(0,Math.min(count-1,Math.floor((left-first)/pitch)-buffer));
 const end=Math.max(start,Math.min(count-1,Math.floor((left+width-first)/pitch)+buffer));
 return [start,end];
}
function passColumnHTML(r,i,p,level){
 const n=i+1;
 if(i===levels.length)return bonusColumnHTML(p);
 return bpTile(premiumPreview(originalLevels[i],i),n,true,p)+'<div class="bp2Milestone '+(p.claimed[n]?'isClaimed':n<=level?'isAvailable':'isLocked')+'"><b>'+n+'</b><small>'+bpNum(n*step)+' pts</small></div>'+bpTile(r,n,false,p);
}
function bindPassWindow(track,p,level,update){
 const columns=Array.from(track.children),mounted=new Set(),templates=new Map();
 let frame=0,first=0,pitch=0;
 function measure(){
  if(!track.clientWidth)return;
  const left=track.getBoundingClientRect().left;
  const a=columns[0].getBoundingClientRect();
  first=a.left-left+track.scrollLeft;
  pitch=columns.length>1?columns[1].getBoundingClientRect().left-a.left:a.width;
 }
 function paint(){
  frame=0;
  if(!track.isConnected||!track.clientWidth)return;
  if(!pitch)measure();
  const [start,end]=passVisibleRange(track.scrollLeft,track.clientWidth,first,pitch,columns.length);
  update(); // Read navigation geometry before changing the reward DOM.
  for(const i of mounted){
   if(i>=start&&i<=end)continue;
   if(columns[i].contains(document.activeElement))continue;
   columns[i].replaceChildren();mounted.delete(i);
  }
  for(let i=start;i<=end;i++){
   if(mounted.has(i))continue;
   if(i===levels.length){
    columns[i].innerHTML=bonusColumnHTML(p);
    refreshBonusPanel(columns[i]);
   }else{
    if(!templates.has(i))templates.set(i,passColumnHTML(levels[i],i,p,level));
    columns[i].innerHTML=templates.get(i);
   }
   mounted.add(i);
  }
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint);}
 function resize(){measure();queue();}
 track.addEventListener('scroll',queue,{passive:true});
 track.addEventListener('focusout',queue);
 window.addEventListener('resize',resize,{passive:true});
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
 observer?.observe(track);
 measure();paint();
 return ()=>{if(frame)cancelAnimationFrame(frame);observer?.disconnect();window.removeEventListener('resize',resize);track.removeEventListener('scroll',queue);track.removeEventListener('focusout',queue);};
}

// Premium is a locked preview until a real paid entitlement exists.
function bonusColumnHTML(p){
 const unlocked=p.points>=max;
 const tile=(premium)=>'<article class="bp2Tile bp2BonusTile '+(premium?'bp2Premium isLocked':unlocked?'bp2Free isAvailable':'bp2Free isLocked')+'"><div class="bp2Kind">Pacotes extras · '+(premium?'Premium':'Gratuito')+'</div><div class="bp2Visual bp2BonusVisual">'+bpIcon('chest')+'<b class="bp2Remaining" '+(premium?'':'data-bp-bonus-count')+'>'+(premium?premiumBonusLimit:bonusLimit-Math.floor(p.bonus.points/step))+'</b><small>de '+(premium?premiumBonusLimit:bonusLimit)+' restantes</small></div><div class="bp2BonusInfo"><strong>1 pacote / 200 pts</strong><small '+(premium?'':'data-bp-bonus-time')+'>'+(premium?'Limite por 6h · prévia':unlocked?'':'Após 12.000 pts')+'</small><small>1 vitória PvP ou 2 contra bots</small></div>'+(premium?'<div class="bp2State">'+bpIcon('lock')+' Em breve</div>':'<button class="bp2Claim" type="button" data-bp-bonus-open '+(!unlocked||!p.bonus.pending.length||SAVE.blocked||D.purchase?'disabled':'')+'>Abrir ('+p.bonus.pending.length+')</button>')+'</article>';
 return tile(true)+'<div class="bp2Milestone '+(unlocked?'isAvailable':'isLocked')+'"><b>61</b><small>Extras</small></div>'+tile(false);
}
function refreshBonusPanel(panel){
 const count=panel.querySelector('[data-bp-bonus-count]');if(!count)return;
 const p=state(),b=p.bonus,n=Math.floor(b.points/step),remaining=b.ends?Math.max(0,Math.ceil((b.ends-Date.now())/1000)):0;
 const clock=[Math.floor(remaining/3600),Math.floor(remaining/60)%60,remaining%60].map(v=>String(v).padStart(2,'0')).join(':');
 count.textContent=String(bonusLimit-n);
 panel.querySelector('[data-bp-bonus-time]').textContent=p.points<max?'Após 12.000 pts':(b.ends?'Renova em '+clock:'Novo ciclo disponível')+(n<bonusLimit?' · '+(step-b.points%step)+' pts':' · Limite atingido');
 const button=panel.querySelector('[data-bp-bonus-open]');
 button.textContent='Abrir ('+b.pending.length+')';
 button.disabled=p.points<max||!b.pending.length||SAVE.blocked||!!D.purchase;
}
function render(initial=false){
 const p=state(),level=Math.min(levels.length,Math.floor(p.points/step)),within=level===levels.length?step:p.points%step;
 const claimedCount=levels.filter((r,i)=>p.claimed[i+1]).length,available=levels.filter((r,i)=>!p.claimed[i+1]&&p.points>=(i+1)*step).length;
 const panel=$('#battlePassPage'),previous=initial?null:(panel.querySelector('.bp2Track')?.scrollLeft??passPosition??null);
 disposePassView?.();disposePassView=null;
 panel.classList.add('bpV2','bp2Lite');
 const active=coinBoostMultiplier(D)===3,stock=D.coinBoostItems||0;
 panel.innerHTML='<header class="bp2Header"><button type="button" class="bp2Back" data-bp-back>‹ Voltar</button><div class="bp2Heading">'+bpIcon('crown')+'<div><h2>Passe de Batalha</h2><small>Temporada 1 · '+levels.length+' níveis</small></div></div><div class="bp2Elixir">'+bpIcon('potion')+'<div><b>Elixir da Fortuna · 5h</b><small>'+escDeck(active?coinBoostStatus():'Inativo')+' · Estoque: '+stock+'</small></div><button type="button" data-bp-elixir '+(!stock||SAVE.blocked||D.purchase?'disabled':'')+'>'+(active?'+5h':'Ativar 5h')+'</button></div></header>'+
 '<section class="bp2Progress"><div class="bp2Badge"><small>Nível</small><b>'+level+'</b></div><div class="bp2ProgressMain"><div><b>'+bpNum(p.totalPoints)+' / '+bpNum(max)+' pts</b><small>'+(level===levels.length?'Concluído · nível 60':(step-within)+' pts para o próximo nível')+'</small></div><progress max="'+max+'" value="'+Math.min(p.points,max)+'" aria-label="Progresso do passe"></progress></div><div class="bp2Available">'+bpIcon('chest')+'<div><b>'+available+(available===1?' disponível':' disponíveis')+'</b><small>'+claimedCount+' / '+levels.length+' resgatadas</small></div></div>'+(devResources()?'<button type="button" class="devPassPoints" data-bp-dev '+(p.points>=max||SAVE.blocked||D.purchase?'disabled':'')+'>+50 pts · DEV</button>':'')+'</section>'+
 '<div class="bp2Board"><div class="bp2Lanes"><div class="bp2Lane bp2LanePremium">'+bpIcon('crown')+'<b>Passe<br>premium</b><small>Prévia</small><span class="bp2Inactive">'+bpIcon('lock')+' Inativo</span></div><div class="bp2LaneCenter">Nível</div><div class="bp2Lane bp2LaneFree">'+bpIcon('ticket')+'<b>Passe<br>gratuito</b><small>Recompensas</small></div></div><div class="bp2Viewport"><div class="bp2Track" tabindex="0" role="region" aria-label="Trilhas do passe">'+Array.from({length:levels.length+1},(_,i)=>'<div class="bp2Column" data-bp-level="'+(i+1)+'"></div>').join('')+'</div><button type="button" class="bp2Nav bp2Prev" data-bp-prev aria-label="Recompensas anteriores">‹</button><button type="button" class="bp2Nav bp2Next" data-bp-next aria-label="Próximas recompensas">›</button></div></div>';
 const devButton=panel.querySelector('[data-bp-dev]');if(devButton)devButton.onclick=grantDevPoints;
 panel.querySelector('[data-bp-back]').onclick=()=>menuPage('home');
 panel.querySelector('[data-bp-elixir]').onclick=()=>activateCoinBoost();
 const track=panel.querySelector('.bp2Track'),prev=panel.querySelector('[data-bp-prev]'),next=panel.querySelector('[data-bp-next]');
 const atStart=()=>track.scrollLeft<=1,atEnd=()=>track.scrollLeft+track.clientWidth>=track.scrollWidth-2;
 const update=()=>{if(!track.clientWidth)return;const start=atStart(),end=atEnd();if(prev.disabled!==start)prev.disabled=start;if(next.disabled!==end)next.disabled=end;passPosition=track.scrollLeft;};
 track.addEventListener('click',e=>{const bonus=e.target.closest('[data-bp-bonus-open]');if(bonus){if(!bonus.disabled)claimBonus();return;}const button=e.target.closest('[data-bp-claim]');if(button&&!button.disabled)claim(Number(button.dataset.bpClaim));});
 prev.onclick=()=>track.scrollBy({left:-Math.max(90,track.clientWidth*.8),behavior:'smooth'});
 next.onclick=()=>track.scrollBy({left:Math.max(90,track.clientWidth*.8),behavior:'smooth'});
 bindPassDrag(track,true);

 track.addEventListener('wheel',e=>{if(!e.ctrlKey&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){const before=track.scrollLeft;track.scrollLeft+=e.deltaY;if(before!==track.scrollLeft)e.preventDefault();}},{passive:false});
 if(previous!==null)track.scrollLeft=previous;
 else if(initial){
  const first=levels.findIndex((r,i)=>!p.claimed[i+1]&&p.points>=(i+1)*step);
  const target=track.children[Math.min(levels.length,first>=0?first:level)];
  if(target)track.scrollLeft=Math.max(0,track.scrollLeft+target.getBoundingClientRect().left-track.getBoundingClientRect().left-30);
 }
 const disposeTrack=bindPassWindow(track,p,level,update);
 const ticker=setInterval(()=>{if(!document.hidden&&track.lastElementChild?.childElementCount)refreshBonusPanel(panel);},1000);
 disposePassView=()=>{disposeTrack();if(ticker!==null)clearInterval(ticker);};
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
function claimBonus(){
 const p=state(),key=p.bonus.pending[0];
 if(p.points<max||!key||SAVE.blocked||D.purchase)return false;
 const before=structuredClone(D);
 const loot=rollPassPack(key).map(id=>{
   const finish=passPackFinish(id,CardFinishes.roll(Math.random()));
   return {...acquire(id,null,key,finish),finish};
 });
 D.battlePass={...p,bonus:{...p.bonus,pending:p.bonus.pending.slice(1)}};
 if(!save()){D=before;render();toast('Resgate não salvo. Confira a sincronização.');return false;}
 render();
 openChoice('<h2>Pacote extra · '+escDeck(PACKS[key].name)+'</h2>'+packRewardHTML(loot)+'<button onclick="closeChoice()">Continuar</button>',closeChoice);
 animatePackSummary(modal);
 return true;
}
function claim(n){
 const p=state(),r=levels[n-1];
 if(!Number.isInteger(n)||!r||p.claimed[n]||p.points<n*step||SAVE.blocked||D.purchase)return false;
 const before=structuredClone(D);
 let loot=[];
 if(r.gold)D.gold=Math.min(Number.MAX_SAFE_INTEGER,D.gold+r.gold);
 else if(r.card){
  const entry=acquire(r.card,null,null,r.finish);
  loot=[{...entry,finish:r.finish}];
 }else{
  // Free reward packs do not increment the shop's guaranteed-king counter.
  loot=Array.from({length:r.count||1},()=>rollPassPack(r.pack).map(id=>{
   const finish=passPackFinish(id,CardFinishes.roll(Math.random())),entry=acquire(id,null,r.pack,finish);
   return {...entry,finish};
  })).flat();
 }
 if(r.boost)grantCoinBoost(D,r.boost);
 D.battlePass={...p,claimed:{...p.claimed,[n]:true}};
 if(!save()){D=before;render();toast('Resgate não salvo. Confira a sincronização.');return false;}
 render();
 if(loot.length){
  openChoice('<h2>'+escDeck(name(r))+'</h2>'+(r.count===5?packBundleRewards(loot):r.pack?packRewardHTML(loot):'<div class="received">'+loot.map((x,i)=>rewardTile(x,i)).join('')+'</div>')+'<button onclick="closeChoice()">Continuar</button>',closeChoice);
  if(r.pack)animatePackSummary(modal);
 }
 else toast('Recompensa recebida: '+name(r));
 return true;
}
function close(){
 disposePassView?.();disposePassView=null;
 $('#battlePassPage').replaceChildren();
}
window.BattlePass={open,close,credit,pointsFor,claim,claimBonus,refresh:()=>render()};
})();
