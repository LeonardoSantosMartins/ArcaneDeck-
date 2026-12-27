window.Challenge=(()=>{
 // Set only after server approval, Firebase checks and a signed-off reward.
 const endpoint=null;
 const nav=document.querySelector('#home .arenaNav');
 if(!nav)return;
 const open=document.createElement('button');
 open.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 22V2m0 2q4-3 8 0t7 0v10q-4 3-8 0t-7 0"/></svg><span>Eventos</span>';
 nav.append(open);
 const panel=document.createElement('section');panel.id='fortress';panel.className='screen';
 panel.setAttribute('aria-labelledby','fortressTitle');
 const visible=()=>panel.classList.contains('on');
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
 function stopMap(){clearInterval(clock);audio.pause()}
 document.addEventListener('visibilitychange',()=>{
  if(!visible()||!state?.event)return;
  if(document.hidden)audio.pause();else if(audio.loop)audio.play().catch(()=>{});
 });
 function shell(title){
  clearInterval(clock);
  panel.innerHTML='<header><button data-back>‹ Voltar</button><h2 id="fortressTitle"></h2><time></time></header>';
  find('h2').textContent=title;find('button').onclick=()=>{stopMap();toMenu();open.focus({preventScroll:true})};
  if(!visible())show('fortress');
  find('button').focus({preventScroll:true});
 }
 function unavailable(message){
  state=null;audio.pause();shell('Eventos');
  panel.insertAdjacentHTML('beforeend','<p></p>');find('p').textContent=message;
 }
 // Local QA only. Never submits a score or touches the official inventory.
 const dev=()=>window.ArcaneAccount?.canFrameArt?.()===true;
 const key=()=> 'arcane.qa.fortress.'+ArcaneAccount.uid();
 let preview;
 function showPreview(event){
  if(!dev())return unavailable('Nenhum desafio disponível no momento.');
  let saved;
  try{saved=JSON.parse(localStorage.getItem(key()))}catch{}
  const wins=new Set(event.stages.map((s,i)=>i).filter(i=>saved?.wins?.includes(i)));
  preview={event:{...event,name:event.name+' · DEV',reward:{name:'Ressonância',classification:'Prévia DEV',description:'Efeito em definição',note:1}},
   uid:ArcaneAccount.uid(),wins,deck:saved?.deck,step:wins.size,preview:true,ready:0};
  map(preview);
 }
 function remember(){
  if(!dev()||preview?.uid!==ArcaneAccount.uid())return;
  try{localStorage.setItem(key(),JSON.stringify({wins:[...preview.wins],deck:preview.deck}))}catch{}
 }
 function decks(){
  const personal=['rogue','training'].flatMap(mode=>deckList(mode).flatMap((d,i)=>
   CARDS[d.king]?.type==='king'&&!deckIssues(d.cards,true).length?
    [{...d,key:mode+'-'+i,label:(mode==='training'?'Treino':'Meu deck')+' · '+d.name}]:[]));
  return [...personal,...shopDecks];
 }
 function startPreview(data,deckKey){
  if(data!==preview||!dev()||data.uid!==ArcaneAccount.uid())return unavailable('Prévia indisponível.');
  const d=decks().find(x=>x.key===deckKey),enemy=enemyById(data.event.stages[selected][1]);
  if(!d||!enemy||!validDeck(d.cards,true))return;
  data.deck=deckKey;remember();
  const k=CARDS[d.king];
  stopMap();
  RUN={free:true,training:true,previewStage:selected,freeEnemy:enemy.id,lvl:enemy.rank,
   king:k.id,kingHp:k.hp,kingMax:k.hp,deck:{...d.cards},finishCopies:CardFinishes.deckAllocation(D,d,null,true)};
  battle();
 }
 function finishPreview(win){
  const i=RUN.previewStage;
  if(!preview||!dev()||preview.uid!==ArcaneAccount.uid())return;
  if(win)preview.wins.add(i);
  preview.step=preview.wins.size;
  preview.earned=win&&i===preview.event.stages.length-1;
  preview.focus=win?preview.event.stages.findIndex((_,n)=>!preview.wins.has(n)):i;
  if(preview.focus<0)preview.focus=i;
  remember();
 }
 function returnPreview(){
  toMenu();
  if(!dev()||!preview||preview.uid!==ArcaneAccount.uid())return;
  map(preview);
 }
 open.onclick=async()=>{
  if(dev()&&!endpoint){
   shell('Abrindo prévia DEV…');
   try{
    const {calendar}=await import('./event-server/calendar.mjs');
    if(visible())showPreview(calendar[0]);
   }catch{unavailable('Não foi possível carregar o mapa de teste. Verifique a conexão.')}
   return;
  }
  unavailable('Nenhum desafio disponível no momento.');
  if(!endpoint)return;
  find('p').textContent='Consultando o desafio…';
  try{const data=await call({op:'status'});if(visible()&&data.event)map(data)}
  catch{if(visible())unavailable('Não foi possível consultar o desafio. Tente novamente.')}
 };
 function map(data){
  if(!data.event)return unavailable('Nenhum desafio disponível no momento.');
  state=data;base=performance.now();
  const {event:e,step,earned}=data,n=e.stages.length,card=e.reward;
  const test=data.preview===true;
  selected=test?(data.focus??Math.max(0,e.stages.findIndex((_,i)=>!data.wins.has(i)))):Math.min(step,n-1);
  shell(e.name);
  panel.insertAdjacentHTML('beforeend',`<main><section class="peak"><div class="route"><svg viewBox="0 0 100 100"></svg></div></section>
  <aside><small>7 dias · Entrada gratuita</small><b></b><div class="rival"></div><h3></h3><p></p><output></output>
  <select aria-label="Deck emprestado"></select><button class="primary challenge">Desafiar</button>
  <details><summary>Ressonância exclusiva</summary><div class="relic"><i></i><strong></strong><span></span></div></details></aside></main>`);
  const route=find('.route'),pick=find('select'),challenge=find('.challenge');
  route.style.backgroundImage='url("'+e.map+'")';
  find('.peak').style.setProperty('--scenery',route.style.backgroundImage);
  for(const deck of test?decks():shopDecks)pick.add(new Option(deck.label||'Empréstimo · '+deck.name,deck.key));
  if(test){
   pick.setAttribute('aria-label','Deck de teste');
   if([...pick.options].some(o=>o.value===data.deck))pick.value=data.deck;
   find('aside small').textContent='Teste local · Sem prêmios reais';
   find('time').textContent='Todas as etapas liberadas';
   find('summary').textContent='Prévia da Ressonância';
   const reset=document.createElement('button');
   reset.textContent='Reiniciar testes';
   reset.onclick=()=>{
    if(!dev()||!confirm('Limpar apenas as vitórias desta prévia?'))return;
    data.wins.clear();data.step=0;data.focus=0;data.earned=false;remember();map(data);
   };
   find('aside').append(reset);
  }
  const note=card.note;
  find('.relic i').style.backgroundPosition=(note%3*50)+'% '+(Math.floor(note/3)*50)+'%';
  find('.relic strong').textContent=card.name;
  find('.relic span').textContent=card.classification+' · '+card.description;
  find('aside b').textContent=step+' / '+n+' vitórias';
  function tick(){
   if(test){
    if(!dev()||data.uid!==ArcaneAccount.uid())return unavailable('Prévia indisponível.');
    audio.volume=ARCANE_AUDIO.volume();
    find('output').textContent='♥ Tentativas ilimitadas';
    challenge.textContent=data.wins.has(selected)?'Jogar novamente':'Desafiar';
    challenge.disabled=false;
    return;
   }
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
   route.querySelectorAll('button').forEach((b,k)=>{
    b.setAttribute('aria-pressed',k===i);
    if(test)b.classList.toggle('next',k===i&&!data.wins.has(k));
   });
   tick();
  }
  e.stages.forEach(([label,id,x,y],i)=>{
   const b=document.createElement('button');
   const won=test?data.wins.has(i):i<step;
   b.className=won?'won':i===selected?'next':test?'available':'locked';
   b.style.left=x+'%';b.style.top=y+'%';b.textContent=won?'✓':test?String(i+1):i===step?'⚔':'🔒';
   b.setAttribute('aria-label',label+' · '+enemyById(id).enemy);
   b.onclick=()=>focus(i);route.append(b);
   if(i&&(test?data.wins.has(i-1):i<=step)){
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
   find('summary').textContent=test?'♫ Revelação de teste · Voltar ao mapa':'♫ Ressonância conquistada ♫';
   find('summary').onclick=()=>{find('details').classList.remove('unlocked');find('summary').textContent='Ressonância exclusiva';music()};
  }
  challenge.onclick=()=>{
   if(working||challenge.disabled)return;
   if(test)return startPreview(data,pick.value);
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
   if(visible())stopMap();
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
 return {act,leave,finishPreview,returnPreview};
})();
