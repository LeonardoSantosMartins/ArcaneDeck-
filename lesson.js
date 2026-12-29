window.ArcaneLesson=(()=>{
 const dialog=document.createElement('dialog');
 dialog.id='battleLesson';
 dialog.setAttribute('aria-label','Tutorial de batalha');
 document.body.append(dialog);
 const button=(key,label)=>'<button type="button" data-step="'+key+'">'+label+'</button>';
 function open(){
  if(!dialog.open)dialog.showModal();
 }
 function close(result){
  if(D.battleIntro==='pending'){
   D.battleIntro=result;
   if(!SAVE.store(D)){D.battleIntro='pending';toast('Não foi possível salvar o tutorial.');}
  }
  dialog.close();dialog.replaceChildren();dialog.onclick=null;
 }
 function offer(){
  if(D.battleIntro!=='pending'||dialog.open)return;
  dialog.innerHTML='<section class="lessonWelcome"><small>ARCANE DECK · PRIMEIRA BATALHA</small><h2>Você já conhece as mecânicas de Arcane Deck?</h2><p>Aprenda a proteger seu Rei em uma partida guiada com a Matilha da Lua Cheia.</p>'+button('learn','Não, quero aprender')+button('skip','Sim, ir ao menu')+'</section>';
  dialog.onclick=e=>{
   const key=e.target.closest('button')?.dataset.step;
   if(key==='learn')start();
   if(key==='skip')close('skipped');
  };
  open();
 }
 dialog.addEventListener('mouseover',e=>e.stopPropagation());
 dialog.oncancel=e=>{e.preventDefault();close('skipped')};
 window.addEventListener('arcane-access-change',()=>{
  if(!document.querySelector('#accountGate').hidden){if(dialog.open){dialog.close();dialog.replaceChildren();}if(active())stop();}
 });
 const steps=[
   ['Cinco cartas para cada lado','Cada jogador começa com 5 cartas. A cada turno, compre uma carta e faça até uma convocação normal. Coloque criaturas nos quadrados para proteger o Rei. Se a vida dele chegar a zero, você perde.','open'],
   ['O rival começa','Ele colocou o Lobo Jovem na coluna 3. Sem energia, ele não ataca. Quem começa não pode evoluir nem realizar Rituais nesse primeiro turno. O rival passa e você compra uma carta.','rivalPass'],
   ['Escolha o Lobo Cinzento','Toque no Lobo Cinzento na sua mão. Ele tem 6 de vida e pode enfrentar o Lobo Jovem.','hand:c5'],
   ['Proteja a coluna 3','Toque no quadrado destacado, em frente ao Lobo Jovem. Cada criatura ataca na própria coluna.','slot:2'],
   ['O custo dos ataques','Cada símbolo pede uma energia. Um custo Incolor aceita qualquer tipo. Um símbolo de Terra exige Terra. Você pode ligar uma energia da mão por turno. Escolha Energia Incolor.','hand:e_inc'],
   ['Prepare o Arranhão','Toque no Lobo Cinzento para ligar a energia. Um símbolo basta para o primeiro golpe. O segundo exige dois.','slot:2'],
   ['Combate por coluna','Passe o turno para atacar. Se a coluna estiver livre, o golpe vai ao Rei. O Arranhão custa uma energia e causa 2 de dano.','pass'],
   ['A resposta do rival','O Lobo Jovem ficou com 1 de vida. Agora o rival liga uma energia nele e convoca o Cão Guardião na coluna 5.','guard'],
   ['Só o lobo pode atacar','O Cão ainda não tem Terra. Ao passar o turno, o rival causa 1 de dano com Mordida Curta.','rivalPass'],
   ['Uivo do Alfa','Você comprou uma energia. Toque no Rei Lobisomem para ativar sua habilidade uma vez neste turno.','king'],
   ['Ative a habilidade','Toque em Uivo do Alfa para escolher o custo.','alpha'],
   ['Pague o custo','O Rei permite descartar uma carta para convocar uma Fera Básica do deck ou descarte. Escolha uma Energia Incolor. Isso não gasta sua ligação de energia.','hand:e_inc'],
   ['Busque no deck','Escolha Lobo da Alcateia. A convocação pelo Rei é especial e não gasta sua convocação normal.','deck:c6'],
   ['Abra outra frente','Coloque o Lobo da Alcateia na coluna 2. Não há inimigo à frente dele.','slot:1'],
   ['Dê energia ao novo lobo','Escolha a Energia Incolor que sobrou na mão.','hand:e_inc'],
   ['Instinto da Matilha','Ligue a energia no Lobo da Alcateia. Sua habilidade passiva fortalece automaticamente as outras Feras Básicas. Habilidades ativas exigem sua ação.','slot:1'],
   ['Dois ataques','O Cinzento agora bate 4 em vez de 2. Mesmo com a proteção do Cão reduzindo 1, o Lobo Jovem cairá. A Mordida do Lobo da Alcateia causa 1.','pass'],
   ['O título Defensor','O Cão mudou da coluna 5 para a 2 e recebeu o golpe no lugar do Rei. Voar ignora essa interceptação. Pulo devolve a criatura à mão após atacar. O rival passa sem jogar.','rivalPass'],
   ['Uma nova ativação','Alguns Reis têm efeitos passivos, outros têm habilidades ativas. O Uivo do Alfa voltou a ficar disponível. Toque no Rei.','king'],
   ['Uivo do Alfa','Ative o Uivo novamente para convocar uma Fera.','alpha'],
   ['Descarte uma carta','Guarde sua Terra para atacar. Descarte Ressurgimento Lunar para pagar o Uivo.','hand:m1'],
   ['Uma aliada veloz','Busque a Raposa do Mato no deck. A habilidade ativa Astúcia permite olhar as três cartas do topo e pegar uma Fera Básica.','deck:c8'],
   ['Convoque a Raposa','Toque no espaço livre da coluna 1. Você ainda pode fazer a convocação normal.','slot:0'],
   ['Use a carta comprada','Escolha na mão o segundo Lobo da Alcateia, comprado no começo deste turno.','hand:c6'],
   ['Reforce a matilha','Coloque o novo lobo na coluna 4. Duas cópias de Instinto da Matilha não duplicam o efeito.','slot:3'],
   ['Terra também serve','O custo da Mordida é Incolor. Escolha Energia Terra para pagar esse custo.','hand:e_terra'],
   ['Prepare o novo lobo','Ligue a Terra ao Lobo da Alcateia da coluna 4. A Raposa ainda não tem energia para atacar.','slot:3'],
   ['Ataque em grupo','Cada lobo recebe +6 pelas outras três Feras Básicas. A primeira Mordida derruba o Cão. Os demais atingem o Rei.','pass'],
   ['O rival também combina cartas','O rival usa o Uivo para trazer o mesmo Cão do descarte, descartando uma carta. Depois convoca normalmente um Lobo da Alcateia.','revive'],
   ['A energia certa','O rival liga Terra ao Cão Guardião. O custo de Cabeçada exige Terra, por isso uma Energia Incolor não serviria.','earth'],
   ['Cuidado com o contra-ataque','A Cabeçada exige Terra. Com o bônus do Lobo da Alcateia, o Cão causa 2 + 2 de dano. O rival passa o turno.','rivalPass'],
   ['Agora é com você!','Seu lobo resistiu com 1 de vida. Continue esta partida contra a IA sem indicações. A Matilha da Lua Cheia já está em Meus decks.','finish'],
 ];
 const guide=document.createElement('aside');
 guide.id='lessonGuide';guide.hidden=true;guide.setAttribute('aria-live','polite');
 const shade=document.createElement('div');
 shade.id='lessonShade';shade.hidden=true;shade.setAttribute('aria-hidden','true');
 document.body.append(shade,guide);
 let step=0,match=null,chosen=-1,pick=null;
 const active=()=>match&&match===G&&G.lessonGuided;
 function start(){
  if(dialog.open)dialog.close();
  const profile={...enemyById('patrulha'),enemy:'Matilha rival',name:'Matilha da Lua Cheia',king:'k1',cards:{...starter}};
  RUN={free:true,training:true,freeEnemy:profile.id,king:'k1',kingHp:CARDS.k1.hp,kingMax:CARDS.k1.hp,
   deck:{...starter},lvl:0,lesson:{profile,hands:[
    ['c5','e_inc','e_terra','e_inc','m1','i1','e_inc','c6','c6','c8','c3'],
    ['c3','e_inc','c9','c6','e_terra','i1','m1','i2','i2']
   ]}};
  battle();
 }
 function begin(){
  match=G;G.lessonGuided=true;step=0;chosen=-1;pick=null;render();
  showStep();
 }
 function positionShade(){
  if(shade.hidden)return;
  const focus=document.querySelector('#board .lessonFocus,#pop .lessonFocus');
  const el=focus?.querySelector('.card')||focus;
  const r=el?.getBoundingClientRect();
  Object.assign(shade.style,r?{left:r.left-4+'px',top:r.top-4+'px',width:r.width+8+'px',height:r.height+8+'px'}:
    {left:'0',top:'0',width:'0',height:'0'});
 }
 function clearMark(){
  shade.hidden=true;
  document.querySelectorAll('.lessonFocus').forEach(el=>el.classList.remove('lessonFocus'));
 }
 function stop(){
  if(match)match.lessonGuided=false;
  match=null;guide.hidden=true;clearMark();
 }
 function exit(){
  if(!active())return;
  stop();close('skipped');Stage.reset();toMenu();
 }
 function finish(){
  stop();close('completed');delete RUN.lesson;
  G.p.forEach(p=>shuf(p.deck));render();
 }
 function target(){
  const [kind,id]=steps[step][2].split(':');
  if(kind==='hand')return document.querySelector('#hand [data-h="'+G.p[0].hand.indexOf(id)+'"]');
  if(kind==='slot'||kind==='king')return document.querySelector('#board .slot[data-p="0"][data-s="'+(kind==='king'?'k':'b'+id)+'"]');
  if(kind==='alpha')return document.querySelector('[data-alfa]');
  if(kind==='pass')return document.querySelector('#board .pass');
  return guide.querySelector('[data-step="advance"]');
 }
 function mark(){
  if(!active()||guide.hidden)return;
  clearMark();
  const el=target();
  if(!el)return;
  el.classList.add('lessonFocus');
  shade.hidden=false;positionShade();
  if(guide.contains(el))return;
  const r=el.getBoundingClientRect();
  guide.classList.toggle('lessonRight',r.left+r.width/2<innerWidth/2);
 }
 window.addEventListener('resize',mark);
 document.addEventListener('scroll',positionShade,true);
 document.addEventListener('transitionend',positionShade,true);
 function showStep(){
  if(!active())return;
  const [title,help,key]=steps[step];
  clearMark();
  if(key.startsWith('deck:')){
   guide.hidden=true;
   const id=key.slice(5),deck=G.p[0].deck;
   const list=deck.map((card,n)=>({id:card,ref:{src:'deck',n},tag:'Deck',ok:n===deck.indexOf(id)})).filter(x=>isB(x.id));
   chooser(help,list,ref=>{
    if(!active())return;
    pick=ref;step++;showStep();
   },()=>{if(active()){step-=3;showStep()}});
   return;
  }
  guide.innerHTML='<header>TUTORIAL · '+(step+1)+' / '+steps.length+button('exit','Sair')+'</header><strong>'+title+'</strong><p>'+help+'</p>'+
    (['open','guard','revive','earth','rivalPass','finish'].includes(key)?button('advance',key==='finish'?'Continuar partida':'Continuar ›'):'');
  guide.hidden=false;guide.scrollTop=0;mark();
 }
 function turn(){
  if(!active())return;
  if(G.tn===1){
   const r=play(1,G.p[1].hand.indexOf('c3'),'b2');
   if(!r.ok)return fail(r);
   res(r);
  }
  step++;showStep();
 }
 function fail(r){
  stop();delete RUN.lesson;G.p.forEach(p=>shuf(p.deck));render();toast(r?.msg||'O guia foi encerrado. Continue a partida livre.');
 }
 function pass(){
  guide.hidden=true;clearMark();
  if(G.cur===1)closeBattleTurn(1);else endTurn();
 }
 function advance(key){
  const rival=G.p[1];
  function bot(id,slot){
   const r=play(1,rival.hand.indexOf(id),slot);
   if(!r.ok){fail(r);return false}
   res(r);return true;
  }
  if(key==='open')return startTurn(1);
  if(key==='rivalPass')return pass();
  if(key==='guard'&&(!bot('e_inc','b2')||!bot('c9','b4')))return;
  if(key==='revive'){
   if(!invokeAlpha(1,rival.hand.indexOf('i1'),{src:'disc',n:rival.disc.indexOf('c9')},'b1'))return fail();
   res(ok);if(!bot('c6','b4'))return;
  }
  if(key==='earth'&&!bot('e_terra','b1'))return;
  step++;showStep();
 }
 function click(e){
  if(!active())return;
  if(e.target.closest('#modal.on,#audioSettings'))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.target.closest('[data-step="exit"],#abandon'))return exit();
  if(busy||G.resolving||guide.hidden)return;
  const el=target();
  if(!el?.contains(e.target)){mark();return}
  const [key,id]=steps[step][2].split(':'),me=G.p[0];
  if(key==='finish')return finish();
  if(el.dataset.step==='advance')return advance(key);
  if(key==='pass')return pass();
  if(key==='king'){UI.sel={t:'k'};render()}
  if(key==='alpha'){UI.sel=null;UI.alfa=1;render()}
  if(key==='hand'){
   chosen=me.hand.indexOf(id);
   UI.sel=UI.alfa?null:{t:'h',i:chosen};UI.alfa=0;render();
  }
  if(key==='slot'){
   const slot='b'+id;
   const r=pick?(invokeAlpha(0,chosen,pick,slot)?ok:null):play(0,chosen,slot);
   if(!r?.ok)return fail(r);
   pick=null;chosen=-1;res(r);
  }
  step++;showStep();
 }
 window.addEventListener('click',click,true);
 for(const type of ['dragstart','pointerdown','mouseover']){
  window.addEventListener(type,e=>{
   if(!active()||!e.target.closest('#board'))return;
   if(type==='dragstart')e.preventDefault();
   e.stopImmediatePropagation();
  },true);
 }
 return {offer,start,begin,turn,stop,exit,canPass:()=>active()&&steps[step][2]==='pass'};
})();
