// Local presentation only. No timers here mutate the deck, turn or rewards.
window.Stage=(()=>{
 const find=s=>document.querySelector(s);
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const slot=(pi,s)=>find('.slot[data-p="'+Number(pi)+'"][data-s="'+CSS.escape(String(s))+'"]');
 const later=(node,ms)=>setTimeout(()=>node.remove(),ms);
 const opened=new WeakSet();
 const flipMs=520;
 let fieldFaces=new Map(),activeFlips=new Map();
 let deckOrigins=[[],[]],deckUntil=[0,0],deckTimers=new Set(),deckEpoch=0;
 function captureDeckOrigins(){
  if(window.referee)return;
  deckOrigins=['#hand > [data-h] .card','#ehand > .card'].map(q=>Array.from(document.querySelectorAll(q),n=>{
   const r=n.getBoundingClientRect();return {left:r.left,top:r.top,width:r.width,height:r.height};
  }));
 }
 function resetDeckMotion(){
  deckEpoch++;deckTimers.forEach(clearTimeout);deckTimers.clear();deckUntil=[0,0];deckOrigins=[[],[]];
  document.querySelectorAll('.deckMotion').forEach(n=>n.remove());
 }
 function deckLater(fn,delay){
  const epoch=deckEpoch;
  if(delay<=0){if(epoch===deckEpoch&&find('#game.on'))fn();return;}
  const timer=setTimeout(()=>{deckTimers.delete(timer);if(epoch===deckEpoch&&find('#game.on'))fn();},delay);
  deckTimers.add(timer);
 }
 function handRect(pi,index,origins,dk){
  const old=origins[Math.min(Math.max(0,index),origins.length-1)];
  if(old?.width&&old?.height)return old;
  const region=find(pi?'#ehand':'#hand')?.getBoundingClientRect();
  return {left:region?region.left+(region.width-dk.width)/2:innerWidth/2-dk.width/2,top:region?region.top:pi?0:innerHeight-dk.height/2,width:dk.width,height:dk.height};
 }
 function movingBack(from,to,frames,ms,pi){
  if(!from?.width||!to?.width)return;
  const node=document.createElement('div');node.className='card back deckMotion';node.dataset.cardBack=battleCardBack(pi);node.setAttribute('aria-hidden','true');
  Object.assign(node.style,{position:'fixed',left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px',margin:'0',zIndex:'65',pointerEvents:'none',transformOrigin:'top left'});
  node.style.setProperty('--cw',to.width+'px');node.style.setProperty('--ch',to.height+'px');
  document.body.append(node);
  const initial='translate('+(from.left-to.left)+'px,'+(from.top-to.top)+'px) scale('+(from.width/to.width)+','+(from.height/to.height)+')';
  const anim=node.animate(frames(initial),{duration:ms,easing:'ease-in-out'});
  anim.onfinish=anim.oncancel=()=>node.remove();later(node,ms+100);
 }
 function deckMotion(a){
  if(window.referee||reduced()||document.hidden||![0,1].includes(a.pi))return;
  const pi=a.pi,origins=deckOrigins[pi].slice(),now=performance.now(),start=Math.max(now,deckUntil[pi]);
  if(a.t==='returnDeck'){
   const count=Math.min(60,Math.max(0,Number(a.count)||0));
   if(!count)return;
   const lite=!!window.arcaneMobile?.enabled;
   const gap=lite?Math.min(50,Math.max(14,500/count)):count>12?35:85,duration=lite?300:440;
   for(let j=0;j<count;j++){
    const index=Number(a.indices?.[j]??j);
    deckLater(()=>{const dk=slot(pi,'deck')?.getBoundingClientRect();if(!dk)return;
     const from=handRect(pi,index,origins,dk);
     movingBack(from,dk,t=>[{transform:t,opacity:1},{transform:'translate(0,0) scale(1)',opacity:1,offset:.85},{transform:'none',opacity:0}],duration,pi);
    },start-now+j*gap);
   }
   deckUntil[pi]=start+(count-1)*gap+duration;
  }else if(a.t==='shuffle'){
   deckLater(()=>{
    const dk=slot(pi,'deck')?.getBoundingClientRect();if(!dk?.width)return;
    // Split and interleave two visible packets; no card face or deck order is exposed.
    for(let j=0;j<(window.arcaneMobile?.enabled?3:6);j++){
     const side=j%2?1:-1,dx=side*dk.width*.58,dy=(j%3-1)*dk.height*.09;
     movingBack(dk,dk,()=>[{transform:'none',opacity:.9},{transform:'translate('+dx+'px,'+dy+'px) rotate('+side*13+'deg)',offset:.35,opacity:1},{transform:'translate('+(-dx*.12)+'px,'+(j%3)*2+'px) rotate('+(-side*4)+'deg)',offset:.72,opacity:1},{transform:'none',opacity:0}],540+j*26,pi);
    }
   },start-now);
   deckUntil[pi]=start+690;
  }else if(a.t==='draw'){
   deckLater(()=>{
    const dk=slot(pi,'deck')?.getBoundingClientRect();if(!dk)return;
    const hand=pi?find('#ehand > .card:last-child'):find('#hand > [data-h]:last-child .card');
    const to=hand?.getBoundingClientRect()||handRect(pi,999,origins,dk);
    if(a.revealAfterMotion&&hand)hand.animate([{opacity:0},{opacity:0}],{duration:420});
     movingBack(dk,to,t=>[{transform:t,opacity:1},{transform:'none',opacity:1,offset:.8},{transform:'none',opacity:0}],420,pi);
   },start-now);
   deckUntil[pi]=start+145;
  }
 }
 // Retain the previous public pile until the moving card arrives.
 const discardStates=[null,null],discardTimers=new Set();
 let discardEpoch=0;
 function discardEnabled(){return !window.referee&&!reduced()&&!document.hidden;}
 function captureDiscardTop(pi){
  const d=slot(pi,'disc');
  return d?Array.from(d.children).filter(n=>n.matches('.card,.kb')&&!n.classList.contains('discardPrior')).map(n=>n.cloneNode(true)):[];
 }
 function prepareDiscards(events){
  if(!discardEnabled())return;
  for(const pi of [0,1]){
   const count=events.filter(a=>a.t==='discard'&&a.pi===pi&&CARDS[a.id]).length;
   if(!count)continue;
   const old=discardStates[pi];
   if(old)old.pending+=count;
   else discardStates[pi]={pending:count,prior:captureDiscardTop(pi),next:performance.now()};
  }
 }
 function refreshDiscards(){
  for(const pi of [0,1]){
   const d=slot(pi,'disc'),state=discardStates[pi];if(!d)continue;
   d.querySelectorAll(':scope > .discardPrior').forEach(n=>n.remove());
   d.classList.toggle('discardReceiving',!!state);
   if(state)for(const n of state.prior){const clone=n.cloneNode(true);clone.classList.add('discardPrior');d.append(clone);}
  }
 }
 function resetDiscards(){
  discardEpoch++;discardTimers.forEach(clearTimeout);discardTimers.clear();
  discardStates.fill(null);
  document.querySelectorAll('.discardFlight,.discardPrior,.trapImpact,.trapVictimGhost').forEach(n=>n.remove());
  document.querySelectorAll('.discardReceiving').forEach(n=>n.classList.remove('discardReceiving'));
 }
 function discardLater(fn,delay){
  const epoch=discardEpoch;
  if(delay<=0){if(epoch===discardEpoch)fn();return;}
  const timer=setTimeout(()=>{discardTimers.delete(timer);if(epoch===discardEpoch)fn();},delay);
  discardTimers.add(timer);
 }
 function discardMotion(a){
  const {pi,id,source}=a,state=discardStates[pi];
  if(!state||!CARDS[id])return;
  const hit=CARDS[id].type==='trap'&&a.trapHit&&SIDE.includes(a.trapHit.slot)?a.trapHit:null;
  const now=performance.now(),start=Math.max(now+Math.max(0,Math.min(400,Number(a.delay)||0)),state.next),duration=hit?820:540;
  state.next=start+duration;
  const done=()=>{
   if(discardStates[pi]!==state)return;
   state.pending--;
   if(!state.pending)discardStates[pi]=null;
   else{
    const wrap=document.createElement('div');
    wrap.innerHTML=cardHTML(CARDS[id],null,undefined,validFinish(a.finish));
    state.prior=[wrap.firstElementChild];
   }
   refreshDiscards();
  };
  discardLater(()=>{
   const target=slot(pi,'disc'),origin=source==='sc'?find('#table [data-s="sc"]'):slot(pi,source);
   const to=target?.getBoundingClientRect(),from=origin?.getBoundingClientRect();
   if(!discardEnabled()||!find('#game.on')||!to?.width||!from?.width){done();return;}
   const wrap=document.createElement('div');wrap.innerHTML=cardHTML(CARDS[id],null,undefined,validFinish(a.finish));
   const node=wrap.firstElementChild;node.classList.add('discardFlight');node.setAttribute('aria-hidden','true');
   Object.assign(node.style,{position:'fixed',left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px',margin:'0',zIndex:'66',pointerEvents:'none',transformOrigin:'top left'});
   node.style.setProperty('--cw',to.width+'px');node.style.setProperty('--ch',to.height+'px');
   document.body.append(node);
   const x=from.left-to.left,y=from.top-to.top,sx=from.width/to.width,sy=from.height/to.height;
   const hitNode=hit&&slot(1-pi,hit.slot),hr=hitNode?.getBoundingClientRect();
   let ghost=null,impact=null;
   if(hr?.width&&hr?.height){
    node.style.zIndex='88';
    // Keep the public victim visible briefly if the resolved damage already removed it.
    if(!get(G.p[1-pi],hit.slot)&&CARDS[hit.id]?.type==='creature'){
     const w=document.createElement('div');w.innerHTML=cardHTML(CARDS[hit.id]);ghost=w.firstElementChild;
     ghost.classList.add('trapVictimGhost');ghost.setAttribute('aria-hidden','true');
     Object.assign(ghost.style,{position:'fixed',left:hr.left+'px',top:hr.top+'px',width:hr.width+'px',height:hr.height+'px',margin:'0',zIndex:'86',pointerEvents:'none'});
     ghost.style.setProperty('--cw',hr.width+'px');ghost.style.setProperty('--ch',hr.height+'px');document.body.append(ghost);
    }
   }
   let ended=false;const finish=()=>{if(ended)return;ended=true;node.remove();ghost?.remove();impact?.remove();done();};
   try{
    let frames=[
     {transform:'translate('+x+'px,'+y+'px) scale('+sx+','+sy+')',opacity:1},
     {transform:'translate('+x*.48+'px,'+(y*.48-12)+'px) scale(1.04) rotate(-3deg)',offset:.52,opacity:1},
     {transform:'none',opacity:1}
    ];
    if(hr?.width&&hr?.height){
     const hx=hr.left+hr.width/2-to.left-to.width/2,hy=hr.top+hr.height/2-to.top-to.height/2;
     const pose=(dx,dy,scale,roll)=>'translate('+dx+'px,'+dy+'px) rotate('+roll+'deg) scale('+scale+')';
     node.style.transformOrigin='center';
     frames=[
      {transform:pose(from.left+from.width/2-to.left-to.width/2,from.top+from.height/2-to.top-to.height/2,sx,0)},
      {transform:pose(hx,hy,1.13,hx>x?7:-7),offset:.32},
      {transform:pose(hx,hy,1.02,0),offset:.53},
      {transform:'none'}
     ];
     discardLater(()=>{
      if(ended||!node.isConnected)return;
      impact=document.createElement('span');impact.className='trapImpact';impact.setAttribute('aria-hidden','true');
      Object.assign(impact.style,{left:hr.left+'px',top:hr.top+'px',width:hr.width+'px',height:hr.height+'px'});document.body.append(impact);
      if(ghost){ghost.animate([{opacity:1,filter:'brightness(1.7)'},{opacity:0,transform:'scale(.85)'}],{duration:260,fill:'forwards'});}
      sfx('impact','fx',.12);
     },duration*.32);
    }
    const animation=node.animate(frames,{duration,easing:'ease-in-out'});
    animation.onfinish=animation.oncancel=finish;
    discardLater(finish,duration+80);
   }catch(e){finish();}
  },start-now);
 }
 function clearPreview(){find('.sideLook')?.remove()}
 function fieldId(pi,s){
  const p=G?.p[pi];if(!p)return null;
  if(s==='k')return p.king;
  if(s==='sc')return G.scen?.id;
  const hidden=concealedField(pi,s);
  if(hidden)return hidden;
  const entry=raw(p,s);
  return entry?.trap?entry.trap:entry?.support||entry?.c?.id;
 }
 function previewHTML(pi,s,id){
  if(concealedField(pi,s))return '<div class="bigc">'+concealedCardHTML(id,pi)+'</div><div class="pst">'+(id==='hidden-trap'?'Armadilha oculta do adversário':'Criatura submersa · Identidade oculta')+'</div>';
  const p=G.p[pi],c=CARDS[id],unit=s==='k'?{hp:p.hp,max:p.max}:s==='sc'?null:get(p,s);
  if(!c)return '';
  return infoHTML(c,unit,pi,fieldFinish(pi,s,id))+(c.type==='trap'?'<div class="hint">Sua armadilha está oculta no campo.</div>':pi===0&&G.cur!==0?'<div class="hint">Ações disponíveis no seu turno.</div>':'');
 }
 function refreshPreview(){
  const preview=find('.sideLook');if(!preview)return;
  const {pi,s,id}=preview.dataset;
  if(!G||G.over||fieldId(+pi,s)!==id)clearPreview();
  else {const h=previewHTML(+pi,s,id);if(preview.innerHTML!==h)preview.innerHTML=h;}
 }
 // Only the same creature instance can change face, including online snapshots.
 function fieldFlips(){
  if(window.referee)return;
  const now=performance.now(),current=new Map(),nextFlips=new Map();
  const enabled=!reduced()&&!document.hidden;
  for(const d of document.querySelectorAll('#table .slot[data-field-unit]')){
   const key=d.dataset.fieldUnit,card=d.querySelector('.card');
   if(!card)continue;
   const back=card.classList.contains('back'),old=fieldFaces.get(key);
   current.set(key,{back,card});
   if(!enabled||!old)continue;
   let flip=activeFlips.get(key);
   if(old.back!==back){
    flip={from:old.card.cloneNode(true),toBack:back,started:now};
    flip.from.classList.remove('fieldFlipHidden');
   }
   if(!flip||flip.toBack!==back||now-flip.started>=flipMs)continue;
   nextFlips.set(key,flip);
   // A retained slot already has its running flip; do not stack duplicate overlays.
   if(old.card===card&&d.querySelector('.fieldFlip'))continue;
   const overlay=document.createElement('div'),rotor=document.createElement('div');
   overlay.className='fieldFlip';overlay.setAttribute('aria-hidden','true');overlay.inert=true;
   rotor.className='fieldFlipRotor';
   rotor.style.animationDelay=-(now-flip.started)+'ms';
   for(const [i,source] of [flip.from,card].entries()){
    const face=document.createElement('div'),copy=source.cloneNode(true);
    face.className='fieldFlipFace'+(i?' next':'');
    copy.classList.remove('fieldFlipHidden');copy.removeAttribute('data-cid');
    face.append(copy);rotor.append(face);
   }
   overlay.append(rotor);d.append(overlay);card.classList.add('fieldFlipHidden');
   const done=()=>{
    overlay.remove();card.classList.remove('fieldFlipHidden');
    if(activeFlips.get(key)===flip&&fieldFaces.get(key)?.card===card)activeFlips.delete(key);
   };
   rotor.addEventListener('animationend',done,{once:true});
   setTimeout(done,Math.max(0,flipMs-(now-flip.started))+80);
  }
  fieldFaces=current;activeFlips=nextFlips;
 }
 function resetFieldFlips(){
  fieldFaces.clear();activeFlips.clear();
  document.querySelectorAll('#table .fieldFlip').forEach(n=>n.remove());
  document.querySelectorAll('#table .fieldFlipHidden').forEach(n=>n.classList.remove('fieldFlipHidden'));
 }

 function reset(){
  resetDiscards();
  resetFieldFlips();
  resetDeckMotion();
  clearTargets();
  document.querySelectorAll('.sideLook,.matchIntro,.turnCaption,.resolution,.firstTurnBanner').forEach(n=>n.remove());
 }
 function clearFirstTurn(){find('.firstTurnBanner')?.remove();}
 function firstTurnBanner(first){
  if(window.referee||!find('#game.on')||!G||G.over||G.tn!==1||G.cur!==first||![0,1].includes(first))return;
  clearFirstTurn();
  const root=document.createElement('div');root.className='firstTurnBanner '+(first?'rival':'mine');
  root.setAttribute('role','status');root.setAttribute('aria-live','polite');
  const label=document.createElement('small');label.textContent='PRIMEIRO TURNO';
  const title=document.createElement('strong');title.textContent=first?(G.p[1]?.name||'Adversário')+' começa':'Você começa';
  root.append(label,title);document.body.append(root);later(root,1400);
 }
 function versus(players,decks=[],first=null){
  if(window.referee)return;
  reset();
  const screen=document.createElement('button'),duration=reduced()?1800:3500;
  screen.className='matchIntro';screen.type='button';
  screen.setAttribute('aria-label','Apresentação dos duelistas. Toque para começar a batalha.');
  screen.style.setProperty('--intro-time',duration+'ms');
  players.forEach(({name,king},i)=>{
   const part=document.createElement('span');part.className='duelist introArt-'+i;
   const portrait=document.createElement('i');portrait.className='duelPortrait';
   const card=CARDS[king];if(card)portrait.style.backgroundImage='url("'+kingArtURL(card)+'")';
   part.append(portrait);screen.append(part);
   const label=document.createElement('span');label.className='introIdentity introIdentity-'+i;
   const side=document.createElement('span');side.className='introSide';side.textContent=i?'ADVERSÁRIO':'SEU DUELISTA';
   const player=document.createElement('strong'),subtitle=document.createElement('small');
   if(!i&&name==='Você')name=D?.onlineNickname||name;
   player.textContent=name;subtitle.textContent=card?.name||'';
   const meta=decks[i],deckRow=document.createElement('span');deckRow.className='introDeckRow';
   const mark=document.createElement('span');mark.className='introDeckIcon';mark.setAttribute('aria-hidden','true');
   mark.innerHTML=deckIconArt(publicDeckIcon(meta?.icon,king),true);
   const deckTitle=document.createElement('span');deckTitle.className='introDeckTitle';
   deckTitle.textContent=typeof meta?.title==='string'&&meta.title.trim()?meta.title.trim().slice(0,100):card?.name||'';
   deckRow.append(mark,deckTitle);
   const copy=document.createElement('span');copy.className='introIdentityCopy';copy.append(side,deckRow,player,subtitle);
   label.append(copy);screen.append(label);
  });
  const mode=RUN?.event?'EVENTO':RUN?.ranked||RUN?.rankedBot?'RANQUEADA':RUN?.online?'CASUAL PRIVADO':RUN?.training?'TREINAMENTO':RUN?.free?'DUELO LIVRE':'BATALHA';
  const header=document.createElement('span');header.className='introHeader';
  const eyebrow=document.createElement('small');eyebrow.textContent='ARCANE DECK';
  const modeLabel=document.createElement('span');modeLabel.textContent=mode;header.append(eyebrow,modeLabel);screen.append(header);
  screen.insertAdjacentHTML('beforeend','<span class="introSeam" aria-hidden="true"></span><span class="introFlash" aria-hidden="true"></span><span class="introMedallion" aria-hidden="true"><svg viewBox="0 0 180 180" fill="none"><circle cx="90" cy="90" r="79" stroke-dasharray="2 7"/><circle cx="90" cy="90" r="69"/><path d="M90 12 145 35 168 90 145 145 90 168 35 145 12 90 35 35Z"/><path d="M90 29 151 90 90 151 29 90Z"/><path d="M90 0v15m0 150v15M0 90h15m150 0h15"/></svg><span class="introVS">VS</span></span><span class="introFooter"><span class="introStart">Começar batalha <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></span><span class="introTimer" aria-hidden="true"><i></i></span></span>');
  const finish=()=>{
   if(!screen.isConnected)return;
   screen.remove();
   firstTurnBanner(first);
  };
  screen.onclick=finish;
  document.body.append(screen);setTimeout(finish,duration);
  sfx('swords','fx',reduced()?0:.28);
 }
 function note(text,ms=1550){
  if(!find('#game.on')||!text||window.referee||G?.over)return;
  find('.turnCaption')?.remove();
  const caption=document.createElement('div');
  caption.className='turnCaption';caption.setAttribute('role','status');
  caption.textContent=text;
  document.body.append(caption);later(caption,ms);
 }
 // One small vector overlay per impact. Fractures branch outward along the
 // tabletop plane. Keep card text, touch targets and game state untouched.
 function landing(a){
  if(document.hidden||!find('#game.on'))return;
  const field=a.type==='scenario',node=slot(field?0:a.pi,field?'sc':a.s);
  if(!node)return;
  const card=node.querySelector('.card');
  if(!card||card.dataset.cid&&card.dataset.cid!==a.id)return;
  ARCANE_AUDIO.play('stone');
  if(reduced())return;
  const root=document.createElement('div');
  root.className='stoneLanding';root.setAttribute('aria-hidden','true');
  const lines=[],chips=[];
  for(let i=0;i<10;i++){
   const angle=i*Math.PI/5+Math.random()*.2;
   const pt=(r,turn=0)=>Math.round(120+Math.cos(angle+turn)*r)+' '+Math.round(56+Math.sin(angle+turn)*r*.46);
   const bend=i%2?.13:-.12,reach=88+Math.random()*29;
   const mid=pt(63,bend);
   lines.push('M'+pt(34)+' L'+pt(50,-bend)+' '+mid+' '+pt(76)+' '+pt(reach,bend)+' '+pt(76,-.055)+' '+pt(63,bend-.075)+' '+pt(50,-bend-.098)+'Z',
     'M'+mid+' L'+pt(70,bend*2)+' '+pt(reach*.87,bend*3)+' '+pt(71,bend*2-.04)+'Z');
   chips.push('M'+pt(80)+'l4 -2 -1 4z M'+pt(94,.12)+'l-2 3 -2 -2z');
  }
  root.innerHTML='<svg viewBox="0 0 240 112"><path fill="#170e11" stroke="#e2b97a" stroke-width=".85" d="'+lines.join('')+'"/><path fill="#ffe4a4" d="'+chips.join('')+'"/></svg><i></i>';
  node.append(root);
  const svg=root.firstElementChild,shards=svg.lastElementChild;
  svg.animate([{opacity:0,transform:'scale(.42)'},{opacity:1,transform:'scale(1.07)',offset:.12},{transform:'scale(1)',opacity:1,offset:.27},{opacity:.84,offset:.65},{opacity:0}],{duration:920,fill:'both'});
  shards.animate([{transform:'scale(.62)'},{opacity:1,offset:.22},{transform:'scale(1.24)',opacity:0}],{duration:380,fill:'both'});
  root.lastElementChild.animate([{opacity:.94,transform:'scale(.36)'},{transform:'scale(1.14)',opacity:0}],{duration:310,fill:'both'});
  card.animate([{translate:'0 0'},{translate:'0 3px'},{translate:'0 -1px'},{translate:'0 0'}],145);
  later(root,960);
 }
 function drop(a,node){
  if(!node)return;
  if(reduced())return landing(a);
  const face=node.querySelector('.cr>div:nth-child(2)')||node.firstElementChild;
  if(!face)return;
  // The hit coincides with the end of the accelerating fall.
  face.animate([
   {transform:'translateY(-108%) scale(1.48) rotate(-5deg)',opacity:.17,easing:'cubic-bezier(.52,.08,.92,.48)'},
   {transform:'translateY(3%) scale(1.05,.93)',opacity:1,offset:.62},
   {transform:'translateY(-3%) scale(.99,1.025)',offset:.78},
   {transform:'none'}],{duration:420});
  const uid=node.dataset.fieldUnit;
  setTimeout(()=>{
   const current=slot(a.pi,a.s);
   if(current&&(current===node||uid&&current.dataset.fieldUnit===uid))landing(a);
  },420*.62);
 }
 function shine(node){
  if(!node||reduced())return;
  if(window.arcaneMobile?.enabled)return;
  node.animate([{boxShadow:'0 0 0 transparent'},{boxShadow:'0 0 0 2px #fff5a8,0 0 24px 7px #ffbb59',filter:'brightness(1.45)',offset:.43},{boxShadow:'0 0 0 transparent'}],780);
 }
 function support(pi,id,s,duration=1250,finish='normal'){
  const d=slot(pi,s);
  if(!d||!CARDS[id])return;
  const preview=document.createElement('div');
  preview.className='resolution';
  preview.innerHTML=cardHTML(CARDS[id],null,undefined,validFinish(finish));
  d.append(preview);shine(d);
  note(CARDS[id].name+' · '+CARDS[id].d,duration);
  later(preview,duration+30);
 }
 function animate(a,cinematic=false){
  const {pi,s,id,t}=a,c=CARDS[id],d=slot(pi,s);
  if(t==='draw'&&pi===1&&!find('.turnCaption'))note('Oponente comprou uma carta',950);
  const owner=G.p[pi],target=(p,x)=>x==='k'?CARDS[p.king].name:get(p,x)?.c?.name;
  if(t==='trigger'){shine(d);note('Armadilha ativada · '+(c?.name||'Defesa'));return}
  if(t==='skill'){shine(d);if(c)note(c.name+' · '+(a.skill||c.ab?.n||kingSkillName(id)));return}
  if(t==='play'&&c){
   if(a.bench){
    note(c.name+' · '+c.d,1450);
    return;
   }
   if(c.type==='creature'){

    if(!cinematic)drop(a,d);
   }else if(c.type==='scenario'){
    if(!a.from||reduced())landing(a);
   }else shine(d);
   if(pi!==1)return;
   if(c.type==='trap')return note('Oponente preparou uma armadilha');
   const action=c.prev?'Evoluiu para':c.kind==='ritual'?'Ritual':c.type==='creature'?'Convocou':c.type==='energy'?'Anexou':'Usou';
   const to=c.type==='energy'?target(owner,s):null;
   note(action+' · '+c.name+(to?' → '+to:''));
  }else if(t==='atk'){
   shine(slot(pi,a.s||'k'));
   note((c?.name||owner.name)+' · '+(a.move||'Ataque')+' → '+(a.target||target(G.p[1-pi],a.tg)||'Criatura'));
  }else if(t==='move'&&pi===1)note('Reposicionou · '+(target(owner,s)||'Criatura'));
 }
 // Own actionable cards use the existing #pop controls, including online referee routing.
 window.addEventListener('click',e=>{
  if(window.referee||!find('#game.on')||!G||G.over||find('#modal.on,dialog[open]'))return;
  if(e.target.closest('#pop,.sideLook'))return;
  clearPreview();
  const d=e.target.closest('#table .slot');
  if(!d||e.target.closest('[data-equipment],[data-creature-status]')||G.followUp||UI.alfa||UI.sc||UI.sel?.t==='h')return;
  const {p,s}=d.dataset,pi=+p;
  if(['deck','disc'].includes(s)||d.matches('.ok,.tgt'))return;
  const id=fieldId(pi,s);
  if(!['hidden-trap','hidden-creature'].includes(id)&&!CARDS[id])return;
  if(pi===1&&UI.sel?.t==='c'&&UI.mv!=null)return;
  const playable=pi===0&&G.cur===0&&!busy&&(
   s==='k'||!!get(G.p[0],s)||(s==='sc'&&G.scen&&((G.scen.camp&&G.scen.o===0)||['grande_riacho','deserto','vig_22'].includes(id)))
  );
  if(playable)return;
  const board=G;
  requestAnimationFrame(()=>{
   if((G!==board&&!RUN?.online)||!G||G.over||fieldId(pi,s)!==id||!find('#game.on')||find('#modal.on,dialog[open]'))return;
   const preview=document.createElement('section');
   Object.assign(preview.dataset,{pi,s,id});preview.className='sideLook';preview.innerHTML=previewHTML(pi,s,id);
   clearPreview();document.body.append(preview);
  });
 },true);
 window.addEventListener('keydown',e=>{if(e.key==='Escape')clearPreview()});
 function sealed(receipt,key,entries,finish){
  if(opened.has(receipt)||entries.length!==3||!Object.hasOwn(PACKS,key))return false;
  const ordered=sortedPackRewards(entries);
  const m=find('#modal');m.classList.add('on');m.dataset.v='';
  m.innerHTML='<div class="opening"><button class="pack '+key+'" id="tearPack">'+packWrapper(key)+'<span>Toque para abrir</span></button></div>';
  const root=m.firstElementChild,b=find('#tearPack');
  b.focus({preventScroll:true});
  b.onclick=async()=>{
   if(b.disabled)return;
   b.disabled=true;b.classList.add('torn');sfx('pack');
   const wait=ms=>new Promise(resolve=>setTimeout(resolve,reduced()?80:ms));
   await wait(310);if(!root.isConnected)return;
   root.innerHTML='<div class="revealRow">'+ordered.map(()=>'<div class="turnCard"><div class="card back"></div></div>').join('')+'</div>';
   await wait(470);
   for(const [i,x] of ordered.entries()){
    if(!root.isConnected)return;
    const cell=root.querySelectorAll('.turnCard')[i];
    cell.insertAdjacentHTML('beforeend',cardHTML(CARDS[x.id],null,undefined,x.finish||'normal'));
    cell.classList.add('revealed');
    const rank=packRewardRank(x);
    cell.classList.add('packRank-'+rank);
    if(rank>=3)cell.classList.add('foilShine');
    // Let the card turn toward the player before its sound.
    await wait(240);if(!root.isConnected)return;
    sfx(packRewardSound(rank));
    await wait(Math.max(330,packRewardInterval(rank)-240));
   }
   await wait(540);if(!root.isConnected)return;
   if(entries.some(x=>x.converted))sfx('gold');
   opened.add(receipt);finish();
  };
  return true;
 }
 function clearTargets(){
  const m=find('#modal');
  if(m?.classList.contains('targetingHand')){
   m.classList.remove('targetingHand');
   setHandChoices(null);
   document.querySelectorAll('#hand .handCostSelected').forEach(n=>n.classList.remove('handCostSelected'));
  }
  m?.classList.remove('targetingEnergy');
  if(m){delete m.dataset.fieldPrompt;delete m.dataset.handPrompt;delete m.dataset.targetKind;}
  document.querySelectorAll('.energyRecipient').forEach(n=>n.classList.remove('energyRecipient'));
 }
 function positionHandTargets(){
  const buttons=[...document.querySelectorAll('#modal.targetingHand [data-hand-cost]')];
  const targets=buttons.map(b=>({b,node:find('#hand > [data-h="'+Number(b.dataset.handCost)+'"]')}));
  // Hand cards overlap and are partly below the viewport; use only the visible strip
  // before the next card, preserving the original hand positions and order.
  for(const {b,node} of targets){
   if(!node||node.hidden){b.style.display='none';continue;}
   const r=(node.querySelector('.card')||node).getBoundingClientRect();
   const next=node.nextElementSibling;
   const right=next&&!next.hidden?Math.min(r.right,(next.querySelector('.card')||next).getBoundingClientRect().left):r.right;
   const left=Math.max(0,r.left),top=Math.max(0,r.top),bottom=Math.min(innerHeight,r.bottom),width=Math.min(innerWidth,right)-left;
   if(width<=0||bottom<=top){b.style.display='none';continue;}
   b.style.display='';
   Object.assign(b.style,{left:left+'px',top:top+'px',width:width+'px',height:(bottom-top)+'px'});
   node.classList.toggle('handCostSelected',b.getAttribute('aria-pressed')==='true');
  }
 }
 function positionTargets(){
  positionHandTargets();
  for(const b of document.querySelectorAll('#modal.targetingEnergy [data-energy-slot]')){
   const node=slot(Number(b.dataset.owner||0),b.dataset.energySlot);
   if(!node)continue;
   node.classList.add('energyRecipient');
   const {left,top,width,height}=node.getBoundingClientRect();
   Object.assign(b.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
  }
 }
 function handTargets(prompt,pick){
  clearPreview();clearTargets();
  const m=find('#modal');find('#pop').style.display='none';
  m.replaceChildren();m.dataset.handPrompt=JSON.stringify(prompt);
  m.dataset.targetKind='hand';m.dataset.v='';m.classList.add('on','targetingEnergy','targetingHand');
  const bar=document.createElement('div'),copy=document.createElement('div'),title=document.createElement('small'),label=document.createElement('strong'),count=document.createElement('span');
  bar.className='handCostBar';copy.className='handCostCopy';title.textContent=prompt.title;label.textContent=prompt.label;count.textContent=prompt.count;
  copy.append(title,label,count);bar.append(copy);
  const actions=document.createElement('div');actions.className='handCostActions';
  let cancel;
  prompt.items.forEach((item,index)=>{
   const b=document.createElement('button');b.type='button';b.disabled=!!item.disabled;b.onclick=()=>pick(index);
   if(Number.isInteger(item.ref)&&item.ref>=0&&item.ref<G.p[0].hand.length){
    b.dataset.handCost=item.ref;b.setAttribute('aria-label',item.label);
    b.setAttribute('aria-pressed',String(!!item.selected));m.append(b);
   }else{
    b.textContent=item.label;if(item.cancel)cancel=b;else b.className='primary';
    actions.append(b);
   }
  });
  bar.append(actions);m.append(bar);
  m.escape=()=>cancel?.click();
  setHandChoices(prompt.items.filter(x=>Number.isInteger(x.ref)).map(x=>x.ref));
  positionHandTargets();requestAnimationFrame(positionHandTargets);window.referee?.schedule();
 }
 function fieldTargets(prompt,pick){
  clearPreview();clearTargets();
  const m=find('#modal');
  find('#pop').style.display='none';
  m.replaceChildren();m.dataset.fieldPrompt=JSON.stringify(prompt);
  m.dataset.targetKind='field';m.dataset.v='';m.classList.add('on','targetingEnergy');
  const bar=document.createElement('div'),label=document.createElement('span');
  bar.className='pickEnergyBar fieldBar';label.textContent=prompt.title;bar.append(label);
  prompt.items.forEach((item,index)=>{
   const b=document.createElement('button');b.type='button';
   b.disabled=!!item.disabled;b.onclick=()=>pick(index);
   b.setAttribute('aria-pressed',String(!!item.selected));
   if(item.slot){
    b.dataset.energySlot=item.slot;b.dataset.owner=item.side;
    b.setAttribute('aria-label',(item.side?'Rival · ':'Seu lado · ')+(item.slot==='k'?'Rei':'Coluna '+(+item.slot[1]+1)));
    m.append(b);
   }else{b.textContent=item.label;bar.append(b)}
  });
  m.append(bar);m.escape=()=>bar.lastElementChild.click();
  positionTargets();window.referee?.schedule();
 }
 function energyTargets(slots,pick,summon=false){
  if(!Array.isArray(slots)||!slots.length||slots.some(s=>!fieldSlots.includes(s)))return;
  clearPreview();clearTargets();
  const m=find('#modal');
  find('#pop').style.display='none';
  m.replaceChildren();m.dataset.targetKind=summon?'summon':'energy';m.classList.add('on','targetingEnergy');m.dataset.v='';
  for(const [index,s] of slots.entries()){
   const b=document.createElement('button');
   b.dataset.energySlot=s;
   b.setAttribute('aria-label',summon?'Convocar na coluna '+(+s[1]+1):'Anexar energia · '+(get(G.p[0],s)?.c.name||s)+' · '+('Coluna '+(+s[1]+1)));
   b.onclick=()=>pick(index);m.append(b);
  }
  const bar=document.createElement('div');
  bar.className='pickEnergyBar';
  bar.textContent=summon?'Escolha onde convocar':'Escolha quem recebe a energia';
  const cancel=document.createElement('button');
  cancel.textContent='Cancelar';cancel.onclick=()=>pick(slots.length);
  bar.append(cancel);m.append(bar);
  m.escape=()=>cancel.click();
  positionTargets();
  window.referee?.schedule();
 }
 window.addEventListener('resize',()=>requestAnimationFrame(positionTargets));
 document.addEventListener('scroll',()=>{if(find('#modal.targetingHand'))requestAnimationFrame(positionHandTargets);},true);
 return {landing,clearFirstTurn,handTargets,fieldTargets,energyTargets,clearTargets,reset,fieldFlips,refreshPreview,clearPreview,versus,note,support,animate,sealed,captureDeckOrigins,deckMotion,prepareDiscards,refreshDiscards,discardMotion,introActive:()=>!!find('.matchIntro')};
})();
