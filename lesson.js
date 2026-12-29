// A guided encounter uses the live card artwork and an isolated, deterministic board.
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
  if(dialog.open&&!document.querySelector('#accountGate').hidden){dialog.close();dialog.replaceChildren();}
 });
 function start(){
  const hand=['c5','e_inc','e_terra','e_inc','m1'], rival=['c3','e_inc','c9','c6','e_terra'];
  const me=Array(5).fill(null),enemy=Array(5).fill(null);
  const unit=id=>({id,hp:CARDS[id].hp,energy:[]});
  function take(cards,id){const i=cards.indexOf(id);if(i<0)throw Error('Carta ausente no treino: '+id);cards.splice(i,1)}
  function summon(row,col,id){row[col]=unit(id);take(row===me?hand:rival,id)}
  function attach(row,col,id){row[col].energy.push(id);take(row===me?hand:rival,id)}
  let turn='Preparação',discard=0,fallen=0,step=0,report='';
  const steps=[
   ['Cinco cartas para cada lado','Cada jogador começa com 5 cartas. A cada turno, compre uma carta e faça até uma convocação normal. Coloque criaturas nos quadrados para proteger o Rei. Se a vida dele chegar a zero, você perde.','next',()=>{turn='Rival · 1';rival.push('i1');summon(enemy,2,'c3')}],
   ['O rival começa','Ele colocou o Lobo Jovem na coluna 3. Sem energia, ele não ataca. Quem começa não pode evoluir nem realizar Rituais nesse primeiro turno. O rival passa e você compra uma carta.','next',()=>{turn='Você · 1';hand.push('i1')}],
   ['Escolha o Lobo Cinzento','Toque no Lobo Cinzento na sua mão. Ele tem 6 de vida e pode enfrentar o Lobo Jovem.','hand:c5'],
   ['Proteja a coluna 3','Toque no quadrado destacado, em frente ao Lobo Jovem. Cada criatura ataca na própria coluna.','slot:2',()=>summon(me,2,'c5')],
   ['O custo dos ataques','Cada símbolo pede uma energia. Um custo Incolor aceita qualquer tipo. Um símbolo de Terra exige Terra. Você pode ligar uma energia da mão por turno. Escolha Energia Incolor.','hand:e_inc'],
   ['Prepare o Arranhão','Toque no Lobo Cinzento para ligar a energia. Um símbolo basta para o primeiro golpe. O segundo exige dois.','slot:2',()=>attach(me,2,'e_inc')],
   ['Combate por coluna','Passe o turno para atacar. Se a coluna estiver livre, o golpe vai ao Rei. O Arranhão custa uma energia e causa 2 de dano.','pass',()=>{combat(me,enemy);turn='Rival · 2';rival.push('m1');report='Arranhão · −2 no Lobo Jovem'}],
   ['A resposta do rival','O Lobo Jovem ficou com 1 de vida. Agora o rival liga uma energia nele e convoca o Cão Guardião na coluna 5.','next',()=>{attach(enemy,2,'e_inc');summon(enemy,4,'c9')}],
   ['Só o lobo pode atacar','O Cão ainda não tem Terra. Ao passar o turno, o rival causa 1 de dano com Mordida Curta.','next',()=>{combat(enemy,me);turn='Você · 2';hand.push('e_inc');report='Mordida Curta · −1 no Lobo Cinzento'}],
   ['Uivo do Alfa','Você comprou uma energia. Toque no Rei Lobisomem para ativar sua habilidade uma vez neste turno.','king'],
   ['Pague o custo','O Rei permite descartar uma carta para convocar uma Fera Básica do deck ou descarte. Escolha uma Energia Incolor. Isso não gasta sua ligação de energia.','hand:e_inc',()=>{take(hand,'e_inc');discard++}],
   ['Busque no deck','Escolha Lobo da Alcateia. A convocação pelo Rei é especial e não gasta sua convocação normal.','deck:c6'],
   ['Abra outra frente','Coloque o Lobo da Alcateia na coluna 2. Não há inimigo à frente dele.','slot:1',()=>{me[1]=unit('c6')}],
   ['Dê energia ao novo lobo','Escolha a Energia Incolor que sobrou na mão.','hand:e_inc'],
   ['Instinto da Matilha','Ligue a energia no Lobo da Alcateia. Sua habilidade passiva fortalece automaticamente as outras Feras Básicas. Habilidades ativas exigem sua ação.','slot:1',()=>attach(me,1,'e_inc')],
   ['Dois ataques','O Cinzento agora bate 4 em vez de 2. Mesmo com a proteção do Cão reduzindo 1, o Lobo Jovem cairá. A Mordida do Lobo da Alcateia causa 1.','pass',()=>{combat(me,enemy);turn='Rival · 3';rival.push('i2');report='Lobo Jovem descartado · Cão interceptou −1'}],
   ['O título Defensor','O Cão mudou da coluna 5 para a 2 e recebeu o golpe no lugar do Rei. Voar ignora essa interceptação. Pulo devolve a criatura à mão após atacar. O rival passa sem jogar.','next',()=>{turn='Você · 3';hand.push('c6');report='Compra · Lobo da Alcateia'}],
   ['Uma nova ativação','Alguns Reis têm efeitos passivos, outros têm habilidades ativas. O Uivo do Alfa voltou a ficar disponível. Toque no Rei.','king'],
   ['Descarte uma carta','Guarde sua Terra para atacar. Descarte Ressurgimento Lunar para pagar o Uivo.','hand:m1',()=>{take(hand,'m1');discard++}],
   ['Uma aliada veloz','Busque a Raposa do Mato no deck. A habilidade ativa Astúcia permite olhar as três cartas do topo e pegar uma Fera Básica.','deck:c8'],
   ['Convoque a Raposa','Toque no espaço livre da coluna 1. Você ainda pode fazer a convocação normal.','slot:0',()=>{me[0]=unit('c8')}],
   ['Use a carta comprada','Escolha na mão o segundo Lobo da Alcateia, comprado no começo deste turno.','hand:c6'],
   ['Reforce a matilha','Coloque o novo lobo na coluna 4. Duas cópias de Instinto da Matilha não duplicam o efeito.','slot:3',()=>summon(me,3,'c6')],
   ['Terra também serve','O custo da Mordida é Incolor. Escolha Energia Terra para pagar esse custo.','hand:e_terra'],
   ['Prepare o novo lobo','Ligue a Terra ao Lobo da Alcateia da coluna 4. A Raposa ainda não tem energia para atacar.','slot:3',()=>attach(me,3,'e_terra')],
   ['Ataque em grupo','Cada lobo recebe +6 pelas outras três Feras Básicas. A primeira Mordida derruba o Cão. Os demais atingem o Rei.','pass',()=>{combat(me,enemy);turn='Rival · 4';rival.push('i2');report='Mordida −7 · Rei rival −15'}],
   ['O rival também combina cartas','O rival usa o Uivo para trazer o mesmo Cão do descarte, descartando uma carta. Depois convoca normalmente um Lobo da Alcateia e liga Terra ao Cão.','next',()=>{take(rival,'i1');/* descarte pelo Cão recuperado */enemy[1]=unit('c9');summon(enemy,4,'c6');attach(enemy,1,'e_terra')}],
   ['Cuidado com o contra-ataque','A Cabeçada exige Terra. Com o bônus do Lobo da Alcateia, o Cão causa 2 + 2 de dano. O rival passa o turno.','next',()=>{combat(enemy,me);turn='Você · 4';hand.push('c3');report='Cabeçada · −4 no seu lobo'}],
   ['Agora é com você!','Seu lobo resistiu com 1 de vida. Seu presente é o baralho de Feras Matilha da Lua Cheia, disponível em Meus decks. Explore Arcane Deck por conta própria. Você pode repetir esta aula em Configurações.','finish']
  ];
  let kingHP=CARDS.k1.hp;
  // This encounter only uses basic Beasts, their first attack and the Guard's two effects.
  function combat(team,opposing){
   let protectedOnce=false;
   team.forEach((u,lane)=>{
    if(!u||!u.energy.length)return;
    const move=CARDS[u.id].moves[0];
    if(!move.cost.every((color,i)=>u.energy[i]&&(color==='inc'||CARDS[u.energy[i]].e===color)))return;
    const allies=team.filter(other=>other&&other!==u);
    let damage=move.d+(allies.some(other=>other.id==='c6')?2*allies.length:0);
    const defender=opposing.findIndex(other=>other?.id==='c9');
    if(!opposing[lane]&&defender>=0){
     opposing[lane]=opposing[defender];opposing[defender]=null;
    }
    const target=opposing[lane];
    if(!target){kingHP-=damage;return}
    if(defender>=0&&target.id!=='c9'&&!protectedOnce){damage--;protectedOnce=true}
    target.hp-=damage;
    if(target.hp<=0){fallen+=1+target.energy.length;opposing[lane]=null}
   });
  }
  function render(){
   const [title,help,target]=steps[step];
   let first=true;
   function tile(id,key,caption,hp){
    const hit=key===target&&first;
    if(hit)first=false;
    return '<button type="button" data-step="'+key+'" '+(hit?'class="lessonHit"':'disabled')+' aria-label="'+(id?CARDS[id].name+' · ':'')+caption+'">'+(id?cardHTML(hp==null?CARDS[id]:{...CARDS[id],hp},null,0):'')+'<span>'+caption+'</span></button>';
   }
   const row=(units,own)=>'<div class="lessonRow">'+tile('k1',own?'king':'rival','Rei ♥ '+(own?CARDS.k1.hp:kingHP),own?CARDS.k1.hp:kingHP)+units.map((u,i)=>tile(u?.id,(own?'slot:':'enemy:')+i,u?'♥ '+u.hp+(u.energy.length?' · '+(u.energy[0]==='e_terra'?'Terra':'Inc.'):''):'◇ '+(i+1),u?.hp)).join('')+'</div>';
   const action=target.startsWith('deck:')?tile(target.slice(5),target,CARDS[target.slice(5)].name):
    ({next:button('next','Continuar ›'),pass:button('pass','Passar turno'),finish:button('finish','Ir ao menu')})[target]||'';
   dialog.innerHTML='<div class="lessonLayout"><div class="lessonField"><div class="lessonBar">Rival · '+rival.length+' na mão · '+fallen+' no descarte <b>'+turn+'</b></div>'+row(enemy,false)+row(me,true)+'<div class="lessonBar">Sua mão · '+hand.length+' · '+discard+' no descarte <b>'+report+'</b></div><div class="lessonHand">'+hand.map(id=>tile(id,'hand:'+id,CARDS[id].name)).join('')+'</div></div><section class="lessonGuide"><header>GUIA · '+(step+1)+' / '+steps.length+button('exit','Sair')+'</header><progress value="'+(step+1)+'" max="'+steps.length+'"></progress><div aria-live="polite"><h2>'+title+'</h2><p>'+help+'</p></div>'+action+'</section></div>';
   dialog.querySelector('.lessonHit, .lessonGuide>button')?.focus({preventScroll:true});
  }
  dialog.onclick=e=>{
   const key=e.target.closest('button')?.dataset.step;
   if(key==='exit')return close('skipped');
   if(key!==steps[step][2])return;
   if(key==='finish'){close('completed');toMenu();return}
   report='';steps[step][3]?.();step++;render();
  };
  open();render();
 }
 return {offer,start};
})();
