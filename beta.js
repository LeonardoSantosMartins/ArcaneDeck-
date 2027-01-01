(()=>{
if(window!==top && location.search==='?referee')return;
const version='beta-6.8.7',net=$('#net'),panel=net.firstElementChild;
const guestProfile=window.ArcaneAccount.guest?.()===true;
const key='arcane.beta.nickname.'+window.ArcaneAccount.uid();let token=crypto.getRandomValues(new Uint32Array(4)).join('-');
let peer,conn,host,code,secret,frame,engine,lastSeen,timeout,phase,seat,roster,deck,match,latest,remote,result,ready,nonce=0,received=0;
let nick='',deferred,loading=false,ranked=false;
let queueSlot=0,queueTimer,queueSession=0,rankSearching=false,rankStatus='';
let onlineCount=null,botCheck=null;
let presence,presenceCount=null,rankDirectory=false,rankAssigned=null,rankStarted=0;
const abandonMs=60000;
let pauseUntil=0,pauseTimer,pauseTicker,pauseSeat=null,voluntaryPause=false,resumeRoom=null,reconnectAttempt=null,matchStarted=0;
nick=typeof D.onlineNickname==='string'?D.onlineNickname:'';
const historyKey='arcane.beta.opponents.'+window.ArcaneAccount.uid();
const uuidPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
let profile=D.onlineProfile,historyCache={};
const seasonRanks=[
 ['Arena 1 · Maré Lunar',0,'rubra'],
 ['Arena 2 · Flores',150,'rosas'],
 ['Arena 3 · Bosque',300,'flora'],
 ['Arena 4 · Nuvens',550,'nuvens'],
 ['Arena 5 · Dunas',800,'serpentes'],
 ['Arena 6 · Lua Cheia',1500,'howl'],
 ['Arena 7 · Selva',2400,'wild'],
 ['Arena 8 · Silvavento',3500,'elfos'],
 ['Arena 9 · Dragões',RANK_TROPHY_LIMIT,'dragoes']
];

const seasonKey='arcane.beta.season.1.'+profile;
const botJournalKey='arcane.beta.bot.'+profile;
const rankedPoints=n=>Number.isSafeInteger(n)&&n>=0?Math.min(RANK_TROPHY_LIMIT,n):0;
const rankName=n=>seasonRanks.findLast(([,min])=>rankedPoints(n)>=min)[0];
const rankIndex=n=>seasonRanks.findIndex(([name])=>name===rankName(n));
const rankOutcome=w=>[-1,0,1].includes(w);
const clampRank=(n,min,max)=>Math.max(min,Math.min(max,n));
function rankDelta(points,opponentPoints,outcome){
  const level=rankIndex(points),diff=rankIndex(opponentPoints)-level;
  if(outcome==='win')return clampRank(20-Math.floor(level*5/8)+diff,15,20);
  if(outcome==='draw')return clampRank(10-Math.floor(level*5/8)+diff,5,10);
  return -clampRank(5+Math.floor(level*15/8)-diff*2,5,20);
}
function rankedMatchDelta(delta,bot){return !bot?delta:delta<0?delta*2:Math.trunc(delta/2);}
let rankCache={points:0,results:{}};
function arenaPeak(){
 return Math.max(rankedPoints(D.arenaBest),rankedPoints(D.rankedSeason?.points));
}
window.packArenaIndex=key=>Math.max(0,seasonRanks.findIndex(([, ,pack])=>pack===key));
window.arenaLock=key=>{
 const tier=seasonRanks.find(([,min,pack])=>pack===key&&min>arenaPeak());
 return tier?arenaLabel(tier):'';
};
function arenaLabel([name,min]){return name+' · '+min.toLocaleString('pt-BR')+' troféus';}
function readSeason(){rankCache=accountRank(D.rankedSeason);return rankCache;}
// Distinct vector crests, rendered locally; no external art or downloads.
const rankCrests=[
 ['#c28b59','#5a392c','<path d="M32 16 46 23v13c0 10-14 17-14 17S18 46 18 36V23Z"/><path d="M32 26v16m-8-8h16"/>'],
 ['#ffb5cc','#842e50','<path d="M32 50V32m0 8Q10 39 15 22q9 0 17 10 7-10 17-10 4 17-17 18M24 24l8-10 8 10"/>'],
 ['#c8d0d9','#3d4b5e','<path d="M19 17 42 40m3-23L22 40M16 14l3 12 6-6Zm32 0-9 6 6 6Zm-32 30 12-12m20 12L36 32"/><path d="m15 45 4 4m26 0 4-4"/>'],
 ['#b3f186','#30592e','<path d="M17 46 44 19M23 40Q10 15 47 16q3 37-24 24M32 31v-9m0 9h10"/>'],
 ['#eac16b','#725124','<path d="M32 13 37 25 50 26 40 35 43 48 32 41 21 48 24 35 14 26 27 25Z"/><path d="M32 25v12m-6-6h12"/>'],
 ['#75d5c3','#244c53','<path d="M32 13 49 32 32 51 15 32Z"/><path d="m32 21 9 11-9 11-9-11Z"/><path d="M12 20l-4 12 4 12m40-24 4 12-4 12"/>'],
 ['#a9a9ff','#40396e','<path d="m32 14 8 15-8 21-8-21Z"/><path d="M24 34 12 26l3 14 13 7m12-13 12-8-3 14-13 7"/><path d="M32 24v14"/>'],
 ['#e2a4ff','#602f74','<path d="M18 23 10 17l4 23 13 10m19-27 8-6-4 23-13 10"/><path d="m32 12 13 19-13 22-13-22Z"/><path d="m32 23 5 8-5 9-5-9Z"/>'],
 ['#ffe59b','#785326','<path d="M14 25 24 32 32 16 40 32 50 25 45 44H19Z"/><path d="M20 49h24M32 8v4M9 20l4 2m42-2-4 2"/><path d="m32 31 5 5-5 5-5-5Z"/>']
];
function rankCrest(index){
 const n=Number.isInteger(index)&&index>=0&&index<rankCrests.length?index:0;
 const [light,dark,shape]=rankCrests[n];
 const col=n%3,row=Math.floor(n/3);
 const fallback='<svg class="rankTerrainFallback" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path class="crestFrame" d="M32 3 56 16v24L32 61 8 40V16Z"/><path class="crestInset" d="M32 8 51 19v19L32 54 13 38V19Z"/><g class="crestGlyph">'+shape+'</g></svg>';
 return '<span class="rankCrest rankTerrain" aria-hidden="true" data-arena="'+n+'" style="--crest:'+light+';--crest-bg:'+dark+';--arena-x:'+(-100*col)+'%;--arena-y:'+(-100*row)+'%">'+fallback+'<span class="rankTerrainArt"><img src="./ilustracoes/arena-reinos.webp" alt="" draggable="false" decoding="async" onload="this.closest(\'.rankTerrain\').classList.add(\'art-ready\')"></span></span>';
}
window.arcaneLadder=()=>{
 const points=readSeason().points,i=rankIndex(points),next=seasonRanks[i+1],min=seasonRanks[i][1];
 return {i,points,percent:next?Math.floor((points-min)*100/(next[1]-min)):100,tiers:seasonRanks.map(([name,min,key],n)=>({name,min,pack:n?PACKS[key].name:'Vigília Lunar + Corte das Marés',packKeys:n?[key]:[key,'mares'],unlocked:arenaPeak()>=min,gold:rankGoldBase('win',true,n),crest:rankCrest(n)}))};
};
function seasonBar(){
  const points=readSeason().points,level=rankName(points);
  const index=seasonRanks.findIndex(([name])=>name===level);
  const next=seasonRanks[index+1],min=seasonRanks[index][1];
  const percent=next?Math.floor((points-min)*100/(next[1]-min)):100;
  return '<div class="seasonBar">'+rankCrest(index)+'<div class="rankProgress"><small class="rankCaption">Caminho das Arenas · '+points.toLocaleString('pt-BR')+' troféus</small><strong class="rankName">'+level+'</strong><progress max="100" value="'+percent+'" aria-label="Progresso da arena '+level+'" aria-valuetext="'+percent+'%"></progress><small class="rankNext">'+(next?'Próximo: '+next[0]+' · '+next[1].toLocaleString('pt-BR')+' troféus':'Última arena')+'</small><small class="rankNext">Vitória · '+rankGoldBase('win',true)+' moedas contra bot · '+rankGoldBase('win',false)+' contra jogador</small></div></div>';
}
const outcomeFor=(winner,seat)=>winner===-1?'draw':winner===seat?'win':'loss';
function recordRank(ctx={ranked,match,result,roster,seat}){
  const {ranked,match,result,roster,seat,botRank=null}=ctx;
  if(!ranked||!uuidPattern.test(match||'')||!rankOutcome(result?.winner))return '';
  const opponent=roster?.[1-seat];
  if(botRank===null&&(!uuidPattern.test(opponent?.profile||'')||opponent.profile===profile))
    return 'A partida entre cópias do mesmo perfil não vale troféus.';
  const current=readSeason();
  if(Object.hasOwn(current.results,match))return '';
  const opponentPoints=botRank===null?opponent.points:seasonRanks[botRank][1];
  const delta=rankDelta(current.points,opponentPoints,outcomeFor(result.winner,seat));
  const next=rankedPoints(Math.max(0,current.points+rankedMatchDelta(delta,botRank!==null)));
  const saved={points:next,results:{...current.results,[match]:next-current.points}};
  const previous=D.rankedSeason,oldPeak=D.arenaBest;
  D.arenaBest=Math.max(arenaPeak(),next);
  D.rankedSeason=saved;
  if(!save()){D.rankedSeason=previous;D.arenaBest=oldPeak;return 'Não foi possível salvar o resultado da arena.';}rankCache=saved;
  return '';
}
function passResult(id){
 const points=BattlePass.pointsFor(id),cache=victoryCaches().find(x=>x.id===id);
 let html=points?'<p>Passe de Batalha · +'+points+' pontos</p>':'';
 if(cache){
  const loot=cache.packs.flatMap(p=>p.loot);
  const converted=loot.filter(x=>x.converted).reduce((n,x)=>n+rewardConversionGold(x),0);
  html+='<p>Baú de vitória · '+cardCountLabel({loot})+(converted?' · Reis repetidos '+coin('+'+converted):'')+'</p>';
 }
 return html;
}
function rankGoldBase(outcome,bot,level=D.rankedSeason?rankIndex(D.rankedSeason.points):0){
  return ({win:25+5*level,draw:10+2*level,loss:5+level}[outcome]||0)*(bot?1:2);
}
function rankGoldResult(gold,outcome,bot){
  if(!gold)return '';
  const multiplier=gold/rankGoldBase(outcome,bot);
  return '<h3>Recompensas da partida</h3><p>Moedas · '+coin('+'+gold)+(multiplier===9?' · Elixir + bônus de sorte ×9!':multiplier===3?' · Bônus ×3!':'')+'</p>';
}
function awardRankGold(id,outcome,bot,forfeited,random=Math.random){
  const credits=D.onlineGoldMatches??={};
  if(Object.hasOwn(credits,id))return credits[id];
  const base=forfeited&&outcome==='loss'?0:rankGoldBase(outcome,bot);
  const gain=base*coinBoostMultiplier(D)*((outcome==='win'||outcome==='draw')&&base&&random()<0.05?3:1);
  if(!gain)return 0;
  const before=structuredClone(D);
  BattlePass.credit(id,outcome,bot);
  if(outcome==='win')rollVictoryCache(id,random);
  const previous=D.gold;
  D.gold=Math.min(Number.MAX_SAFE_INTEGER,previous+gain);
  credits[id]=D.gold-previous;
  if(save())return credits[id];
  D=before;
  return 0;
}
// PeerJS IDs forbid dots; keep the full dotted version for the protocol handshake.
const queueVersion=version.replace(/\./g,'-');
const roomId=()=> resumeRoom||(ranked?(rankAssigned?.room||'arcane-queue-'+queueVersion+'-s1-'+queueSlot):'arcane-private-'+code);
const roomTitle=()=>ranked?'Arenas · Temporada 1':'Casual Privado';
function readHistory(){return D.rankedHistory||{};}
function score(id){
  const r=readHistory()[id];
  return 'Vitórias '+(r?.wins||0)+' / Derrotas '+(r?.losses||0)+' / Empates '+(r?.draws||0);
}
function recordResult(ctx={roster,seat,match,result}){
  const {roster,seat,match,result}=ctx;
  const opponent=roster?.[1-seat];
  if(!opponent||!uuidPattern.test(opponent.profile||'')||!uuidPattern.test(match||'')||!rankOutcome(result?.winner))return;
  const h=structuredClone(readHistory()),r=h[opponent.profile]||{name:opponent.name,wins:0,losses:0,matches:[]};
  if(r.matches.includes(match))return;
  r.name=opponent.name;r.matches.push(match);
  if(result.winner===-1)r.draws=(r.draws||0)+1;else if(result.winner===seat)r.wins++;else r.losses++;
  r.updated=Date.now();h[opponent.profile]=r;historyCache=h;
  const previous=D.rankedHistory;D.rankedHistory=h;if(!save()){D.rankedHistory=previous;toast('Histórico indisponível para salvar.');}
}
function history(){
  const rows=Object.values(readHistory()).sort((a,b)=>(b.updated||0)-(a.updated||0));
  display('Histórico de adversários',rows.length?'<div>'+rows.map(r=>'<p><b>'+escDeck(r.name)+'</b><br>Vitórias '+r.wins+' / Derrotas '+r.losses+' / Empates '+(r.draws||0)+'</p>').join('')+'</div>'+button('back','Voltar'):'<p>Nenhuma partida concluída ainda.</p>'+button('back','Voltar'),{back:menu});
}
function eligible(d){
  return !!d&&CARDS[d.king]?.type==='king'&&!!D.col[d.king]&&!deckIssues(d.cards).length;
}
function onlineDecks(){return D.rogueDecks.filter(eligible)}
function snapshot(d){return d?{id:d.id,name:d.name,icon:validDeckIcon(D,d.icon)?d.icon:d.king,cardBack:equippedCardBack(D,d),king:d.king,kingFinish:d.kingFinish,cards:{...d.cards},finishCopies:CardFinishes.deckAllocation(D,d)}:null}
function rankedActiveDeck(){const d=activeDeck('rogue');return eligible(d)?snapshot(d):null;}

const button=(id,label,disabled=false)=>'<button id="'+id+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
function display(title,html,actions={},view=''){
  net.hidden=false;
  panel.classList.toggle('rankedPanel',title===roomTitle()&&ranked);
  panel.dataset.duelView=view;
  const result=['win','loss','draw'].includes(view);
  const kicker=result?(ranked?'RESULTADO · ARENAS':'RESULTADO · CASUAL') : view==='ranked'?'COMPETITIVO · TEMPORADA 1':view==='search'?'PAREAMENTO':view==='private'?'DUELO COM AMIGOS':'ARCANE DECK';
  const emblem=result?'<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3 56 16 56 46 32 61 8 46 8 16Z" class="resultFrame"/><path d="M32 10 49 20 49 42 32 53 15 42 15 20Z" class="resultInset"/><path class="resultGlyph" d="'+(view==='win'?'M18 27 26 35 46 18 M23 42h18':view==='loss'?'M22 18 42 38 M42 18 22 38 M23 46h18':'M20 26h24 M20 37h24')+'"/></svg>':'';
  panel.innerHTML='<header class="duelHeading">'+emblem+'<small>'+kicker+'</small><h2>'+title+'</h2></header>'+html;
  for(const [id,fn] of Object.entries(actions)){
    const b=panel.querySelector('#'+id);
    if(b)b.onclick=fn;
  }
}
function presenceLabel(){if(!navigator.onLine)return 'Sem conexão · Somente treinamento';if(guestProfile)return 'Convidado · progresso local';return presenceCount===null?'Disponibilidade online: consultando ou indisponível':'Online: '+(onlineCount??'…')+' · Disponíveis: '+presenceCount;}
function updatePresence(n,total=null){onlineCount=total;presenceCount=n;for(const el of document.querySelectorAll('[data-online-count]'))el.textContent=presenceLabel();for(const el of document.querySelectorAll('.rankPresence'))el.classList.toggle('hasPlayers',n>0);}
function presenceMarkup(){return '<p data-online-count role="status">'+presenceLabel()+'</p>';}
// Invitations use only the room code, never account IDs, emails or reconnect tokens.
function parseFriendInvite(url){
 try{const v=new URL(url).searchParams.get('invite')||'';return /^[A-Z2-9]{6}$/.test(v)?v:null;}catch{return null;}
}
function friendInviteURL(room,base=location.href){
 if(!/^[A-Z2-9]{6}$/.test(room))throw Error('Código de sala inválido.');
 const url=new URL(base);url.search='';url.hash='';url.searchParams.set('invite',room);return url.href;
}
let pendingFriendInvite=parseFriendInvite(location.href);
function discardFriendInvite(){
 pendingFriendInvite=null;
 const url=new URL(location.href);url.searchParams.delete('invite');window.history.replaceState(null,'',url.href);
 const banner=$('#friendInvitePending');if(banner)banner.hidden=true;
}
function openFriendInvite(){
 if(guestProfile||!navigator.onLine||window.ArcaneUpdate?.pending())return false;
 if(!pendingFriendInvite||phase||G||loading||!net.hidden||!$('#menu').classList.contains('on')||$('#modal').classList.contains('on')||D.purchase)return false;
 ranked=false;selectedMode='private';form(pendingFriendInvite);return true;
}
function showFriendInvite(){
 if(guestProfile)return;
 const banner=$('#friendInvitePending');
 if(!pendingFriendInvite)return;
 if(banner){banner.hidden=false;banner.querySelector('span').textContent='Convite casual · Sala '+pendingFriendInvite;}
 openFriendInvite();
}
window.ArcaneFriendInvite={show:showFriendInvite};

// One selected mode; the same Play button follows its card.
let selectedMode=guestProfile||!navigator.onLine?'training':'ranked';
function syncModeConnection(){
 const offline=!navigator.onLine;
 for(const b of document.querySelectorAll('#modePage [data-game-mode]')){
  const disabled=offline&&b.dataset.gameMode!=='training';
  b.disabled=disabled;b.setAttribute('aria-disabled',String(disabled));
  b.closest('.modeChoice').classList.toggle('offlineDisabled',disabled);
  b.title=disabled?'Requer conexão com a internet':'';
 }
 $('#modeOfflineWarning').hidden=!offline;
 $('#friendInviteAccept').disabled=offline;
 if(offline&&selectedMode!=='training')selectMode('training');
 for(const el of document.querySelectorAll('[data-online-count]'))el.textContent=presenceLabel();
}
function offlineOnly(){toast('Sem conexão com a internet. Apenas o treinamento está disponível.');}
function selectMode(id){
 const buttons=Array.from(document.querySelectorAll('#modePage [data-game-mode]'));
 if(!navigator.onLine&&id!=='training')return false;
 const selected=buttons.find(x=>x.dataset.gameMode===id&&!x.disabled);
 if(!selected)return false;
 selectedMode=id;
 $('#modePlay').textContent=guestProfile&&id!=='training'?'Vincular conta':({training:'Escolher deck',ranked:'Jogar',private:'Abrir sala'})[id];
 for(const button of buttons){
   const active=button===selected;
   button.setAttribute('aria-pressed',String(active));
   button.closest('.modeChoice').classList.toggle('selected',active);
 }
 selected.closest('.modeChoice').querySelector('.modeAction').append($('#modePlay'));
 return true;
}
function menu(){
 if(window.ArcaneUpdate?.locked())return;
 net.hidden=true;syncModeConnection();
 $('#modeRankName').textContent='Temporada 1 · '+rankName(readSeason().points);
 menuPage('modePage');selectMode(selectedMode);
}
function playSelectedMode(){
 if(loading||phase||!net.hidden||SAVE.blocked||window.ArcaneUpdate?.locked())return;
 if(selectedMode==='training')return openDeckManager('training');
 if(!navigator.onLine){syncModeConnection();return offlineOnly();}
 if(guestProfile)return guestOnlineNotice();
 ranked=selectedMode==='ranked';form();
}
for(const button of document.querySelectorAll('#modePage [data-game-mode]')){
 button.onclick=()=>selectMode(button.dataset.gameMode);
 button.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
   const buttons=Array.from(document.querySelectorAll('#modePage [data-game-mode]:not(:disabled)')),i=buttons.indexOf(button),direction=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1;
   const next=buttons[(i+direction+buttons.length)%buttons.length];e.preventDefault();selectMode(next.dataset.gameMode);next.focus();
 });
}
$('#modePlay').onclick=playSelectedMode;
syncModeConnection();
$('#modeHistory').onclick=history;
function guestOnlineNotice(){display('Vincule sua conta','<p>O modo convidado salva somente neste dispositivo. Vincule um e-mail Google para jogar online e disputar troféus.</p>'+button('guestLink','Vincular conta')+button('back','Voltar'),{guestLink:()=>{net.hidden=true;window.ArcaneAccount.linkGuest();},back:menu});}
function form(invite=null){
 if(window.ArcaneUpdate?.pending()){net.hidden=true;return;}
 if(!navigator.onLine){menu();return offlineOnly();}
 if(guestProfile)return guestOnlineNotice();
  const nameInput='<label>Jogador <input id="nick" readonly value="'+escDeck(nick)+'"></label>';
  if(ranked){
    const active=activeDeck('rogue');
    const deckName=escDeck(active?.name||'Nenhum deck ativo');
    const deckArt=active?.king&&CARDS[active.king]?deckIconArt(validDeckIcon(D,active.icon)?active.icon:active.king):'';
    display('Arenas','<div class="rankForm"><div class="rankOverview">'+seasonBar()+'<div class="rankPresence'+(presenceCount>0?' hasPlayers':'')+'"><span class="presenceDot" aria-hidden="true"></span><span data-online-count role="status">'+presenceLabel()+'</span></div></div><div class="rankFields"><div class="duelIdentity"><span class="duelAvatar" aria-hidden="true">'+escDeck(nick.charAt(0).toUpperCase())+'</span><div><small>Duelista</small><strong>'+escDeck(nick)+'</strong></div></div><div class="rankDeckShow"><div class="duelDeckArt">'+deckArt+'</div><div><small>Deck ativo</small><strong>'+deckName+'</strong>'+(active?'<small>'+escDeck(CARDS[active.king]?.name||'')+' · '+dsize(active.cards)+' cartas</small>':'')+'</div></div></div><p id="error" role="status"></p><div class="rankActions">'+button('findRank','Entrar na partida')+button('back','Voltar')+'</div></div>',{findRank:startRankSearch,back:menu},'ranked');
    return;
  }
  if(invite){
    display('Convite de amigo', '<p>Você recebeu um convite para uma batalha casual.</p><strong class="code">'+escDeck(invite)+'</strong>'+nameInput+'<input id="code" type="hidden" value="'+escDeck(invite)+'"><p id="error" role="status"></p><small>Sem troféus ou recompensas. O anfitrião precisa estar na sala.</small>'+button('join','Aceitar convite')+button('back','Recusar'),{join:()=>connect(false),back:()=>{discardFriendInvite();menu();}});
    return;
  }
  display('Casual privado','<div class="duelIdentity privateIdentity"><span class="duelAvatar" aria-hidden="true">'+escDeck(nick.charAt(0).toUpperCase())+'</span><div><small>Duelista</small><strong>'+escDeck(nick)+'</strong></div></div><div class="privateOptions"><section><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5 40 13v22L24 43 8 35V13Z M24 15v18 M15 24h18"/></svg><h3>Criar sala</h3><p>Compartilhe o convite com um amigo.</p>'+button('create','Criar sala')+'</section><section><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 39V9h22v30 M20 24h23 M36 17l7 7-7 7 M7 39h36"/></svg><h3>Entrar em uma sala</h3><label for="code">Código do convite</label><input id="code" maxlength="6" placeholder="ABC482" autocapitalize="characters" autocomplete="off" spellcheck="false">'+button('join','Entrar na sala')+'</section></div><p id="error" role="status"></p><footer class="duelActions">'+button('back','Voltar')+'</footer>',{create:()=>connect(true),join:()=>connect(false),back:menu},'private');
}
$('#online').onclick=menu;
$('#friendInviteAccept').onclick=()=>openFriendInvite();
$('#friendInviteDismiss').onclick=()=>discardFriendInvite();
let boardTimer,foundTimer,humanClock=null;
function clearBattle(){
  clearTimeout(boardTimer);clearTimeout(foundTimer);foundTimer=null;
  humanClock=null;showTurnClock();
  frame?.remove();frame=engine=latest=remote=result=null;
  if(RUN?.online||RUN?.rankedBot){closeChoice();toMenu();}
}
function leave(){
  if(phase==='playing'&&match&&roster?.every(Boolean))return requestAway();
  if(phase==='paused'&&previous==='playing')return;
  if(phase!=='end')send({t:'leave'});
  clearPause();resumeRoom=null;clearJournal();
  clearTimeout(timeout);clearTimeout(queueTimer);queueSession++;rankSearching=false;rankDirectory=false;rankAssigned=null;
  const old=peer;
  phase=peer=conn=secret=roster=null;matchStarted=0;reconnectAttempt=null;
  clearBattle();net.hidden=true;presence?.refresh();
  setTimeout(()=>old?.destroy(),180);
}
function error(msg){
  // Protocol/board errors are not voluntary abandonment.
  phase='error';leave();
  display('Conexão interrompida','<p>'+escDeck(msg)+'</p>'+button('retry','Tentar novamente')+button('exit','Menu principal'),{retry:form,exit:leave});
}
function send(m){
  if(!conn?.open)return;
  // PeerJS BinaryPack compares constructors against the sender's window.
  // Rebuild iframe data here, including nested arrays and end-of-match results.
  conn.send(m.t==='state'||m.t==='end'?localPacket(m):m);
}
function progress(msg){
  if(rankSearching){
   display('Buscando adversário','<div class="queueStage"><div class="queueSigil" aria-hidden="true"><i></i><i></i><svg viewBox="0 0 64 64"><path d="M32 6 54 18v28L32 58 10 46V18Z M32 17 42 32 32 47 22 32Z M32 17v30 M22 32h20"/></svg></div><p class="queueStatus">'+escDeck(msg)+'</p><div class="queueTime"><output id="queueClock" role="timer" aria-live="off"></output></div><p id="rankPolicy" role="status"></p></div><footer class="duelActions">'+button('skipRank','Jogar contra bot')+button('cancelNet','Cancelar busca')+'</footer>',{skipRank:()=>startRankedBot(queueSession),cancelNet:leave},'search');
  }else display(roomTitle(),'<p class="pulse">'+escDeck(msg)+'</p>'+button('cancelNet','Cancelar'),{cancelNet:leave});
  updateClocks();
}
function updateClocks(){
  const queue=$('#queueClock');
  if(queue&&rankSearching){
    if(!rankDirectory&&presence?.ready()&&!conn&&['waiting','searching'].includes(phase)){
      rankDirectory=true;rankStatus='';retryRank(queueSession);return;
    }
    const canBot=botAvailable(),remaining=Math.ceil(Math.max(0,rankStarted+rankSearchMs-Date.now())/1000);
    const skip=$('#skipRank'),note=$('#rankPolicy');
    if(skip){skip.hidden=!canBot;skip.style.display=canBot?'':'none';skip.disabled=!canBot||botCheck===queueSession;}
    queue.style.display=canBot?'':'none';queue.parentElement.hidden=!canBot;
    queue.textContent='0:'+String(remaining).padStart(2,'0');
    const status=rankAssigned||conn?.open?'Conectando ao adversário…':
      !presence?.ready()||onlineCount===null?'Verificando jogadores online…':
      onlineCount>=window.ArcanePresence.botCutoff?onlineCount+' online · Somente contra jogadores':
      botCheck===queueSession?'Confirmando disponibilidade…':'Buscando jogador · Bot disponível';
    if(note&&note.textContent!==status)note.textContent=status;
  }
  const timing=phase==='bot'?RUN?.turnClock?.view():(phase==='playing'||RUN?.event)&&humanClock;
  showTurnClock(timing?.side,timing&&(timing.deadline===undefined?timing.remaining:timing.deadline-Date.now()));
}
setInterval(updateClocks,200);
function foundMatch(name,bot=false){
  display('Partida encontrada!','<p class="foundOpponent">'+escDeck(name)+'</p>'+(bot?'<small>Bot</small>':'')+'<p>Preparando o tabuleiro…</p>'+button('exit','Cancelar'),{exit:leave});
}
function readNickname(){
  const fail=msg=>{$('#error').textContent=msg;return false;};
  nick=D.onlineNickname;
  if(!/^[\p{L}\p{N} ._-]{1,22}$/u.test(nick))return fail('Use um apelido válido de até 22 caracteres.');
  
  return true;
}
let peerLoad;
async function loadPeer(){
  if(window.Peer)return;
  if(!peerLoad)peerLoad=new Promise((ok,no)=>{
    const script=document.createElement('script');script.src='./peerjs.min.js';script.onload=ok;script.onerror=()=>{script.remove();no();};document.head.append(script);
  }).finally(()=>{peerLoad=null;});
  await peerLoad;
}
async function startPresence(){
  if(guestProfile||presence||!window.ArcanePresence)return;
  try{await loadPeer();if(presence)return;
    presence=ArcanePresence.create({version,profile,counts:updatePresence,
      state:()=>({rank:rankIndex(readSeason().points),status:rankSearching&&rankDirectory&&!rankAssigned?'searching':!phase&&!document.hidden&&$('#menu').classList.contains('on')?'idle':'busy'}),
      matched:m=>{
        if(!rankSearching||!rankDirectory||rankAssigned)return;
        clearTimeout(queueTimer);rankAssigned={room:m.room,host:m.host,since:Date.now()};
        rankStatus='Adversário compatível encontrado';presence.refresh();tryRankSlot(queueSession);
      }});
    presence.start();
  }catch{updatePresence(null);}
}
startPresence();setInterval(()=>{if(!presence)startPresence();else presence.refresh();},4000);
window.addEventListener('pagehide',()=>{if(activeMatch()){if(phase==='playing')startPause(seat,true);saveJournal(true);try{send({t:'away',match,closing:true});}catch{}}presence?.stop();presence=null;});
window.addEventListener('pageshow',()=>{startPresence();if(phase==='paused'&&pauseSeat===seat&&voluntaryPause)returnMatch();});
document.addEventListener('visibilitychange',()=>presence?.refresh());
// This deadline enables fallback only when the directory confirms fewer than five profiles.
const rankSearchMs=30000;
function rankPending(session){return rankSearching&&session===queueSession;}
function finishRankSearch(){
  rankSearching=false;clearTimeout(timeout);clearTimeout(queueTimer);presence?.refresh();
}
function pickRankedBot(random=Math.random){
  const tier=rankIndex(readSeason().points);
  // Arena 7 uses elite decks and Arena 8 uses bosses, both in the fourth AI group.
  const difficulty=[0,0,1,1,2,3,4,4,5][tier];
  const group=ENEMY_PROFILES.filter(p=>p.rank===difficulty&&
    (difficulty!==4||(p.role==='Boss')===(tier===7)));
  const profile=group[Math.floor(random()*group.length)];
  return profile&&{...profile,tier};
}
function botAvailable(){
  return !!(navigator.onLine&&rankSearching&&rankDirectory&&!rankAssigned&&!conn?.open&&presence?.ready()&&
    Number.isSafeInteger(onlineCount)&&onlineCount>0&&onlineCount<window.ArcanePresence.botCutoff);
}
async function startRankedBot(session){
  if(!navigator.onLine||window.ArcaneUpdate?.pending())return;
  if(!rankPending(session)||botCheck===session)return;
  clearTimeout(timeout);
  const retry=()=>{if(rankPending(session))timeout=setTimeout(()=>startRankedBot(session),Math.max(1500,rankStarted+rankSearchMs-Date.now()));};
  if(!botAvailable()){retry();return;}
  botCheck=session;updateClocks();
  let approved=false;
  try{approved=await presence.requestBot();}catch{}finally{if(botCheck===session)botCheck=null;}
  if(!rankPending(session))return;
  if(!approved||!botAvailable()){retry();return;}
  const opponent=pickRankedBot();
  if(!opponent)return error('Nenhum deck de bot está disponível.');
  finishRankSearch();queueSession++;
  const oldPeer=peer,oldConn=conn;
  phase='bot-loading';peer=conn=roster=secret=null;
  rankDirectory=false;rankAssigned=null;
  oldConn?.close();oldPeer?.destroy();
  launchRankedBot(opponent);
}
function launchRankedBot(opponent){
  phase='bot';match=crypto.randomUUID();
  const botMatch=match;
  const k=CARDS[deck.king];
  const botRun={free:true,rankedBot:true,botTier:opponent.tier,freeEnemy:opponent.id,deckTitle:deck.name,deckIcon:deck.icon,cardBack:equippedCardBack(D,deck),king:k.id,kingFinish:deck.kingFinish,kingHp:k.hp,kingMax:k.hp,deck:{...deck.cards},finishCopies:CardFinishes.deckAllocation(D,deck),lvl:0,
    onResult:(winner,why,forfeited)=>finishRankedBot(botRun,botMatch,opponent,winner,why,forfeited)};
  try{localStorage.setItem(botJournalKey,JSON.stringify({match:botMatch,rank:opponent.tier}));}catch{}
  RUN=botRun;net.hidden=true;presence?.refresh();
  battle();
}
function recordBotResult(id,botRank,winner){
  const warning=recordRank({ranked:true,match:id,seat:0,result:{winner},botRank});
  if(!warning){
    try{if(JSON.parse(localStorage.getItem(botJournalKey)||'null')?.match===id)localStorage.removeItem(botJournalKey);}catch{}
  }
  return warning;
}
function trophyResult(id){
 const delta=readSeason().results[id];
 if(!Number.isSafeInteger(delta))return '';
 const points=readSeason().points,level=rankIndex(points);
 const promotion=level>rankIndex(points-delta);
 const notice=promotion?'<p><b>'+seasonRanks[level][0]+'</b> · '+PACKS[seasonRanks[level][2]].name+' disponível na loja!</p>':'';
 return notice+'<div class="trophyResult '+(delta<0?'negative':delta>0?'positive':'')+'"><small>Variação de troféus</small><strong>'+(delta>0?'+':'')+delta.toLocaleString('pt-BR')+'</strong></div>';
}
function resultActions(html){return '<footer class="duelActions">'+html+'</footer>';}
function finishRankedBot(run,id,opponent,winner,why,forfeited){
  if(RUN!==run||phase!=='bot'||!rankOutcome(winner))return;
  phase='end';
  const outcome=outcomeFor(winner,0);
  const warning=recordBotResult(id,opponent.tier,winner);
  const gold=awardRankGold(id,outcome,true,forfeited);
  display(outcome==='win'?'Vitória':outcome==='draw'?'Empate':'Derrota',
    '<div class="resultDetails"><div class="resultRival"><div class="duelDeckArt">'+artHTML(CARDS[opponent.king])+'</div><div><small>Adversário · Bot · '+escDeck(seasonRanks[opponent.tier][0])+'</small><strong>'+escDeck(opponent.enemy)+'</strong></div></div><p class="resultReason">'+escDeck(why)+'</p></div>'+
    '<div class="resultProgress">'+trophyResult(id)+seasonBar()+'</div><div class="resultRewards">'+rankGoldResult(gold,outcome,true)+passResult(id)+'</div>'+
    (warning?'<p>'+escDeck(warning)+'</p>':'')+resultActions(button('nextRank','Buscar outra partida')+button('exit','Menu principal')),
    {nextRank:()=>{leave();form();},exit:leave},outcome);
  if(outcome==='win')showVictoryCache(id,true);
  presence?.refresh();
}
function recoverRankedBot(){
  try{
    const pending=JSON.parse(localStorage.getItem(botJournalKey)||'null');
    if(pending&&uuidPattern.test(pending.match||'')&&Number.isInteger(pending.rank)&&pending.rank>=0&&pending.rank<seasonRanks.length){
      if(!Object.hasOwn(readSeason().results,pending.match)){
        const warning=recordBotResult(pending.match,pending.rank,1);
        if(warning)toast(warning);
        else toast('A partida contra o bot foi encerrada por saída.');
      }else recordBotResult(pending.match,pending.rank,1);
    }
  }catch{}
}
function retryRank(session,advance=false,delay=1200){
  if(!rankPending(session))return;
  clearTimeout(queueTimer);
  const oldPeer=peer,oldConn=conn;
  peer=conn=secret=roster=null;phase='searching';
  oldConn?.close();oldPeer?.destroy();
  if(rankAssigned&&Date.now()-rankAssigned.since>=18000){rankAssigned=null;presence?.refresh();}
  if(advance&&!rankAssigned)queueSlot=(queueSlot+1)%32;
  progress('Buscando adversário…'+(rankStatus?' · '+rankStatus:''));
  queueTimer=setTimeout(()=>tryRankSlot(session),delay);
}
async function startRankSearch(){
  if(window.ArcaneUpdate?.pending()){net.hidden=true;return;}
  if(!navigator.onLine){menu();return offlineOnly();}
  if(guestProfile)return guestOnlineNotice();
  if(!readNickname())return;
  deck=rankedActiveDeck();
  if(!deck){$('#error').textContent='Ative um deck válido de 40 a 60 cartas em Meus decks, com seu Rei e cartas disponíveis na coleção.';return;}
  const session=++queueSession;
  rankSearching=true;rankDirectory=!!window.ArcanePresence;rankAssigned=null;rankStarted=Date.now();rankStatus='';phase='searching';nonce=received=0;queueSlot=0;presence?.refresh();
  progress('Buscando adversário…');
  timeout=setTimeout(()=>startRankedBot(session),rankSearchMs);
  tryRankSlot(session);
}
async function tryRankSlot(session){
  if(!rankPending(session))return;
  try{
    await loadPeer();
    if(!rankPending(session)||peer)return;
    if(rankDirectory&&!rankAssigned){
      if(presence?.ready()||Date.now()-rankStarted<10000){clearTimeout(queueTimer);queueTimer=setTimeout(()=>tryRankSlot(session),600);return;}
      rankDirectory=false;presence?.refresh();rankStatus='Diretório indisponível; busca geral';progress('Buscando adversário… · '+rankStatus);
    }
    if(rankAssigned&&!rankAssigned.host)joinRankSlot(session);else claimRankSlot(session);
  }catch{rankStatus='Serviço de salas indisponível';retryRank(session);}
}
// The signaling service grants each queue slot to only one host at a time.
function claimRankSlot(session){
  if(!rankPending(session))return;
  phase='searching';host=true;seat=0;
  const current=peer=new Peer(roomId(),{secure:true});
  const pending=()=>peer===current&&rankPending(session);
  queueTimer=setTimeout(()=>{if(pending())retryRank(session);},7000);
  current.on('open',()=>{
    if(!pending())return;
    clearTimeout(queueTimer);
    rankStatus='Sala registrada; aguardando adversário';phase='waiting';progress('Buscando adversário… · '+rankStatus);
    if(rankAssigned)queueTimer=setTimeout(()=>{if(pending())retryRank(session);},Math.max(0,18000-(Date.now()-rankAssigned.since)));
  });
  current.on('connection',c=>{
    if(peer!==current||session!==queueSession)return c.close();
    c.on('open',()=>{
      if(peer!==current||session!==queueSession)return c.close();
      const m=c.metadata;
      if(m?.version!==version||!m.ranked||typeof m.token!=='string'||!m.token||m.token.length>64)return c.close();
      if(conn?.open||phase!=='waiting'&&!(phase==='paused'&&secret===m.token))return reject(c,'Sala ocupada.');
      secret=m.token;
      clearTimeout(queueTimer);
      if(phase==='waiting'){phase='lobby';roster=[info(),null];}
      bind(c);send({t:'welcome',version,ranked:true});sync();
      if(pending())queueTimer=setTimeout(()=>{if(pending())retryRank(session);},7000);
    });
  });
  current.on('error',e=>{
    if(!pending())return;
    if(e.type==='unavailable-id'&&!conn&&!rankAssigned){
      rankStatus='Sala encontrada; negociando conexão';progress('Buscando adversário… · '+rankStatus);
      clearTimeout(queueTimer);peer=null;current.destroy();
      try{joinRankSlot(session);}catch{retryRank(session);}
    }else {rankStatus='Sinalização: '+String(e.type||'falha').slice(0,40);retryRank(session);}
  });
  current.on('disconnected',()=>{
    if(pending())return retryRank(session);
    if(peer===current&&!current.destroyed)queueTimer=setTimeout(()=>{if(peer===current&&current.disconnected)current.reconnect()},1800);
  });
}
function joinRankSlot(session){
  if(!rankPending(session))return;
  host=false;seat=1;
  const current=peer=new Peer('arcane-guest-'+crypto.randomUUID(),{secure:true});
  const pending=()=>peer===current&&rankPending(session);
  function next(){
    if(pending())retryRank(session,!rankAssigned,rankAssigned?1200:300);
  }
  current.on('open',()=>{
    if(!pending())return;
    try{
      const c=current.connect(roomId(),{reliable:true,metadata:{version,token,ranked:true}});
      c.on('data',m=>{
        if(!pending()||phase!=='searching')return;
        if(m?.t==='error')return next();
        if(m?.t!=='welcome'||m.version!==version||m.ranked!==true)return;
        phase='lobby';bind(c);send({t:'deck',d:info()});
      });
      c.on('close',next);c.on('error',next);
    }catch{next();}
  });
  current.on('error',e=>{if(pending()){rankStatus='Conexão: '+String(e.type||'falha').slice(0,40);next();}});current.on('disconnected',next);
  queueTimer=setTimeout(()=>{if(pending()){rankStatus='Negociação de conexão expirou';next();}},12000);
}
async function connect(create){
  if(window.ArcaneUpdate?.pending()){net.hidden=true;return;}
  if(!navigator.onLine){menu();return offlineOnly();}
  if(guestProfile)return guestOnlineNotice();
  const fail=m=>$('#error').textContent=m;
  nick=D.onlineNickname;
  if(!/^[\p{L}\p{N} ._-]{1,22}$/u.test(nick))return fail('Use letras, números, espaços, ponto, hífen ou _ no apelido.');
  if(!navigator.onLine)return fail('A sala privada precisa de conexão com a internet.');
  code=create?Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%32]).join(''):$('#code').value.trim().toUpperCase();
  if(!/^[A-Z2-9]{6}$/.test(code))return fail('Código inválido. Confira os seis caracteres.');
  
  const choices=onlineDecks(),active=activeDeck('rogue');
  if(!choices.length)return fail('Monte um deck da coleção válido de 40 a 60 cartas com seu Rei e cartas desbloqueados.');
  if(!create&&pendingFriendInvite===code)discardFriendInvite();
  host=create;seat=host?0:1;deck=snapshot(choices.find(d=>d.id===active?.id)||choices[0]);nonce=received=0;
  phase='connecting';progress('Conectando ao serviço de salas…');
  timeout=setTimeout(()=>error('Tempo de conexão esgotado. Confira sua internet e tente outra rede.'),30000);
  try{
    await loadPeer();
    if(phase!=='connecting')return;
    const p=peer=new Peer(host?roomId():'arcane-guest-'+crypto.randomUUID(),{secure:true});
    p.on('open',()=>{
      if(peer!==p||phase!=='connecting')return;
      if(host){clearTimeout(timeout);phase='waiting';waiting();}
      else join();
    });
    p.on('connection',c=>{
      if(p!==peer||!host)return c.close();
      c.on('open',()=>{
        const m=c.metadata;
        if(p!==peer)return c.close();
        if(m?.version!==version||m.ranked!==ranked)return reject(c,'Versão ou modo de sala incompatível.');
        if(typeof m.token!=='string'||m.token.length>64||!m.token)return c.close();
        if(conn||secret&&secret!==m.token)return reject(c,'Sala lotada ou reservada para reconexão.');
        secret=m.token;bind(c);send({t:'welcome',version,ranked});
        if(phase==='waiting'){
          phase='lobby';roster=[info(),null];
        }else sync();
      });
    });
    p.on('disconnected',()=>{if(p===peer&&!p.destroyed)setTimeout(()=>{if(peer===p&&p.disconnected)p.reconnect()},1800)});
    p.on('error',e=>{
      if(p!==peer||conn?.open)return;
      if(phase==='paused')return;
      error(({ 'peer-unavailable':'Sala inexistente ou encerrada.', 'unavailable-id':'Código em uso. Crie outra sala.' })[e.type]||'Falha no serviço de conexão. Tente outra rede.');
    });
  }catch{error('Não foi possível iniciar WebRTC neste navegador.');}
}
function reject(c,msg){c.send({t:'error',msg});setTimeout(()=>c.close(),400);}
function join(){
  const p=peer;
  if(!p||p.destroyed||p.disconnected||conn||reconnectAttempt)return;
  let c;
  try{c=p.connect(roomId(),{reliable:true,metadata:{version,token,ranked}});}catch{return;}
  reconnectAttempt=c;
  const done=()=>{if(reconnectAttempt===c)reconnectAttempt=null;};
  c.on('open',()=>{done();if(peer===p&&!conn)bind(c);else c.close();});
  c.on('close',done);c.on('error',done);
  setTimeout(()=>{if(reconnectAttempt===c){done();c.close();}},8000);
}
function waiting(){
  const link=friendInviteURL(code);
  display(roomTitle(),'<strong class="code">'+code+'</strong><p class="pulse">Aguardando seu amigo…</p><label>Link de convite<input id="inviteLink" readonly value="'+escDeck(link)+'" aria-label="Link de convite casual"></label>'+button('copy','Copiar código')+button('copyInvite','Copiar convite')+(navigator.share?button('share','Compartilhar convite'):'')+button('cancelNet','Cancelar sala'),{
    copy:async e=>{try{await navigator.clipboard.writeText(code);e.target.textContent='Copiado!'}catch{e.target.textContent='Selecione o código acima'}},
    copyInvite:async e=>{try{await navigator.clipboard.writeText(link);e.target.textContent='Convite copiado!'}catch{$('#inviteLink').focus();$('#inviteLink').select();}},
    share:()=>navigator.share({title:'Arcane Deck',text:'Vamos jogar uma batalha casual?',url:link}).catch(()=>{}),cancelNet:leave});
}
function bind(c){
  conn=c;lastSeen=Date.now();if(!rankSearching)clearTimeout(timeout);
  if(phase==='paused'&&host&&!voluntaryPause)resumePaused();
  c.on('close',()=>pause(c));c.on('error',()=>pause(c));
  let count=0,epoch=Date.now();
  c.on('data',m=>{
    if(conn!==c)return;
    if(Date.now()-epoch>1000){epoch=Date.now();count=0;}
    if(++count>60||!m||typeof m.t!=='string')return;
    lastSeen=Date.now();
    try{receive(m)}catch(e){console.warn(e);error('Dados inválidos. A sala foi encerrada.');}
  });
}
let previous;
const journalKey='arcane.beta.pending.'+profile;
function activeMatch(){return uuidPattern.test(match||'')&&!!roster?.every(Boolean)&&(phase==='playing'||phase==='paused'&&previous==='playing');}
function clearJournal(id=match){
 try{const old=JSON.parse(localStorage.getItem(journalKey)||'null');if(old?.match===id)localStorage.removeItem(journalKey);}catch{}
}
function saveJournal(leaving=false){
 if(!activeMatch()||(!latest&&!engine))return;
 try{localStorage.setItem(journalKey,JSON.stringify({version,match,seat,host,ranked,room:roomId(),token,nick,roster,started:matchStarted,
   until:phase==='paused'&&pauseUntil?pauseUntil:Date.now()+abandonMs,leaving}));}catch{}
}
function clearPause(){
 clearTimeout(pauseTimer);clearInterval(pauseTicker);pauseUntil=0;pauseSeat=null;voluntaryPause=false;
}
function pauseText(){
 const el=$('#reconnectSeconds');if(el)el.textContent=String(Math.max(0,Math.ceil((pauseUntil-Date.now())/1000)));
}
function showPause(){
 const own=pauseSeat===seat,unrestorable=own&&host&&!engine&&!frame;
 display('Partida pausada','<p>'+(unrestorable?'A sessão do anfitrião foi fechada e não pode ser recuperada nesta versão.':own?'Você está ausente. Retorne para continuar a partida.':'Aguardando o retorno do adversário.')+'</p><strong class="code"><span id="reconnectSeconds">60</span>s</strong><p>Ao terminar o tempo, quem abandonou perde a partida.</p>'+
  (own&&voluntaryPause?button('returnMatch','Retornar à partida'):!host?button('rejoin','Reconectar'):''),
  {returnMatch:returnMatch,rejoin:reconnectPaused});
 pauseText();
}
function startPause(who=null,voluntary=false,until=Date.now()+abandonMs){
 if(!activeMatch())return;
 if(phase!=='paused'){previous=phase;phase='paused';engine?.pauseClock(true);humanClock=null;showTurnClock();pauseUntil=until;pauseSeat=who;voluntaryPause=voluntary;
  pauseTimer=setTimeout(expirePause,Math.max(0,pauseUntil-Date.now()));
  pauseTicker=setInterval(()=>{pauseText();if(!voluntaryPause||!conn?.open)reconnectPaused();},1000);
 }else if(who!==null&&pauseSeat===null){pauseSeat=who;voluntaryPause=voluntary;}
 showPause();saveJournal();
}
function expirePause(){
 if(!activeMatch()||phase!=='paused')return;
 if(Date.now()<pauseUntil){pauseTimer=setTimeout(expirePause,pauseUntil-Date.now());return;}
 // Without a server, an explicit absence or local offline state is the best available evidence.
 const absent=pauseSeat??(navigator.onLine?1-seat:seat);
 finishAbandon(absent);
}
function finishAbandon(absent){
 if(!activeMatch())return;
 const oldPeer=peer,oldConn=conn;
 result={winner:1-absent,why:'Partida encerrada por abandono após 60 segundos.',seconds:Math.max(0,Math.round((Date.now()-matchStarted)/1000)),abandon:true};
 ready=[false,false];phase='end';clearPause();clearTimeout(boardTimer);clearTimeout(queueTimer);
 frame?.remove();frame=engine=null;
 if(G)G.over=true;
 if(host&&oldConn?.open)try{send({t:'end',match,result,ready});}catch{}
 conn=peer=null;reconnectAttempt=null;
 setTimeout(()=>{oldConn?.close();oldPeer?.destroy();},350);
 summary();presence?.refresh();
}
function resumePaused(){
 if(phase!=='paused'||previous!=='playing')return;
 if(Date.now()>=pauseUntil)return expirePause();
 clearPause();phase='playing';engine?.pauseClock(false);net.hidden=true;saveJournal();
}
function requestAway(){
 if(!activeMatch()||phase!=='playing')return;
 startPause(seat,true);
 try{send({t:'away',match});}catch{}
}
function returnMatch(){
 if(phase!=='paused'||pauseSeat!==seat)return;
 if(Date.now()>=pauseUntil)return expirePause();
 if(!conn?.open){voluntaryPause=false;reconnectPaused();return;}
 send({t:'return',match});resumePaused();if(host)sync();else send({t:'sync'});
}
function reconnectPaused(){
 if(phase!=='paused'||previous!=='playing'||!navigator.onLine||conn?.open||Date.now()>=pauseUntil)return;
 if(peer?.disconnected&&!peer.destroyed){try{peer.reconnect();}catch{}return;}
 if(host)return;
 if(!peer||peer.destroyed){
  if(!window.Peer){loadPeer().then(reconnectPaused).catch(()=>{});return;}
  try{
   const p=peer=new Peer('arcane-guest-'+crypto.randomUUID(),{secure:true});
   p.on('open',()=>{if(peer===p&&phase==='paused')join();});
   p.on('error',()=>{if(peer===p&&phase==='paused'&&p.destroyed)peer=null;});
  }catch{}
 }else if(peer.open)join();
}
function pause(c,local=false){
 if(c&&conn!==c)return;
 if(rankSearching){if(c)return retryRank(queueSession,!host);return;}
 if(!activeMatch()){
  if(c&&phase!=='end')error('Conexão interrompida antes do início da partida.');
  return;
 }
 const old=conn;conn=null;reconnectAttempt=null;old?.close();
 if(phase==='paused')voluntaryPause=false;
 startPause(local?seat:null,false);
 reconnectPaused();
}
function recoverJournal(){
 let j;
 try{j=JSON.parse(localStorage.getItem(journalKey)||'null');}catch{return;}
 if(!j||!uuidPattern.test(j.match||'')||![0,1].includes(j.seat)||!Array.isArray(j.roster)||j.roster.length!==2||
  j.roster[j.seat]?.profile!==profile||!uuidPattern.test(j.roster[1-j.seat]?.profile||'')||!Number.isFinite(j.until))return;
 const already=readHistory()[j.roster[1-j.seat].profile]?.matches?.includes(j.match)||(j.ranked&&Object.hasOwn(readSeason().results,j.match));
 if(already){clearJournal(j.match);return;}
 // A guest can rejoin a surviving host using the saved room and token.
 // The host's in-memory referee cannot be restored after closing/reloading its tab.
 ranked=!!j.ranked;match=j.match;seat=j.seat;host=!!j.host;roster=j.roster;matchStarted=Number.isFinite(j.started)?j.started:Date.now();
 nick=D.onlineNickname;token=j.token||token;resumeRoom=j.room;phase='playing';
 startPause(seat,false,Math.min(j.until,Date.now()+abandonMs));
 if(!host&&j.version===version&&Date.now()<pauseUntil)reconnectPaused();
}
setInterval(()=>{
 if(activeMatch())saveJournal();
 if(!conn)return;
 if(Date.now()-lastSeen>18000)return pause(conn,!navigator.onLine);
 send({t:'ping'});
},4000);
window.addEventListener('offline',()=>{
 syncModeConnection();
 if(activeMatch())return pause(conn,true);
 // Preserve ongoing ranked bot results, but cancel any queue or room not yet in battle.
 if(['searching','connecting','waiting','lobby','bot-loading'].includes(phase)||(!phase&&!net.hidden)){
  leave();menu();offlineOnly();
 }
});
window.addEventListener('online',()=>{syncModeConnection();reconnectPaused();if(!window.ArcaneUpdate?.pending())openFriendInvite();});
if(!guestProfile)setTimeout(()=>{recoverRankedBot();recoverJournal();},0);else updatePresence(null);
function info(){
  return {profile,name:nick,title:deck.name,icon:deck.icon||deck.king,cardBack:equippedCardBack(D,deck),king:deck.king,cards:deck.cards,finishCopies:CardFinishes.deckAllocation(D,deck),finishes:CardFinishes.snapshot(D,deck),points:ranked?readSeason().points:0,ready:false};
}
function valid(d){
  return d&&typeof d.profile==='string'&&uuidPattern.test(d.profile)&&typeof d.name==='string'&&/^[\p{L}\p{N} ._-]{1,22}$/u.test(d.name)&&typeof d.title==='string'&&d.title.length<=100&&
    typeof d.king==='string'&&CARDS[d.king]?.type==='king'&&d.cards&&Object.getPrototypeOf(d.cards)===Object.prototype&&
    Object.keys(d.cards).every(id=>Object.hasOwn(CARDS,id)&&(isBasicEnergy(CARDS[id])||d.cards[id]<=4))&&!deckIssues(d.cards,true).length;
}
function receive(m){
  if(m.t==='away'&&m.match===match&&activeMatch())return startPause(1-seat,!m.closing);
  if(m.t==='return'&&m.match===match&&phase==='paused'&&pauseSeat===1-seat){resumePaused();if(host)sync();else send({t:'sync'});return;}
  if(m.t==='leave'){if(phase==='end')return;if(activeMatch())return startPause(1-seat,true);return rankSearching?retryRank(queueSession,!host):error('O adversário saiu da sala.');}
  if(m.t==='ping')return;
  if(host){
    if(m.t==='sync')return sync();
    if(phase==='lobby'){
      if(m.t==='deck'&&valid(m.d)){
        roster[1]={...m.d,icon:publicDeckIcon(m.d.icon,m.d.king),cardBack:cardBackId(m.d.cardBack),finishes:CardFinishes.safeMap(m.d.finishes),points:rankedPoints(m.d.points),ready:ranked};roster[0].ready=ranked;
        if(ranked){finishRankSearch();sync();return begin();}
      }else if(m.t==='ready'&&roster[1])roster[1].ready=m.ready===true;
      else if(m.t==='deck')return rankSearching?retryRank(queueSession):error('Deck inválido. Confira o deck da coleção.');
      else return;
      return sync();
    }
    if(m.t==='act'&&phase==='playing'&&m.match===match&&Number.isSafeInteger(m.id)&&m.id>received){
      received=m.id;
      if(!engine?.act(1,m))engine?.schedule();
    }
    if(!ranked&&phase==='end'&&['again','lobby'].includes(m.t))vote(1,m.t);
    return;
  }
  switch(m.t){
    case 'error':if(phase==='paused'&&previous==='playing'){const c=conn;conn=null;c?.close();return;}return rankSearching?retryRank(queueSession,true):error(String(m.msg).slice(0,100));
    case 'welcome':
      if(m.version!==version||m.ranked!==ranked)return error('Versão ou modo de sala incompatível.');
      if(phase==='connecting'||phase==='lobby'){phase='lobby';send({t:'deck',d:info()})}
      else send({t:'sync'});
      break;
    case 'lobby':clearBattle();phase='lobby';roster=m.roster;if(rankSearching&&roster?.every(Boolean))finishRankSearch();lobby();break;
    case 'state':
      if(m.match!==match){clearBattle();match=m.match;matchStarted=Date.now();}
      if(rankSearching)finishRankSearch();if(phase==='paused'){if(voluntaryPause)return;resumePaused();if(phase==='end')return;}phase='playing';paint(m.view);break;
    case 'end':if(m.match!==match||!rankOutcome(m.result?.winner)||phase==='end')return;clearPause();phase='end';result=m.result;ready=m.ready;summary();break;
  }
}
function sync(){
  if(!host||!conn)return;
  if(phase==='lobby'&&roster.every(Boolean)){
    send({t:'lobby',roster:roster.map(({profile,name,title,king,ready,points,finishes})=>({profile,name,title,king,ready,points,finishes:CardFinishes.safeMap(finishes)}))});
    lobby();
  }else if(phase==='playing'&&remote){
    send({t:'state',match,view:remote});paint(latest);
  }else if(phase==='end'){send({t:'end',match,result,ready});summary();}
}
function lobby(){
  if(ranked)return foundMatch(roster[1-seat].name);
  const me=roster[seat],choices=onlineDecks();
  display('Sala '+code+(ranked?' · Temporada 1':' · Conectados'),'<div class="duo">'+roster.map((d,i)=>'<div><small>'+(i?'Convidado':'Anfitrião')+'</small><b>'+escDeck(d.name)+'</b><br>'+escDeck(CARDS[d.king].name)+'<br>'+escDeck(d.title)+'<br>'+(i!==seat?'<small>'+score(d.profile)+'</small>':'')+(d.ready?'✓ Pronto':'Preparando…')+'</div>').join('')+'</div><label>Deck ativo <select id="selectDeck">'+choices.map((d,i)=>'<option value="'+i+'" '+(d.id===deck?.id?'selected':'')+'>'+escDeck(d.name)+'</option>').join('')+'</select></label>'+button('ready',me.ready?'Cancelar pronto':'Pronto')+(host?button('start','Iniciar partida',!roster.every(x=>x.ready)):'')+button('exit','Sair da sala'),{
    ready:()=>{if(!eligible(deck)||!valid(info()))return toast('Escolha um deck da coleção válido de 40 a 60 cartas da sua coleção.');
      if(host){me.ready=!me.ready;sync()}else send({t:'ready',ready:!me.ready});},
    start:begin,exit:leave});
  $('#selectDeck').onchange=e=>{
    const selected=choices[+e.target.value];if(!eligible(selected))return toast('Deck ativo indisponível.');
    deck=snapshot(selected);
    if(host){roster[0]=info();roster[1].ready=false;sync()}else send({t:'deck',d:info()});
  };
}
function begin(){
  if(!host||!['lobby','end'].includes(phase)||!conn?.open||!roster.every(d=>valid(d)&&d.ready))return;
  if(ranked){
    if(!foundTimer)foundTimer=setTimeout(()=>{foundTimer=null;if(phase==='lobby'&&conn?.open)launchReferee();},1800);
    return;
  }
  launchReferee();
}
function launchReferee(){
  clearBattle();clearPause();phase='playing';match=crypto.randomUUID();matchStarted=Date.now();
  if(!ranked)progress('Preparando o tabuleiro…');
  const f=frame=document.createElement('iframe');
  f.setAttribute('aria-hidden','true');f.inert=true;
  f.style.cssText='position:fixed;left:-200vw;top:0;width:100vw;height:100vh;visibility:hidden;pointer-events:none;border:none';f.src='./index.html?referee';
  function failed(reason){
    if(frame!==f)return;
    console.error('Falha ao iniciar o tabuleiro',reason);
    error('O tabuleiro não carregou. Verifique as atualizações nos dois aparelhos e tente novamente.');
  }
  boardTimer=setTimeout(()=>failed('timeout'),30000);
  f.onerror=failed;
  f.onload=()=>{
    if(f!==frame)return;
    try{
    engine=f.contentWindow.createReferee(roster,(a,b)=>{
      if(f!==frame)return;
      try{
        latest=a;remote=b;sync();
        clearTimeout(boardTimer);
      }catch(e){failed(e)}
    },r=>{
      if(f!==frame)return;
      clearTimeout(boardTimer);
      result=r;ready=[false,false];clearPause();phase='end';
      if(conn?.open)sync();else summary();
    });
    }catch(e){failed(e)}
  };
  document.body.append(f);
}
function vote(i,t){
  if(t==='lobby'){clearBattle();phase='lobby';roster.forEach(x=>x.ready=false);return sync();}
  ready[i]=true;
  if(ready.every(Boolean))begin();else sync();
}
let presentedMatch;
function summary(){
  humanClock=null;showTurnClock();
  closeChoice();
  recordResult();
  const rankResult=recordRank();
  const rival=roster?.[1-seat];
  const gold=ranked&&uuidPattern.test(match||'')&&uuidPattern.test(rival?.profile||'')&&rival.profile!==profile
    ? awardRankGold(match,outcomeFor(result.winner,seat),false,result.abandon===true):0;
  clearJournal();Stage.reset();
  const draw=result.winner===-1;
  if(presentedMatch!==match){presentedMatch=match;if(!draw){const won=result.winner===seat;Studio.finale(won,roster[seat].king,roster[seat].name);}}
  const w=roster[result.winner],sec=result.seconds;
  const outcome=outcomeFor(result.winner,seat);
  display(draw?'Empate':result.winner===seat?'Vitória':'Derrota',
    '<div class="resultDetails"><div class="resultRival"><div class="duelDeckArt">'+artHTML(CARDS[rival.king])+'</div><div><small>Adversário · '+Math.floor(sec/60)+'m '+sec%60+'s</small><strong>'+escDeck(rival.name)+'</strong><small>'+escDeck(CARDS[rival.king].name)+'</small></div></div><p class="resultReason">'+escDeck(result.why)+'</p><small>'+escDeck(score(rival.profile))+'</small></div>'+
    (ranked?'<div class="resultProgress">'+trophyResult(match)+seasonBar()+'</div><div class="resultRewards">'+rankGoldResult(gold,outcome,false)+passResult(match)+'</div>':'')+
    (rankResult?'<p>'+escDeck(rankResult)+'</p>':'')+resultActions((ranked?button('nextRank','Buscar outra partida'):result.abandon?'':button('again',ready[seat]?'Aguardando…':ready[1-seat]?'Aceitar revanche':'Revanche',ready[seat])+button('return','Retornar ao lobby'))+button('exit','Menu principal')),
    {nextRank:()=>{leave();form();},again:()=>host?vote(0,'again'):send({t:'again'}),return:()=>host?vote(0,'lobby'):send({t:'lobby'}),exit:leave},outcome);
  if(ranked&&result.winner===seat)showVictoryCache(match,true);
}
let introMatch;
window.paintChallenge=view=>paint(view,true);
function paint(v,event=false){
  if(!v||!event&&latest&&v.revision<latest.revision)return;
  const fresh=!G||G.tn!==v.tn;
  const previousRail=$('#modal .choiceRail'),previousScroll=previousRail?.scrollLeft||0,previousKey=previousRail?.dataset.railKey;
  if(!event)latest=v;net.hidden=true;
  // Rebuild card definitions locally. Never render HTML from the peer.
  const data=JSON.parse(JSON.stringify(v),(key,x)=>{
    if(['__proto__','constructor','prototype'].includes(key))throw Error('Invalid field');
    if(typeof x==='string'&&/[<>"'\x60]/.test(x)&&!['title','label','hint'].includes(key))throw Error('Invalid value');
    return x;
  });
  for(const [i,p] of data.p.entries()){
    if(!Number.isInteger(p.deck)||p.deck<0||p.deck>200)throw Error('Invalid deck');
    p.deck=Array(p.deck);
    if(i){
      if(!Number.isInteger(p.hand)||p.hand<0||p.hand>200)throw Error('Invalid hand');
      p.hand=Array(p.hand);
    }
    for(const u of p.bench){
      if(!u?.c)continue;
      u.c=CARDS[u.c];
      if(u.c.id==='dragao_renascido'&&u.copied)u.c={...u.c,moves:[u.copied]};
    }
  }
  if(!RUN?.online){
    RUN={free:true,online:true,event,ranked:event?false:ranked,lvl:0};show('game');$('#log').textContent='';
    $('#abandon').textContent=event?'Desistir':'Sair da sala';
  }
  RUN.finishes=event?[{},{}]:[CardFinishes.safeMap(roster?.[seat]?.finishes),CardFinishes.safeMap(roster?.[1-seat]?.finishes)];
  const {p,tn,cur,scen,followUp}=data;
  G={p,tn,cur,scen,followUp,actionHints:data.actionHints,resolving:!!data.resolving,pending:[],over:false};
  if(tn>1)Stage.clearFirstTurn();
  if(event){if(fresh&&tn===1)Stage.versus(p,[],cur)}else if(introMatch!==match){introMatch=match;if(!matchStarted)matchStarted=Date.now();Stage.versus(p,[roster?.[seat],roster?.[1-seat]],tn===1?cur:null);}
  if(!event)saveJournal();
  closeChoice();
  UI=data.ui;busy=!v.allowed;
  if(fresh){
    if(data.skippedTurn&&data.skippedTurn===tn-1)log(p[1-cur].name+' perdeu o turno por inatividade.');
    log('Turno '+tn+' · '+p[cur].name);
  }
  const timing=data.turnTime;
  humanClock=timing&&[0,1].includes(timing.side)&&Number.isFinite(timing.remaining)
    ? {side:timing.side,deadline:Date.now()+Math.max(0,Math.min(TURN_IDLE_MS,timing.remaining))}:null;
  updateClocks();
  FXQ.push(...data.effects);ANIMQ.push(...data.animations);
  render();
  for(const args of data.sounds)sfx(...args);
  if(v.hint)toast(v.hint);
  if(v.prompt){
    if(SIDE.includes(v.prompt.trapSlot)&&v.prompt.options?.length===2&&showTrapDecision(v.prompt.trapSlot,v.prompt.title))return;
    if(v.prompt.handPrompt)return Stage.handTargets(v.prompt.handPrompt,index=>action("choice",index));
    if(v.prompt.fieldPrompt)return Stage.fieldTargets(v.prompt.fieldPrompt,index=>action("choice",index));
    if(v.prompt.energySlots)return Stage.energyTargets(v.prompt.energySlots,index=>action("choice",index),v.prompt.summon);
    const options=v.prompt.options.map((o,i)=>'<button class="'+(o.id||o.hidden?'cardChoice ':'')+(o.handEligible?'handEligible':'')+'" data-netpick="'+i+'" aria-pressed="'+!!o.selected+'" '+(o.disabled?'disabled':'')+'>'+(o.hidden?concealedCardHTML('hidden-creature'):o.id&&Object.hasOwn(CARDS,o.id)?cardHTML(CARDS[o.id],null,undefined,Object.hasOwn(CardFinishes.labels,o.finish)?o.finish:'normal'):'')+escDeck(o.label)+'</button>');
    const destinations=v.prompt.destinations.map((d,i)=>'<button data-netdest="'+i+'" aria-pressed="'+!!d.selected+'">'+escDeck(d.label)+'</button>').join('');
    if(v.prompt.horizontalCards){
      const cards=[],controls=[];
      v.prompt.options.forEach((o,i)=>(o.id||o.hidden?cards:controls).push(options[i]));
      const key=JSON.stringify(v.prompt.options.filter(o=>o.id||o.hidden).map(o=>[o.id,o.hidden,o.finish,o.label,o.disabled]));
      openChoice('<h2>'+escDeck(v.prompt.title)+'</h2>'+destinations+'<div class="netOptions pick choiceRail">'+cards.join('')+'</div><div class="netOptions choiceActions">'+controls.join('')+'</div>',null);
      const rail=$('#modal .choiceRail');rail.dataset.railKey=key;
      if(!fresh&&key===previousKey)rail.scrollLeft=previousScroll;
    }else openChoice('<h2>'+escDeck(v.prompt.title)+'</h2>'+destinations+'<div class="netOptions pick">'+options.join('')+'</div>',null);
  }
}
function action(kind,index,extra={}){
  if(RUN?.event)return Challenge.act(kind,index);
  if(phase!=='playing'||!conn?.open||!latest?.allowed)return;
  const a={t:'act',match,id:++nonce,rev:latest.revision,kind,index,...extra};
  if(host)engine.act(0,a);else send(a);
}
window.addEventListener('click',e=>{
  if(RUN?.rankedBot&&$('#modal').classList.contains('on')){
    const choice=e.target.closest('#modal button');
    if(choice&&!choice.disabled&&!choice.classList.contains('lock'))markTurnActivity();
  }
  if(!RUN?.online||!e.target.closest('#game,#modal,#pop'))return;
  if(window.arcaneMobile.suppressClick&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();return;}
  const q=s=>e.target.closest(s);
  if(q('#modal.targetingEnergy'))return;
  if(q('[data-fullscreen],[data-audio-open],[data-mobile-inspect],[data-creature-status],#battleSidebarToggle'))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(q('#abandon'))return RUN.event?Challenge.leave():leave();
  if(q('[data-netdest]'))return action('destination',+q('[data-netdest]').dataset.netdest);
  if(q('[data-netpick]'))return action('choice',+q('[data-netpick]').dataset.netpick);
  if(q('[data-equipment]'))return inspectCard(q('[data-equipment]').dataset.equipment);
  if(q('[data-s="disc"]'))return viewPile(+q('.slot').dataset.p);
  for(const [kind,s] of Object.entries({hand:'#hand > [data-h]',slot:'#table .slot',button:controls,pass:'#table .pass'})){
    if(q(s))return action(kind,[...document.querySelectorAll(s)].indexOf(q(s)));
  }
},true);
window.arcaneMobile.canOnlineDrag=()=>phase==='playing'&&!!conn?.open&&!!latest?.allowed&&!latest.prompt&&G?.cur===0&&!busy&&!G.over&&!G.followUp;
window.arcaneMobile.onlineDrop=(i,dest,id)=>{
  if(!window.arcaneMobile.canOnlineDrag()||G.p[0].hand[i]!==id)return;
  action('drop',i,{dest,cardId:id});
};
// Suppress native HTML drag only for online hand cards; the shared pointer gesture
// moves the actual DOM card and submits exactly one authoritative drop command.
window.addEventListener('dragstart',e=>{
  if(RUN?.online&&e.target.closest('#hand [data-h]')){e.preventDefault();e.stopImmediatePropagation();}
},true);
window.addEventListener('keydown',e=>{if(RUN?.online&&activeMatch()&&e.key==='Escape'&&!document.querySelector('dialog[open]')){e.preventDefault();e.stopImmediatePropagation();}},true);

// Installation, fullscreen and safe activation between matches.
const install=$('#installGame');
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)install.hidden=true;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e});
window.addEventListener('appinstalled',()=>install.hidden=true);
install.onclick=async()=>{
  if(deferred){const event=deferred;deferred=null;await event.prompt();return;}
  display('Instalar Arcane Deck','<p>No iPhone, abra no Safari, toque em Compartilhar e escolha Adicionar à Tela de Início.</p><p>No Android ou computador, procure Instalar aplicativo no menu do Chrome ou Edge. Aguarde o primeiro carregamento completo.</p><p>Entre com a mesma conta Google para recuperar seu progresso sincronizado.</p>'+button('done','Voltar'),{done:()=>net.hidden=true});
};
document.addEventListener('click',e=>{
  if(e.target.closest('#online')&&window.arcaneMobile.enabled&&document.fullscreenEnabled&&!document.fullscreenElement)
    document.documentElement.requestFullscreen().catch(()=>{});
},true);
document.addEventListener('fullscreenchange',()=>{
  if(document.fullscreenElement)screen.orientation?.unlock?.();
});
const check=$('#checkVersion'),notice=$('#versionInfo'),updateTitle=$('#updateTitle');
const preferences=$('#preferences'),settingsLayout=preferences.querySelector('.settingsLayout'),settingsBack=preferences.querySelector('.settingsHead [data-page="home"]');
let updatePending=false,updateLocked=false;
window.ArcaneUpdate={pending:()=>updatePending,locked:()=>updateLocked};
function safeUpdatePoint(){
 return !document.hidden&&!G&&!phase&&net.hidden&&!D.purchase&&$('#accountGate').hidden&&$('#menu').classList.contains('on')&&!$('#modal').classList.contains('on')&&!document.querySelector('dialog[open]');
}
function enforceUpdate(){
 if(!updatePending||updateLocked||!safeUpdatePoint())return;
 updateLocked=true;
 $('#menu').classList.add('updatePending');
 menuPage('preferences');selectSettingsTab('game');
 settingsBack.disabled=true;settingsLayout.inert=true;
 if(!check.disabled)check.focus({preventScroll:true});
}
function showUpdateAvailable(message){
 updatePending=true;
 $('#modeUpdateWarning').hidden=false;
 check.hidden=false;check.classList.add('updateAvailable');
 updateTitle.textContent='Atualização obrigatória';
 if(message)notice.textContent=message;
 // A queue or private room without an active match must not start on an old build.
 if(['searching','connecting','waiting','lobby','bot-loading'].includes(phase)){leave();}
 else if(!phase&&!net.hidden&&$('#menu').classList.contains('on'))net.hidden=true;
 enforceUpdate();
}
document.addEventListener('click',e=>{
 if(!updateLocked||!$('#accountGate').hidden||e.target.closest('#settingsUpdate'))return;
 e.preventDefault();e.stopImmediatePropagation();
},true);
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  let reloadReady=false,checked=0,checking=false,activationTimer;
  function unlock(message){
   clearTimeout(activationTimer);loading=false;check.disabled=false;
   if(message)notice.textContent=message;
   enforceUpdate();
  }
  async function activate(){
   if(loading||!updatePending||(!reg.waiting&&!reloadReady))return;
   if(!safeUpdatePoint()){notice.textContent='Conclua as ações pendentes para atualizar.';return;}
   loading=true;check.disabled=true;
   notice.textContent='Salvando progresso e atualizando…';
   try{
    await window.ArcaneAccount.flush();
    if(!safeUpdatePoint()){unlock('Atualização adiada. Tente novamente.');return;}
    if(reloadReady){location.reload();return;}
    if(!reg.waiting){unlock('Atualização adiada. Tente novamente.');return;}
    reg.waiting.postMessage('activate');
    activationTimer=setTimeout(()=>unlock('A atualização não respondeu. Tente novamente.'),20000);
   }catch{unlock('Não foi possível sincronizar. Reconecte e tente atualizar novamente.');}
  }
  function offer(){
   if(reloadReady||reg.waiting&&navigator.serviceWorker.controller){
    if(!loading){check.textContent='Atualizar jogo';check.disabled=false;}
    if(!updatePending||!loading)showUpdateAvailable('Nova versão disponível. Atualize para continuar.');
    return true;
   }
   if(reg.installing&&navigator.serviceWorker.controller&&reg.installing.state!=='redundant'){
    check.textContent='Baixando atualização…';check.disabled=true;
    showUpdateAvailable('Baixando a nova versão. Aguarde a conclusão.');
    return true;
   }
   return false;
  }
  function watch(w){
   if(!w)return;
   w.addEventListener('statechange',()=>{
    if(w.state==='installed')setTimeout(()=>{if(!offer()&&!updatePending)notice.textContent='Beta 6.8.7 · Versão atual';},100);
    if(w.state==='redundant'){
     if(updatePending&&!loading&&!offer()){check.textContent='Tentar novamente';check.disabled=false;notice.textContent='Download interrompido. Reconecte e tente novamente.';}
     else if(!updatePending)notice.textContent='Não foi possível baixar a atualização.';
    }
   });
  }
  async function verify(){
   if(checking||loading||offer())return;
   if(!navigator.onLine){
    if(updatePending){check.textContent='Tentar novamente';check.disabled=false;notice.textContent='Reconecte à internet para baixar a atualização obrigatória.';}
    else{check.textContent='Verificar atualização';check.disabled=false;notice.textContent='Beta 6.8.7 · Sem conexão para verificar atualizações.';}
    return;
   }
   checking=true;checked=Date.now();notice.textContent='Verificando atualizações…';
   check.textContent='Verificando…';check.disabled=true;
   try{
    await reg.update();
    if(!offer()){
     if(updatePending){check.textContent='Tentar novamente';check.disabled=false;notice.textContent='Atualização obrigatória ainda não disponível para instalação. Tente novamente.';}
     else notice.textContent='Beta 6.8.7 · Versão atual';
    }
   }catch{
    if(updatePending){check.textContent='Tentar novamente';check.disabled=false;notice.textContent='Falha ao verificar. Confira a conexão e tente novamente.';}
    else notice.textContent='Não foi possível verificar. Confira a conexão.';
   }finally{
    checking=false;
    if(!updatePending&&!loading){check.textContent='Verificar atualização';check.disabled=false;}
    enforceUpdate();
   }
  }
  check.disabled=false;
  check.onclick=()=>{if(checking||loading)return;if(updatePending&&(reloadReady||reg.waiting))activate();else verify();};
  const onMenu=()=>{if(document.hidden)return;enforceUpdate();if(!loading)verify();};
  window.addEventListener('arcane-menu-home',onMenu);
  window.addEventListener('arcane-menu-enter',onMenu);
  window.addEventListener('arcane-access-change',()=>{if($('#accountGate').hidden)onMenu();});
  window.addEventListener('online',onMenu);
  window.addEventListener('offline',()=>{if(!loading)verify();});
  // A modal, pending reward or active duel is never interrupted to install.
  const observer=new MutationObserver(()=>enforceUpdate());
  for(const [node,attr] of [[$('#menu'),'class'],[net,'hidden'],[$('#modal'),'class'],[$('#accountGate'),'hidden']])observer.observe(node,{attributes:true,attributeFilter:[attr]});
  document.addEventListener('close',()=>setTimeout(enforceUpdate,0),true);
  watch(reg.installing);reg.addEventListener('updatefound',()=>{watch(reg.installing);offer();});
  onMenu();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){enforceUpdate();if(Date.now()-checked>300000)verify();}});
  setInterval(()=>{if(!document.hidden){enforceUpdate();if(Date.now()-checked>300000)verify();}},60000);
  navigator.serviceWorker.ready.then(r=>r.active?.postMessage('media'));
  let controlled=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
   if(loading){clearTimeout(activationTimer);if(!G&&!phase)location.reload();else{reloadReady=true;showUpdateAvailable('Atualização instalada. Reabra após a partida.');unlock();}}
   else if(controlled||updatePending){reloadReady=true;offer();}
   controlled=!!navigator.serviceWorker.controller;
  });
 }).catch(()=>{notice.textContent='Não foi possível iniciar a verificação de atualizações.';check.textContent='Tentar novamente';check.disabled=false;check.onclick=()=>location.reload();});
}else{notice.textContent='Verificação de atualizações indisponível neste navegador.';check.disabled=true;}
})();
