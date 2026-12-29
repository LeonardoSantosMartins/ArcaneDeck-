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
  if(D.battleIntro!=='pending'||dialog.open||window.ArcaneUpdate?.locked())return;
  dialog.innerHTML='<section class="lessonWelcome"><small>ARCANE DECK · PRIMEIRA BATALHA</small><h2>Quer aprender as mecânicas de Arcane Deck?</h2><p>Aprenda a proteger seu rei em uma partida de treinamento com seu novo deck Matilha da Lua Cheia.</p>'+button('learn','Sim, quero aprender')+button('skip','Não, já sei')+'</section>';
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
   ['Proteja seu Rei','Cada um recebe 5 cartas. Se a vida do seu Rei chegar a zero, você perde.','open'],
   ['O rival começa','Ele colocou um Lobo Jovem. Sem energia, o lobo não ataca. Agora é sua vez!','rivalPass'],
   ['Escolha seu lobo','Toque no Lobo Cinzento entre as cartas da sua mão.','hand:c5'],
   ['Frente a frente','Toque no quadrado verde, em frente ao rival. Colocar uma criatura em jogo é convocar.','slot:2'],
   ['Energia para atacar','Toque na Energia Incolor. Cada símbolo no ataque pede uma energia.','hand:e_inc'],
   ['Ligue a energia','Toque no Lobo Cinzento. Você pode ligar uma energia da mão por turno.','slot:2'],
   ['Hora de atacar','Toque em Passar turno. Seu lobo ataca à frente e tira 2 de vida. Se o caminho estiver livre, acerta o Rei.','pass'],
   ['Vez do rival','O Lobo Jovem ficou com 1 de vida. O rival vai dar energia a ele e colocar o Cão Guardião.','guard'],
   ['Prepare-se!','O Cão ainda não pode atacar. Só o Lobo Jovem vai tirar 1 de vida do seu lobo.','rivalPass'],
   ['Seu Rei pode ajudar','Toque no Rei Lobisomem para ver seu poder.','king'],
   ['Uivo do Alfa','Toque em Uivo do Alfa. Você pode usar esse poder uma vez por turno.','alpha'],
   ['Pague pelo Uivo','Toque na Energia Incolor. Ela sai da mão e vai para a pilha de cartas usadas, o descarte.','hand:e_inc'],
   ['Busque um aliado','Escolha o Lobo da Alcateia no seu baralho (deck) e confirme.','deck:c6'],
   ['Mais um lobo','Toque no quadrado verde. O Rei traz esse lobo sem gastar sua jogada normal.','slot:1'],
   ['Prepare a Mordida','Toque na Energia Incolor da sua mão.','hand:e_inc'],
   ['Força em grupo','Toque no Lobo da Alcateia. Ele fortalece as outras Feras automaticamente.','slot:1'],
   ['Ataque em dupla','Passe o turno. O Cinzento agora bate 4 e o novo lobo bate 1.','pass'],
   ['O Cão protegeu o Rei!','O título Defensor faz o Cão mudar de lugar para bloquear o golpe. Quem tem Voar passa por ele.','rivalPass'],
   ['Seu poder voltou','Começou outro turno. Toque no seu Rei.','king'],
   ['Chame outra Fera','Toque em Uivo do Alfa.','alpha'],
   ['Guarde a Terra','Toque em Ressurgimento Lunar para pagar o Uivo.','hand:m1'],
   ['Uma nova aliada','Escolha a Raposa do Mato e confirme.','deck:c8'],
   ['Coloque a Raposa','Toque no quadrado verde. O poder dela, Astúcia, só funciona quando você o ativa.','slot:0'],
   ['Olhe sua mão','A cada turno, você pega uma carta do baralho. Toque no Lobo da Alcateia que acabou de chegar.','hand:c6'],
   ['Complete a matilha','Toque no quadrado verde. Você pode jogar uma criatura por turno, além da que o Rei trouxe.','slot:3'],
   ['Qualquer cor serve','O símbolo Incolor aceita qualquer energia. Toque na Energia Terra.','hand:e_terra'],
   ['Ligue a Terra','Toque no novo lobo. Agora ele também pode atacar.','slot:3'],
   ['Matilha reunida','Passe o turno. Com três outras Feras, cada lobo ganha 6 de dano.','pass'],
   ['O rival também pode!','Ele vai trazer o Cão de volta com o Rei e jogar um Lobo da Alcateia.','revive'],
   ['A cor importa','O ataque do Cão pede Terra. Só uma energia que forneça Terra serve.','earth'],
   ['Cuidado com o Cão','O lobo fortaleceu a Cabeçada. Agora ela causa 4 de dano em vez de 2.','rivalPass'],
   ['Agora é com você!','Continue a partida sem ajuda. Seu baralho de presente, Matilha da Lua Cheia, está em Meus decks.','finish'],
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
