window.Challenge=(()=>{
 // Set only after server approval, Firebase checks and a signed-off reward.
 const endpoint=null;
 // New chapter following “A moça do outro lado”. Symbols belong to the story,
 // independent of whether a stage is locked, selected or completed.
 const resonance=[
  ['A porta da maré','Maressa ouviu uma criança bater na porta de Nadir. Vença a guarda do cais para ouvir a resposta da mãe.',
   'M7 17V8a5 5 0 0 1 10 0v9M12 4v11M3 17q2-2 4 0t4 0t4 0t5 0M3 21q2-2 4 0t4 0t4 0t5 0'],
  ['A rosa de cinzas','“Volte para casa.” Ao som dessas palavras, as rosas pegaram fogo. Atravesse o jardim de Rosélia e salve a última flor.',
   'M12 18Q2 19 2 10q5 0 8 3M12 18q10 1 10-8-5 0-8 3M12 18Q4 10 12 2q8 8 0 16ZM12 18v4M5 21l7-3 7 3'],
  ['A flecha de Silvavento','Uma flecha élfica crava a flor no portão. Prove a Aelthar que o assobio da flecha vem do outro lado da porta.',
   'M4 20 20 4m-7 1 8-2-2 8-2-4zM6 18l-3-1 4-4 3 1 1 3-4 4zM3 4q14 1 17 17L3 4Z'],
  ['A dívida da serpente','A tigela de Nagara vibra com o assobio. Derrote Krait para ler o nome que surgiu na água. É o seu.',
   'M14 6l3-3 5 3-5 3-3-3Zm0 0C3 1 1 13 11 12c12-2 11 10 1 9C3 21 4 15 8 15c4 0 5 4 1 4M18 9l1 3 2-1'],
  ['O coro das catacumbas','Os mortos cantam seu nome. O Arquimago esconde a partitura entre os ossos. Tome-a antes que chegue ao último verso.',
   'M7 16C-1 13 3 3 12 3s13 10 5 13v5H7ZM10 18v3m4-3v3M6 11l3 1-1 2-2-1zm12 0-3 1 1 2 2-1zM12 14v1'],
  ['O uivo de Fenrir','Fenrir reconhece a melodia. Era assim que a alcateia chamava os seus para a guerra. Faça o lobo ceder passagem.',
   'M2 4l6 3 4-2 4 2 6-3-3 11-7 7-7-7ZM6 10l3 2m9-2-3 2M9 16h6l-3 3z'],
  ['O trovão de Tupã','Tupã cobre o canto com trovões. Se romper o cerco, todos os reinos ouvirão a próxima nota.',
   'M14 2 5 14h6l-1 8 9-13h-6zM3 8l3-4m12 15 3-4'],
  ['O sinal de guerra','Orion guarda a última nota. Se vocês vencerem o duelo, o cristal dará a ordem de ataque em todos os reinos.',
   'M3 3l5 1 11 12-3 3L4 8zM21 3l-5 1-3 4 3 3 4-3zM8 13l-3 3 3 3 3-3M3 14l7 7m4 0 7-7M4 20l2-2m12 0 2 2']
 ];
 const aftermath='A porta se abriu. A criança tapou os ouvidos. Do cais de Maressa às muralhas de Silvavento, os exércitos avançaram ao som da nota que vocês tocaram.';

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
 let clock,timer,state,base,selected,session,cameraObserver,working=false,catalogRequest=0;
 // Only the uninterrupted sequence of victories unlocks the next arena.
 function reachedCount(wins,n){
  let step=0;while(step<n&&wins.has(step))step++;return step;
 }
 function stageReached(i,step,n){return Number.isInteger(i)&&i>=0&&i<n&&i<=step;}
 function cameraOffset(x,y,w,h,vw,vh){
  const axis=(p,total,view)=>Math.min(0,Math.max(view-total,view/2-total*p/100));
  return [axis(x,w,vw),axis(y,h,vh)];
 }
 const duration=n=>{const s=Math.ceil(Math.max(n,0)/1000);return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(x=>String(x).padStart(2,'0')).join(':')};
 const week=7*24*3600000,recovery=6*3600000;
 const eventDuration=n=>{const h=Math.floor(Math.max(0,n)/3600000);return n>=86400000?Math.floor(h/24)+'d '+String(h%24).padStart(2,'0')+'h':duration(n)};
 const clockIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg>';
 const heartIcon='<svg class="lifeHeart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C10 19 2 13.5 2 7.5 2 1.5 9 1 12 6c3-5 10-4.5 10 1.5C22 13.5 14 19 12 21Z"/></svg>';
 const hourglassIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14M5 21h14M7 3c0 5 2 7 5 9-3 2-5 4-5 9m10-18c0 5-2 7-5 9 3 2 5 4 5 9"/></svg>';
 async function call(body){
  if(window.ArcaneAccount?.guest?.())throw Error('Conta vinculada necessária.');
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
 function stopMap(){clearInterval(clock);cameraObserver?.disconnect();cameraObserver=null;audio.pause()}
 document.addEventListener('visibilitychange',()=>{
  if(!visible()||!state?.event)return;
  if(document.hidden)audio.pause();else if(audio.loop)audio.play().catch(()=>{});
 });
 function shell(title,back=showCatalog){
  clearInterval(clock);cameraObserver?.disconnect();cameraObserver=null;panel.classList.remove('war','eventListing');
  panel.innerHTML='<header><button data-back>‹ Voltar</button><h2 id="fortressTitle"></h2><div class="eventEnd" hidden>'+clockIcon+'<span><small data-event-time-label>Termina em:</small><time></time></span></div></header>';
  find('h2').textContent=title;find('button').onclick=()=>{stopMap();back()};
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
  const recorded=new Set(event.stages.map((s,i)=>i).filter(i=>saved?.wins?.includes(i)));
  const step=reachedCount(recorded,event.stages.length);
  const wins=new Set(Array.from({length:step},(_,i)=>i));
  preview={event:{...event,name:event.name+' · DEV',reward:{name:'Ressonância',classification:'Prévia DEV',description:'Efeito em definição',note:1}},
   uid:ArcaneAccount.uid(),wins,deck:saved?.deck,step,preview:true,ready:0,
   demoEnd:Number.isFinite(saved?.demoEnd)&&saved.demoEnd>Date.now()?saved.demoEnd:Date.now()+week,
   demoReady:Number.isFinite(saved?.demoReady)?saved.demoReady:0};
  map(preview);
 }
 function remember(){
  if(!dev()||preview?.uid!==ArcaneAccount.uid())return;
  try{localStorage.setItem(key(),JSON.stringify({wins:[...preview.wins],deck:preview.deck,demoEnd:preview.demoEnd,demoReady:preview.demoReady}))}catch{}
 }
 function decks(){
  const personal=['rogue','training'].flatMap(mode=>deckList(mode).flatMap((d,i)=>
   CARDS[d.king]?.type==='king'&&!deckIssues(d.cards,true).length?
    [{...d,key:mode+'-'+i,label:(mode==='training'?'Treino':'Meu deck')+' · '+d.name}]:[]));
  return [...personal,...shopDecks];
 }
 function startPreview(data,deckKey){
  if(data!==preview||!dev()||data.uid!==ArcaneAccount.uid())return unavailable('Prévia indisponível.');
  if(!stageReached(selected,reachedCount(data.wins,data.event.stages.length),data.event.stages.length))return;
  const d=decks().find(x=>x.key===deckKey),enemy=enemyById(data.event.stages[selected][1]);
  if(!d||!enemy||!validDeck(d.cards,true))return;
  data.deck=deckKey;remember();
  const k=CARDS[d.king];
  stopMap();
  RUN={free:true,training:true,previewStage:selected,freeEnemy:enemy.id,lvl:enemy.rank,
   king:k.id,kingFinish:d.kingFinish,kingHp:k.hp,kingMax:k.hp,deck:{...d.cards},finishCopies:CardFinishes.deckAllocation(D,d,null,true)};
  battle();
 }
 function prizeLines(event,i){
  const prize=event.stageRewards?.[i];
  if(!prize)return [];
  const lines=[prize.gold+' moedas'],packs=prize.packs||[];
  for(const key of new Set(packs))lines.push(packs.filter(k=>k===key).length+' × '+PACKS[key].name);
  if(prize.box)lines.push('Caixinha de deck · '+shopDecks.find(d=>d.key===prize.box).name);
  if(prize.card){
   const card=CARDS[prize.card];
   lines.push(card.name+' · '+card.rar+' · '+CardFinishes.labels[prize.finish]);
  }
  return lines;
 }
 function finishPreview(win){
  const i=RUN.previewStage;
  if(!preview||!dev()||preview.uid!==ArcaneAccount.uid())return;
  const n=preview.event.stages.length,before=reachedCount(preview.wins,n);
  if(!stageReached(i,before,n))return;
  if(win)preview.wins.add(i);
  else preview.demoReady=Date.now()+recovery; // Visual QA only; never gates attempts.
  preview.step=reachedCount(preview.wins,n);
  preview.earned=win&&before<n&&preview.step===n;
  preview.focus=win?Math.min(preview.step,n-1):i;
  preview.cameraFrom=i;
  remember();
  if(win)return i<before?["Casa já concluída · Sem novo prêmio"]:prizeLines(preview.event,i);
 }
 function returnPreview(){
  toMenu();
  if(!dev()||!preview||preview.uid!==ArcaneAccount.uid())return;
  map(preview);
 }
 function catalogRows(calendar,official,canTest,guest){
  // The current server exposes at most one authorized active challenge.
  const rows=calendar.map(event=>({event,official:official?.event?.id===event.id?official:null}));
  if(official?.event&&!rows.some(row=>row.event.id===official.event.id))rows.push({event:official.event,official});
  return rows.map(row=>({...row,mode:guest?'guest':row.official?'live':canTest?'preview':'closed'}));
 }
 function leaveCatalog(){catalogRequest++;stopMap();toMenu();open.focus({preventScroll:true});}
 async function showCatalog(){
  const request=++catalogRequest;
  stopMap();state=null;working=false;
  shell('Eventos',leaveCatalog);panel.classList.add('eventListing');
  if(!visible())return;
  const content=document.createElement('div');content.className='eventCatalogContent';
  content.innerHTML='<div class="eventCatalogIntro"><small>ARCANE DECK</small><h3>Escolha seu evento</h3></div><div class="eventCatalogGrid" aria-label="Lista de eventos"></div><p class="eventCatalogNote" role="status">Carregando eventos…</p>';
  panel.append(content);
  const current=()=>request===catalogRequest&&visible()&&content.isConnected;
  const grid=content.querySelector('.eventCatalogGrid'),note=content.querySelector('.eventCatalogNote');
  try{
   const {calendar}=await import('./event-server/calendar.mjs');
   if(!current())return;
   const guest=!!window.ArcaneAccount?.guest?.();
   let official=null,failed=false;
   if(endpoint&&!guest&&navigator.onLine){
    try{official=await call({op:'status'});}catch{failed=true;}
   }
   if(!current())return;
   const rows=catalogRows(calendar,official,dev()&&!endpoint,guest);
   for(const {event:e,official:data,mode} of rows){
    const tile=document.createElement('article');tile.className='eventCatalogTile';
    const image=document.createElement('div');image.className='eventCatalogArt';
    const cover=document.createElement('img');cover.src=e.map;cover.alt='';image.append(cover);
    const info=document.createElement('div');info.className='eventCatalogInfo';
    const status=document.createElement('small');status.className='eventCatalogStatus '+mode;
    status.textContent=mode==='live'?'DISPONÍVEL':mode==='preview'?'PRÉVIA DEV':e.state==='closed'?'EM PREPARAÇÃO':'INDISPONÍVEL';
    const title=document.createElement('h4');title.textContent=e.name;
    const meta=document.createElement('p');meta.textContent=e.stages.length+' desafios · Entrada gratuita';
    const button=document.createElement('button');button.type='button';button.dataset.eventId=e.id;
    button.className='eventCatalogEnter';button.disabled=mode!=='live'&&mode!=='preview';
    button.textContent=mode==='live'?'Entrar no evento':mode==='preview'?'Entrar na prévia':mode==='guest'&&e.state!=='closed'?'Vincule uma conta Google':e.state==='closed'?'Em preparação':'Indisponível';
    button.onclick=()=>{
     if(!current()||button.disabled)return;
     if(mode==='preview'){if(!dev()||window.ArcaneAccount?.guest?.())return showCatalog();showPreview(e);}
     else if(mode==='live'&&data&&navigator.onLine&&!window.ArcaneAccount?.guest?.())map(data);
    };
    info.append(status,title,meta,button);tile.append(image,info);grid.append(tile);
   }
   note.textContent=failed?'Não foi possível consultar os eventos online. Volte e tente novamente.':guest?'Vincule uma conta Google para participar dos eventos oficiais.':!rows.length?'Nenhum evento cadastrado no momento.':'';
  }catch{if(current())note.textContent='Não foi possível carregar a lista de eventos. Volte e tente novamente.';}
 }
 open.onclick=showCatalog;
 function map(data){
  if(!data.event)return unavailable('Nenhum desafio disponível no momento.');
  state=data;base=performance.now();
  const {event:e,earned}=data,n=e.stages.length,card=e.reward;
  const test=data.preview===true,step=test?reachedCount(data.wins,n):data.step;
  if(test)data.step=step;
  const story=e.id==='fortaleza-01'?resonance:[];
  const war=story.length>0&&step===n;
  const preferred=earned?n-1:data.focus;
  selected=test&&stageReached(preferred,step,n)?preferred:Math.min(step,n-1);
  shell(e.name,showCatalog);
  panel.insertAdjacentHTML('beforeend',`<main><section class="peak" aria-label="Mapa do desafio"><div class="mapViewport" aria-label="Mapa com câmera automática"><div class="route"><svg viewBox="0 0 100 100" aria-hidden="true"></svg></div></div>
  <div class="eventLifeHUD" aria-label="Vida e recuperação"><span class="eventLife">${heartIcon}<strong data-event-life>Vidas: 1/1</strong></span><span class="eventRecovery">${hourglassIcon}<span><small data-recovery-label>Próxima tentativa</small><strong data-recovery-time>Disponível</strong></span></span></div></section>
  <aside><small>7 dias · Entrada gratuita</small><b></b><div class="rival"></div><h3></h3><p></p><div class="stageNav" aria-label="Navegar entre casas alcançadas"><button type="button" data-stage-prev aria-label="Casa anterior">‹ Anterior</button><button type="button" data-stage-next aria-label="Próxima casa">Próxima ›</button></div>
  <section class="stageReward" role="status"></section>
  <select aria-label="Deck emprestado"></select><button class="primary challenge">Desafiar</button>
  <details hidden><summary>Ressonância exclusiva</summary><div class="relic"><i></i><strong></strong><span></span></div></details></aside></main>`);
  const route=find('.route'),pick=find('select'),challenge=find('.challenge');
  route.style.backgroundImage='url("'+e.map+'")';
  const viewport=find('.mapViewport');
  find('.eventEnd').hidden=false;
  find('[data-event-time-label]').textContent=test?'Duração · DEV':'Termina em:';
  if(test)find('.eventLifeHUD').classList.add('devHUD');
  const timeText=find('time'),life=find('[data-event-life]'),recoveryLabel=find('[data-recovery-label]'),recoveryTime=find('[data-recovery-time]');
  function paintHUD(remaining,wait,devMode=false){
   timeText.textContent=eventDuration(remaining);
   life.textContent=devMode?'Vidas: ∞':'Vidas: '+(wait>0?'0/1':'1/1');
   recoveryLabel.textContent=wait>0?(devMode?'Recuperação · teste':'Próxima tentativa em:'):(devMode?'Recuperação · regra':'Próxima tentativa');
   recoveryTime.textContent=wait>0?duration(wait):devMode?'06:00:00':'Disponível';
   find('.eventLifeHUD').classList.toggle('cooldown',wait>0&&!devMode);
  }
  function revealStage(i,immediate=false){
   if(!visible()||!viewport.isConnected||!stageReached(i,step,n))return;
   const [,,x,y]=e.stages[i],w=route.offsetWidth,h=route.offsetHeight,vw=viewport.clientWidth,vh=viewport.clientHeight;
   if(!w||!h||!vw||!vh)return;
   const [left,top]=cameraOffset(x,y,w,h,vw,vh);
   if(immediate)route.classList.add('cameraSnap');
   route.style.transform='translate3d('+left+'px,'+top+'px,0)';
   if(immediate){void route.offsetWidth;route.classList.remove('cameraSnap');}
  }
  const prev=find('[data-stage-prev]'),next=find('[data-stage-next]');
  prev.onclick=()=>focus(selected-1);
  next.onclick=()=>focus(selected+1);
  for(const deck of test?decks():shopDecks)pick.add(new Option(deck.label||'Empréstimo · '+deck.name,deck.key));
  if(test){
   pick.setAttribute('aria-label','Deck de teste');
   if([...pick.options].some(o=>o.value===data.deck))pick.value=data.deck;
   find('aside small').textContent='Teste local · Progressão em ordem · Sem prêmios reais';
   find('summary').textContent='Prévia da Ressonância';
   const reset=document.createElement('button');
   reset.textContent='Reiniciar testes';
   reset.onclick=()=>{
    if(!dev()||!confirm('Limpar apenas as vitórias desta prévia?'))return;
    data.wins.clear();data.step=0;data.focus=0;data.earned=false;delete data.cameraFrom;data.demoEnd=Date.now()+week;data.demoReady=0;remember();map(data);
   };
   find('aside').append(reset);
  }
  function renderPrize(i){
   const box=find('.stageReward'),lines=prizeLines(e,i),details=find('details');
   box.replaceChildren();box.hidden=!lines.length;
   const title=document.createElement('strong');
   title.textContent=(test?'Prévia · ':'')+(i<step?'Vitória na casa '+(i+1):'Prêmio da primeira vitória');
   box.append(title);
   const key=e.stageRewards?.[i]?.box;
   if(key){
    const img=document.createElement('img');img.src='./deck-boxes/'+key+'.webp';img.alt='';box.append(img);
   }
   box.append(lines.join(' • '));
   details.hidden=i!==n-1||!card;
   if(details.hidden){
    details.open=false;
    find('.relic strong').textContent=find('.relic span').textContent='';
    return;
   }
   const note=card.note;
   find('.relic i').style.backgroundPosition=(note%3*50)+'% '+(Math.floor(note/3)*50)+'%';
   find('.relic strong').textContent=card.name;
   find('.relic span').textContent=card.classification+' · '+card.description;
  }
  find('aside b').textContent=step+' / '+n+' vitórias';
  const chapter=document.createElement('div');
  chapter.className='eventChapter';chapter.setAttribute('aria-live','polite');
  find('aside p').after(chapter);
  function tick(){
   if(test){
    if(!dev()||data.uid!==ArcaneAccount.uid())return unavailable('Prévia indisponível.');
    audio.volume=ARCANE_AUDIO.volume();
    paintHUD(data.demoEnd-Date.now(),data.demoReady-Date.now(),true);
    challenge.textContent=data.wins.has(selected)?'Jogar novamente':'Desafiar';
    challenge.disabled=working||!stageReached(selected,step,n);
    return;
   }
   const now=data.now+performance.now()-base,wait=data.ready-now;
   if(now>=e.end)return unavailable('O desafio terminou.');
   audio.volume=ARCANE_AUDIO.volume();
   paintHUD(e.end-now,wait);
   challenge.disabled=working||step>=n||selected!==step||wait>0;
   challenge.textContent=step===n?'Concluído':selected<step?'Casa concluída':data.match?'Reconectar':'Desafiar';
  }
  function focus(i,immediate=false){
   if(!stageReached(i,step,n))return;
   selected=i;
   renderPrize(i);
   prev.disabled=i===0;
   next.disabled=!stageReached(i+1,step,n);
   const [label,id,x,y]=e.stages[i],q=enemyById(id);
   const scene=story[i],final=scene&&i===n-1;
   find('aside h3').textContent=scene?(i+1)+' · '+(final&&war?'A Guerra das Ressonâncias':scene[0]):label;
   chapter.hidden=!scene;
   chapter.textContent=scene?(final&&war?aftermath:scene[1]):'';
   panel.classList.toggle('war',!!final&&war);
   find('aside p').textContent=q.enemy+' · '+q.role;
   find('.rival').style.backgroundImage=artBackground(CARDS[q.king]);
   route.querySelectorAll('button').forEach((b,k)=>{
    b.setAttribute('aria-pressed',k===i);
    b.classList.toggle('next',k===step&&step<n);
   });
   revealStage(i,immediate);
   tick();
  }
  e.stages.forEach(([label,id,x,y],i)=>{
   const b=document.createElement('button');
   const won=i<step,locked=!stageReached(i,step,n);
   b.className=won?'won':locked?'locked':'next';
   b.disabled=locked;
   b.style.left=x+'%';b.style.top=y+'%';
   const scene=story[i];
   if(scene){
    b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+scene[2]+'"/></svg>';
    if(i===n-1)b.classList.add('warGate');
   }else b.textContent=String(i+1);
   if(won||locked){
    const badge=document.createElement('span');badge.className='gateBadge';
    badge.textContent=won?'✓':'🔒';b.append(badge);
   }
   b.title=(i+1)+' · '+(scene?scene[0]+' · ':'')+label+' · '+enemyById(id).enemy;
   b.setAttribute('aria-label',b.title+(won?' · Vitória':locked?' · Bloqueada':''));
   b.onclick=()=>focus(i);route.append(b);
   if(i&&i<=step){
    const [,,px,py]=e.stages[i-1],side=px<x?1:-1;
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d',`M${px} ${py} C${px+side*19} ${py-7} ${x-side*6} ${y+10} ${x} ${y}`);
    find('.route > svg').append(path);
   }
  });
  const from=data.cameraFrom;
  delete data.cameraFrom;
  focus(selected,true);
  if(stageReached(from,step,n)&&from!==selected){
   revealStage(from,true);
   requestAnimationFrame(()=>{if(visible()&&viewport.isConnected)revealStage(selected);});
  }
  if(typeof ResizeObserver==='function'){
   let lastWidth=viewport.clientWidth,lastHeight=viewport.clientHeight;
   cameraObserver=new ResizeObserver(()=>{
    const w=viewport.clientWidth,h=viewport.clientHeight;
    if(w===lastWidth&&h===lastHeight)return;
    lastWidth=w;lastHeight=h;revealStage(selected,true);
   });cameraObserver.observe(viewport);
  }
  clock=setInterval(tick,500);music(earned);
  if(earned&&selected===n-1&&card){
   find('details').open=true;
   find('details').classList.add('unlocked');
   if(war){
    const ending=document.createElement('div');ending.className='warEnding';
    ending.innerHTML='<strong>A Guerra das Ressonâncias começou</strong><p></p>';
    ending.querySelector('p').textContent=aftermath;
    const finale=document.createElement('div');finale.className='warFinale';
    finale.append(find('.relic'),ending);find('details').append(finale);
   }
   find('summary').textContent=test?'Revelação de teste · Voltar ao mapa':'Ressonância conquistada · Voltar ao mapa';
   find('summary').onclick=()=>{find('details').classList.remove('unlocked');find('.warFinale')?.replaceWith(find('.relic'));find('summary').textContent='Ressonância exclusiva';music()};
  }
  challenge.onclick=()=>{
   if(working||challenge.disabled||!stageReached(selected,step,n))return;
   if(test)return startPreview(data,pick.value);
   if(selected!==step||step>=n)return;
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
    if(data.event?.id===state.event.id&&data.step>state.step)data.cameraFrom=selected;
    const won=data.cameraFrom;
    session=null;closeChoice();toMenu();map(data);
    if(won!=null)toast('Vitória! '+prizeLines(data.event,won).join(' • '));
    return;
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
