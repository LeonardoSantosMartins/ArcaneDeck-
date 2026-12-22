// Local presentation only. No timers here mutate the deck, turn or rewards.
window.Stage=(()=>{
 const find=s=>document.querySelector(s);
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const slot=(pi,s)=>find('.slot[data-p="'+Number(pi)+'"][data-s="'+CSS.escape(String(s))+'"]');
 const later=(node,ms)=>setTimeout(()=>node.remove(),ms);
 const opened=new WeakSet();
 function clearPreview(){find('.sideLook')?.remove()}
 function fieldId(pi,s){
  const p=G?.p[pi];if(!p)return null;
  if(s==='k')return p.king;
  if(s==='sc')return G.scen?.id;
  const entry=raw(p,s);
  return entry?.trap?(pi===0?entry.trap:'hidden-trap'):entry?.support||entry?.c?.id;
 }
 function previewHTML(pi,s,id){
  if(id==='hidden-trap')return '<div class="bigc"><div class="card back"></div></div><div class="pst">Armadilha oculta do adversário</div>';
  const p=G.p[pi],c=CARDS[id],unit=s==='k'?{hp:p.hp,max:p.max}:s==='sc'?null:get(p,s);
  if(!c)return '';
  return infoHTML(c,unit,pi)+(c.type==='trap'?'<div class="hint">Sua armadilha está oculta no campo.</div>':pi===0&&G.cur!==0?'<div class="hint">Ações disponíveis no seu turno.</div>':'');
 }
 function refreshPreview(){
  const preview=find('.sideLook');if(!preview)return;
  const {pi,s,id}=preview.dataset;
  if(!G||G.over||fieldId(+pi,s)!==id)clearPreview();
  else {const h=previewHTML(+pi,s,id);if(preview.innerHTML!==h)preview.innerHTML=h;}
 }
 function reset(){
  clearTargets();
  document.querySelectorAll('.sideLook,.matchIntro,.turnCaption,.resolution').forEach(n=>n.remove());
 }
 function versus(players){
  if(window.referee)return;
  reset();
  const screen=document.createElement('button');
  screen.className='matchIntro';screen.type='button';
  players.forEach(({name,king},i)=>{
   const part=document.createElement('span');part.className='duelist';
   const portrait=document.createElement('i');portrait.style.backgroundImage='url("'+kingArtURL(CARDS[king])+'")';
   const label=document.createElement('strong'),subtitle=document.createElement('small');
   if(!i&&name==='Você')try{name=localStorage.getItem('arcane.beta.nickname')||name}catch{}
   label.textContent=name;subtitle.textContent=CARDS[king].name;
   label.append(subtitle);part.append(portrait,label);screen.append(part);
  });
  screen.insertAdjacentHTML('beforeend','<b>VS</b><em>Toque para começar</em>');
  screen.onclick=()=>screen.remove();
  document.body.append(screen);later(screen,reduced()?1300:2150);
 }
 function note(text,ms=1550){
  if(!find('#game.on')||!text||window.referee||G?.over)return;
  find('.turnCaption')?.remove();
  const caption=document.createElement('div');
  caption.className='turnCaption';caption.setAttribute('role','status');
  caption.textContent=text;
  document.body.append(caption);later(caption,ms);
 }
 function shine(node,drop=false){
  if(!node||reduced())return;
  if(drop){
   const face=node.querySelector('.cr>div:nth-child(2)')||node.firstElementChild;
   face?.animate([{transform:'translateY(-135%) scale(1.65) rotate(-7deg)',opacity:.1},{transform:'translateY(4%) scale(1.06,.89)',opacity:1,offset:.57},{transform:'translateY(-5%) scale(.97,1.07)',offset:.75},{transform:'none'}],{duration:570,easing:'ease-in'});
   const ring=document.createElement('i');ring.className='landingDust';node.append(ring);later(ring,940);
   setTimeout(()=>{if(node.isConnected)sfx('impact')},330);
  }
  node.animate([{boxShadow:'0 0 0 transparent'},{boxShadow:'0 0 0 2px #fff5a8,0 0 24px 7px #ffbb59',filter:'brightness(1.45)',offset:.43},{boxShadow:'0 0 0 transparent'}],drop?940:780);
 }
 function support(pi,id,s,duration=1250){
  const d=slot(pi,s);
  if(!d||!CARDS[id])return;
  const preview=document.createElement('div');
  preview.className='resolution';
  preview.innerHTML=cardHTML(CARDS[id]);
  d.append(preview);shine(d);
  note(CARDS[id].name+' · '+CARDS[id].d,duration);
  later(preview,duration+30);
 }
 function animate(a){
  const {pi,s,id,t}=a,c=CARDS[id],d=slot(pi,s);
  if(t==='draw'&&pi===1&&!find('.turnCaption'))note('Oponente comprou uma carta',950);
  const owner=G.p[pi],target=(p,x)=>x==='k'?CARDS[p.king].name:get(p,x)?.c?.name;
  if(t==='trigger'){shine(d);note('Armadilha ativada · '+(c?.name||'Defesa'));return}
  if(t==='skill'){shine(d);if(c)note(c.name+' · '+(a.skill||c.ab?.n||kingSkillName(id)));return}
  if(t==='play'&&c){
   if(a.bench){
    if(RUN?.online&&pi===1)support(pi,id,a.bench);
    else note(c.name+' · '+c.d,1450);
    return;
   }
   if(c.type==='creature'){

    shine(d,true);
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
  if(!d||e.target.closest('[data-equipment]')||G.followUp||UI.alfa||UI.sc||UI.sel?.t==='h')return;
  const {p,s}=d.dataset,pi=+p;
  if(['deck','disc'].includes(s)||d.matches('.ok,.tgt'))return;
  const id=fieldId(pi,s);
  if(id!=='hidden-trap'&&!CARDS[id])return;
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
  const m=find('#modal');m.classList.add('on');m.dataset.v='';
  m.innerHTML='<div class="opening"><button class="pack '+key+'" id="tearPack">'+packWrapper(key)+'<span>Toque para abrir</span></button></div>';
  const root=m.firstElementChild,b=find('#tearPack');
  b.focus({preventScroll:true});
  b.onclick=async()=>{
   if(b.disabled)return;
   b.disabled=true;b.classList.add('torn');sfx('pack');
   const wait=ms=>new Promise(resolve=>setTimeout(resolve,reduced()?80:ms));
   await wait(310);if(!root.isConnected)return;
   root.innerHTML='<div class="revealRow">'+entries.map(()=>'<div class="turnCard"><div class="card back"></div></div>').join('')+'</div>';
   await wait(470);
   for(const [i,x] of entries.entries()){
    if(!root.isConnected)return;
    const cell=root.querySelectorAll('.turnCard')[i];
    cell.insertAdjacentHTML('beforeend',cardHTML(CARDS[x.id]));
    cell.classList.add('revealed');
    const rare=CARDS[x.id].rar==='ultra raro';
    if(rare)cell.classList.add('foilShine');
    sfx(rare?'rare':'draw');
    await wait(570);
   }
   await wait(540);if(!root.isConnected)return;
   if(entries.some(x=>x.converted))sfx('gold');
   opened.add(receipt);finish();
  };
  return true;
 }
 function clearTargets(){
  find('#modal')?.classList.remove('targetingEnergy');
  document.querySelectorAll('.energyRecipient').forEach(n=>n.classList.remove('energyRecipient'));
 }
 function positionTargets(){
  for(const b of document.querySelectorAll('#modal.targetingEnergy [data-energy-slot]')){
   const node=slot(0,b.dataset.energySlot);
   if(!node)continue;
   node.classList.add('energyRecipient');
   const {left,top,width,height}=node.getBoundingClientRect();
   Object.assign(b.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
  }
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
 return {energyTargets,clearTargets,reset,refreshPreview,clearPreview,versus,note,support,animate,sealed,introActive:()=>!!find('.matchIntro')};
})();
