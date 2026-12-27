window.Challenge=(()=>{
 // Set only after server approval, Firebase checks and a signed-off reward.
 const endpoint=null;
 const nav=document.querySelector('#home .arenaNav');
 if(!nav)return;
 const open=document.createElement('button');
 open.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 22V2m0 2q4-3 8 0t7 0v10q-4 3-8 0t-7 0"/></svg><span>Eventos</span>';
 nav.append(open);
 const panel=document.createElement('dialog');panel.id='fortress';
 document.body.append(panel);
 const find=q=>panel.querySelector(q),audio=new Audio();
 let clock,timer,state,base,selected,session,working=false;
 const duration=n=>{const s=Math.ceil(Math.max(n,0)/1000);return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(x=>String(x).padStart(2,'0')).join(':')};
 async function call(body){
  const {getAuth}=await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js');
  const token=ArcaneAccount.ready()&&await getAuth().currentUser?.getIdToken();
  if(!token)throw Error();
  const r=await fetch(endpoint,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(9000)});
  if(!r.ok)throw Error();
  return r.json();
 }
 function music(award=false){
  audio.pause();audio.src=award?'victory.mp3':'ascent.mp3';audio.loop=!award;
  audio.volume=ARCANE_AUDIO.volume();audio.playbackRate=award?1:1+state.step*.022;
  audio.play().catch(()=>{});
 }
 panel.onclose=()=>{clearInterval(clock);audio.pause()};
 document.addEventListener('visibilitychange',()=>{
  if(!panel.open||!state?.event)return;
  if(document.hidden)audio.pause();else if(audio.loop)audio.play().catch(()=>{});
 });
 function shell(title){
  clearInterval(clock);
  panel.innerHTML='<header><button>‹ Voltar</button><h2></h2><time></time></header>';
  find('h2').textContent=title;find('button').onclick=()=>panel.close();
  if(!panel.open)panel.showModal();
 }
 function unavailable(message){
  state=null;audio.pause();shell('Eventos');
  panel.insertAdjacentHTML('beforeend','<p></p>');find('p').textContent=message;
 }
 open.onclick=async()=>{
  unavailable('Nenhum desafio disponível no momento.');
  if(!endpoint)return;
  find('p').textContent='Consultando o desafio…';
  try{const data=await call({op:'status'});if(panel.open&&data.event)map(data)}
  catch{if(panel.open)unavailable('Não foi possível consultar o desafio. Tente novamente.')}
 };
 function map(data){
  if(!data.event)return unavailable('Nenhum desafio disponível no momento.');
  state=data;base=performance.now();
  const {event:e,step,earned}=data,n=e.stages.length,card=e.reward;
  selected=Math.min(step,n-1);shell(e.name);
  panel.insertAdjacentHTML('beforeend',`<main><section class="peak"><div class="route"><svg viewBox="0 0 100 100"></svg></div></section>
  <aside><small>7 dias · Entrada gratuita</small><b></b><div class="rival"></div><h3></h3><p></p><output></output>
  <select aria-label="Deck emprestado"></select><button class="primary challenge">Desafiar</button>
  <details><summary>Ressonância exclusiva</summary><div class="relic"><i></i><strong></strong><span></span></div></details></aside></main>`);
  const route=find('.route'),pick=find('select'),challenge=find('.challenge');
  route.style.backgroundImage='url("'+e.map+'")';
  for(const deck of shopDecks)pick.add(new Option('Empréstimo · '+deck.name,deck.key));
  const note=card.note;
  find('.relic i').style.backgroundPosition=(note%3*50)+'% '+(Math.floor(note/3)*50)+'%';
  find('.relic strong').textContent=card.name;
  find('.relic span').textContent=card.classification+' · '+card.description;
  find('aside b').textContent=step+' / '+n+' vitórias';
  function tick(){
   const now=data.now+performance.now()-base,wait=data.ready-now;
   if(now>=e.end)return unavailable('O desafio terminou.');
   audio.volume=ARCANE_AUDIO.volume();
   find('time').textContent='Termina em '+duration(e.end-now);
   find('output').textContent=wait>0?'Vida indisponível · Próxima tentativa em '+duration(wait):'♥ Vida 1/1 · Recuperação em 6h';
   challenge.disabled=working||selected!==step||wait>0;
   challenge.textContent=data.match?'Reconectar':step===n?'Concluído':'Desafiar';
  }
  function focus(i){
   selected=i;
   const [label,id,x,y]=e.stages[i],q=enemyById(id);
   find('aside h3').textContent=label;
   find('aside p').textContent=q.enemy+' · '+q.role;
   find('.rival').style.backgroundImage=artBackground(CARDS[q.king]);
   route.style.transformOrigin=x+'% '+y+'%';
   route.querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
   tick();
  }
  e.stages.forEach(([label,id,x,y],i)=>{
   const b=document.createElement('button');
   b.className=i<step?'won':i===step?'next':'locked';
   b.style.left=x+'%';b.style.top=y+'%';b.textContent=i<step?'✓':i===step?'⚔':'🔒';
   b.setAttribute('aria-label',label+' · '+enemyById(id).enemy);
   b.onclick=()=>focus(i);route.append(b);
   if(i&&i<=step){
    const [,,px,py]=e.stages[i-1],side=px<x?1:-1;
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d',`M${px} ${py} C${px+side*19} ${py-7} ${x-side*6} ${y+10} ${x} ${y}`);
    find('.route svg').append(path);
   }
  });
  focus(selected);clock=setInterval(tick,500);music(earned);
  if(earned){
   find('details').open=true;
   find('details').classList.add('unlocked');
   find('summary').textContent='♫ Ressonância conquistada ♫';
   find('summary').onclick=()=>{find('details').classList.remove('unlocked');music()};
  }
  challenge.onclick=()=>{
   if(working||challenge.disabled)return;
   challenge.disabled=true;
   play(data.match?{op:'poll',match:data.match}:{op:'start',deck:pick.value,rev:data.revision});
  };
 }
 async function play(body){
  if(working)return;
  working=true;clearTimeout(timer);
  try{
   const data=await call({...body,event:state.event.id});
   if(!data.view){
    session=null;closeChoice();toMenu();map(data);return;
   }
   if(panel.open)panel.close();
   if(data.view.revision!==session?.view.revision||data.view.animations.length||data.view.effects.length)window.paintChallenge(data.view);
   session=data;
   timer=setTimeout(poll,data.view.allowed?1100:280);
  }catch{
   if(session){toast('Reconectando ao desafio…');timer=setTimeout(recover,1800)}
   else unavailable('Abra Eventos novamente para consultar a partida.');
  }finally{working=false}
 }
 async function recover(){
  try{
   const data=await call({op:'status'});
   if(!data.match){session=null;closeChoice();toMenu();map(data);return}
   poll();
  }catch{timer=setTimeout(recover,2000)}
 }
 function poll(){if(session)play({op:'poll',match:session.match})}
 function act(kind,index){
  if(!session?.view.allowed||working)return;
  play({op:'act',kind,index,rev:session.view.revision,match:session.match,nonce:session.nonce});
 }
 function leave(){
  if(session&&!working&&confirm('Desistir consome sua vida por seis horas. Continuar?'))play({op:'forfeit',match:session.match,nonce:session.nonce});
 }
 return {act,leave};
})();
