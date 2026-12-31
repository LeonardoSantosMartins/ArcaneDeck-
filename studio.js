// Presentation only. The referee iframe owns rules and never plays effects.
window.Studio=(()=>{
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const palettes={
  chama:['#ff702b','✦','Brasa'],mares:['#48ccff','◯','Onda'],terra:['#e8ac60','◆','Rocha'],
  arcana:['#ce8aff','✧','Runa'],ar:['#bffcff','〰','Rajada'],floresta:['#96ef64','❧','Raízes'],inc:['#ffedbc','╱','Garra']
 };
 const slot=(pi,s)=>document.querySelector('.slot[data-p="'+Number(pi)+'"][data-s="'+CSS.escape(String(s))+'"]');
 const center=node=>{const r=node.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};
 function sprite(x,y,color,text=''){
  const n=document.createElement('span');
  n.className='spark';n.textContent=text;
  Object.assign(n.style,{left:x+'px',top:y+'px',color});
  document.body.append(n);return n;
 }
 function motion(n,frames,duration,delay=0){
  const a=n.animate(frames,{duration,delay,fill:'both',easing:'cubic-bezier(.2,.7,.25,1)'});
  a.oncancel=a.onfinish=()=>n.remove();
 }
 function burst(node,el,label='',delay=0,major=false){
  const lite=!!window.arcaneMobile?.enabled||document.documentElement.classList.contains('visualLite');
  if(!node||reduced()||document.hidden||window.referee||document.querySelectorAll('.spark').length>(lite?12:72))return;
  const [x,y]=center(node),[color,glyph]=palettes[el]||palettes.inc;
  const count=lite?(major?5:2):(major?20:9),r=Math.max(32,node.offsetWidth*(major?1.55:.84));
  const ring=sprite(x,y,color);ring.classList.add('wave',el in palettes?el:'inc');
  motion(ring,[{transform:'scale(.1)',opacity:1},{transform:'scale('+r/23+') rotate(80deg)',opacity:0}],major?850:480,delay);
  for(let i=0;i<count;i++){
   const angle=i*6.283/count,dx=Math.cos(angle)*r,dy=Math.sin(angle)*r;
   const dot=sprite(x,y,color,glyph);
   motion(dot,[{transform:'scale(.6)'},{transform:'translate('+dx*.65+'px,'+(dy*.65-(el==='chama'?32:0))+'px) rotate(60deg)',opacity:1,offset:.6},{transform:'translate('+dx+'px,'+(dy+(el==='terra'?44:el==='chama'?-65:0))+'px) rotate(135deg)',opacity:0}],440+i%4*85,delay);
  }
  if(label){
   const tag=sprite(x,y,color,label);tag.classList.add('cue');
   motion(tag,[{transform:'translate(-50%,-25%) scale(.75)'},{transform:'translate(-50%,-110%)',offset:.35,opacity:1},{transform:'translate(-50%,-175%)',opacity:0}],970,delay);
  }
 }
 function trail(source,target,el,delay=0){
  if(!source||!target)return;
  const [x,y]=center(source),[tx,ty]=center(target),[color,mark]=palettes[el]||palettes.inc;
  const n=sprite(x,y,color,mark);n.style.fontSize='34px';
  motion(n,[{transform:'scale(.5)'},{transform:'translate('+(tx-x)+'px,'+(ty-y)+'px) scale(1.4)'}],260,delay);
 }
 function action(a){
  if(reduced()||document.hidden)return;
  const c=CARDS[a.id],source=slot(a.pi,a.bench||a.s),dest=slot(a.pi,a.bench||a.s),el=c?.el||c?.e||'inc';
  if(a.t==='trigger')burst(dest,'arcana','Armadilha',0,true);
  if(a.t==='fall'&&dest&&c){
   const end=slot(a.pi,'disc');if(!end)return;
   const [x,y]=center(dest),[tx,ty]=center(end),n=sprite(x,y,'#ff9271');
   n.classList.add('fallen');n.innerHTML=cardHTML(c);
   motion(n,[{transform:'translate(-50%,-50%)',filter:'brightness(2)'},{transform:'translate(-50%,-65%) rotate(-16deg)',offset:.34},{transform:'translate('+(tx-x)+'px,'+(ty-y)+'px) scale(.22) rotate(36deg)',opacity:0}],560,175);
  }
  if(a.t==='atk'){
   const target=slot(1-a.pi,a.tg),prism=a.id==='dragao_prisma',tree=a.id==='planta_colosso';
   if(tree&&!window.arcaneMobile?.enabled)for(const s of crs(G.p[a.pi]))if(get(G.p[a.pi],s).en.includes('floresta'))trail(slot(a.pi,s),target,'floresta');
   if(prism&&!window.arcaneMobile?.enabled)Object.keys(palettes).forEach((key,i)=>trail(source,target,key,i*48));
   else trail(source,target,el);
   window.arenaImpact?.(target,el);
   if(prism||tree)burst(target,el,prism?'Rajada Prismática':tree?'Fúria da Floresta':'',190,tree||prism);
  }
  if(a.t==='play'&&c&&a.type!=='trap'&&!c.ritualTarget){
   const ritual=c.kind==='ritual',title=ritual?'Ritual · '+c.name:c.prev?'Evolução':c.type==='energy'?'Energia':c.type==='creature'?'Invocação':TIPO[c.type];
   burst(dest||source||slot(a.pi,'k'),ritual?'chama':c.type==='spell'?'arcana':el,title,220,!!ritual);
  }
 }
 function impact(f){
  if(f.t[0]==='+'||f.t[0]==='-')burst(slot(f.pi,f.s),f.t[0]==='+'?'floresta':'inc','',90);
 }
 let special='',until=0,mood='battle';
 function scene(){
  // Keep the same score key across menu, shop, deck editor and chronicles.
  // ArcaneScore preserves its playback cursor when the key is unchanged.
  if(document.querySelector('#fortress.on'))return '';
  if(document.querySelector('#arcaneLore[open]')||$('#col.on,#deckManager.on,#shop.on'))return 'menu';
  if($('#map.on'))return 'map';
  if(!$('#game.on'))return $('#menu.on #modePage:not([hidden])')?'duels':'menu';
  if(performance.now()<until)return special;
  if(G&&!G.over){
   if(G.tn===1||document.querySelector('.matchIntro'))return mood='battle';
   if(!G.resolving)mood=ArcaneScore.battleMood(G.p,mood);
   return mood;
  }
  mood='battle';
  if(G?.over)return '';
  return 'menu';
 }
 if(!new URLSearchParams(location.search).has('referee')){
  const schedule=()=>ARCANE_AUDIO.music(document.hidden||window.referee?'':scene());
  setInterval(schedule,120);
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('pagehide',()=>ARCANE_AUDIO.music(''));
 }
 function cue(name){

  if(!reduced()&&name==='gold'&&!G?.over)document.querySelector('.purse')?.animate([{filter:'brightness(2)'},{filter:'none'}],480);
  if(!G||!$('#game.on')||G.over)return;
  if(name.startsWith('skill'))burst(slot(G.cur,'k'),'arcana','Habilidade');
 }
 function finale(win,king,name){
  if(window.referee||!CARDS[king])return;
  special=win?'win':'loss';until=performance.now()+(win?2560:3680);
  try{name=name||localStorage.getItem('arcane.beta.nickname')}catch{}
  document.querySelector('.decisive')?.remove();
  const n=document.createElement('div');
  n.className='decisive '+special;n.setAttribute('role','status');
  n.innerHTML='<div class="charge"><div class="royalImage"></div><div class="verdict"><small></small><strong></strong><span></span></div></div>';
  n.querySelector('.royalImage').style.backgroundImage='url("'+kingArtURL(CARDS[king])+'")';
  n.querySelector('small').textContent=name||'Você';
  n.querySelector('strong').textContent=win?'Vitória':'Derrota';
  n.querySelector('span').textContent=CARDS[king].name;
  burst(slot(win?1:0,'k'),win?'chama':'arcana','',0,true);
  document.body.append(n);
  n.onclick=()=>n.remove();setTimeout(()=>n.remove(),reduced()?1150:2270);
 }
 return {cue,action,impact,finale,reduced};
})();
