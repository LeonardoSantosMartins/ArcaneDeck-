/* RP Cards / Aventura — isolated save and native Arcane Deck combat. */
(() => {
'use strict';
if(window!==top && location.search==='?referee')return;
const OLD='arcane_adventure_v1',KEY='arcane_adventure_v2', VERSION=2;
const RACES=['Humanos','Homens-Planta','Elfos do Vento','Monstros da Noite','Criaturas do Submundo','Atantas','Terríveis'];
const REGIONS={forest:{name:'A Era das Raízes Partidas',races:['Homens-Planta','Monstros da Noite'],boss:'fenrir'}};
const ORIGINS={
 revenge:{title:'Em busca de vingança',icon:'⚔',art:'c9',first:['hunter','ruins'],description:'Alguém tirou de você aquilo que mais importava. Agora, você segue os rastros do responsável.',chapter:'As cinzas do passado',prologue:'O fogo já se apagou, mas as lembranças permanecem. Entre os destroços de seu antigo lar, você encontra um símbolo gravado em metal. Um viajante afirma ter visto o mesmo símbolo nas mãos de um caçador que cruzou a Floresta do Crepúsculo. Com seu Rei e seu grimório, você parte em busca de respostas.',lead:'O viajante mencionou uma cabana nas proximidades. Talvez seu ocupante conheça a origem do símbolo.',journal:'Você deixou as cinzas do passado para descobrir quem foi o responsável.'},
 knowledge:{title:'Em busca de conhecimento',icon:'✦',art:'raiz_prisao',first:['shrine','ruins'],description:'Antigas magias e segredos esquecidos o atraem para os lugares que outros temem explorar.',chapter:'O chamado do desconhecido',prologue:'Há tempos você estuda relatos sobre cartas que guardam a essência de criaturas e forças ancestrais. Em um manuscrito incompleto, encontra a descrição de um santuário oculto na Floresta do Crepúsculo. Os últimos estudiosos que procuraram o local jamais retornaram. Ainda assim, você decide seguir seus passos.',lead:'O manuscrito descrevia um altar entre raízes gigantes. Seu primeiro destino é o santuário.',journal:'Você partiu atrás do conhecimento perdido no interior da floresta.'},
 adventure:{title:'Em busca de aventura',icon:'♜',art:'c8',first:['wolf','fox'],description:'O mundo é maior que as histórias que ouviu. Você quer explorar, conhecer criaturas e criar sua própria lenda.',chapter:'Além da última estrada',prologue:'Ao amanhecer, você deixa para trás a estrada conhecida. Os viajantes da última estalagem contaram histórias sobre criaturas estranhas, ruínas esquecidas e caminhos que mudam entre as árvores. Você não sabe o que encontrará, mas leva consigo seu Rei, suas cartas e a vontade de descobrir o mundo.',lead:'Um ruído baixo vem de dentro da mata. Você decide investigar o primeiro mistério de sua jornada.',journal:'Você atravessou a última estrada conhecida em busca de sua própria história.'},
 refuge:{title:'Em busca de um lugar seguro',icon:'⌂',art:'s2',first:['village','bridge'],description:'Cansado dos perigos do mundo, você procura um lugar onde possa recomeçar e encontrar paz.',chapter:'Um lugar para chamar de lar',prologue:'As estradas tornaram-se perigosas. Depois de muitas noites sem descanso, você ouve rumores sobre uma aldeia escondida na Floresta do Crepúsculo, onde viajantes ainda encontram abrigo. Sem saber se as histórias são verdadeiras, você reúne suas cartas e parte em busca de um novo lar.',lead:'Uma tênue luz entre as árvores indica a direção de uma aldeia. Você segue o caminho.',journal:'Você deixou a estrada em busca de abrigo e de uma nova vida.'}
};
const esc=escDeck, clone=x=>JSON.parse(JSON.stringify(x));
const PLACES={
 home:{name:'Sua casa',art:'s2',icon:'⌂',links:['village'],body:'Seu grimório repousa sobre a mesa. Aqui você pode preparar seus recursos e recuperar as forças.'},
 village:{name:'Vila de Brumavale',art:'s2',icon:'⌂',links:['home','road','river'],body:'Moradores conversam diante das casas. A estalagem, o comércio e a praça estão abertos aos viajantes.'},
 road:{name:'Estrada dos Corvos',art:'c8',icon:'↟',links:['village','woods','camp'],body:'As marcas de rodas desaparecem sob folhas úmidas. Há pegadas recentes na direção da floresta.'},
 woods:{name:'Bosque das Presas',art:'c3',icon:'♠',links:['road','ruins','shrine','camp'],body:'Ouvem-se criaturas entre as árvores. Trilhas pouco usadas se bifurcam diante de você.'},
 river:{name:'Margem do Rio Velado',art:'grande_riacho',icon:'≈',links:['village','camp','shrine'],body:'Um pescador conhece as passagens entre as margens. A água leva os rumores de terras distantes.'},
 camp:{name:'Acampamento dos viajantes',art:'c9',icon:'🔥',links:['road','woods','river','ruins'],body:'Uma fogueira ilumina viajantes cansados. Alguns trocam histórias, outros oferecem provisões.'},
 ruins:{name:'Ruínas da Vigília',art:'totem',icon:'▣',links:['woods','camp','hideout'],body:'Pedras antigas escondem passagens. Um símbolo entalhado parece ter sido deixado recentemente.'},
 shrine:{name:'Santuário das Raízes',art:'raiz_prisao',icon:'✦',links:['woods','river','hideout'],body:'A floresta parece respirar neste lugar. Uma presença antiga observa os visitantes.'},
 hideout:{name:'Além da névoa',art:'c7',icon:'☠',links:['ruins','shrine'],body:'A trilha termina diante de um território protegido. Aqui as pistas da sua jornada finalmente se encontram.'}
};
const PLACE_EVENTS={home:[],village:['village','poison'],road:['bridge','fox'],woods:['wolf','serpent'],river:['fisherman'],camp:['hunter'],ruins:['ruins'],shrine:['shrine'],hideout:[]};
const NPC_NAMES=['Mira','Elias','Nara','Tomas','Iria','Breno','Selene','Oren'];
const NPCS={village:'morador da vila',road:'viajante',woods:'rastreador',river:'pescador',camp:'mercador ambulante',ruins:'arqueóloga',shrine:'guardião do altar'};
function newWorld(s){
 const origin=s.origin, names=shuffle(s,NPC_NAMES),profiles=['fenrir','curupira','cacador','elite_serpentes','elite_flora','elite_dragoes','boss_cacadores','boss_submundo','boss_elfos','boss_rosas','boss_mares'].map(enemyById).filter(Boolean),p=pick(s,profiles);
 const npc=Object.fromEntries(Object.keys(NPCS).map((k,i)=>[k,names[i]])),relative=pick(s,['seu irmão','sua irmã','seu antigo mestre','sua melhor amiga']),incident=pick(s,['theft','death','missing']),object=pick(s,['um grimório herdado','uma carta ancestral','um amuleto de família']),relic=pick(s,['grimorio_vivo','raiz_prisao','totem'].filter(id=>CARDS[id])),haven=pick(s,['a Aldeia das Raízes','o Refúgio do Rio Velado','o Bosque dos Peregrinos']);
 const truth=origin==='revenge'?(incident==='theft'?'Durante a noite, alguém invadiu sua casa e roubou '+object+'.':incident==='death'?'Você perdeu '+relative+' durante um ataque à sua vila.':'Após um ataque, '+relative+' desapareceu sem deixar notícias.'):origin==='knowledge'?'Seu mestre deixou anotações sobre '+name(relic)+', uma carta cuja origem permanece um mistério.':origin==='refuge'?'A região onde você vivia tornou-se insegura. Rumores falam de '+haven+', mas ninguém sabe ao certo se ainda existe.':'Você recebeu um mapa incompleto de um viajante. Ele menciona ruínas, criaturas raras e uma passagem que ninguém conseguiu explorar por inteiro.';
 const suspect=p?.enemy||'Guardião da floresta';
 const clues=origin==='revenge'?['Uma testemunha reconheceu o símbolo usado por seguidores de '+suspect+'.','Um rastreador viu os seguidores seguindo para as ruínas.','Marcas recentes confirmam a passagem para o território de '+suspect+'.']:origin==='knowledge'?['O manuscrito menciona '+name(relic)+' e um altar escondido.','Uma inscrição aponta para as ruínas da Vigília.','O guardião do santuário confirma que o segredo repousa além da névoa.']:origin==='refuge'?['Um viajante ouviu falar de '+haven+'.','O pescador conhece uma passagem até o território, mas seus habitantes temem ataques.','O guardião local aceita conversar com alguém que tenha ajudado os moradores.']:['Um viajante indica caminhos ainda não registrados no mapa.','As ruínas revelam uma passagem antiga, protegida por criaturas.','Um guardião confirma que há um território além da névoa.'];
 return {location:'home',known:['home','village'],visited:['home'],completed:{},edges:{},npc,campaign:{origin,incident,relative,object,relic,haven,target:p?.id||'fenrir',truth,clues,found:[],status:'active'},supplied:false,day:1,market:{},side:{},lastRest:-1,notice:'Você ainda não sabe a quem procurar. A vila pode ser um bom começo.'};
}
function worldNote(s,text,choice='exploração'){s.history.push({position:s.position,event:s.world.location,choice,result:text});s.world.notice=text;}
function worldCommit(s){if(persist(s))draw();}
function worldReport(s,title,text,notes=[]){s.report={title,text,notes};s.phase='result';worldNote(s,text,title);}
function worldKnown(w){return PLACES[w.location].links.filter(k=>k!=='hideout'||w.campaign.found.length>=3||w.campaign.status==='complete');}
function worldReveal(w){for(const k of worldKnown(w))if(!w.known.includes(k))w.known.push(k);}
function worldEvent(s,id){s.route.push({type:'event',id});s.position=s.route.length-1;s.phase='event';s.report=null;}
function worldBattle(s,id,boss=false,ambush=false){s.route.push({type:boss?'boss':'battle',id});s.position=s.route.length-1;prepareBattle(s,id,boss);if(ambush){const trap=Object.keys(s.pending.cards).find(k=>CARDS[k]?.type==='trap'&&s.pending.cards[k]>0);if(trap)s.pending.ambushTrap=trap;s.pending.ambush=true;} }
function worldTravel(id){
 if(state?.phase!=='map'||!state.world||!worldKnown(state.world).includes(id))return;
 const s=clone(state),w=s.world,from=w.location;if(!w.supplied)return toast('Pegue seus recursos em casa antes de partir.');
 const edge=[from,id].sort().join(':');w.location=id;w.day++;if(!w.visited.includes(id))w.visited.push(id);worldReveal(w);worldNote(s,'Você chegou a '+PLACES[id].name+'.','viagem');s.report=null;
 if(!w.edges[edge]&&['road','woods','ruins'].includes(id)){w.edges[edge]=true;if(rng(s)<.35){worldBattle(s,pick(s,id==='ruins'?['submundo_capanga','submundo_acolito']:id==='woods'?['raposa','elfos_batedor']:['patrulha','bandido_batedor']),false,true);s.report={title:'Emboscada',text:'Uma criatura ou patrulha o surpreende na trilha. O adversário pode começar com uma armadilha preparada.',notes:[]};}}
 worldCommit(s);
}
function worldAction(action,id){
 if(state?.phase!=='map'||!state.world)return;
 const s=clone(state),w=s.world,c=w.campaign,loc=w.location;
 if(action==='supplies'&&loc==='home'&&!w.supplied){w.supplied=true;s.gold+=3;const notes=['+3 moedas'];for(const id of ['antidoto','i1'])if(CARDS[id])notes.push(reward(s,id));worldReport(s,'Preparativos','Você recolhe suas cartas e as poucas provisões que restaram.',notes);}
 else if(action==='rest'&&['home','village','camp'].includes(loc)&&w.lastRest!==w.day&&s.kingHp<s.kingMax){const cost=loc==='home'?0:loc==='village'?2:0;if(s.gold<cost)return;const before=s.kingHp;s.gold-=cost;s.kingHp=Math.min(s.kingMax,s.kingHp+(loc==='home'?s.kingMax:10));w.lastRest=w.day;worldReport(s,'Descanso','Você descansa em segurança.', ['+'+(s.kingHp-before)+' HP',...(cost?['−'+cost+' moedas']:[])]);}
 else if(action==='talk'&&NPCS[loc]){worldReveal(w);const clueIndex=loc==='village'?0:['road','woods','river','camp'].includes(loc)?1:['ruins','shrine'].includes(loc)?2:-1;let text=w.npc[loc]+', '+NPCS[loc]+', diz: ';
 if(c.status==='active'&&clueIndex>=0&&!c.found.includes(clueIndex)&& (clueIndex===0||c.found.includes(clueIndex-1))){c.found.push(clueIndex);text+='“'+c.clues[clueIndex]+'”';worldReveal(w);}
 else if(c.status==='active'&&clueIndex>0&&!c.found.includes(clueIndex-1)){text+='“Procure primeiro alguém que conheça o caminho anterior. A vila e os viajantes costumam saber mais.”';}
 else{text+='“'+(c.found.includes(clueIndex)?c.clues[clueIndex]:'As estradas escondem perigos. Há sempre algo novo para descobrir.')+'”';}
 worldReport(s,'Conversar com '+w.npc[loc],text);}
 else if(action==='event'&&PLACE_EVENTS[loc]?.includes(id)&&!w.completed[id]){worldEvent(s,id);}
 else if(action==='buy'&&['village','camp'].includes(loc)&&worldStock(w).includes(id)&&s.gold>=price(id)){s.gold-=price(id);w.market[loc+':'+id]=true;worldReport(s,'Comércio','O comerciante entrega a carta escolhida.',['−'+price(id)+' moedas',reward(s,id)]);}
 else if(action==='sell'&&['village','camp'].includes(loc)&&CARDS[id]&&CARDS[id].type!=='king'&&!isBasicEnergy(id)&&owned(s,id)>(s.deck[id]||0)){forgetRecoveryCard(s,id);s.inventory[id]--;const n=value(id);s.gold+=n;worldReport(s,'Comércio','O comerciante aceita sua carta.',['−1 '+name(id),'+'+n+' moedas']);}
 else if(action==='job'&&loc==='village'&&!w.side.delivery){w.side.delivery='active';worldReport(s,'Pedido da curandeira','A curandeira pede um Antídoto para tratar um morador. Você pode trazer a carta quando quiser.');}
 else if(action==='deliver'&&loc==='village'&&w.side.delivery==='active'&&owned(s,'antidoto')>0){const r=apply(s,outcome('',spend('antidoto'),money(4),flag('villageAlly')));w.side.delivery='done';worldReport(s,'Pedido concluído','O morador se recupera e a vila agradece.',r.notes);}
 else if(action==='hunt'&&['woods','ruins'].includes(loc)&&!w.side['hunt_'+loc]){w.side['hunt_'+loc]='active';worldBattle(s,pick(s,loc==='woods'?['raposa','bandido_batedor']:['cacador','submundo_acolito']));s.pending.job='hunt_'+loc;}
 else if(action==='goal'&&loc==='hideout'&&c.status==='active'&&c.found.length>=3){worldBattle(s,c.target,true);s.pending.goal=true;}
 else if(action==='peace'&&loc==='hideout'&&c.status==='active'&&c.found.length>=3&&canPeace(s)){const notes=[];if(c.origin==='knowledge'&&CARDS[c.relic])notes.push(reward(s,c.relic));c.status='complete';c.resolution='peace';worldReport(s,'Um novo capítulo',goalEnding(c,false),notes);}
 else return;
 worldCommit(s);
}
function canPeace(s){const c=s.world.campaign;return c.origin==='knowledge'||(c.origin==='refuge'&&s.flags.villageAlly)||(c.origin==='adventure'&&s.world.visited.length>=7);}
function goalEnding(c,battle){return c.origin==='revenge'?(c.incident==='missing'?'O confronto revela o paradeiro de '+c.relative+'. A busca finalmente encontra uma resposta.':c.incident==='theft'?'Você recupera '+c.object+' e encerra a busca.':'A verdade sobre a perda de '+c.relative+' finalmente vem à tona. O futuro ainda está em suas mãos.'):c.origin==='knowledge'?'Você registra o conhecimento sobre '+name(c.relic)+' no seu grimório. Outros segredos ainda aguardam na floresta.':c.origin==='refuge'?'Os habitantes de '+c.haven+' abrem as portas para você. Agora há um lugar para chamar de lar.':'Você descobre a passagem além da névoa e termina seu primeiro grande relato. O mundo ainda guarda outras aventuras.';}
function worldStock(w){return ['antidoto','c8','i2','raiz_prisao','peixes','totem'].filter(id=>CARDS[id]&&!w.market[w.location+':'+id]);}

const root=document.createElement('section');root.id='adventure';root.className='screen';document.body.appendChild(root);
const style=document.createElement('style');style.textContent=`
#adventure{flex-direction:column;min-height:0;background:radial-gradient(ellipse at 50% 0,#344135,#101c19 55%,#090f13);color:#eadfc4;overflow:auto}
#adventure *{box-sizing:border-box}#adventure h2,#adventure h3{margin:0;color:#e8cb88}#adventure button{white-space:normal;background:linear-gradient(#31483b,#172820);border:1px solid #a18a54;color:#f2e4c2}#adventure button:disabled{opacity:.4;cursor:not-allowed;filter:none}
.ad-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:10px 18px;background:#0d1816;border-bottom:1px solid #8d7845;position:sticky;top:0;z-index:5}.ad-head small,.ad-kicker{color:#b8b49b;letter-spacing:1.5px;text-transform:uppercase;font-size:10px}.ad-head h2{font-size:clamp(19px,3vw,30px)}.ad-actions{display:flex;gap:4px;flex-wrap:wrap}.ad-stats{display:flex;gap:14px;align-items:center;flex-wrap:wrap;font-size:14px}.ad-hp{color:#e59d91}
.ad-page{max-width:1100px;width:100%;margin:0 auto;padding:16px;flex:1;min-height:0}.ad-intro{text-align:center;max-width:720px;margin:24px auto}.ad-intro h2{font-size:clamp(26px,5vw,48px)}.ad-muted{color:#bdb9a8;font-size:13px}.ad-decks{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}.ad-deck{text-align:center;padding:12px;border:1px solid #706849;background:#12241f;border-radius:8px}.ad-deck .card{margin:0 auto;--cw:100px;--ch:140px}
.ad-map-scroll{overflow-x:auto;overflow-y:hidden;border:1px solid #74643d;border-radius:12px;min-height:220px;background:#111e1c;box-shadow:inset 0 0 35px #0009;scrollbar-color:#a28e58 #101a16}.ad-map{position:relative;width:1900px;height:350px;isolation:isolate;background:radial-gradient(ellipse at 18% 68%,#63805266,transparent 31%),radial-gradient(ellipse at 80% 25%,#65775a66,transparent 28%),linear-gradient(150deg,#172e28,#314839 47%,#121f20);overflow:hidden}.ad-map:after{content:'';position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse at 48% 45%,transparent 25%,#0b1518b8 100%);pointer-events:none}.ad-terrain{position:absolute;inset:0;width:100%;height:100%;z-index:-2}.ad-fog{position:absolute;inset:0;pointer-events:none;background:linear-gradient(105deg,transparent 5%,#a7b6a018 24%,transparent 45%,#a7b6a019 73%,transparent);animation:ad-mist 15s ease-in-out infinite alternate;z-index:-1}@keyframes ad-mist{to{transform:translateX(80px)}}.ad-node{position:absolute;transform:translate(-50%,-50%);width:62px;height:46px;border-radius:50%!important;box-shadow:0 7px 0 #101915,0 10px 15px #0009;display:grid;place-items:center;font-size:22px;padding:0!important;margin:0!important}.ad-node span{position:absolute;top:54px;width:108px;font-size:11px;text-shadow:0 2px 4px black;color:#ede5c9;text-align:center}.ad-node.done{background:#48604a!important;opacity:.8}.ad-node.next{border:2px solid #f6cd77!important;box-shadow:0 6px 0 #4d3a1c,0 0 22px #e7b85c88;animation:ad-pulse 1.8s infinite}.ad-node.locked{filter:grayscale(1);opacity:.46}.ad-node.boss{background:#572f36!important}.ad-marker{position:absolute;transform:translate(-50%,-100%);font-size:32px;filter:drop-shadow(0 3px 3px #000);pointer-events:none;z-index:2}@keyframes ad-pulse{50%{filter:brightness(1.3)}}
.ad-story{display:grid;grid-template-columns:minmax(170px,1fr) minmax(230px,1.3fr);gap:18px;background:#10211edb;border:1px solid #74643d;border-radius:12px;overflow:hidden;box-shadow:0 12px 40px #0007}.ad-art{position:relative;min-height:205px;background:linear-gradient(#213a30,#101e1b);overflow:hidden}.ad-art .artw{position:absolute;inset:0;width:100%;height:100%;background-position:center;background-size:cover}.ad-art:after{content:'';position:absolute;inset:0;background:linear-gradient(transparent 50%,#0c1715a8);pointer-events:none}.ad-story-body{padding:18px 18px 18px 0}.ad-story-body p{line-height:1.5}.ad-choices{display:grid;gap:6px}.ad-choices button{text-align:left;margin:0;padding:10px}.ad-choices small{display:block;opacity:.7}.ad-log{margin:12px 0;font-size:13px;color:#c7c2af}.ad-log p{margin:4px 0}.ad-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(136px,1fr));gap:12px;align-items:start}.ad-card{background:#12241f;border:1px solid #5d6550;border-radius:8px;text-align:center;padding:7px}.ad-card .card{--cw:100px;--ch:140px;margin:auto}.ad-card button{padding:4px 10px}.ad-card small{display:block;margin:5px 0}.ad-toolbar{position:sticky;top:65px;background:#101d19;z-index:4;padding:10px 0}.ad-report{max-width:680px;margin:18px auto;background:#162820;padding:24px;border:1px solid #9a8050;border-radius:10px;text-align:center}.ad-report p{line-height:1.5}.ad-error{color:#ffaaa2}
.ad-world-top{display:flex;justify-content:space-between;gap:12px;align-items:center}.ad-world-layout{display:grid;grid-template-columns:1.4fr 1fr;gap:14px}.ad-world-local{background:#10211edb;border:1px solid #74643d;border-radius:10px;padding:12px;min-width:0}.ad-world-local .ad-art{min-height:140px;border-radius:7px}.ad-world-map{position:relative;height:320px;border:1px solid #8b7748;border-radius:12px;overflow:hidden;background:radial-gradient(ellipse at 68% 24%,#70815a66,transparent 28%),radial-gradient(ellipse at 20% 80%,#567c5966,transparent 28%),repeating-linear-gradient(130deg,#1c3327 0 28px,#213a2b 30px 36px,#172b25 39px 61px);box-shadow:inset 0 0 45px #07110f}.ad-world-map svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.ad-world-node{position:absolute;transform:translate(-50%,-50%);border-radius:50%!important;width:42px;height:38px;padding:0!important;margin:0!important;box-shadow:0 4px 0 #111c16;font-size:22px}.ad-world-node small{position:absolute;top:38px;left:50%;transform:translateX(-50%);width:100px;color:#f5e3ac;text-shadow:0 2px 3px #000;font-size:10px}.ad-world-node.current{border:2px solid gold!important;opacity:1!important;box-shadow:0 0 18px #e2b84e}.ad-travel{display:flex;flex-wrap:wrap;gap:4px;margin:8px 0}.ad-world-top p{margin:6px 0}.ad-world-local p{line-height:1.4}@media(max-width:720px){.ad-world-layout{grid-template-columns:1fr}.ad-world-map{height:260px}}@media(max-height:550px){.ad-world-map{height:245px}.ad-world-local .ad-art{min-height:100px}}.ad-origin-tag{color:#e6cf91;font-style:italic}.ad-origins{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.ad-origin{display:flex;flex-direction:column;text-align:left;padding:0!important;overflow:hidden;border-radius:10px!important;margin:0!important;min-width:0;transition:transform .2s,filter .2s}.ad-origin:hover,.ad-origin:focus-visible{transform:translateY(-3px);filter:brightness(1.16)}.ad-origin-art{position:relative;height:145px;overflow:hidden;background:#1b2b23}.ad-origin-art .artw{position:absolute;inset:0;width:100%;height:100%;background-size:cover;background-position:center}.ad-origin-art:after{content:'';position:absolute;inset:0;background:linear-gradient(transparent,#13241dc0)}.ad-origin-copy{padding:12px}.ad-origin-copy h3{font-size:18px}.ad-origin-copy p{font-size:13px;line-height:1.4;margin:8px 0}.ad-origin-icon{font-size:23px;color:#e6c680}.ad-prologue-actions{text-align:center;margin:10px}.ad-prologue{margin-top:14px}.ad-prologue .ad-art{min-height:300px}.ad-prologue .ad-story-body p{font-size:17px;line-height:1.65}.ad-lead{font-style:italic;color:#e4c78a;border-left:2px solid #a28e58;padding-left:12px}@media(max-width:800px){.ad-origins{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-height:550px){.ad-origin-art{height:85px}.ad-origin-copy{padding:8px}.ad-origin-copy h3{font-size:15px}.ad-prologue .ad-art{min-height:190px}.ad-prologue .ad-story-body p{font-size:14px;line-height:1.5}}@media(max-width:420px){.ad-origins{grid-template-columns:1fr 1fr}.ad-origin-copy h3{font-size:14px}.ad-origin-copy p{font-size:12px}}@media(max-height:550px){.ad-head{padding:5px 10px}.ad-page{padding:8px}.ad-map{height:300px}.ad-story-body{padding:10px 10px 10px 0}.ad-story-body p{margin:8px 0}.ad-intro{margin:8px auto}.ad-toolbar{top:48px}}@media(max-width:520px){.ad-story{grid-template-columns:1fr}.ad-art{min-height:125px}.ad-story-body{padding:10px}.ad-head{position:relative}.ad-toolbar{top:0}}@media(prefers-reduced-motion:reduce){.ad-fog,.ad-node.next{animation:none}}

/* Fixed defeat screen, with four cards per page instead of scroll. */
#adventure.screen.on.deathView{display:flex!important;flex-direction:column;height:100dvh;overflow:hidden!important;padding:0 env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
html.mobileDevice #adventure.screen.on.deathView{height:100%;padding:0}
#adventure.deathView .ad-head{flex:0 0 auto;padding:4px 8px;position:static;flex-wrap:nowrap}
#adventure .deathRecovery{display:flex;flex-direction:column;flex:1 1 0;min-height:0;min-width:0;width:min(100%,900px);margin:0 auto;padding:5px 10px 8px;gap:5px;overflow:hidden;text-align:center}
#adventure .deathTitle{flex:0 0 auto}
#adventure .deathTitle h2{font-size:clamp(18px,4.8dvh,32px)}
#adventure .deathTitle p{font-size:clamp(11px,2.8dvh,15px);line-height:1.18;margin:3px auto;max-width:640px}
#adventure .deathCount{display:flex;justify-content:center;flex-wrap:wrap;gap:4px 14px;font:600 clamp(11px,3dvh,15px)/1.3 system-ui;color:#f2d299;flex:0 0 auto}
#adventure .deathGrid{flex:1 1 0;min-height:0;min-width:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;container-type:size;align-items:stretch;overflow:hidden}
#adventure .deathTile{min-width:0;min-height:0;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:2px;border:1px solid #866345;border-radius:8px;background:#21170f88;padding:3px;--cw:min(21cqw,140px,max(30px,calc((100cqh - 60px)/1.4)));--ch:calc(var(--cw)*1.4)}
#adventure .deathTile.chosen{border:2px solid #9bcf7d;background:#31452c}
#adventure .deathTile strong{font:600 clamp(10px,2.8dvh,13px)/1.15 system-ui;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#adventure .deathTile button.vInspect{width:var(--cw);height:var(--ch);min-height:0;border:0;padding:0;margin:0;background:transparent;box-shadow:none}
#adventure .deathTile button.vInspect .card{width:100%;height:100%;pointer-events:none}
#adventure .deathTile button[data-a=recover-toggle]{padding:3px 4px;min-height:26px;margin:0;width:100%;font:600 clamp(10px,2.8dvh,13px)/1.1 system-ui}
#adventure .deathTile.chosen button[data-a=recover-toggle]{background:#385f33;color:#e1ffcf}
#adventure .deathFooter{display:flex;flex:0 0 auto;justify-content:center;align-items:center;gap:5px;flex-wrap:wrap}
#adventure .deathFooter button{padding:5px 8px;margin:0;min-height:30px;font:600 clamp(11px,3dvh,14px)/1.1 system-ui}
#adventure .deathFooter button[data-a=recover-claim]{background:#ddb16a;color:#2c1a10;border-color:#ffe0a8}
#adventure .deathPages{display:flex;align-items:center;gap:5px;font:12px system-ui}
#adventure .deathEmpty{flex:1 1 0;min-height:0;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:4px}
#adventure .deathEmpty p{margin:0;font-size:clamp(12px,3dvh,16px)}
@media (orientation:portrait) and (max-width:600px){#adventure .deathGrid{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr))}#adventure .deathTile{--cw:min(42cqw,130px,max(30px,calc((50cqh - 60px)/1.4)))}}
@media (orientation:landscape) and (max-height:450px){#adventure.deathView .ad-head button{padding:3px 7px;min-height:26px;font-size:12px}#adventure .deathRecovery{gap:3px;padding:3px 8px}#adventure .deathTitle p{margin:2px auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#adventure .deathTile{--cw:min(21cqw,140px,max(25px,calc((100cqh - 49px)/1.4)))}}

`;document.head.appendChild(style);
const btn=document.querySelector('#adventureMode')||document.createElement('button');btn.id='adventureMode';btn.classList.add('primary');btn.textContent='Modo História';if(!btn.isConnected)document.querySelector('#modes').insertBefore(btn,document.querySelector('#free'));
let state=null, storageError='', draft=null, deathPage=0;
window.ArcaneAdventure={clearMemory(){state=null;draft=null;storageError='';}};
const rng=s=>{s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/4294967296;};
const pick=(s,a)=>a[Math.floor(rng(s)*a.length)];
const shuffle=(s,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng(s)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const value=id=>{const r=String(CARDS[id]?.rar||'').toLowerCase();return r.includes('ultra')?15:r.includes('super')?7:r.includes('raro')&&!r.includes('incomum')?3:1;};
const owned=(s,id)=>isBasicEnergy(id)?Infinity:(s.inventory[id]||0);
const name=id=>CARDS[id]?.name||id;
function deckErrors(s,cards=s.deck){
 const n=dsize(cards), errors=[];if(n<40||n>60)errors.push('O deck precisa de 40 a 60 cartas ('+n+').');
 if(!Object.keys(cards).some(id=>CARDS[id]&&basicCreature(CARDS[id])&&!CARDS[id]?.reactionOnly&&cards[id]>0))errors.push('Inclua uma criatura Básica.');
 for(const [id,q] of Object.entries(cards))if(!CARDS[id]||CARDS[id].type==='king'||!Number.isInteger(q)||q<1||q>Math.min(isBasicEnergy(id)?60:4,owned(s,id)))errors.push('Quantidade inválida: '+name(id));
 return errors;
}
function syncRoyalRewards(s){
 const earned=(s.royalRewards||[]).filter(id=>newStoryKings.includes(id)&&!(D.royalEarned||{})[id]);
 if(!earned.length)return;
 for(const id of earned)acquire(id);
 SAVE.store(D);
}
function syncFinishes(s){
 const before=D.cardFinishes?{...D.cardFinishes}:undefined;
 if(CardFinishes.merge(D,s.cardFinishes)&&!SAVE.store(D)){
  if(before)D.cardFinishes=before;else delete D.cardFinishes;
 }
}
function finishReward(s,id){
 const finish=CardFinishes.roll(Math.random());
 CardFinishes.grant(s,id,finish);
 // Basic energies are unlimited. A small independent discovery unlocks their cosmetics
 // without adding cards or changing any energy count.
 if(Math.random()<.10){
  const energies=Object.keys(CARDS).filter(k=>isBasicEnergy(k));
  if(energies.length)CardFinishes.grant(s,energies[Math.floor(Math.random()*energies.length)],CardFinishes.roll(Math.random()));
 }
 return finish;
}
function persist(s){
 if(s.phase==='lost')prepareRecovery(s);
 try{localStorage.setItem(KEY,JSON.stringify(s));state=s;storageError='';}
 catch(e){storageError='Não foi possível salvar a aventura. A ação não foi aplicada.';toast(storageError);return false;}
 syncRoyalRewards(s);syncFinishes(s);return true;
}
function load(){
 try{const raw=localStorage.getItem(KEY)||localStorage.getItem(OLD);if(!raw)return null;const s=JSON.parse(raw);
 // These cards were creatures in older saves. Preserve deck size and the chosen king.
 for(const [id,energy] of [['vig_0','e_arcana'],['vig_20','e_floresta'],['vig_19','e_mares']]){if(s.deck?.[id]){s.deck[energy]=(s.deck[energy]||0)+s.deck[id];delete s.deck[id];}if(s.inventory?.[id])delete s.inventory[id];if(s.pending?.cards?.[id]){s.pending.cards[energy]=(s.pending.cards[energy]||0)+s.pending.cards[id];delete s.pending.cards[id];}}
 if(s.version===1){s.version=VERSION;if(s.world)beginBook(s)}
 if(s.version!==VERSION||!REGIONS[s.region]||!CARDS[s.king]||!Array.isArray(s.route)||!s.route.length||!Number.isInteger(s.position)||s.position<0||s.position>=s.route.length||!['origin','prologue','map','event','battle','result','won','lost'].includes(s.phase)||!s.inventory||!s.deck||!Array.isArray(s.history)||!s.flags)throw Error('save incompatível');
 if(s.trail)normalizeTrailRows(s.trail);
 if(s.phase==='prologue'&&!Object.hasOwn(ORIGINS,s.origin))throw Error('prólogo inválido');if(s.world&&!validBook(s.book))throw Error('campanha inválida');return s;}catch(e){storageError='Save da Aventura indisponível ou incompatível. Nenhum progresso antigo foi sobrescrito.';return null;}
}
const flag=(key,val=true)=>({flag:key,val});
const money=n=>({gold:n}), card=id=>({card:id}), heal=n=>({hp:n}), spend=id=>({spend:id}), fight=id=>({battle:id});
const outcome=(text,...effects)=>({text,effects});
const choice=(label,results,req)=>({label,results,req});
const event=(title,art,body,choices)=>({title,art,body,choices});
const EventDatabase={
 wolf:event('O lobo ferido','c3','Entre as raízes, um lobo jovem sangra. Ele tenta rosnar, mas não consegue se levantar.',[
 choice('Ajudar o lobo',[outcome('O lobo aceita sua ajuda e acompanha você.',card('c3'),flag('wolfFriend')),outcome('O lobo foge, deixando um rastro até uma bolsa perdida.',money(2),flag('wolfFriend'))]),
 choice('Usar um Antídoto',[outcome('Você trata a ferida. O lobo se junta à jornada.',spend('antidoto'),card('c3'),flag('wolfFriend'))],{card:'antidoto'}),
 choice('Atacar',[outcome('A matilha ouve o chamado do lobo.',flag('wolfEnemy'),fight('patrulha'))]),
 choice('Seguir em frente',[outcome('A floresta silencia.')])]),
 shrine:event('Santuário das raízes','raiz_prisao','Uma árvore ancestral cerca um altar coberto de musgo. Pequenas luzes dançam em seu tronco.',[
 choice('Deixar uma oferenda',[outcome('As raízes revelam uma criatura adormecida.',money(-2),card('raiz_prisao'),flag('forestAlly'))],{gold:2}),
 choice('Ajoelhar e escutar',[outcome('O espírito restaura sua força.',heal(4)),outcome('Você recebe uma bênção da floresta.',card('colheita_selva'))]),
 choice('Não tocar no altar',[outcome('Você respeita o lugar sagrado.')])]),
 bridge:event('A ponte partida','grande_riacho','A correnteza engoliu parte da ponte. Um viajante procura uma maneira de atravessar.',[
 choice('Ajudar o viajante',[outcome('Ele entrega uma carta por gratidão.',card('peixes'),flag('travelerAlly')),outcome('Ele divide suas últimas moedas.',money(3),flag('travelerAlly'))]),
 choice('Usar uma magia de troca',[outcome('Vocês encontram uma passagem segura.',spend('troca_estrategica'),money(4),flag('travelerAlly'))],{card:'troca_estrategica'}),
 choice('Cruzar sozinho',[outcome('Você atravessa sem perdas.'),outcome('Uma queda machuca seu Rei.',heal(-2))])]),
 poison:event('O homem envenenado','antidoto','Um lenhador está caído ao lado de cogumelos negros. Seu pulso está fraco.',[
 choice('Entregar um Antídoto',[outcome('O lenhador revela onde escondeu suas moedas.',spend('antidoto'),money(5),flag('woodcutterAlly'))],{card:'antidoto'}),
 choice('Procurar ervas',[outcome('As ervas funcionam e ele agradece.',money(2),flag('woodcutterAlly')),outcome('Você perde tempo e precisa descansar.',heal(-1))]),
 choice('Continuar a jornada',[outcome('O lenhador fica para trás.')])]),
 ruins:event('Ruínas da vigília','totem','As colunas de uma fortaleza caída escondem um totem antigo. Há marcas recentes no chão.',[
 choice('Investigar o totem',[outcome('O totem responde à sua presença.',card('totem')),outcome('Uma armadilha antiga é ativada.',heal(-3))]),
 choice('Procurar suprimentos',[outcome('Você encontra uma bolsa esquecida.',money(3))]),
 choice('Sair sem investigar',[outcome('Os sussurros desaparecem.')])]),
 fox:event('A raposa dos segredos','c8','Uma raposa observa você de uma pedra e parece indicar duas trilhas diferentes.',[
 choice('Seguir a raposa',[outcome('Ela se deixa convocar.',card('c8')),outcome('A trilha leva a uma bolsa.',money(2))]),
 choice('Chamar o lobo aliado',[outcome('A raposa reconhece seu companheiro e se aproxima.',card('c8'),flag('forestAlly'))],{flag:'wolfFriend'}),
 choice('Tomar a trilha oposta',[outcome('Você chega em segurança.'),outcome('Espinhos ferem seu Rei.',heal(-2))])]),
 fisherman:event('O pescador solitário','peixes','Um pescador sentado na margem oferece uma troca por algo que possa proteger sua rede.',[
 choice('Entregar um Cão de Caça',[outcome('Ele entrega sua captura e duas moedas.',spend('c2'),card('peixes'),money(2))],{card:'c2'}),
 choice('Pescar com ele',[outcome('Você recebe um peixe.',card('peixes')),outcome('A pesca não rende nada.')]),
 choice('Comprar suprimentos',[outcome('Você recebe um Antídoto.',money(-2),card('antidoto'))],{gold:2}),
 choice('Despedir-se',[outcome('O pescador deseja sorte.')])]),
 hunter:event('A cabana do caçador','c9','Uma cabana iluminada surge na névoa. O caçador pergunta de que lado você está.',[
 choice('Mostrar sua amizade com os lobos',[outcome('Ele confia em você e entrega suprimentos.',card('i2'),flag('hunterAlly'))],{flag:'wolfFriend'}),
 choice('Negociar passagem',[outcome('O caçador aceita suas moedas.',money(-2),flag('hunterAlly'))],{gold:2}),
 choice('Desafiar o caçador',[outcome('Ele prepara seu deck.',flag('hunterEnemy'),fight('cacador'))]),
 choice('Ir embora',[outcome('O caçador observa sua partida.')])]),
 serpent:event('O círculo das serpentes','serpente_venenosa','Uma serpente guarda um círculo de pedras. Ela não parece hostil, mas protege algo.',[
 choice('Oferecer um Antídoto',[outcome('A serpente aceita a oferenda.',spend('antidoto'),card('serpente_venenosa'),flag('forestAlly'))],{card:'antidoto'}),
 choice('Esperar em silêncio',[outcome('Ela se afasta e revela um tesouro.',money(4)),outcome('Ela permanece imóvel.')]),
 choice('Forçar passagem',[outcome('A serpente ataca.',heal(-3))])]),
 village:event('A aldeia escondida','s2','Os moradores de uma aldeia cercada de névoa pedem notícias de quem vive na floresta.',[
 choice('Contar sobre o lenhador salvo',[outcome('Os moradores oferecem uma refeição e moedas.',heal(5),money(3),flag('villageAlly'))],{flag:'woodcutterAlly'}),
 choice('Oferecer ajuda',[outcome('Você recebe uma carta em agradecimento.',card('i1'),flag('villageAlly')),outcome('Os moradores recuperam suas forças.',heal(3),flag('villageAlly'))]),
 choice('Seguir viagem',[outcome('As portas da aldeia se fecham.')])])
};
const special={
 merchant:{title:'Mercador da encruzilhada',art:'c2',body:'Um mercador abre uma caixa de cartas à luz de uma lanterna. Ele aceita moedas ou uma carta em troca.'},
 chest:{title:'Baú esquecido',art:'totem',body:'Um baú coberto de raízes repousa sob uma pedra quebrada.'},
 camp:{title:'Fogueira',art:'s2',body:'As chamas oferecem abrigo e calor. Você pode descansar e reorganizar seu deck.'}
};
function generate(s){
 const first=ORIGINS[s.origin]?.first||[];
 const order=[...first,...shuffle(s,Object.keys(EventDatabase).filter(id=>!first.includes(id)))];
 const sequence=[...order.slice(0,3),'fight',...order.slice(3,5),'merchant','fight',...order.slice(5,7),'chest','camp',...order.slice(7),'fight','boss'];
 let i=0;const encounters=[pick(s,['patrulha','submundo_capanga','flores_morador']),pick(s,['bandido_batedor','elfos_batedor','pescador']),pick(s,['presas','flores_guarda','mares_guarda','submundo_acolito'])];return [{type:'start',id:'start'}].concat(sequence.map(id=>id==='fight'?{type:'battle',id:encounters[i++]}:id==='boss'?{type:'boss',id:REGIONS[s.region].boss}:special[id]?{type:id,id}:{type:'event',id}));
}
function makeState(d,seed){
 const s={version:VERSION,seed,rng:seed,region:'forest',king:d.king,kingMax:CARDS[d.king].hp,kingHp:CARDS[d.king].hp,deck:clone(d.cards),inventory:{},gold:0,position:0,phase:'origin',origin:null,flags:{},history:[],rewards:[],recoveryEarned:{},route:[{type:'start',id:'start'}],pending:null};
 for(const [id,n] of Object.entries(d.cards))if(!isBasicEnergy(id))s.inventory[id]=Math.min(4,n);
 return s;
}
window.ArcaneAdventure.rankedDeck=()=>{
 const s=load();
 if(!s||s.phase==='lost')return null;
 const earned=recoveryLedger(s);
 if(deckErrors(s).length||Object.keys(s.deck).some(id=>!isBasicEnergy(id)&&s.deck[id]>Math.min(earned[id]||0,s.inventory[id]||0)))return null;
 return {id:'story-ranked',name:'Grimório do Modo História',king:s.king,cards:{...s.deck}};
};
function reward(s,id){
 if(!CARDS[id]||CARDS[id].type==='king'||isBasicEnergy(id))return '';
 const earned=recoveryLedger(s);earned[id]=(earned[id]||0)+1;
 s.inventory[id]=(s.inventory[id]||0)+1;s.rewards.push({id,converted:false});s.lastGift=id;const finish=finishReward(s,id);s.lastGiftFinish=finish;return 'Carta recebida · '+name(id)+(finish==='normal'?'':' · '+CardFinishes.labels[finish]);
}

function requirement(s,r){return !r||((!r.card||owned(s,r.card)>0)&&(!r.gold||s.gold>=r.gold)&&(!r.flag||s.flags[r.flag]));}
function reqText(r){return !r?'':r.card?'Requer '+name(r.card):r.gold?'Requer '+r.gold+' moedas':r.flag?'Requer uma decisão anterior':'';}
function apply(s,o){
 const notes=[];let battleId=null;
 for(const e of o.effects){
  if(e.spend){if(!owned(s,e.spend)||isBasicEnergy(e.spend))throw Error('Carta indisponível');forgetRecoveryCard(s,e.spend);s.inventory[e.spend]--;if((s.deck[e.spend]||0)>s.inventory[e.spend]){if(--s.deck[e.spend]===0)delete s.deck[e.spend];}notes.push('−1 '+name(e.spend));}
  if(e.gold){if(s.gold+e.gold<0)throw Error('Moedas insuficientes');s.gold+=e.gold;notes.push((e.gold>0?'+':'')+e.gold+' moedas');}
  if(e.card){const text=reward(s,e.card);if(text)notes.push(text);}
  if(e.hp){const before=s.kingHp;s.kingHp=Math.max(0,Math.min(s.kingMax,s.kingHp+e.hp));const change=s.kingHp-before;notes.push((change>=0?'+':'')+change+' HP');}
  if(e.flag)s.flags[e.flag]=e.val;
  if(e.battle)battleId=e.battle;
 }
 return {notes,battleId};
}
function prepareBattle(s,id,boss=false){
 const p=enemyById(id);if(!p)throw Error('Inimigo não encontrado');
 const cards=clone(p.cards);
 // Keep elemental costs and core synergies: vary only copies of basic creatures sharing an element.
 if(!boss){const groups={};for(const k of Object.keys(cards)){const c=CARDS[k];if(basicCreature(c)&&!c.reactionOnly)(groups[c.el]??=[]).push(k);}
 for(const group of Object.values(groups)){if(group.length<2)continue;const from=pick(s,group),to=pick(s,group.filter(x=>x!==from));if(cards[from]>1&&cards[to]<4){cards[from]--;cards[to]++;}}}
 s.pending={id,boss,cards};s.phase='battle';
}
function finishChoice(index){
 if(state?.phase!=='event')return;
 const node=state.route[state.position],e=EventDatabase[node.id],c=e?.choices[index];if(!c||!requirement(state,c.req))return;
 const s=clone(state),o=pick(s,c.results),result=apply(s,o);
 s.history.push({position:s.position,event:node.id,choice:c.label,result:o.text});
 s.report={title:e.title,text:o.text,notes:result.notes};if(s.world){s.world.completed[node.id]=true;s.world.notice=o.text;}
 if(s.kingHp<=0)s.phase='lost';else if(result.battleId)prepareBattle(s,result.battleId);else s.phase='result';
 if(persist(s))draw();
}
function advance(index){
 if(state?.phase!=='map'||index!==state.position+1||!state.route[index])return;
 const s=clone(state),node=s.route[index];s.position=index;
 if(node.type==='battle'||node.type==='boss')prepareBattle(s,node.id,node.type==='boss');
 else s.phase='event';
 if(persist(s))draw();
}
function specialAction(action,id){
 if(state?.phase!=='event')return;
 const s=clone(state),node=s.route[s.position],type=node.type;let text='',notes=[];
 if(type==='camp'&&action==='rest'){const old=s.kingHp;s.kingHp=Math.min(s.kingMax,s.kingHp+10);notes=['+'+(s.kingHp-old)+' HP'];text='O Rei descansa junto à fogueira.';}
 else if(type==='chest'&&action==='open'){const loot=chestLoot(s),rewards=claimChest(s,loot);if(!rewards)return toast('Não foi possível abrir este baú.');notes=rewards.map(x=>x.note);text='O baú de '+royalExpansions[loot.key].name+' revela três cartas.';}
 else if(type==='merchant'&&action==='buy'&&stock(s).includes(id)){const cost=price(id);if(s.gold<cost)return;s.gold-=cost;notes=['−'+cost+' moedas',reward(s,id)];text='O mercador conclui a negociação.';}
 else if(type==='merchant'&&action==='trade'&&!s.merchantBought?.trade&&owned(s,'c3')>0&&CARDS.antidoto){notes=apply(s,outcome('',spend('c3'),card('antidoto'))).notes;text='O mercador aceita o lobo em troca do Antídoto.';}
 else if(action==='leave'){text='Você continua sua jornada.';}
 else return;
 s.history.push({position:s.position,event:node.id,choice:action,result:text});s.report={title:special[node.id].title,text,notes};
 // A merchant can trade more than once before departure; stock and every payment persist.
 if(type==='merchant'&&action!=='leave'){s.merchantBought??={};if(action==='buy')s.merchantBought[id]=true;else s.merchantBought.trade=true;}
 else s.phase='result';
 if(persist(s))draw();
}
const price=id=>Math.max(2,value(id)+2);
const stock=s=>['antidoto','c8','i2','raiz_prisao','peixes'].filter(id=>CARDS[id]&&!s.merchantBought?.[id]);
function next(){if(state?.phase!=='result')return;const s=clone(state);s.phase='map';s.report=null;if(persist(s))draw();}
function menu(){draft=null;toMenu();menuPage('modes');}

let utter=null,voiceEpoch=0;
try{localStorage.removeItem('arcane_voice');window.speechSynthesis?.getVoices()}catch{}
let revealTimer,voiceTimer,lastRead='';

const voiceKey='arcane_voice_prefs_v1',voiceDefaults={narrator:'',male:'',female:'',rate:.88,pitch:.84};
const voiceClamp=(x,min,max)=>Math.max(min,Math.min(max,x));
let voicePrefs={...voiceDefaults},preview=null,previewEpoch=0;
const voicePacks={'piper:pt_BR-faber-medium':'Faber','piper:pt_BR-edresson-low':'Edresson'};
let packJob=null;
// Optional, local synthesis. Run inference in an isolated worker, so canceling
// or switching scenes also releases its model memory.
function stopPack(){
 const job=packJob;packJob=null;if(!job)return;
 job.stop();
}
function playPack(pack,text,pitch,rate,onProgress,onTick,onEnd,onError){
 stopPack();
 const model=pack.slice(6);
 let worker=null,workerURL='',audio=null,audioURL='',timer=null,closed=false;
 const job={stop(){closed=true;cleanup()}};packJob=job;
 function cleanup(){
  clearTimeout(timer);if(worker){worker.terminate();worker=null}
  if(workerURL){URL.revokeObjectURL(workerURL);workerURL=''}
  if(audio){audio.pause();audio.onended=audio.onerror=audio.ontimeupdate=null;audio.removeAttribute('src');audio.load();audio=null}
  if(audioURL){URL.revokeObjectURL(audioURL);audioURL=''}
 }
 function finish(error){
  if(closed||packJob!==job)return;
  closed=true;packJob=null;cleanup();
  if(error)onError(error);else onEnd();
 }
 try{
  const script=`self.onmessage=async ({data})=>{try{
   const tts=await import('https://esm.sh/@diffusionstudio/vits-web@1.0.3?deps=onnxruntime-web@1.18.0');
   const wav=await tts.predict({text:data.text,voiceId:data.model},p=>self.postMessage({progress:p.total?Math.round(p.loaded*100/p.total):null}));
   self.postMessage({wav});
  }catch(e){self.postMessage({error:String(e?.message||e)})}}`;
  workerURL=URL.createObjectURL(new Blob([script],{type:'text/javascript'}));
  worker=new Worker(workerURL,{type:'module'});
  timer=setTimeout(()=>finish('Tempo limite do sintetizador'),120000);
  worker.onerror=()=>finish('Falha ao carregar o sintetizador');
  worker.onmessage=({data})=>{
   if(closed||packJob!==job)return;
   if(data.error)return finish(data.error);
   if(Object.hasOwn(data,'progress')){onProgress(data.progress===null?'Carregando pacote…':'Baixando pacote · '+data.progress+'%');return}
   if(!(data.wav instanceof Blob))return finish('Áudio inválido');
   worker.terminate();worker=null;clearTimeout(timer);
   audioURL=URL.createObjectURL(data.wav);audio=new Audio(audioURL);
   // Playback-rate resampling gives an audible pitch change even on platforms
   // where SpeechSynthesis ignores pitch. Tempo also changes with this effect.
   audio.preservesPitch=false;audio.webkitPreservesPitch=false;
   audio.playbackRate=voiceClamp(rate*(pitch/.84),.5,2);
   audio.ontimeupdate=()=>{if(audio?.duration>0)onTick(Math.min(1,audio.currentTime/audio.duration))};
   audio.onended=()=>finish();audio.onerror=()=>finish('Falha ao reproduzir áudio');
   onProgress('Reproduzindo voz neural…');
   timer=setTimeout(()=>finish('Tempo limite de reprodução'),Math.max(20000,text.length*350));
   audio.play().catch(e=>finish(e.message||'Reprodução bloqueada'));
  };
  onProgress('Carregando voz neural (primeiro uso ≈ 63 MB + motor)…');
  worker.postMessage({model,text});
 }catch(e){finish(e.message||'Pacote indisponível')}
 return job;
}
try{
 const saved=JSON.parse(localStorage.getItem(voiceKey)||'{}')||{};
 for(const k of ['narrator','male','female'])if(typeof saved[k]==='string')voicePrefs[k]=saved[k];
 for(const k of ['rate','pitch'])if(Number.isFinite(saved[k]))voicePrefs[k]=voiceClamp(saved[k],.5,1.5);
}catch{}
function saveVoicePrefs(){try{localStorage.setItem(voiceKey,JSON.stringify(voicePrefs))}catch{}}
function soundMuted(){return !!document.querySelector('#audioSettings [data-audio-mute]')?.checked}
function voiceProfile(el){
 const engine=window.speechSynthesis;
  const br=(engine?.getVoices()||[]).filter(v=>/^pt[-_]BR/i.test(v.lang));
  const quality=v=>/natural|neural|premium|enhanced|aprimorada/i.test(v.name)?2:/google|online/i.test(v.name)?1:0;
  const voices=(br.length?br:(engine?.getVoices()||[]).filter(v=>/^pt/i.test(v.lang))).sort((a,b)=>quality(b)-quality(a));
  const women=voices.filter(v=>/maria|francisca|thalita|luciana|fernanda|camila|vit[oó]ria|let[ií]cia|joana|helena|raquel|isabela|female|feminina|ant[oô]nia|yara|brenda|beatriz|ana\b/i.test(v.name));
  const men=voices.filter(v=>/daniel|antonio|antônio|felipe|ricardo|fabio|fábio|carlos|duarte|joaquim|tiago|bento|masculin|\bmale\b/i.test(v.name));
  const feminine=women[0]||voices.find(v=>!men.includes(v))||voices[0];
  const male=el.dataset.gender==='m',actor=el.dataset.person;
  const auto=!actor?feminine:male?men[0]||voices.find(v=>v!==feminine&&!women.includes(v))||feminine:women[1]||feminine;
  const tone=actor?[...actor].reduce((sum,c)=>sum+c.charCodeAt(0),0)%5:0;
  const role=!actor?'narrator':male?'male':'female';
  const voice=(engine?.getVoices()||[]).find(v=>v.voiceURI===voicePrefs[role])||auto;
  return {voice,pack:Object.hasOwn(voicePacks,voicePrefs[role])?voicePrefs[role]:null,pitch:voiceClamp(voicePrefs.pitch+(!actor?0:male?-.04+tone*.035:.22+tone*.04),.5,1.5),rate:voiceClamp(voicePrefs.rate+(actor?.03+tone*.025:0),.5,1.5)};
 }
function initVoiceSettings(){
 const dialog=document.getElementById('audioSettings');
 if(!dialog||dialog.querySelector('.soundTabs'))return;
 const title=dialog.querySelector('h2'),sound=document.createElement('section');
 sound.className='soundPanel';sound.id='soundEffectsPanel';
 const buttons=dialog.querySelector('.audioButtons'),footer=document.createElement('div');
 footer.className='soundFooter';
 while(title.nextSibling&&title.nextSibling!==buttons)sound.append(title.nextSibling);
 sound.append(buttons.querySelector('[data-audio-test]'));
 footer.append(buttons.querySelector('[data-audio-close]'));
 buttons.remove();
 const tabs=document.createElement('div');
 tabs.className='soundTabs';
 tabs.innerHTML='<button type="button" data-sound-tab="effects" aria-pressed="true">Som</button><button type="button" data-sound-tab="voice" aria-pressed="false">Vozes e narração</button>';
 const panel=document.createElement('section');panel.id='soundVoicePanel';panel.className='soundPanel voiceSettings';panel.hidden=true;
 panel.innerHTML='<div class="voiceRows">'+[['narrator','Mestre da Mesa'],['male','Personagens masculinos'],['female','Personagens femininos']].map(([k,label])=>
  '<div class="voiceRow"><label for="voice-'+k+'">'+label+'</label><select id="voice-'+k+'" data-voice-role="'+k+'"></select><button type="button" data-voice-test="'+k+'" aria-label="Ouvir '+label+'">▶ Ouvir</button></div>').join('')+'</div>'+
  '<div class="voiceSliders"><label>Velocidade <output data-voice-out="rate"></output><input type="range" data-voice-number="rate" min="0.5" max="1.5" step="0.01"></label><label>Tonalidade <output data-voice-out="pitch"></output><input type="range" data-voice-number="pitch" min="0.5" max="1.5" step="0.01"></label></div>'+
  '<div class="voiceActions"><small>Narração automática</small><button type="button" data-voice-reset>Restaurar padrão</button></div><p class="voiceStatus" role="status"></p><small>Pacotes opcionais: <a href="https://huggingface.co/rhasspy/piper-voices/blob/4ddc3e5fe132918785d98c0c8c7d6ca295c0034c/pt/pt_BR/faber/medium/MODEL_CARD" target="_blank" rel="noopener">Faber (CC0)</a> · <a href="https://huggingface.co/rhasspy/piper-voices/blob/3c9919bec280ce2a6f31a9de5d09108c336ddac1/pt/pt_BR/edresson/low/MODEL_CARD" target="_blank" rel="noopener">Edresson (CC BY 4.0)</a> · <a href="https://github.com/diffusionstudio/vits-web" target="_blank" rel="noopener">VITS Web (MIT)</a>. A tonalidade neural também altera o ritmo.</small>';
 dialog.append(tabs,sound,panel,footer);
 const engine=window.speechSynthesis,status=panel.querySelector('.voiceStatus');
 function stopPreview(){
  previewEpoch++;stopPack();if(preview){preview=null;engine?.cancel()}
 }
 function syncNumbers(){
  for(const k of ['rate','pitch']){
   panel.querySelector('[data-voice-number="'+k+'"]').value=voicePrefs[k];
   panel.querySelector('[data-voice-out="'+k+'"]').textContent=voicePrefs[k].toFixed(2)+(k==='rate'?'x':'');
  }
 }
 function refreshVoices(){
  const all=engine?.getVoices()||[],pt=all.filter(v=>/^pt/i.test(v.lang));
  const voices=(pt.length?pt:all).slice().sort((a,b)=>Number(/^pt[-_]BR/i.test(b.lang))-Number(/^pt[-_]BR/i.test(a.lang))||a.name.localeCompare(b.name));
  for(const select of panel.querySelectorAll('[data-voice-role]')){
   const k=select.dataset.voiceRole;
   select.replaceChildren(new Option('Automática',''));
   const native=document.createElement('optgroup');native.label='Vozes do dispositivo';
   for(const v of voices)native.append(new Option(v.name+' · '+v.lang,v.voiceURI));
   if(voices.length)select.append(native);
   const neural=document.createElement('optgroup');neural.label='Pacotes Piper · experimental · ≈63 MB';
   for(const [id,label] of Object.entries(voicePacks))neural.append(new Option(label+' · pt-BR',id));
   select.append(neural);
   if(voicePrefs[k]&&!Object.hasOwn(voicePacks,voicePrefs[k])&&!voices.some(v=>v.voiceURI===voicePrefs[k]))select.append(new Option('Voz salva (indisponível)',voicePrefs[k]));
   select.value=voicePrefs[k];
  }
  status.textContent=!engine?'Narração indisponível neste navegador.':!voices.length?'Nenhuma voz carregada. Verifique a síntese de voz do dispositivo.':pt.length?pt.length+' voz(es) em português disponíveis.':'Nenhuma voz em português; mostrando outros idiomas.';
  for(const b of panel.querySelectorAll('[data-voice-test]'))b.disabled=false;
 }
 function tab(which){
  stopPreview();sound.hidden=which!=='effects';panel.hidden=which!=='voice';
  tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.soundTab===which)));
  if(which==='voice'){refreshVoices();syncNumbers()}
 }
 tabs.addEventListener('click',e=>{const b=e.target.closest('[data-sound-tab]');if(b)tab(b.dataset.soundTab)});
 panel.addEventListener('input',e=>{
  const k=e.target.dataset.voiceNumber;if(!['rate','pitch'].includes(k))return;
  voicePrefs[k]=voiceClamp(Number(e.target.value),.5,1.5);saveVoicePrefs();syncNumbers();
 });
 panel.addEventListener('change',e=>{
  const k=e.target.dataset.voiceRole;
  if(['narrator','male','female'].includes(k)){stopPreview();voicePrefs[k]=e.target.value;saveVoicePrefs()}
 });
 panel.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-voice-reset')){stopPreview();voicePrefs={...voiceDefaults};saveVoicePrefs();refreshVoices();syncNumbers();return}
  const role=b.dataset.voiceTest;if(!role)return;
  stopPreview();
  if(soundMuted()){status.textContent='Desative “Silenciar tudo” na aba Som para testar a voz.';return}
  const samples={narrator:'Toda carta guarda uma história. Qual caminho você vai escolher?',male:'Viajante, prepare seu grimório. A estrada esconde muitos perigos.',female:'Bem-vindo à minha taverna. Descanse antes de seguir viagem.'};
  const {voice,pack,pitch,rate}=voiceProfile({dataset:role==='narrator'?{}:{person:role==='male'?'Bento':'Mara',gender:role==='male'?'m':'f'}});
  if(pack){const epoch=previewEpoch;playPack(pack,samples[role],pitch,rate,msg=>{if(epoch===previewEpoch)status.textContent=msg},()=>{},()=>{if(epoch===previewEpoch)status.textContent='Demonstração concluída.'},()=>{if(epoch===previewEpoch)status.textContent='Pacote indisponível neste navegador. Teste outra voz.'});return}
  if(!engine||!window.SpeechSynthesisUtterance){status.textContent='Voz do dispositivo indisponível.';return}
  const u=preview=new SpeechSynthesisUtterance(samples[role]),epoch=previewEpoch;
  if(voice)u.voice=voice;u.lang=voice?.lang||'pt-BR';u.pitch=pitch;u.rate=rate;
  u.onend=()=>{if(epoch===previewEpoch&&preview===u){preview=null;status.textContent='Demonstração concluída.'}};
  u.onerror=()=>{if(epoch===previewEpoch&&preview===u){preview=null;status.textContent='Não foi possível reproduzir esta voz. Tente outra.'}};
  status.textContent='Reproduzindo demonstração…';try{engine.speak(u)}catch{u.onerror()}
 });
 engine?.addEventListener?.('voiceschanged',refreshVoices);
 dialog.addEventListener('input',e=>{if(e.target.hasAttribute('data-audio-mute')&&e.target.checked)stopPreview()});
 dialog.addEventListener('close',()=>{stopPreview();if(root.classList.contains('on')&&!document.hidden)narrate(true)});
 window.ArcaneAdventure.soundSettingsOpened=()=>{silence();syncNumbers();tab('effects')};
 refreshVoices();syncNumbers();
}

function silence(){
 clearInterval(revealTimer);clearTimeout(voiceTimer);
 voiceEpoch++;stopPack();root.querySelectorAll('.speaking').forEach(el=>el.classList.remove('speaking'));
 if(utter){window.speechSynthesis?.cancel();utter=null}
}
window.ArcaneAdventure.silence=silence;
initVoiceSettings();
function narrate(replay=false){
 silence();
 if(document.hidden||!root.classList.contains('on')||document.getElementById('audioSettings')?.open)return;
 const engine=window.speechSynthesis,epoch=voiceEpoch,main=root.querySelector('main');
 if(!main)return;
 const trail=main.classList.contains('vigil'),lines=[],parts=[],failedPacks=new Set();
 let total=0;
 for(const el of main.querySelectorAll('[data-narrate]')){
  const text=el.dataset.storyText??=el.innerText.trim().replace(/\s+/g,' ');
  const who=el.dataset.person;
  if(who&&!/^Sou\s/i.test(text))lines.push({el,phrase:who+', '+el.dataset.role+', diz.',intro:true});
  let offset=0;
  for(const sentence of text.split(/(?<=[.!?…])\s+/u)){
   for(const phrase of sentence.match(/.{1,165}(?:\s|$)/gu)||[]){
    const start=text.indexOf(phrase,offset);
    offset=start+phrase.length;
    lines.push({el,phrase,start:total+start,end:total+offset});
   }
  }
  parts.push({el,text,base:total});total+=text.length;
 }
 if(!total)return;
 const key=trail?JSON.stringify([state.seed,state.trail.depth,state.phase,...parts.map(p=>p.text)]):'';
 // Browsing and claiming a backpack card stay responsive while narration plays.
 // The result screen still controls when the next map step can begin.
 const duringNarration=['inspect','t-log','t-close','t-select','t-flip','t-take','edit','deck'];
 const buttons=trail?[...main.querySelectorAll('button[data-a]:not(:disabled)')].filter(b=>!duringNarration.includes(b.dataset.a)):[];
 function unlock(){
  for(const b of buttons){delete b.dataset.wait;b.removeAttribute('aria-disabled')}
 }
 if(key&&key===lastRead&&!replay){
  for(const {el,text} of parts)el.textContent=text;
  unlock();return;
 }
 for(const b of buttons){b.dataset.wait='';b.setAttribute('aria-disabled','true')}
 const box=main.querySelector('.vSpeech');
 if(trail){
  box.setAttribute('aria-live','off');box.scrollTop=0;
  for(const p of parts){
   p.front=document.createTextNode('');
   p.tail=document.createElement('span');p.tail.style.visibility='hidden';p.tail.textContent=p.text;
   p.el.setAttribute('aria-label',p.text);p.el.replaceChildren(p.front,p.tail);
  }
 }
 let shown=0;
 function reveal(n){
  if(!trail||n<=shown)return;
  for(const p of parts){
   if(n<=p.base||shown>=p.base+p.text.length)continue;
   const count=n-p.base;
   p.front.data=p.text.slice(0,count);p.tail.textContent=p.text.slice(count);
   if(box.scrollHeight>box.clientHeight){
    const range=document.createRange();range.selectNodeContents(p.front);
    const dy=range.getBoundingClientRect().bottom-box.getBoundingClientRect().bottom;
    if(dy>0)box.scrollTop+=dy+6;
   }
  }
  shown=n;
 }
 function done(){
  clearInterval(revealTimer);clearTimeout(voiceTimer);utter=null;
  reveal(total);unlock();
  if(key&&buttons.length)lastRead=key;
 }
 function timed(){
  clearTimeout(voiceTimer);clearInterval(revealTimer);
  if(!trail)return;
  const start=Date.now(),base=shown,ms=Math.max(2200,Math.min(5400,(total-base)*32));
  revealTimer=setInterval(()=>{
   if(epoch!==voiceEpoch)return;
   const elapsed=Date.now()-start;
   reveal(base+Math.ceil((total-base)*elapsed/ms));
   if(elapsed>=ms)done();
  },32);
 }
 function failed(){
  if(epoch!==voiceEpoch)return;
  utter=null;timed();
  engine?.cancel();
 }
 if(soundMuted())return timed();
 if((!engine||!window.SpeechSynthesisUtterance)&&!['narrator','male','female'].some(k=>Object.hasOwn(voicePacks,voicePrefs[k])))return failed();

 function speak(){
  if(epoch!==voiceEpoch)return;
  clearInterval(revealTimer);clearTimeout(voiceTimer);
  root.querySelector('.speaking')?.classList.remove('speaking');
  if(!lines.length)return done();
  const {el,phrase,intro,start,end}=lines.shift();
  el.classList.add('speaking');
  const {voice,pack,pitch,rate:baseRate}=voiceProfile(intro?{dataset:{}}:el);
  const rate=baseRate+(main.hasAttribute('data-urgent')?.2:0);
  function play(v){
   const u=utter=new SpeechSynthesisUtterance(phrase);
   const current=()=>epoch===voiceEpoch&&utter===u;
   u.lang=v?.lang||'pt-BR';if(v)u.voice=v;u.pitch=pitch;u.rate=rate;
   u.onstart=()=>{
    if(!current())return;
    clearTimeout(voiceTimer);
    voiceTimer=setTimeout(()=>{if(current())failed()},5000+phrase.length*180);
    if(!intro&&trail)revealTimer=setInterval(()=>{if(current())reveal(Math.min(end,Math.max(start,shown)+1))},65);
   };
   u.onboundary=ev=>{if(current()&&!intro)reveal(Math.min(end,start+ev.charIndex+1))};
   u.onend=()=>{if(current()){if(!intro)reveal(end);speak()}};
   u.onerror=()=>{
    if(!current())return;
    clearInterval(revealTimer);clearTimeout(voiceTimer);
    const local=v&&!v.localService&&engine.getVoices().find(x=>x.localService&&/^pt/i.test(x.lang));
    if(local)play(local);else failed();
   };
   voiceTimer=setTimeout(()=>{if(current())failed()},5000);
   try{engine.speak(u)}catch{failed()}
  }
  if(pack&&!failedPacks.has(pack)){
   let waitingForAudio=true;
   let active=true;
   const current=()=>active&&epoch===voiceEpoch;
   function useFallback(){
    if(!current())return;
    active=false;
    clearTimeout(voiceTimer);
    stopPack();
    failedPacks.add(pack);
    if(engine&&window.SpeechSynthesisUtterance)play(voice);else failed();
   }
   // A voice download must not hold game controls while the user is playing.
   voiceTimer=setTimeout(useFallback,4500);
   playPack(pack,phrase,pitch,rate,()=>{},fraction=>{
    if(!current())return;
    if(waitingForAudio&&fraction>0){
     waitingForAudio=false;
     clearTimeout(voiceTimer);
    }
    if(!intro)reveal(Math.round(start+(end-start)*fraction));
   },()=>{
    if(!current())return;
    active=false;
    if(!intro)reveal(end);
    speak();
   },useFallback);
  }else if(engine&&window.SpeechSynthesisUtterance)play(voice);else failed();
 }
 try{speak()}catch{failed()}
}
document.addEventListener('visibilitychange',()=>document.hidden?silence():narrate());
function canEditDeck(s){
 return s?.phase==='map'&&(s.trail?!s.trail.event&&!s.trail.quick:!s.book||s.book.active===null&&!s.book.road);
}
function header(actions=false){
 const s=state;
 return '<header class="ad-head"><button data-a="menu">‹ Menu</button><button data-a="sound" aria-label="Configurações de som">⚙ Som</button>'+
 (actions&&canEditDeck(s)?'<button data-a="inventory">Editar deck · '+dsize(s.deck)+'</button>':'<strong>História</strong>')+'</header>';
}
const mapResize=typeof ResizeObserver==='undefined'?null:new ResizeObserver(entries=>{
 for(const {target} of entries)if(target.isConnected&&target.clientHeight)focusRoute(target);
});
function focusRoute(view){
 const map=view.querySelector('.vMap');
 // Keep the whole map in view when it fits, otherwise frame the current choices.
 view.scrollTop=Math.max(0,Math.min(map.offsetHeight-view.clientHeight,
   map.offsetHeight*242/370-view.clientHeight/2));
}
function set(html,scene=false){mapResize?.disconnect();root.classList.toggle('deathView',html.includes('class="deathRecovery"'));root.classList.toggle('sceneView',scene);root.classList.toggle('routeView',html.includes('class="vRoute"'));root.classList.toggle('expedition',!!state?.trail);root.innerHTML=state?.phase==='map'&&!state.trail?html.replace('<main',actionButton('migrate','Entrar na jornada infinita')+'<main'):html;root.scrollTop=0;show('adventure');narrate()}

function startScreen(){
 state=load();draft=null;
 if(state){
  if(state.phase==='map'&&state.trail?.event?.k==='grave'&&!Object.hasOwn(state.trail.event,'narrative')){const next=clone(state);startNarrative(next,next.trail.event);if(!persist(next))return draw();}
  syncRoyalRewards(state);syncFinishes(state);return draw();
 }
 const decks=deckList('rogue').filter(d=>D.col[d.king]&&deckErrors({deck:d.cards,inventory:Object.fromEntries(Object.entries(D.col).map(([id,n])=>[id,Math.min(4,n)]))}).length===0);
 set(header(false)+'<main class="ad-page"><div class="ad-intro"><div class="ad-kicker">Nova jornada</div><h2>O caminho das cartas</h2><p>Escolha seu Rei e seu deck. A Mestre vai mostrar os primeiros caminhos. Ao conquistar cartas, descubra acabamentos Brilhantes (9%) e Full Art (1%). Os acabamentos permanecem desbloqueados mesmo que a jornada termine. As cartas conquistadas podem ser recuperadas em parte após uma derrota.</p><p class="ad-muted">A morte encerra a jornada, mas a Mestre sorteia de 30% a 50% das cartas conquistadas que ainda possuir para sua coleção. Seu Rei não poderá ser substituído durante a jornada.</p>'+(storageError?'<p class="ad-error">'+esc(storageError)+'</p>':'')+'</div><div class="ad-decks">'+decks.map(d=>'<div class="ad-deck">'+cardHTML(CARDS[d.king])+'<h3>'+esc(d.name)+'</h3><p>'+dsize(d.cards)+' cartas</p><button data-a="start" data-id="'+esc(d.id)+'" '+(storageError?'disabled':'')+'>Escolher deck</button></div>').join('')+'</div>'+(!decks.length?'<p>Monte um deck de Aventura válido (40 a 60 cartas) em Meus decks antes de iniciar.</p>':'')+'</main>');
}
function point(i){return [60+i*105,[195,120,215,145,220,110][i%6]];}
const icons={start:'♜',event:'✦',battle:'⚔',boss:'☠',camp:'🔥',merchant:'◈',chest:'▣'};
function label(n){return n.type==='start'?'Entrada':n.type==='event'?'Acontecimento':n.type==='battle'?'Encontro':n.type==='boss'?'Chefe':special[n.id]?.title||n.id;}
function terrain(){
 let svg='<svg class="ad-terrain" viewBox="0 0 1900 350" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="ad-tree" x2="0" y2="1"><stop stop-color="#627653"/><stop offset="1" stop-color="#142b24"/></linearGradient><linearGradient id="ad-mountain" x2=".3" y2="1"><stop stop-color="#7e8476"/><stop offset="1" stop-color="#23332f"/></linearGradient></defs>';
 for(let i=0;i<26;i++){const x=30+i*77,y=55+(i*47)%45;svg+='<path d="M'+(x-48)+' '+(y+45)+' L'+x+' '+(y-30)+' L'+(x+56)+' '+(y+47)+'Z" fill="url(#ad-mountain)" opacity=".65"/>';}
 for(let i=0;i<130;i++){const x=(i*139+41)%1900,y=(i*53+17)%350;if(state.route.some((_,j)=>Math.hypot(x-point(j)[0],y-point(j)[1])<45))continue;const h=18+(i*13)%27;svg+='<g transform="translate('+x+' '+y+')" opacity=".9"><ellipse cy="3" rx="15" ry="5" fill="#0b1816" opacity=".6"/><path d="M-2 4V-'+(h-5)+'H2V4Z" fill="#69543a"/><path d="M0 -'+h+' L-'+Math.round(h*.36)+' 0 L'+Math.round(h*.36)+' 0Z" fill="url(#ad-tree)"/></g>';}
 const path=state.route.map((_,i)=>point(i).join(',')).join(' ');svg+='<polyline points="'+path+'" stroke="#101a14" stroke-width="17" fill="none" stroke-linecap="round" stroke-linejoin="round"/><polyline points="'+path+'" stroke="#82724c" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><polyline points="'+state.route.slice(0,state.position+1).map((_,i)=>point(i).join(',')).join(' ')+'" stroke="#d7ba78" stroke-width="3" fill="none" stroke-dasharray="5 6"/>';
 return svg+'</svg>';
}
function map(){
 const s=state;const marker=point(s.position);
 set(header(true)+'<main class="ad-page"><div class="ad-kicker">Mestre da Mesa · Região I</div><p>'+esc(s.position===0&&ORIGINS[s.origin]?ORIGINS[s.origin].lead:'Avance para o próximo ponto da trilha. Cada escolha deixa uma marca no mundo.')+'</p><div class="ad-map-scroll"><div class="ad-map">'+terrain()+'<div class="ad-fog"></div>'+s.route.map((n,i)=>{const [x,y]=point(i),done=i<=s.position,available=i===s.position+1;return '<button class="ad-node '+(done?'done':available?'next':'locked')+' '+(n.type==='boss'?'boss':'')+'" style="left:'+x+'px;top:'+(y/350*100)+'%" data-a="advance" data-id="'+i+'" '+(available?'':'disabled')+' aria-label="'+esc(label(n))+'">'+icons[n.type]+'<span>'+esc(label(n))+'</span></button>';}).join('')+'<div class="ad-marker" style="left:'+marker[0]+'px;top:'+(marker[1]/350*100)+'%">♟</div></div></div><div class="ad-log"><h3>Diário da aventura</h3>'+s.history.slice(-4).reverse().map(h=>'<p>'+esc(h.result)+'</p>').join('')+(!s.history.length?'<p>A jornada começa.</p>':'')+'</div><div class="ad-prologue-actions">'+actionButton('abandonAdventure','Abandonar esta aventura')+'</div></main>');
 const sc=root.querySelector('.ad-map-scroll');sc.scrollLeft=Math.max(0,marker[0]-sc.clientWidth/2);
}

// A single persisted transition per action. Tokens reject clicks from stale scenes.
const openings=[
 {title:'Um chamado do Rei',body:'Você acorda e acende o fogão. Antes de terminar o café, dois guardas batem à porta. Trazem uma ordem com o selo do Rei. Uma carroça real desapareceu na névoa. O Rei quer que você leve seu grimório à oficina de André e descubra o que aconteceu.',choices:['Aceitar a missão','Recusar e enfrentar os guardas'],results:['Você aceita o chamado. Os guardas entregam o fragmento encontrado na estrada. O símbolo nele coincide com o do seu grimório. Você parte para a oficina.','Os guardas recuam após o duelo. O mensageiro deixa a ordem do Rei e o fragmento sobre a mesa. Você segue para a oficina por conta própria, levando a pedra e o grimório.']},
 {title:'Feras no quintal',body:'Você termina de cuidar da casa quando ouve rosnados no quintal. Algo pesado esbarra na cerca. Pela janela, você vê sombras se movendo perto do galinheiro.',choices:['Investigar o quintal','Esperar as feras passarem','Gritar para chamar atenção'],results:['Você segue as marcas até uma carroça quebrada. Entre as tábuas há uma pedra com o mesmo símbolo do seu grimório. Um batedor do Rei pede que você leve a pista ao ferreiro André.','Quando os rosnados cessam, uma mensageira do Rei chega à porta. Ela traz uma pedra achada perto da carroça que as feras rodeavam. O Rei pede que você leve a pista e seu grimório até André.','O grito dispersa a matilha. Uma guarda que vinha seguindo as feras chega ao quintal e pede ajuda em nome do Rei. Ela entrega a pedra que encontrou na trilha e indica a oficina de André.']},
 {title:'Água por baixo da porta',body:'Você acorda com água fria nos pés. O córrego subiu durante a madrugada. Do outro lado da cerca, alguém chama por ajuda. Um embrulho preso ao portão traz o selo do Rei.',choices:['Ajudar quem está do outro lado','Recolher o embrulho e buscar terreno alto'],results:['Você puxa a mensageira para cima do muro. Ela salvou uma pedra encontrada junto à carroça real e pede que você a leve à oficina com seu grimório.','Você abre o embrulho no alto da encosta. Dentro há uma pedra e uma ordem do Rei. Ele pede que você descubra, com o ferreiro André, por que a carroça não chegou.']},
 {title:'Fumaça na estrada',body:'Ao abrir a janela, você avista fumaça perto da estrada. Um cavalo sem cavaleiro para junto à cerca. Na sela há uma bolsa fechada com o selo do Rei.',choices:['Seguir a fumaça','Examinar a bolsa'],results:['Você encontra o mensageiro perto de uma carroça tombada. Ele entrega uma pedra marcada e pede que você leve a pista e seu grimório ao ferreiro André, a mando do Rei.','Na bolsa há uma pedra e um pedido do Rei. Leve o fragmento à oficina de André. A marca na pedra é igual à da capa do seu grimório.']}
];
const openingMotivation={"revenge":"Você quer descobrir quem atacou sua comunidade. A oficina é o primeiro lugar onde pode investigar se o ocorrido tem ligação com a névoa.","knowledge":"Você quer entender as anotações do seu mestre. Na oficina, poderá comparar os símbolos da pedra com os do grimório.","adventure":"Você prometeu completar o mapa recebido do viajante. A estrada até a oficina é a primeira rota que pode marcar nele.","refuge":"Você procura um lugar onde possa viver em segurança. Em Brumavale, poderá perguntar ao ferreiro quais estradas ainda levam a um abrigo."};
function openingScene(s){
 const o=openings[s.book.opening];
 page(s,22,'Casa · Vale da Bruma',o.title,s.world.campaign.truth+' '+o.body,o.choices.map((label,i)=>actionButton('opening',label,String(i))).join(''),stats(s)+actionButton('journal','Diário'));
}
function finishOpening(s,i){
 const b=s.book,o=openings[b.opening];
 b.openingChoice=i;
 b.done.push(0);
 b.answers[0]=ARCOS[0].choices[0].flag; // Completion marker for saves using the original chapter IDs.
 b.active=null;b.step=0;
 worldReport(s,o.title,o.results[i]+' '+openingMotivation[s.origin]);
 s.report.narrative=true;
}
function openingAction(id){
 if(state?.phase!=='map'||state.book?.active!==0||state.book.openingChoice!=null)return;
 const s=clone(state),o=openings[s.book.opening];
 if(!o||!['0','1','2'].includes(id)||!o.choices[+id])return;
 if(s.book.opening===0&&id==='1'){
  worldBattle(s,'patrulha');s.pending.openingChoice=1;
  s.report={title:'Guardas do Rei',text:'Você recusou a ordem. Os guardas bloqueiam a saída e desafiam você.',notes:[]};
 }else finishOpening(s,+id);
 worldCommit(s);
}
const merchants={1:'Posso negociar a carta {carta}. Aceito um Item de valor equivalente ou moedas.',7:'Trouxe a carta {carta}. Aceito um Item de valor equivalente ou moedas.',8:'Posso oferecer a carta {carta} em troca de uma Criatura de valor equivalente ou moedas.'};
function beginBook(s){
 const order=shuffle(s,[3,5,7]);
 s.book={opening:Math.floor(rng(s)*openings.length),order,culprit:Math.floor(rng(s)*3),variants:ARCOS.map(()=>rng(s)<.5),done:[],active:null,step:0,answers:{},wins:{},barter:{}};
}
function validBook(b){
 if(!b||!Array.isArray(b.done)||!Array.isArray(b.order)||[...b.order].sort().join()!=='3,5,7'||!Number.isInteger(b.step)||b.step<0||b.step>5)return false;
 const path={order:b.order,active:null,done:[]};
 for(const i of b.done){
  const skipped=b.answers[i]==='bypass'&&bypass[i]&&b.travel?.some(t=>t.id==='side'+i&&t.choice===2);
  if(!available(path).includes(i)||(!skipped&&!ARCOS[i].choices.some(c=>c.flag===b.answers[i])))return false;
  path.done.push(i);
 }
 return b.active===null?b.step===0:available(path).includes(b.active)&&(b.step<4||ARCOS[b.active].choices.some(c=>c.flag===b.answers[b.active]));
}
function available(b){
 const d=b.done;
 if(b.active!==null)return [];
 if(d.length<3)return [d.length];
 for(const n of b.order)if(d.includes(n)&&!d.includes(n+1))return [n+1];
 const paths=b.order.filter(n=>!d.includes(n));
 return paths.length?paths:d.length<15?[d.length]:[];
}


// One scene on the way to each destination. The opening road has two linked encounters.
const roads={
 bones:['Estrada de Brumavale','caveirinho','Uma mão na terra','Você toma a estrada para a oficina. Já é noite quando você ouve um raspar de unhas na terra. Uma mão de esqueleto acena entre as raízes. O resto do corpo parece soterrado. Quando você se abaixa, a mão aponta para uma pá enferrujada. Há um selo do Submundo sob as raízes. Você não sabe se ele mantém algo preso ou protege a estrada.',[
 ['Pegar a pá e ajudar','Você cava a noite inteira. Ao amanhecer, um esqueleto miúdo sai do buraco e protege os olhos com a mão. Ele dá duas batidas na pá, aponta para a sombra do seu grimório e pula para dentro de uma página em branco.',{time:'Amanhecer',ally:'Caveirinho',gift:'caveirinho',voice:['Caveirinho','viajante do Submundo','m','Pode me chamar de Caveirinho! O sol me faz mal. Posso viajar no seu livro? Sei dar uma Pancada de Osso que até acorda os mortos.']}],
 ['Deixar a mão e seguir pela trilha','Você contorna a cova. Durante uma hora ainda ouve os dedos batendo na pá. Mais adiante encontra uma fogueira abandonada e descansa ao calor das brasas.',{time:'Madrugada',hp:2}],
 ['Atacar a mão','Você ergue a pá e golpeia a mão. Os dedos se desfazem, mas uma farpa de osso corta seu braço. No fundo da cova restam três moedas e uma marca queimada na terra.',{time:'Noite',hp:-2,gold:3}]
 ]],
 cart:['Curva dos pinheiros',13,'Rodas na estrada','Uma carroça surge entre os pinheiros. A condutora avista você na curva e puxa as rédeas de uma vez. A roda dianteira afunda na lama. Debaixo da lona, alguma coisa bate três vezes.',[
 ['Ajudar a soltar a roda','Você usa um galho como alavanca sob a roda enquanto a condutora puxa os cavalos. A carroça sai da lama e ela oferece uma carona até a oficina de André.',{ally:'Rosa',hp:2,arrival:'Rosa deixa você à porta da oficina. A carroça quebrada da guarda está lá dentro.'}],
 ['Perguntar o que há sob a lona','Rosa levanta a lona. Um coelho de armadura está preso entre dois caixotes. Livre, ele salta para o seu grimório. Rosa indica o atalho para Brumavale.',{gift:'vig_13',arrival:'Você chega pelo atalho de Rosa. O ferreiro espera ao lado da carroça da guarda.'}],
 ['Recusar a carona e seguir a pé','Você indica um trecho firme da estrada e segue a pé. Perto do portão da vila, encontra duas moedas perdidas no barro.',{gold:2,arrival:'Você reconhece a oficina pelo som do martelo.'}]
 ],['Rosa','condutora de carroças','f','Meu nome é Rosa. Levo encomendas para Brumavale. Se me ajudar com a roda, ainda chegamos à vila antes de a oficina fechar.']],
 2:['Trilha das Presas',15,'Um laço no caminho','Ao deixar a vila, você encontra um laço de ferro atravessando a trilha. Um filhote tenta alcançar a mãe do outro lado. Uma placa promete recompensa a quem devolver a armadilha.',[
 ['Romper o laço','O lobo jovem se solta e encosta a pata no seu livro. A marca do filhote brilha na página.',{gift:'c3',arrival:'O filhote corre até a ponte e chama a matilha.'}],
 ['Levar o ferro ao posto de caça','O guarda paga pelo ferro. No verso da placa você vê o desenho de uma pata com pregos.',{gold:3,arrival:'O desenho da placa se repete na lama da ponte.'}]
 ]],
 3:['Barranco do rio',7,'A balsa sem barqueiro','Ao entrar na mata, você encontra uma balsa presa por uma corrente. Um cesto de peixes se debate no convés. O rio começou a correr para trás.',[
 ['Devolver os peixes ao rio','Os peixes nadam contra a corrente e guiam você até a nascente.',{gift:'peixes',arrival:'Na curva indicada pelo cardume, Iara espera por você.'}],
 ['Pagar a travessia','A moeda cai na caixa e a corrente se abre. A bordo você descansa enquanto observa a água recuar.',{gold:-1,hp:3,arrival:'A balsa encalha junto ao pedágio.'}]
 ]],
 4:['Raízes da nascente',5,'A última muda','Seguindo o leito do riacho, você encontra uma muda crescendo dentro de um elmo. A água escura já toca as folhas mais baixas.',[
 ['Salvar a muda','Com o elmo nas mãos, você atravessa os espinhos. O Broto Guardião finca as raízes numa página do livro.',{hp:-1,gift:'planta_broto',arrival:'A muda se inclina na direção de uma árvore ferida.'}],
 ['Desviar a água com pedras','A água muda de curso. Debaixo da última pedra, você acha a bolsa de um antigo jardineiro.',{gold:2,arrival:'O novo curso da água revela a raiz contaminada.'}]
 ]],
 5:['Subida de Silvavento',23,'Um pedido no vento','A trilha sobe acima das nuvens. Um assobio curto vem da encosta. Uma vigia está presa pelo tornozelo entre duas rochas.',[
 ['Descer com a corda','Você força a perna contra a pedra para abrir espaço. A vigia se solta e promete mostrar o caminho dos guias.',{ally:'Nym',hp:-2,arrival:'Nym conduz você até o acampamento dos elfos.'}],
 ['Sinalizar para a patrulha','Você ergue um espelho. Os Patrulheiros Élficos resgatam a vigia. Antes de partir, desenham um mapa das correntes de ar no seu livro.',{gift:'vig_23',arrival:'O mapa aponta para um marco invertido.'}]
 ],['Nym','vigia da serra','f','Sou Nym. Minha patrulha está no alto da serra. Se não conseguir descer, use o espelho para chamar ajuda!']],
 6:['Passarela de cordas','formacao','O sino rachado','Ao descer da serra, você vê uma ponte oscilando. O sino que avisa quando a passagem está livre caiu entre as tábuas. Duas caravanas avançam em sentidos opostos.',[
 ['Subir para tocar o sino','O badalo machuca sua mão, mas as caravanas param a tempo. Os viajantes lhe entregam o pagamento do pedágio.',{hp:-1,gold:4,arrival:'Com a ponte vazia, a mediadora se aproxima.'}],
 ['Guiar os animais pela margem','Você encontra um vau e conduz os animais até a outra margem. Os condutores mostram como cercar os filhotes numa formação defensiva. Você desenha a manobra no grimório.',{gift:'formacao',arrival:'As caravanas estão a salvo, mas os condutores ainda discutem.'}]
 ]],
 7:['Praia dos destroços',11,'Caixas na arrebentação','Perto do porto, a maré devolve dois caixotes. Um traz o símbolo da enfermaria. O outro tem o selo do tesouro. Você só alcança um antes da próxima onda.',[
 ['Resgatar a caixa de remédios','Há um frasco intacto sob as ataduras. A lista de entregas traz o nome do navio de Baltro.',{gift:'antidoto',arrival:'Você segue a lista de entregas até o cais.'}],
 ['Puxar a caixa do tesouro','Você tira quatro moedas do fundo falso e encontra uma ordem de inspeção do porto.',{gold:4,arrival:'A ordem aponta para o navio atracado no último píer.'}]
 ]],
 8:['Escadaria das marés',6,'A escada inundada','O caminho até o palácio desaparece sob a água. Um pequeno barco aguarda junto ao degrau mais alto. Uma corda esticada também permite atravessar a nado.',[
 ['Pagar pelo barco','Você atravessa em segurança e recebe uma tigela de caldo quente durante o trajeto.',{gold:-2,hp:4,arrival:'O barco entra pela janela do salão real.'}],
 ['Seguir pela corda','A corrente arrasta sua bolsa, mas você a recupera junto à grade da eclusa. Um redemoinho fica preso na folha molhada do grimório.',{hp:-1,gift:'redemoinho',arrival:'Você sobe pela grade e entra no salão encharcado.'}]
 ]],
 9:['Encosta do ninho','ninho','Um ovo fora do ninho','As três rotas se unem no alto da montanha. As provas no grimório começam a brilhar. Um ovo de dragão rola em direção à borda do penhasco.',[
 ['Segurar o ovo','Você cai de joelhos e segura a casca. Uma pequena garra rompe o ovo e se agarra à sua manga.',{hp:-2,gift:'dragao_bebe',arrival:'O filhote chama o guardião do ninho.'}],
 ['Estender o manto como rede','O manto amortece a queda. Ao recolher o tecido, você encontra uma escama de prata que vale três moedas.',{gold:3,arrival:'O brilho da escama atrai o guardião.'}]
 ]],
 10:['Escada das fornalhas',0,'Fumaça sob a porta','Você deixa o ninho por uma escada de pedra. Sob a última porta, a fumaça apaga a luz da sua lanterna. Há uma válvula de cobre na parede.',[
 ['Girar a válvula quente','O vapor queima seus dedos, mas a fumaça se dissipa. Você copia as runas da porta. Elas guardam as chamas de uma antiga queimada na selva.',{hp:-1,gift:'chamas_selva',arrival:'Pela abertura você vê a rua em chamas.'}],
 ['Entrar pela galeria de ventilação','O ar é frio. Você recupera o fôlego e sai do outro lado da porta.',{hp:2,arrival:'A galeria termina no bairro dos escribas.'}]
 ]],
 11:['Portão da necrópole','caveira_guerreira','O preço da passagem','Ao deixar as fornalhas, você chega a um portão sem fechadura. Uma guerreira de ossos guarda a entrada. No escudo dela, uma caveira de bronze abre a boca. Na pedra, uma inscrição pede uma moeda ou uma lembrança.',[
 ['Depositar uma moeda','O portão se abre e devolve um saquinho de cinzas. Uma serpente de fogo brilha por um instante entre os grãos.',{gold:-1,gift:'cinzas'}],
 ['Entregar uma lembrança de dor','Você recorda uma velha ferida. A lembrança se apaga e o peso nos ombros diminui.',{hp:2}]
 ]],
 12:['Galeria dos casulos','ovos','O chão respira','Sob o cemitério, o túnel se estreita. Casulos cobrem a passagem. Entre eles, um pedaço de metal vibra sempre que você aproxima a Máscara.',[
 ['Contornar o ninho','Você passa sem romper um único fio. Atrás de um casulo vazio, você encontra ovos cobertos de escamas. Uma pequena serpente espreita por uma rachadura.',{gift:'ovos',arrival:'O Rei ancestral percebe que você poupou o ninho.'}],
 ['Retirar o metal','O metal corta sua palma. É uma peça de prata da antiga fechadura.',{hp:-1,gold:3,arrival:'O som da peça atrai a guarda dos Terríveis.'}]
 ]],
 13:['Antessala da Vigília','grimorio_vivo','O último lampião','A passagem desemboca numa sala com sete cadeiras. Um lampião ainda queima. Sob a chama há uma cópia dos votos, escrita com tinta que reage ao calor.',[
 ['Aquecer a folha','As letras reaparecem. Seu grimório cria raízes sobre o papel e absorve a assinatura antes que a folha se desfaça.',{gift:'grimorio_vivo',arrival:'Com a cópia em mãos, você abre as portas do conselho.'}],
 ['Apagar a chama e descansar','Você protege o original da chama e repousa antes da última audiência.',{hp:3,arrival:'Ao despertar, você leva o documento à mesa do conselho.'}]
 ]],
 14:['Estrada de volta',22,'Uma luz na janela','Depois do conselho, o caminho de Brumavale volta a aparecer. Uma luz pisca na janela de uma casa à beira da estrada. Há um saco de cartas para entregar à vila.',[
 ['Levar as cartas','Você amarra o saco à mochila. O último envelope é para você. Dentro dele há um desenho das trilhas que seguem além do horizonte.',{gift:'novo_horizonte',arrival:'Você deixa a correspondência na taverna e segue o som do sino.'}],
 ['Dormir na varanda','Você se deita sob as estrelas. De manhã, a névoa já não cobre o vale.',{hp:3,arrival:'Você avista o telhado de casa pela primeira vez desde a partida.'}]
 ]]
};

// The route is committed before the encounter. Detours replace or follow the local road.
const detours=[
 null,
 ['Atalho do moinho','Um saco de farinha se mexe no moinho abandonado. Há pegadas ao redor do alçapão.','Levantar o alçapão','Um moleiro preso no porão agradece e divide o pão com você.',{hp:2},'Os salteadores esperavam que alguém abrisse a passagem.',{fight:'bandido_batedor'},'Contornar o moinho','Você atravessa o campo sem fazer barulho.'],
 ['Pedreira','Um lobo rosna sob uma pilha de pedras. Uma corrente vai até a mata.','Puxar a corrente','O lobo se solta. Antes de partir, ele encosta o focinho no livro.',{gift:'c3'},'A corrente aciona uma armadilha. O ferro corta sua perna.',{hp:-4},'Subir pela encosta','Você deixa os rosnados para trás. A subida custa um pouco de fôlego.',{hp:-1}],
 ['Vau das lanternas','Há uma bolsa presa a uma lanterna no meio da correnteza.','Entrar na água','A bolsa ainda guarda o pagamento de uma travessia.',{gold:3},'A corrente arrasta você contra as pedras.',{hp:-3},'Seguir a margem','Você encontra uma passagem rasa antes de anoitecer.'],
 ['Horta murada','Um cheiro doce vem de frutos cobertos de pó azul.','Provar um fruto','A polpa fresca alivia a febre da caminhada.',{hp:3},'Os esporos queimam sua garganta.',{hp:-4},'Seguir sem comer','Você deixa os galhos intactos e sai pelo portão.'],
 ['Torre caída','Uma corda balança no alto da torre. Há um alforje preso na ponta.','Escalar a torre','Você encontra o mapa de um patrulheiro.',{gift:'vig_23'},'O último degrau se desfaz sob seu peso.',{hp:-4},'Passar entre as ruínas','Você chega ao outro lado coberto de pó.'],
 ['Acampamento vazio','A sopa ainda ferve, mas as barracas estão vazias. Um galho estala.','Procurar os viajantes','Uma família escondida reparte a sopa com você.',{hp:3},'Uma rede cai sobre a trilha. Os salteadores cercam você.',{fight:'bandido_batedor'},'Apagar o fogo e seguir','Você cobre as brasas e deixa o acampamento.'],
 ['Porão do cais','A maré sobe. Uma caixa bate no casco de um barco encalhado.','Mergulhar até a caixa','Você recupera um frasco lacrado da enfermaria.',{gift:'antidoto'},'A tampa se fecha na sua mão. A caixa estava vazia.',{hp:-3},'Esperar a maré baixar','Quando a água recua, a caixa já sumiu.'],
 ['Farol apagado','Uma voz pede luz atrás de uma porta com marcas de faca.','Acender a lanterna','O faroleiro encontra a chave e paga pela ajuda.',{gold:3},'A luz revela seu rosto aos saqueadores.',{fight:'bandido_batedor'},'Descer em silêncio','A voz se cala assim que você sai.'],
 ['Fenda de basalto','Um sopro quente sai de uma fenda coberta por cascas de ovos.','Alcançar o fundo','Um filhote perdido segue o calor do seu grimório.',{gift:'dragao_bebe'},'Um jato de vapor queima seu braço.',{hp:-5},'Cobrir a fenda','Você protege os ovos com pedras e segue a subida.'],
 ['Oficina de cinzas','Um forno apagado pulsa com luz vermelha.','Abrir o forno','Entre os carvões você recupera cinzas encantadas.',{gift:'cinzas'},'Um sentinela do Submundo desperta e exige um duelo.',{fight:'submundo_capanga'},'Fechar a chaminé','A luz se apaga e você passa em silêncio.'],
 ['Cripta lateral','Alguém bate três vezes dentro de um sarcófago.','Erguer a tampa','Uma guardiã liberta oferece seu escudo ao seu Rei.',{gift:'caveira_guerreira'},'Os mortos se erguem para defender o túmulo.',{fight:'submundo_capanga'},'Responder com três batidas','Uma passagem se abre na parede e você atravessa a cripta.'],
 ['Túnel de muda','Uma pele de serpente se move perto dos seus pés.','Recolher a pele','A pele vazia conserva escamas resistentes.',{gift:'escamas'},'A serpente ainda está ali. A mordida deixa seu braço dormente.',{hp:-4},'Recuar devagar','A serpente passa sem perceber você.'],
 ['Arquivo interditado','Um selo de cera cobre uma gaveta. Há furos na madeira.','Romper o selo','A gaveta esconde o fundo de emergência da guarda.',{gold:3},'Uma agulha atravessa a cera e fere sua mão.',{hp:-4},'Preservar o selo','Você memoriza o brasão e segue até a sala do conselho.'],
 ['Ponte dos exilados','Um vulto chama por você sob a ponte. Há marcas de luta no chão.','Descer para ajudar','Um viajante ferido divide suas últimas provisões com você.',{hp:3},'O chamado era uma isca. Salteadores fecham a saída.',{fight:'bandido_batedor'},'Atravessar sem parar','Você alcança as primeiras casas antes que a ponte desapareça.']
];
function forkView(s,choices){
 const b=s.book,regional=Array.isArray(choices),n=b.active;
 const main=b.fork,side=detours[n];
 const paths=regional?choices.map(i=>['arc',String(i),ARCOS[i].place,roads[i][2]]):[
  ['path',n+':'+main+':main',main==='gate'?ARCOS[n].place:roads[main][0],main==='gate'?'Seguir até o destino':roads[main][2]],
  ['path',n+':'+main+':side',side[0],side[1].split('.')[0]+'.']
 ];
 const body=regional?'As trilhas se separam. Escolha a região que vai investigar primeiro.':
  (main==='gate'?'Você já avista o destino. Pode seguir em frente ou investigar o desvio. ':'A estrada para '+ARCOS[n].place+' se divide. '+roads[main][2]+'. ')+side[1];
 const trees=Array.from({length:38},(_,i)=>'<use href="#pine" x="'+(i%2?302-(i*19%55):12+(i*19%55))+'" y="'+(i*47%130)+'"/>').join('');
 const nodes=paths.map((p,i)=>{const x=160+(i-(paths.length-1)/2)*(paths.length===2?152:94);return '<path d="M160 142 Q160 100 '+x+' 33" stroke-dasharray="5 6" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="'+x+'" cy="33" r="17"/><text x="'+x+'" y="39" text-anchor="middle" fill="#ffe3a8" font-size="18">'+(i+1)+'</text>'}).join('');
 set(header(true)+'<main class="ad-page"><section class="trailMap"><h2>Escolha seu caminho</h2>'+stats(s)+'<svg aria-hidden="true" viewBox="0 0 320 158" fill="currentColor"><defs><path id="pine" d="M0 0l-6 12h3l-6 8h7v5h4v-5h7l-6-8h3z"/></defs>'+trees+nodes+'<path d="M160 123l12 15-12 15-12-15z"/></svg><p data-narrate>'+esc(body)+'</p>'+paths.map(([a,id,label,hint],i)=>actionButton(a,(i+1)+' · '+label,id,false,hint)).join('')+actionButton('journal','Diário')+'</section></main>');
}
function pickPath(token){
 if(state?.phase!=='map'||!state.book?.fork||!validBook(state.book))return;
 const s=clone(state),b=s.book,n=b.active,key=n+':'+b.fork+':';
 if(token!==key+'side'&&token!==key+'main')return;
 b.road=token===key+'side'?'side'+n:b.fork==='gate'?null:b.fork;
 delete b.fork;
 worldCommit(s);
}
// Bypassing a regional audience preserves the evidence, but closes the local quest.
const bypass={
 4:['Arrancar a runa e deixar o pomar','Você puxa a runa de ferro pelo lado de fora do muro. Os espinhos rasgam sua mão. Sem tratamento, a doença avança pelo pomar.','O pomar foi abandonado. A doença chegou às primeiras casas.',{hp:-3}],
 6:['Retirar o pingente e evitar a ponte','O sino está no acampamento. Você retira o Pingente Rúnico e foge pela ravina. As caravanas continuam em conflito.','Sem acordo na ponte, as caravanas passaram o inverno separadas.',{hp:-2}],
 8:['Escalar o farol e evitar a corte','Do alto, você alcança a comporta e solta o Diário dos Deuses. A corrente arrasta você contra o cais. Ninguém abriu os canais.','A corte não recebeu seu aviso. Os recifes perderam outra faixa de água.',{hp:-4}]
};
function detourData(s){
 const b=s.book,id=b.road,[place,body,act,good,benefit,bad,loss,leave,safe,cost={}]=detours[b.active];
 const options=[[act,good,benefit],[leave,safe,cost]],skip=bypass[b.active];
 if(skip)options.push([skip[0],skip[1],{...skip[3],skip:true}]);
 const clue=({4:' Uma runa de ferro se projeta entre as raízes do muro.',6:' O sino da ponte está junto à fogueira. Um pingente brilha lá dentro.',8:' Uma escada externa leva à comporta onde uma página do Diário ficou presa.'})[b.active]||'';
 return {id,place,art:ARCOS[b.active].art,title:place,body:body+clue,time:b.travel.at(-1)?.time||'Noite',options,danger:[bad,loss]};
}
function routeTo(s,n){
 const b=s.book;b.active=n;b.step=3;
 if(!n)return;
 b.fork=n===1?'bones':String(n);
 b.road=null;
 b.travel??=[];
}
// Keep the companion actually rescued in pre-Caveirinho saves.
function rescued(s){
 const x=s.book.travel?.find(t=>t.id==='bones');
 if(x?.choice!==0||x.hostile)return null;
 const id=x.gift||'vig_9',who=id==='vig_9'?'Ossírio':name(id);
 return {id,who,ready:allies(s).includes(who)&&s.deck[id]>0};
}
function roadData(s){
 if(s.book.road.startsWith('side'))return detourData(s);
 const b=s.book,id=b.road,[place,art,title,scene,choices,speaker]=roads[id];
 let body=scene,options=choices.slice(),time=b.travel.at(-1)?.time||'Noite';
 const companion=rescued(s);
 if(id==='cart'){
  const k=b.travel.at(-1).choice;
  body=b.travel.at(-1).hostile?'Depois do duelo, você deixa a cova para trás e segue o barulho das rodas. '+body:[ 'Já é dia. Você segue pela floresta com o grimório fechado para proteger '+companion?.who+' do sol. ', 'Ainda está escuro. Você se orienta pelo som dos cavalos. ', 'É noite. Você improvisa uma faixa para o braço e segue pela mata. '][k]+body+[' Duas batidas vêm de dentro do livro. Rosa olha para a capa.',' Rosa ergue a lanterna para enxergar seu rosto.',' Rosa vê o sangue na sua manga e se afasta um passo.'][k];
  if(companion?.ready)options.push(['Pedir a '+companion.who+' que examine a carroça',companion.who+' bate no assoalho da carroça. Uma tábua soa oca. Rosa a levanta e encontra o recibo da oficina e uma bolsa de moedas.',{gold:4,ally:'Rosa',arrival:'O recibo leva vocês direto à oficina de André.'}]);
 }
 if(id==='11'&&companion?.ready)options.push(['Chamar '+companion.who+' pelo grimório',companion.who+' bate duas vezes no escudo. A sentinela responde no mesmo ritmo. É a senha dos viajantes do Submundo. Ela abre o portão e promete defender seu grupo.',{hp:4,gift:'caveira_guerreira',arrival:'A Caveira Guerreira conduz você até as velas do ritual.'}]);
 // These choices ask for help from a card the player has equipped.
 const aids={
  2:['c3','Deixar o lobo farejar a armadilha','O lobo encontra a trava sob as folhas. Você solta o filhote e recolhe o ferro para a guarda.',{gold:2,arrival:'A matilha acompanha vocês até a ponte.'}],
  3:['peixes','Pedir ao cardume que encontre a passagem','Os peixes contornam as pedras. Você segue o rastro de bolhas até um vau seguro.',{hp:1,arrival:'Na outra margem, Iara observa o cardume.'}],
  4:['planta_broto','Firmar o barranco com raízes','O broto segura a terra enquanto você tira a muda da água. Ela floresce no alto da margem.',{gift:'flor_renascer',arrival:'As flores apontam para a árvore ferida.'}],
  6:['formacao','Organizar as caravanas em formação defensiva','Você põe os animais maiores nas laterais. Os filhotes atravessam em segurança e os condutores pagam pela escolta.',{gold:2}],
  8:['vig_11','Pedir ao guarda que lance o arpão','Nadir prende a corda no corrimão com o arpão. Você atravessa por cima da correnteza.',{hp:1,arrival:'Nadir abre as portas do palácio.'}],
  9:['dragao_ventos','Amortecer a queda com uma rajada','O vento levanta o ovo e o devolve ao ninho. A casca se abre sobre a palha.',{gift:'dragao_bebe'}],
  10:['vento_gelido','Esfriar a válvula com uma rajada gelada','O cobre esfria. Você fecha a válvula e guia os moradores para fora da fumaça.',{hp:1}],
  12:['caveira_guerreira','Passar sob a proteção do escudo','A Caveira Guerreira protege os casulos com o escudo enquanto você recolhe a peça de prata.',{gold:2,arrival:'O Rei viu como vocês protegeram as crias.'}]
 };
 const aid=aids[id];
 if(aid&&s.deck[aid[0]]>0)options.push([aid[1]+' · '+name(aid[0]),aid[2],aid[3]]);
 return {id,place,art,title,body,options,speaker,time};
}
function travelScene(s){
 const r=roadData(s);
 const btn=r.options.map(([label,,fx],i)=>actionButton('road',label,r.id+':'+i,(fx.gold||0)+s.gold<0,fx.gold<0?'Custa '+(-fx.gold)+' moeda(s)':'')).join('');
 const companion=rescued(s);
 const help=['cart','11'].includes(r.id)&&companion&&allies(s).includes(companion.who)&&!companion.ready?'<p>Equipe '+esc(companion.who)+' no deck para pedir ajuda.</p>':'';
 const tip=(r.speaker?roadVoice(r.speaker):'')+(s.kingHp<=5?'<p class="trailRisk">Seu Rei está ferido. Se a vida chegar a zero, a jornada termina.</p>':'');
 page(s,r.art,'Dia '+s.world.day+' · '+r.time+' · '+r.place,r.title,r.body,btn,tip+help+stats(s)+actionButton('journal','Diário'),'Na estrada');
}
function roadVoice([who,role,gender,line]){
 return '<div class="speaker"><strong>'+esc(who)+' · '+esc(role)+'</strong><p data-narrate data-person="'+esc(who)+'" data-role="'+esc(role)+'" data-gender="'+gender+'">'+esc(line)+'</p></div>';
}
function travelAction(token){
 if(state?.phase!=='map'||!state.book?.road||!validBook(state.book))return;
 const s=clone(state),b=s.book,r=roadData(s),k=r.options.findIndex((_,i)=>token===r.id+':'+i);
 if(k<0||b.travel.some(x=>x.id===r.id))return;
 let [label,result,fx]=r.options[k];
 const notes=[];
 const hazards={
  'cart:0':['A roda escapa da lama e prende seu braço. Rosa consegue soltar você, mas a carroça já não pode seguir.',{hp:-3}],
  '2:0':['Um segundo laço se fecha no seu pulso. O filhote foge enquanto você se solta.',{hp:-3}],
  '5:0':['A corda arrebenta. A patrulha puxa vocês pela borda, mas a queda machuca sua perna.',{hp:-4}],
  '7:1':['O selo era falso. Salteadores esperavam que alguém puxasse o baú até a areia.',{fight:'bandido_batedor'}],
  '9:0':['A casca já estava quebrada. Você segura o ovo, mas o filhote foge e as garras rasgam sua manga.',{hp:-3}],
  '10:1':['A galeria termina numa grade. A fumaça alcança você antes que consiga voltar.',{hp:-4}],
  '12:1':['O metal solta uma nuvem de esporos. Você larga a peça e corre para o ar livre.',{hp:-4}],
  '14:1':['Passos na varanda interrompem seu sono. Alguém cortou a bolsa e levou as moedas que conseguiu pegar.',{gold:-Math.min(3,s.gold),hp:-1}]
 };
 if(hazards[token]&&rng(s)<.35)[result,fx]=hazards[token];
 if(r.danger&&k===0&&rng(s)<.5)[result,fx]=r.danger;
 if(r.id==='bones'&&k===0&&rng(s)<.4){
  result='Ao retirar a última pedra, você vê um selo quebrado. A caveira arranca a pá da sua mão e grita. “Sou o Caveirinho! Eu estava de guarda! Você abriu a passagem dos mortos. Agora vai ter de me enfrentar!”';
  fx={fight:'submundo_capanga',enemy:'Caveirinho',time:'Madrugada'};
 }
 if(s.gold+(fx.gold||0)<0)return;
 const hp=Math.max(-s.kingHp,Math.min(s.kingMax-s.kingHp,fx.hp||0));
 if(hp){s.kingHp+=hp;notes.push((hp>0?'+':'')+hp+' de vida')}
 if(fx.gold){s.gold+=fx.gold;notes.push((fx.gold>0?'+':'')+fx.gold+' moedas')}
 if(fx.ally&&!allies(s).includes(fx.ally)){b.allies=[...allies(s),fx.ally];notes.push('Novo aliado · '+fx.ally)}
 const gained=s.kingHp>0&&fx.gift;
 if(s.kingHp&&fx.gift)notes.push(reward(s,fx.gift));
 const time=fx.time||(r.id==='cart'?'Dia':r.id==='14'?'Manhã':r.time==='Dia'?'Entardecer':r.time==='Entardecer'?'Noite':'Dia');
 if(time==='Amanhecer'||time==='Manhã'||time==='Dia'&&['Noite','Madrugada'].includes(r.time))s.world.day++;
 b.travel.push({id:r.id,hostile:!!fx.fight,gift:fx.gift,person:fx.enemy?[fx.enemy,'sentinela do Submundo']:(fx.voice||r.speaker)?.slice(0,2),choice:k,title:r.title,label,result,time,notes,arrival:fx.arrival||''});
 b.road=null;
 if(fx.skip&&s.kingHp){
  b.answers[b.active]='bypass';b.done.push(b.active);b.active=null;b.step=0;
 }
 if(!r.danger)b.fork=r.id==='bones'?'cart':'gate';
 worldReport(s,r.title,result,notes);
 Object.assign(s.report,{narrative:true,gift:gained?fx.gift:null,voice:fx.voice,time,road:true});
 if(!s.kingHp){
  s.phase='lost';s.report.text+=' Seu Rei não resistiu aos ferimentos. A jornada termina aqui.';
 }else if(fx.fight){
  worldBattle(s,fx.fight);
  s.pending.roadFight=r.id;
  if(fx.enemy)s.pending.storyEnemy=fx.enemy;
 }
 worldCommit(s);
}

function linear(s){
 const b=s.book;
 if(!b){const copy=clone(s);beginBook(copy);if(persist(copy))draw();return}
 if(b.fork)return forkView(s);
 if(b.road)return travelScene(s);
 if(b.active===0&&openings[b.opening]&&b.step<4)return openingScene(s);
 if(b.active!==null)return scene(s);
 const paths=available(b);
 if(!paths.length)return set(header()+'<main class="ad-page"><div class="ad-report"><h2>O fim da jornada</h2>'+actionButton('journal','Diário')+legacy(s)+actionButton('abandonAdventure','Iniciar nova história')+'</div></main>');
 if(paths.length>1)return forkView(s,paths);
 // Render the persisted encounter through the same dispatcher used when returning from the journal.
 const copy=clone(s);routeTo(copy,paths[0]);if(persist(copy))return linear(copy);
}
function page(s,art,place,title,body,buttons,extra='',section=''){
 set(header()+'<main class="chronicle'+(section?' passage':'')+'" style="--scene:url('+(typeof art==='number'?'story/'+art+'.jpg':'ilustracoes/'+art+'.webp')+')"><aside><small>'+(section||'Capítulo '+Math.min(15,s.book.done.length+1)+' de 15')+'</small><h2>'+esc(place)+'</h2></aside><article><small>A Mestre da Mesa</small><h1>'+esc(title)+'</h1><p data-narrate>'+esc(body)+'</p>'+extra+'<div class="decisions">'+buttons+'</div></article></main>');
}

function personal(s){
 const c=s.world.campaign;
 if(c.status==='complete'&&c.resolution!=='epilogue')return goalEnding(c,false);
 if(c.origin!=='revenge')return goalEnding(c,false);
 return c.incident==='missing'?'Na lista de evacuados você encontra o nome de quem procurava. Ao anoitecer, vocês se reencontram no cais.':c.incident==='theft'?'No fundo do cofre de provas, você recupera '+c.object+'. O recibo identifica quem pagou pelo roubo.':'A ordem de fechar os portões custou a vida de quem você amava. Dara leva a prova ao conselho. Pela primeira vez, o nome de '+c.relative+' é lido em praça pública.';
}
function legacy(s){
 const b=s.book;
 return '<p data-narrate>'+esc(personal(s))+'</p>'+b.done.map(i=>'<p><b>'+esc(ARCOS[i].place)+'</b> · <span data-narrate>'+esc(b.answers[i]==='bypass'?bypass[i][2]:i===0&&openings[b.opening]&&b.openingChoice!=null?openings[b.opening].results[b.openingChoice]:DESFECHOS[b.answers[i]]||ARCOS[i].closing)+'</span></p>').join('')+'<h3>Cartas obtidas</h3><p>'+esc(s.rewards.filter(r=>!r.converted).map(r=>name(r.id)).join(' · ')||'Nenhuma')+'</p>';
}


// Speaker, role, voice, scene, testimony, finding, accepted payment, trade, duel.
const stops=[
['Leônidas','seu vizinho','m','Leônidas bate à sua porta com uma pedra marcada e um bilhete da guarda. A marca é a mesma do seu grimório, o livro que guarda suas cartas.','Sou Leônidas, seu vizinho da outra margem. A estrada sumiu na névoa. Leve a pedra e o livro à oficina de Brumavale. Vou com você. Duas famílias precisam de abrigo. Posso dar a elas a chave da sua casa?','A marca da pedra também aparece no meu livro.','item',22],
['André','ferreiro de Brumavale','m','Na oficina, André encosta a pedra na capa do livro. A trava de uma carroça se abre. Há farinha no eixo partido. A carga alimentaria a vila.','Sou André, o ferreiro. O carroceiro levou parte da farinha para um abrigo. O resto ficou na estrada. Podemos repartir o pão de hoje ou mandar consertar a carroça. As marcas de lobo seguem até o bosque.','A pedra abre as travas da antiga Vigília. Há outra na ponte do bosque.','item',8],
['Rei Lobisomem','protetor da ponte','m','Um lobo agoniza num laço. Você o solta. Há marcas de prego nas pegadas e uma bota de ferro escondida junto à ponte.','Sou o Rei Lobisomem. Um caçador imitou nossas patas para nos culpar. Ajude a retirar os laços ou leve a prova à guarda. A pedra da ponte vai revelar as três rotas da Vigília.','As pegadas eram falsas. Preciso reunir as provas das três regiões.','Fera',13,'fenrir'],
['Iara','guardiã das águas','f','A trilha leva de volta ao mesmo riacho. A cada cobrança do barqueiro, a água recua e os poços da aldeia secam.','Sou Iara. Assinei um acordo para proteger o rio, mas o barqueiro o transformou em pedágio. Podemos desfazer o trato ou abrir o antigo canal. A corrente nasce junto à árvore doente.','O pedágio inverteu o curso da água. A nascente leva à raiz doente.','Mágica',7],
['Morghélia','curandeira dos fungos','f','Na nascente, você remove o musgo. Uma runa de ferro atravessa a raiz. Os fungos formam uma barreira ao redor da ferida.','Sou Morghélia. Meus fungos impedem que a podridão se espalhe. Posso tentar um enxerto ou cercar a área. Guarde a runa de ferro. Ela foi arrancada de uma passagem.','Recuperei a runa de ferro da raiz.','Planta Viva',2,'flores_guarda'],
['Eryndor','guia da serra','m','Um marco invertido prende o vento e mantém os viajantes no fundo de uma gruta. Na entrada há uma túnica com símbolos costurados no forro.','Sou Eryndor. Guio as expedições. Pode virar o marco comigo ou levar as famílias pela trilha longa? As Runas dos Elementos estão nessa túnica. Leve-as até a ponte das caravanas.','Recuperei as Runas dos Elementos.','Guerreiro',23,'elfos_batedor'],
['Mirela','mediadora das caravanas','f','Dois grupos bloqueiam a ponte. As ordens de ataque se encaixam como metades da mesma folha. O responsável cobrou escolta dos dois lados.','Sou Mirela. Evito brigas nesta ponte. Encontrei o Pingente Rúnico dentro do sino. Fique com ele e decida se as caravanas viajam juntas ou em horários diferentes.','O Pingente Rúnico traz a lista dos guardiões da Vigília.','Pessoa Animal',1,'bandido_batedor'],
['Baltro','capitão do navio','m','Você encontra remédios sob o casco de um navio. Uma caixa está marcada para revenda. As demais trazem o endereço de uma aldeia dos recifes.','Sou Baltro, capitão deste barco. A corte proibiu entregas à aldeia. Devolvo a caixa que separei para vender se me deixar levar as outras. Ou entregue meu registro à guarda e me denuncie.','O bloqueio dos canais impediu a chegada dos remédios.','item',11,'mares_guarda'],
['Maressa','rainha dos Mares','f','O palácio está alagado e os recifes secam. Você encontra uma página do Diário dos Deuses presa na comporta. Ela descreve o desvio de seis correntes.','Sou Maressa. Cabe a mim repartir a água. Podemos alternar os horários ou reservar uma passagem para os recifes. Leve o Diário. Só a luz dos dragões revela a página apagada.','Recuperei o Diário dos Deuses na comporta.','criatura',6,'elite_maressa'],
['Aureon','guardião do ninho','m','Você reúne o Diário, o Pingente e as Runas sob a luz do ninho. Uma ata apagada reaparece. A névoa nasceu quando abriram as passagens sem todos os guardiões presentes.','Sou Aureon. Guardo as memórias dos dragões. Escolha o destino dessa prova. Depois, desça às fornalhas. Os registros originais estão lá.','A abertura das seis passagens ocorreu sem o consentimento de todos.','Dragão',10,'elite_dragoes'],
['Vespera','princesa do Submundo','f','Na rua em chamas, você recebe as Escritas do Submundo. Alguém raspou os nomes dos que protestaram contra a abertura das passagens.','Sou Vespera. Preciso retirar todos daqui. Você protege os escribas ou abre o aqueduto para as famílias? A resposta sobre os votos está na necrópole.','Os nomes de quem protestou foram apagados.','Guerreiro',0,'submundo_acolito'],
['Ossírio','guardião das lembranças','m','Sete mortos repetem as mesmas palavras. Os horários provam que três deles nem estavam presentes na votação. Sob a cera você encontra a Máscara do Rei.','Sou Ossírio. Alguém copiou um depoimento para os outros seis. Posso separar as vozes ou encerrar o ritual. A Máscara que autenticava os votos abre a galeria sob o cemitério.','Os votos foram falsificados. Recuperei a Máscara do Rei.','Mágica',9,'boss_submundo'],
['Rei ancestral','soberano dos Terríveis','m','A Máscara encaixa na fechadura de pedra. Duas galerias se iluminam. Uma aceita uma delegação. Na outra só cabe uma pessoa.','Sou o Rei dos Terríveis. Guardo a passagem para o conselho. Se pedir uma testemunha, enviarei minha guarda com você. Se for sozinho, não poderá falar em nosso nome.','Cheguei à entrada da câmara da Vigília.','Fera',15],
['Dara','capitã da guarda','f','Na mesa do conselho, você alinha os documentos e retira a cera das assinaturas. Sob as rasuras aparece o nome de quem falsificou os votos.','Sou Dara, a capitã que enviou o bilhete. Nossa prova impediu uma nova abertura. Agora precisamos decidir quem pode usar as chaves.','Identifiquei a pessoa responsável pela fraude.','criatura',12,'deus_uivar'],
['Lia','moradora de Brumavale','f','O sino de Brumavale finalmente soa onde deveria. No balcão da taverna, uma carta de cada região espera por você.','Sou Lia. Toco o sino para guiar os viajantes. Você vai ficar para nos ensinar a ler os mapas ou vai sair em busca de novas estradas?','Voltei a Brumavale e recebi notícias dos aliados.',null,null]
];
// Each choice draws only from cards represented by its outcome.
const prizes=[
 [['vig_22'],['novo_horizonte']],
 [['vig_8','troca_suprimentos'],['farejar_ferramentas','troca_suprimentos']],
 [['c3','chamado_matilha'],['formacao','vig_14']],
 [['peixes','grande_riacho'],['vig_6','redemoinho']],
 [['flor_renascer','vig_21'],['raiz_prisao','antidoto']],
 [['vig_4','vig_23'],['vig_10','vig_23']],
 [['formacao','vig_18'],['vig_13','troca_estrategica']],
 [['antidoto','troca_suprimentos'],['vig_11','vig_6']],
 [['vig_6','peixes'],['vig_7','grande_riacho']],
 [['dragao_ventos'],['ninho','dragao_bebe'],['dragao_montanha','dragao_arcano']],
 [['caveira_guerreira','caveirinho'],['caveirinho','reserva_energetica']],
 [['vig_9','caveirinho'],['cinzas','caveira_guerreira']],
 [['ovos','coral'],['escamas','deserto']],
 [['formacao','vig_18'],['raiz_prisao','vig_22'],['vig_23','vig_14']],
 [['conhecimento_selva','grimorio_vivo'],['novo_horizonte','vig_10']]
];
const memories=[
 ['A casa acolhe os vizinhos.','A primeira trilha fica marcada.'],
 ['O pão volta à mesa da vila.','A carroça volta a abastecer a praça.'],
 ['A matilha volta a correr livre.','Os guardas aprendem a proteger a ponte.'],
 ['A água volta a correr pelo antigo leito.','A nascente fica livre da cobrança.'],
 ['A primeira flor se abre sobre o enxerto.','As raízes contêm o veneno.'],
 ['Os vigias voltam a ler os sinais do vento.','Os últimos viajantes chegam ao posto.'],
 ['Os guardas ensaiam a nova escolta.','As caravanas se revezam na passagem.'],
 ['Os remédios chegam ao cais.','A guarda confere os carregamentos.'],
 ['Os pilotos aprendem o ritmo das marés.','A água volta a cobrir o recife.'],
 ['As asas dos mensageiros escurecem o vale.','O ninho protege o segredo.','Um dragão vigia a pedra selada.'],
 ['Uma escolta de ossos protege os escribas.','Os últimos fugitivos recuperam o fôlego.'],
 ['Cada voz volta a ter um dono.','A guarda dos mortos recolhe as cinzas.'],
 ['O mensageiro deixa uma escama junto ao ninho.','O chão seco está coberto de escamas.'],
 ['A primeira ronda reúne todos os povos.','As raízes cobrem a última passagem.','As patrulhas dividem a vigília.'],
 ['Lia anota a primeira lição.','Você desenha a próxima trilha.']
];

const effects=[
 [[0,0,1],[0,3,0]],[[2,-1,1],[-1,3,0]], [[-2,0,1],[0,4,-1]], [[-2,2,0],[1,-1,1]], [[2,-2,1],[-1,3,-1]], [[-2,2,1],[1,-1,0]], [[-1,1,1],[2,0,0]], [[0,3,1],[1,2,-1]], [[1,-2,1],[-1,3,0]], [[-2,0,1],[0,3,0],[2,-1,-1]], [[-2,2,1],[2,-1,0]], [[-2,2,1],[1,1,-1]], [[-1,-2,1],[-2,3,0]], [[-2,0,1],[0,2,-1],[1,-1,0]], [[1,0,1],[0,2,0]]
];
const goalText={revenge:'Descobrir quem foi responsável pelo ataque',knowledge:'Descobrir a origem do grimório',adventure:'Desenhar o mapa das passagens perdidas',refuge:'Encontrar um lar protegido da névoa'};
function goal(s){if(openings[s.book.opening]&&!s.book.done.includes(0))return 'Descobrir o que aconteceu perto de casa';if(s.book.done.length===15)return 'Jornada concluída';return goalText[s.origin]+' · '+(s.book.done.length<3?'Siga a marca da pedra':s.book.done.length<9?'Reúna as provas das três regiões':s.book.done.length<13?'Descubra quem falsificou os votos':'Decida o futuro das passagens')}
function allies(s){return s.book.allies||[]}
function stats(s){return '<div class="routeStats">♥ '+s.kingHp+'/'+s.kingMax+'　 ◈ '+s.gold+' moedas　 ✦ '+allies(s).length+' aliados</div>'}
function visual(id,caption=''){return '<div class="storyTile">'+cardHTML(CARDS[id],null,undefined,CardFinishes.preferred(D,id))+'<strong>'+esc(name(id))+'</strong><small>'+esc(caption)+'</small></div>'}
function journal(s){
 const b=s.book,seen=[...b.done,...(b.active===null||b.road||b.fork?[]:[b.active])];
 set(header()+'<main class="ad-page"><div class="ad-report memories">'+actionButton('worldBack','Voltar')+stats(s)+'<h2>Meu diário</h2><h3>Objetivo</h3><p>'+esc(goal(s))+'</p><p data-narrate>'+esc(s.world.campaign.truth)+'</p><h3>Aliados</h3><p>Ter pelo menos um aliado reduz em 1 a perda de vida nas decisões.</p><p>'+esc(allies(s).join(' · ')||'Ainda sem aliados')+'</p>'+(b.travel?.length?'<h3>Memórias da estrada</h3>'+[...b.travel].reverse().map(x=>'<p><b>'+esc(x.title+' · '+x.time)+'</b><br>'+esc(x.label)+'<br>'+esc(x.result||'')+'<br>'+(x.person?esc(x.person.join(' · '))+'<br>':'')+esc(x.notes.join(' · '))+'</p>').join(''):'')+seen.reverse().map(n=>{
 if(n===0&&openings[b.opening]){const o=openings[b.opening];return '<h3>'+esc(o.title)+'</h3><p data-narrate>'+esc(b.openingChoice!=null?o.results[b.openingChoice]:o.body)+'</p>';}
 if(b.answers[n]==='bypass')return '<h3>'+esc(detours[n][0])+'</h3><p data-narrate>'+esc(bypass[n][2])+'</p>';
 const row=stops[n],c=ARCOS[n].choices.find(x=>x.flag===b.answers[n]);
 return '<h3>'+esc(row[0]+' · '+row[1])+'</h3><p data-narrate>'+esc(row[5])+'</p>'+(c?'<p>'+esc(c.label)+' · '+esc(b.changes?.[n]||'Decisão registrada')+'</p>':'')+(b.wins[n]?'<p>Duelo vencido</p>':'')+(b.barter[n]==='buy'?'<p>Compra · −'+(b.barterCost?.[n]??3)+' moedas</p>':b.barter[n]?'<p>Troca realizada</p>':'');
 }).join('')+actionButton('abandonAdventure','Recomeçar história')+'</div></main>');
}
function qualifies(card,req){
 if(!card||!req||isBasicEnergy(card.id)||card.type==='king')return false;
 if(req==='item')return card.type==='item';
 if(req==='criatura')return card.type==='creature';
 return card.type==='creature'&&card.classifications.includes(req);
}
function swap(s,id,item){
 const n=s.book.active;
 if(!s.deck[id]||!qualifies(CARDS[id],stops[n][6])||id===item||(s.deck[item]||0)>=4||value(id)<value(item))return;
 const next=clone(s);
 forgetRecoveryCard(next,id);
 for(const pile of [next.deck,next.inventory])if(!--pile[id])delete pile[id];
 reward(next,item);next.deck[item]=(next.deck[item]||0)+1;
 if(!deckErrors(next).length)return next;
}
function validOffers(s){const row=stops[s.book.active];return row[6]?Object.keys(s.deck).filter(k=>swap(s,k,'vig_'+row[7])):[]}
function deal(s,n,k){
 const [hp,coins,bond]=effects[n][k],friend=stops[n][0],crew=allies(s),exit=bond<0?crew.at(-1):null;
 const life=Math.max(1-s.kingHp,Math.min(s.kingMax-s.kingHp,hp+(hp<0&&crew.length?1:0)));
 const pool=prizes[n][k];
 const rollState={rng:(s.rng^Math.imul(n+1,2654435761)^Math.imul(k+1,1597334677))>>>0};
 const id=rng(rollState)<.55?selectRarityReward(pool,()=>rng(rollState)):null,full=false,delta=coins;
 const messages=[life?'♥ '+(life>0?'+':'')+life:'',delta?'◈ '+(delta>0?'+':'')+delta:'',bond>0?'Aliado · '+friend:exit?'Perde aliado · '+exit:'',!id?'':'Ganha '+name(id)];
 return {id,life,delta,bond,exit,friend,full,ok:s.gold+delta>=0&&s.kingHp+life>0,summary:messages.filter(Boolean).join('  ·  ')};
}

function scene(s){
 const b=s.book,n=b.active,a=ARCOS[n],r=stops[n].slice(),v=CONSPIRADORES[b.culprit];
 const last=b.travel?.at(-1);
 if(last?.id==='side'+n)r[3]='Você deixa o desvio e chega a '+a.place+'. '+r[3];
 else if(last?.id===(n===1?'cart':String(n)))r[3]=(last.arrival?last.arrival+' ':'')+r[3];
 
 if(n===11&&rescued(s)?.id==='vig_9'){
 const choice=b.travel.find(x=>x.id==='bones').choice;
 r[4]=(choice===0?'':'Sou Ossírio, o esqueleto da estrada. ')+['Você cavou a noite inteira para me libertar. Agora é minha vez de ajudar. ','Você passou pela minha mão na estrada. Levei três noites para sair dali sozinho. ','Reconheço essa pá. Demorei a juntar os dedos que você quebrou. '][choice]+r[4].replace('Sou Ossírio. ','');
 }
 if(b.step>=4)return page(s,a.art,a.place,a.title,a.choices.find(x=>x.flag===b.answers[n]).result,actionButton('finishOld','Continuar',String(n)));
 if(n===11&&rescued(s)?.id==='caveirinho'&&allies(s).includes('Caveirinho'))r[3]='Caveirinho assobia de dentro do livro. O guardião das velas se vira ao ouvir o sinal. '+r[3];
 const mark=[1,6,11].includes(n)?v.trace:n===13?v.name+' — '+v.motive:n===14?personal(s):'';
 let options=a.choices.map((c,k)=>actionButton('commit',c.label,n+':'+k,!deal(s,n,k).ok)).join('');
 if(r[8]&&!b.wins[n])options+=actionButton('challenge','Duelo · '+enemyById(r[8]).enemy,String(n),false,'Derrota encerra a jornada.');
 if(merchants[n]&&r[6]&&!b.barter[n]){
  r[4]+=' '+merchants[n].replace('{carta}',name('vig_'+r[7]));
  if(validOffers(s).length)options+=actionButton('shop','Trocar '+r[6]+' por '+name('vig_'+r[7]),String(n));
  if(s.gold>=price('vig_'+r[7]))options+=actionButton('store','Comprar '+name('vig_'+r[7])+' · '+price('vig_'+r[7])+' moedas',String(n));
 }
 if(n===4&&s.deck.antidoto&&!b.treated){
  r[4]+=' Tem um Antídoto? Se você me der o frasco, posso tratar as raízes.';
  options+=actionButton('remedy','Oferecer Antídoto',String(n));
 }
 const extra='<div class="speaker"><strong>'+esc(r[0]+' · '+r[1])+'</strong><p data-narrate data-gender="'+r[2]+'" data-person="'+esc(r[0])+'" data-role="'+esc(r[1])+'">'+esc(r[4])+'</p></div>'+(mark?'<blockquote data-narrate>'+esc(mark)+'</blockquote>':'')+stats(s)+'<div class="aim">'+esc(goal(s))+'</div>'+actionButton('journal','Diário');
 page(s,a.art,a.place,a.title,r[3],options,extra);
}
function settle(s,n,k){
 const b=s.book,c=ARCOS[n].choices[k],effect=deal(s,n,k);
 if(!effect.ok||b.answers[n])return;
 b.answers[n]=c.flag;s.flags[c.flag]=true;s.kingHp+=effect.life;s.gold+=effect.delta;
 b.allies=allies(s).slice();if(effect.bond>0&&!b.allies.includes(effect.friend))b.allies.push(effect.friend);else if(effect.exit)b.allies.pop();
 (b.changes??={})[n]=effect.summary;
 if(effect.id&&!effect.full)reward(s,effect.id);
 b.done.push(n);b.active=null;b.step=0;
 const royal=({4:'vig_20',5:'elf_king',8:'vig_19',11:'vig_0'})[n];
 let royalNote='';
 if(royal&&!(D.royalEarned||{})[royal]&&!(s.royalRewards||[]).includes(royal)){(s.royalRewards??=[]).push(royal);finishReward(s,royal);royalNote='Carta de Rei conquistada · '+name(royal)+' · disponível na coleção para próximas jornadas.';}
 const memory=memories[n][k]+(effect.id?' Seu grimório guarda essa lembrança na carta '+name(effect.id)+'.':'');
 worldReport(s,'Escolha confirmada',c.result+' '+memory,[effect.summary,...(royalNote?[royalNote]:[])].filter(Boolean));
 s.report.narrative=true;s.report.gift=effect.full?null:effect.id;if(royalNote)s.report.royalGift=royal;
 if(n===14&&s.world.campaign.status!=='complete'){s.world.campaign.status='complete';s.world.campaign.resolution='epilogue'}
 worldCommit(s);
}
function encounter(cmd,token){
 if(state?.phase!=='map'||!state.book||!validBook(state.book))return;
 const s=clone(state),b=s.book,n=b.active;
 if(cmd==='arc'&&n===null&&available(b).includes(+token)){routeTo(s,+token);return worldCommit(s)}
 if(n===null||b.road||b.fork||n===0&&openings[b.opening]&&b.step<4)return;
 const [key,k]=token.split(':');if(key!==String(n))return;
 const r=stops[n],a=ARCOS[n],item='vig_'+r[7],back=actionButton('worldBack','Voltar sem alterar');
 if(b.step>=4){if(cmd!=='finishOld')return;b.done.push(n);b.active=null;b.step=0;return worldCommit(s)}
 if(cmd==='commit'){
  if(!/^\d+$/.test(k)||!a.choices[k])return;
  const d=deal(s,n,+k);if(!d.ok)return;
  return settle(s,n,+k);
 }
 if(cmd==='challenge'&&r[8]&&!b.wins[n]){
  worldBattle(s,r[8],['Boss','Master'].includes(enemyById(r[8]).role)||n===13||n===2);s.pending.chapter=n;return worldCommit(s);
 }
 if((cmd==='remedy'||cmd==='useRemedy')&&n===4&&s.deck.antidoto&&!b.treated){
  if(cmd==='remedy')return showOffer(s,'Tratar as raízes','Entregue o Antídoto. Receba uma Energia da Floresta e recupere até 3 de vida.',visual('antidoto','Entregar')+visual('e_floresta','Receber'),actionButton('useRemedy','Confirmar entrega',key)+back);
  forgetRecoveryCard(s,'antidoto');
  for(const pile of [s.deck,s.inventory])if(!--pile.antidoto)delete pile.antidoto;
  s.deck.e_floresta=(s.deck.e_floresta||0)+1;s.kingHp=Math.min(s.kingMax,s.kingHp+3);b.treated=true;s.lastGift='e_floresta';
  worldReport(s,'Raízes tratadas','A floresta devolve uma parte da força do seu Rei.',['Antídoto entregue']);s.report.gift='e_floresta';return worldCommit(s);
 }
 if(!merchants[n]||!r[6]||b.barter[n])return;
 if(cmd==='store'||cmd==='pay'){
  const cost=price(item);if(s.gold<cost)return;
  if(cmd==='store')return showOffer(s,'Comprar carta','Você gasta '+cost+' moedas e encerra o comércio deste encontro.',visual(item,cost+' moedas'),actionButton('pay','Confirmar compra',key)+back);
  s.gold-=cost;b.barter[n]='buy';(b.barterCost??={})[n]=cost;const note=reward(s,item);worldReport(s,'Compra concluída','A carta está disponível para equipar.',[note,'−'+cost+' moedas']);s.report.gift=item;return worldCommit(s);
 }
 const options=validOffers(s);
 if(cmd==='shop')return showOffer(s,'Ofereça uma carta · '+r[6],'Escolha uma cópia equipada para entregar.',visual(item,'Você recebe'),'<div class="offerGrid">'+options.map(id=>'<button data-a="offer" data-id="'+esc(n+':'+id)+'">'+visual(id,'Oferecer 1 de '+s.deck[id])+'</button>').join('')+'</div>'+back);
 if(!options.includes(k))return;
 if(cmd==='offer')return showOffer(s,'Confirmar troca','Esta troca é definitiva.',visual(k,'Você entrega')+visual(item,'Você recebe'),actionButton('purchase','Confirmar troca',token)+back);
 if(cmd!=='purchase')return;
 const next=swap(s,k,item);next.book.barter[n]=true;
 worldReport(next,'Troca concluída',name(item)+' entrou no lugar de '+name(k)+'.',[]);next.report.gift=item;worldCommit(next);
}
function showOffer(s,title,msg,tiles,actions){
 set(header()+'<main class="ad-page"><div class="ad-report offers"><h2>'+esc(title)+'</h2>'+stats(s)+'<p>'+esc(msg)+'</p><div class="offerGrid">'+tiles+'</div>'+actions+'</div></main>');
}

function story(title,art,body,buttons){
 set(header()+'<main class="ad-page"><div class="ad-story"><div class="ad-art">'+(CARDS[art]?artHTML(CARDS[art]):'')+'</div><div class="ad-story-body"><div class="ad-kicker">Mestre da Mesa</div><h2>'+esc(title)+'</h2><p data-narrate>'+esc(body)+'</p><div class="ad-choices">'+buttons+'</div></div></div></main>');
}
const actionButton=(a,label,id='',disabled=false,hint='')=>'<button data-a="'+a+'" data-id="'+esc(id)+'" '+(disabled?'disabled':'')+'>'+esc(label)+(hint?'<small>'+esc(hint)+'</small>':'')+'</button>';
function eventView(){
 const s=state,n=s.route[s.position],e=EventDatabase[n.id];
 if(e)return story(e.title,e.art,e.body,e.choices.map((c,i)=>actionButton('choice',c.label,String(i),!requirement(s,c.req),reqText(c.req))).join(''));
 const sp=special[n.id];if(!sp)return;
 let buttons='';
 if(n.type==='camp')buttons=actionButton('special','Descansar e salvar (+10 HP)','rest')+actionButton('menu','Salvar e sair');
 if(n.type==='chest')buttons=actionButton('special','Abrir baú','open');
 if(n.type==='merchant')buttons=(s.report?'<p>'+esc(s.report.notes.join(' · '))+'</p>':'')+stock(s).map(id=>actionButton('buy',name(id)+' · '+price(id)+' moedas',id,s.gold<price(id))).join('')+actionButton('special','Trocar Lobo Jovem por Antídoto','trade',!owned(s,'c3')||!!s.merchantBought?.trade);
 story(sp.title,sp.art,sp.body,buttons+actionButton('special','Continuar viagem','leave'));
}
function adventureOpponent(s){
 const p=enemyById(s.pending.id);
 return s.pending.storyEnemy?{...p,enemy:s.pending.storyEnemy}:p;
}
function battleView(){
 const s=state,p=adventureOpponent(s),errors=deckErrors(s);
 story(p.enemy,p.icon,(s.report?s.report.text+' ':'')+p.strategy+' · '+enemyHP(p,s.kingMax)+' HP.'+(errors.length?' '+errors[0]:''),actionButton('battle','Enfrentar '+p.enemy,'',!!errors.length)+(s.pending.ambush?Object.keys(s.deck).filter(id=>CARDS[id]?.type==='trap'&&s.deck[id]>0).map(id=>actionButton('counterTrap','Preparar '+name(id)+' antes do combate',id,!!errors.length)).join(''):''));
}

 // Death recovery: count earned copies separately from the starting deck.
 // Migrate existing runs using their recorded rewards and remaining inventory.
 function recoveryLedger(s){
  if(!s.recoveryEarned){
   s.recoveryEarned={};
   for(const r of s.rewards||[])if(!r.converted&&CARDS[r.id]&&CARDS[r.id].type!=='king'&&!isBasicEnergy(r.id))
    s.recoveryEarned[r.id]=(s.recoveryEarned[r.id]||0)+1;
   for(const id of Object.keys(s.recoveryEarned))s.recoveryEarned[id]=Math.min(s.recoveryEarned[id],s.inventory[id]||0);
  }
  return s.recoveryEarned;
 }
 function forgetRecoveryCard(s,id){
  const ledger=recoveryLedger(s);
  // Earned copies are spent first; starting cards cannot be recovered as loot.
  if(ledger[id]>0)ledger[id]--;
 }
 function prepareRecovery(s){
  if(s.recovery)return;
  const cards=[];
  for(const [id,n] of Object.entries(recoveryLedger(s))){
   if(!CARDS[id]||CARDS[id].type==='king'||isBasicEnergy(id))continue;
   for(let i=0;i<Math.min(n,s.inventory[id]||0);i++)cards.push(id);
  }
  const percent=[30,40,50][Math.floor(rng(s)*3)];
  const token=globalThis.crypto?.randomUUID?.()||[s.seed,s.rng,Date.now()].join('-');
  const limit=Math.ceil(cards.length*percent/100);
  s.recovery={token,percent,cards,limit,selected:shuffle(s,cards.map((_,i)=>i)).slice(0,limit),automatic:true};
 }
 function recoveryReceipt(s){
  const receipt=D.adventureRecoveryReceipt;
  return s.recovery&&receipt?.token===s.recovery.token?receipt:null;
 }

 function creditRecovery(s){
  if(recoveryReceipt(s))return true;
  const r=s.recovery,before=D;D=clone(D);
  for(const i of r.selected){
   const id=r.cards[i];if(CARDS[id]&&CARDS[id].type!=='king'&&!isBasicEnergy(id))D.col[id]=(D.col[id]||0)+1;
  }
  D.adventureRecoveryReceipt={token:r.token,saved:r.selected.length};
  if(!SAVE.store(D)){D=before;return false;}
  return true;
 }
 function recoveryView(s){
  if(!s.recovery||(!s.recovery.automatic&&!recoveryReceipt(s))){
   const copy=clone(s);
   if(!copy.recovery)prepareRecovery(copy);
   else {const r=copy.recovery;r.selected=shuffle(copy,r.cards.map((_,i)=>i)).slice(0,r.limit);r.automatic=true;}
   if(!persist(copy))return report();s=state;
  }
  const r=s.recovery;
  const saved=creditRecovery(s),receipt=recoveryReceipt(s);
  const ids=r.selected.map(i=>r.cards[i]),pageSize=4,pages=Math.max(1,Math.ceil(ids.length/pageSize));
  deathPage=Math.max(0,Math.min(deathPage,pages-1));
  const tiles=ids.slice(deathPage*pageSize,(deathPage+1)*pageSize).map(id=>
   '<div class="deathTile chosen">'+inspectTile(id)+'<strong>'+esc(name(id))+'</strong><small>✓ Recuperada</small></div>').join('');
  const body='<div class="deathCount"><b>'+r.cards.length+' conquistadas</b><b>'+r.percent+'% sorteados</b><b>'+r.limit+' recuperadas</b></div>'+
   (ids.length?'<div class="deathGrid">'+tiles+'</div>':'<div class="deathEmpty"><p>Nenhuma carta conquistada ficou disponível para recuperação.</p></div>')+
   '<footer class="deathFooter"><div class="deathPages">'+actionButton('recover-page','‹ Anterior',String(deathPage-1),deathPage===0)+'<span>Página '+(deathPage+1)+'/'+pages+'</span>'+actionButton('recover-page','Próxima ›',String(deathPage+1),deathPage>=pages-1)+'</div>'+
   (saved?actionButton('restart','Nova jornada')+actionButton('menu','Menu'):actionButton('recover-retry','Tentar salvar novamente'))+'</footer>';
  set(header(false)+'<main class="deathRecovery"><div class="deathTitle"><div class="ad-kicker">Fim da jornada</div><h2>O Rei caiu</h2><p>'+esc(s.report?.text||'A jornada terminou.')+'</p><p>'+(receipt?'A Mestre sorteou suas cartas. Elas já estão na coleção.':'O sorteio foi salvo, mas não foi possível atualizar a coleção. Recarregue para tentar novamente.')+'</p></div>'+body+'</main>');
 }
 function recoveryAction(action,token){
  if(state?.phase!=='lost'||!state.recovery)return;
  if(action==='retry')return recoveryView(state);
  if(action!=='page')return;
  const page=Number(token);if(!Number.isInteger(page)||page<0||page>=Math.max(1,Math.ceil(state.recovery.selected.length/4)))return;
  deathPage=page;return recoveryView(state);
 }

 function report(){
 const s=state,r=s.report||{title:'Fim da aventura',text:'A jornada terminou.',notes:[]},end=['won','lost'].includes(s.phase);
 set(header(false)+'<main class="ad-page"><div class="ad-report"><div class="ad-kicker">'+(r.road?r.time:s.phase==='won'?'Aventura concluída':s.phase==='lost'?'Derrota definitiva':'Consequências')+'</div><h2>'+esc(r.title)+'</h2><p'+(r.narrative?' data-narrate':'')+'>'+esc(r.text)+'</p>'+(r.voice?roadVoice(r.voice):'')+r.notes.map(n=>'<p>'+esc(n)+'</p>').join('')+(r.gift||r.royalGift?'<div class="offerGrid">'+(r.gift?visual(r.gift,'Recebida'):'')+(r.royalGift?visual(r.royalGift,'Rei desbloqueado'):'')+'</div>':'')+(end?'<p>O progresso e as recompensas desta aventura permanecem separados da coleção principal.</p>'+actionButton('restart','Nova aventura')+actionButton('menu','Menu'):actionButton('next',r.road?'Seguir viagem':'Continuar história'))+'</div></main>');
}
function draw(){draft=null;if(!state)return startScreen();if(state.phase==='lost')return recoveryView(state);if(state.trail)return trailDraw(state);if(['origin','prologue'].includes(state.phase)){const s=clone(state);if(s.phase==='origin')s.gold=3;return beginTrail(s)}if(state.phase==='map')return state.world?linear(state):map();if(state.phase==='event'&&state.book){const copy=clone(state);copy.phase='map';if(persist(copy))draw();return}if(state.phase==='event')return eventView();if(state.phase==='battle')return battleView();return report();}
function inventory(){
 if(!canEditDeck(state)||storyEdit||!root.querySelector('.ad-head [data-a=inventory]'))return;
 const ids=['fq','ft','fr','fpack','fsort'],filters=ids.map(id=>$('#'+id).value),only=$('#onlyAvailable').checked;
 const old=[EDR,EDM,EDID],back=$('#back'),cancel=$('#cancelStoryDeck'),label=back.textContent;
 storyEdit={king:state.king,cards:clone(state.deck),inventory:clone(state.inventory),finish(save){
  if(save){if(!canEditDeck(state))return;const errors=deckErrors(state,storyEdit.cards);if(errors.length)return toast(errors[0]);const next=clone(state);next.deck=clone(storyEdit.cards);if(!persist(next))return}
  storyEdit=null;[EDR,EDM,EDID]=old;$('#col').classList.remove('storyEditor');back.textContent=label;cancel.hidden=true;
  ids.forEach((id,i)=>$('#'+id).value=filters[i]);$('#onlyAvailable').checked=only;draw();
 }};
 EDR=true;EDM='rogue';EDID=null;$('#col').classList.add('storyEditor');back.textContent='Salvar e voltar';cancel.hidden=false;
 ids.slice(0,4).forEach(id=>$('#'+id).value='');$('#onlyAvailable').checked=false;showCol();
}

function launch(counterTrap){
 if(state?.phase!=='battle'||deckErrors(state).length||window.referee)return;
 const s=state,p=adventureOpponent(s),hp=s.pending.hp??enemyHP(p,s.kingMax),boss=s.pending.boss;if(!s.pending.ambush||CARDS[counterTrap]?.type!=='trap'||!s.deck[counterTrap])counterTrap=null;
 // Adventure is not D.run. All the actual combat rules and AI are shared.
 RUN={adventure:true,endless:true,king:s.king,kingHp:s.kingHp,kingMax:s.kingMax,deck:clone(s.deck),lvl:s.position-1,enemyRoute:[],loot:[],gold:0,phase:'battle'};
 UI={};busy=false;FXQ.length=ANIMQ.length=0;NEW.clear();
 closeChoice();$('#pop').style.display='none';$('#abandon').textContent='Pausar aventura';
 const enemy=Object.entries(s.pending.cards).flatMap(([id,n])=>Array(n).fill(id));const trap=s.pending.ambushTrap;if(trap&&enemy.includes(trap))enemy.splice(enemy.indexOf(trap),1);
 const ownDeck=playerDeck();if(counterTrap)ownDeck.splice(ownDeck.indexOf(counterTrap),1);
 G={level:RUN.lvl,bossAura:s.pending.aura,aiRank:s.pending.rank??p.rank,enemyFinishes:CardFinishes.enemyFinishes(p,s.pending.rank??p.rank,s.pending.cards),profile:p,p:[mkP('Você',s.kingHp,ownDeck,s.kingMax,s.king),mkP(p.enemy,hp,enemy,hp,p.king)],pending:[],cur:0,over:false,scen:null,tn:0,boss};
 if(trap)G.p[1].bench[0]={trap};if(counterTrap)G.p[0].bench[0]={trap:counterTrap};
 $('#log').innerHTML='';show('game');log('⚔ Aventura: '+esc(p.enemy));if(trap)log('O inimigo preparou uma armadilha no Banco.');if(boss)sfx('boss');Stage.versus(G.p);startTurn(Math.random()<.5?0:1);
}
const oldEnd=endGame;
endGame=function(w,why){
 if(!RUN?.adventure)return oldEnd(w,why);
 if(!G||G.over)return;
 const s=clone(state),openingChoice=s.pending.openingChoice,match=G,win=w===0,p=adventureOpponent(s),boss=s.pending.boss;
 G.over=true;busy=false;UI={};G.pending.length=0;G.p.forEach(x=>crs(x).forEach(k=>stopBreath(get(x,k))));
 s.kingHp=Math.max(0,G.p[0].hp);const notes=[];
 if(s.trail)finishTrailBattle(s,win,p,notes);
 else{
 if(win){if(s.pending.chapter!=null){s.book.wins[s.pending.chapter]=true;s.gold+=2;notes.push('+2 moedas');}const pool=Object.keys(p.cards).filter(id=>CARDS[id]&&CARDS[id].type!=='king'&&!isBasicEnergy(id));if(pool.length&&!s.pending.roadFight){const gift=selectRarityReward(pool,()=>rng(s));if(gift)notes.push(reward(s,gift));}s.phase=boss&&!s.world?'won':'result';if(s.world&&s.pending.job)s.world.side[s.pending.job]='done';if(s.world&&s.pending.goal){s.world.campaign.status='complete';s.world.campaign.resolution='battle';if(s.world.campaign.origin==='knowledge')notes.push(reward(s,s.world.campaign.relic));notes.push(goalEnding(s.world.campaign,true));}}
 else s.phase='lost';
 const clash=s.pending.roadFight;
 if(clash)s.book.travel.at(-1).notes.push((win?'Vitória contra ':'Derrota contra ')+p.enemy);
 s.history.push({position:s.position,event:p.id,choice:'batalha',result:win?'Derrotou '+p.enemy:'Derrotado por '+p.enemy});s.pending=null;s.report={title:win?(boss?'Guardião derrotado!':'Vitória!'):'O Rei caiu',text:String(why).replace(/<[^>]*>/g,''),notes};
 if(clash){
  s.report.narrative=true;
  s.report.text=win?(clash==='bones'?'Caveirinho recolhe a pá e volta a vigiar a cova. Você segue sem ele.':'Você rompe o cerco e retoma o caminho. O combate deixou marcas no seu Rei.'):'Seu Rei caiu no confronto com '+p.enemy+'. A jornada termina aqui.';
 }
 if(win&&s.lastGift&&notes.some(n=>n.startsWith('Carta recebida · '+name(s.lastGift))))s.report.gift=s.lastGift;
 if(win&&openingChoice!=null){finishOpening(s,openingChoice);s.report.notes=notes;}
 }
 const saved=persist(s);
 Stage.reset();window.Studio?.finale(win,G.p[0].king);sfx(win?'win':'loss','fx',.35);render();
 setTimeout(()=>{if(G!==match)return;if(!saved){const m=$('#modal');m.classList.add('on');m.innerHTML='<h2>Falha ao salvar o resultado</h2><p>O encontro anterior permanece salvo.</p><button onclick="toMenu()">Menu</button>';return;}closeChoice();G=null;RUN=null;draw();},850);
};
const oldAbandon=abandonRun;
abandonRun=function(){if(!RUN?.adventure)return oldAbandon();if(G?.over)return;if(confirm('Pausar aventura? A batalha será reiniciada ao retornar, com o mesmo inimigo e deck.'))menu();};

// Vigília • endless expedition. Persist the visible frontier and the open event together.
// A voz da Mestre varia sem consumir o sorteio de cartas, caminhos ou combates.
function verse(s,lines,salt=0){
 const last=s.trail.log.at(-1)?.k||'';
 const seed=(s.seed^Math.imul(s.trail.depth+1,2654435761)^Math.imul(salt+last.length,2246822519))>>>0;
 return pick({rng:seed},lines);
}
const rooms=[
 {id:'bench',title:'Barata',bed:'Colchão de palha',cost:3,hp:5},
 {id:'bed',title:'Média',bed:'Cama junto ao fogo',cost:6,hp:12},
 {id:'suite',title:'Cara',bed:'Quarto com banho quente',cost:10,hp:22}
];
const roomHeal=(s,r)=>Math.max(0,Math.min(r.hp,s.kingMax-s.kingHp));
const trailTypes={pass:'Passagem',inn:'Taverna',bag:'Mochila',altar:'Sacrifício',camp:'Fogueira',shop:'Comércio',fight:'Batalha',boss:'Chefe',grave:'Narrativa',chest:'Baú raro'};
const ranks=['comum','raro','super raro','ultra raro'];
const elements={ar:'Ar',chama:'Chamas',terra:'Terra',arcana:'Arcana',mares:'Mares',floresta:'Floresta',inc:'Incolor'};
function dice(s,n){return Math.floor(rng(s)*n)}
function pathCount(s){
 return dice(s,100)<60?1:2;
}
function normalizeTrailRows(trail){
 // Preserve a committed event or D20 interruption in saves with old wide rows.
 for(const [index,row] of trail.rows.entries()){
  if(row.kinds.length<=2)continue;
  const committed=index===0?(trail.event?.k||trail.quick?.next):null;
  const first=row.kinds[0],last=row.kinds.at(-1);
  if(committed&&row.kinds.includes(committed)&&committed!==first&&committed!==last){
   const onLeft=row.kinds.indexOf(committed)<row.kinds.length/2;
   row.kinds=onLeft?[committed,last]:[first,committed];
  }else row.kinds=[first,last];
 }
}
function trailLane(row,index){
 return row.kinds.length===1?0:index===0?-1:1;
}
function connectsTrail(from,to){
 return !from||!to||from===to;
}
function availableTrailNodes(trail){
 const row=trail.rows[0];
 return row.kinds.filter((_,i)=>connectsTrail(trail.lane??0,trailLane(row,i)));
}
// A chest may replace one ordinary path per eligible row, never a boss,
 // mandatory ambush or the reserved opportunity to rest.
const CHEST_CHANCE=.05;
function addRareChest(s,kinds,n){
 if(n<=1||!kinds.some(k=>k!=='inn'&&k!=='camp')||rng(s)>=CHEST_CHANCE)return kinds;
 const eligible=kinds.map((k,i)=>['inn','camp','boss'].includes(k)?-1:i).filter(i=>i>=0);
 if(!eligible.length)return kinds;
 const out=kinds.slice();out[pick(s,eligible)]='chest';return out;
}
function extendTrail(s){
 const t=s.trail;
 // Uma oportunidade por etapa, mesmo se o jogador passar sem descansar.
 if(t.healOffered==null){
  const seen=[...t.log.map(x=>[x.k]),...t.rows.map(row=>row.kinds)];
  t.healOffered=false;
  for(const kinds of seen){
   if(kinds.includes('boss'))t.healOffered=false;
   if(kinds.some(k=>k==='inn'||k==='camp'))t.healOffered=true;
  }
 }
 while(t.rows.length<3){
  const n=t.depth+t.rows.length+1;
  let kinds;
  if(n===t.bossAt){
   kinds=['boss'];t.healOffered=false;
   t.bossAt=n+5+dice(s,4);t.ambushAt=n+2+dice(s,2);
  }else if(n===t.ambushAt||(t.ambushAt==null&&n<t.bossAt-1)){t.ambushAt=n;kinds=['fight']}
  else{
   const pool=['fight','bag','altar','shop','pass','grave'];
   if(!t.healOffered&&n>1)pool.push(pick(s,['inn','camp']));
   kinds=addRareChest(s,shuffle(s,pool).slice(0,pathCount(s)),n);
   if(kinds.some(k=>k==='inn'||k==='camp'))t.healOffered=true;
  }
  t.rows.push({n,kinds});
 }
}
function beginTrail(s){
 s.trail={depth:0,bossAt:5+dice(s,4),ambushAt:2+dice(s,2),bosses:0,rows:[],log:[],event:null};
 s.phase='map';s.report=null;extendTrail(s);worldCommit(s);
}
function trailPool(s,rank,except){
 return Object.keys(CARDS).filter(id=>{const c=CARDS[id];return id!==except&&c.type!=='king'&&!isBasicEnergy(id)&&(rank==null||c.rar===ranks[rank])});
}
// One expansion per chest. Rarity is drawn using the same weighted selector
// as ordinary rewards. Three distinct cards; kings and unlimited energies excluded.
function chestLoot(s){
 const groups=Object.keys(royalExpansions).map(key=>({key,ids:Object.keys(CARDS).filter(id=>CARDS[id].expansionKey===key&&CARDS[id].type!=='king'&&!isBasicEnergy(id))})).filter(g=>g.ids.length>=3);
 if(!groups.length)return null;
 const {key,ids}=pick(s,groups),pool=ids.slice(),cards=[];
 for(let i=0;i<3;i++){
  const id=selectRarityReward(pool,()=>rng(s));
  if(!id)return null;
  cards.push(id);pool.splice(pool.indexOf(id),1);
 }
 return {key,cards};
}
function claimChest(s,loot){
 if(!loot||!royalExpansions[loot.key]||!Array.isArray(loot.cards)||loot.cards.length!==3||new Set(loot.cards).size!==3||loot.cards.some(id=>!Object.hasOwn(CARDS,id)||CARDS[id].type==='king'||isBasicEnergy(id)||CARDS[id].expansionKey!==loot.key))return null;
 return loot.cards.map(id=>{const note=reward(s,id);return {id,finish:s.lastGiftFinish||'normal',note};});
}
function trailStock(s,i,old){
 const ids=trailPool(s,i,old);
 return ids.length?{id:pick(s,ids),cost:[2,6,13][i]+dice(s,[3,5,7][i])}:null;
}
function trailPower(c){
 const moves=(c.moves||[]).map(m=>Math.max(0,Number(m.d)||0,m.perForest||m.perHand?4:0)*2-(m.cost?.length||0)*.65+(m.description?1:0));
 return (c.hp||0)+Math.max(0,...moves)+Math.max(0,moves.length-1)+(c.ab?2:0)+(c.titles?.length||0)*1.5;
}
function peers(a,b){
 const x=CARDS[a],y=CARDS[b];
 return a!==b&&x.type==='creature'&&y.type==='creature'&&x.kind===y.kind&&!!x.reactionOnly===!!y.reactionOnly&&Math.abs(trailPower(x)-trailPower(y))<=Math.max(1,Math.min(trailPower(x),trailPower(y))*.2);
}
function trailAltar(s,e){
 const deck=Object.keys(s.deck).filter(id=>s.deck[id]>0&&CARDS[id].type==='creature');
 const pairs=trailPool(s).filter(id=>(s.deck[id]||0)<4).map(id=>({id,options:deck.filter(a=>peers(a,id))})).filter(p=>p.options.length);
 if(!pairs.length)return;
 const pair=pick(s,pairs);e.gift=pair.id;e.options=shuffle(s,pair.options).slice(0,5);
}
const campRequests={
 Bento:{valid:c=>c.type==='creature'&&(c.el==='mares'||c.titles?.includes('Mergulhar')),
  lines:['O rio virou de costas pra mim. Preciso de uma criatura de Mares ou com Mergulhar para achar o canal. A correnteza pode levar a carta.',
         'Nem minha lanterna atravessa a neblina. Tem uma criatura de Mares ou com Mergulhar? Ela pode me guiar, mas talvez fique no rio.',
         'Os remos batem em pedra. Me deixe uma criatura de Mares ou com Mergulhar para sondar o fundo. Pode ser que ela não volte.']},
 Lina:{valid:c=>c.type==='item',
  lines:['Minha linha encantada acabou. Preciso de uma carta de Item para fechar a ferida. O feitiço pode consumi-la.',
         'Me empreste um Item. Posso usá-lo para manter a luz acesa, mas talvez ele vire cinza.',
         'A linha está fria. Uma carta de Item pode reacender a magia. Talvez a carta não volte.']},
 Nara:{valid:c=>c.type==='creature'&&c.classifications?.includes('Fera'),
  lines:['Preciso de uma Fera para farejar o que ronda a fogueira. Se a coisa voltar, talvez a carta se perca.',
         'Ouvi passos na mata. Tem uma Fera que possa vigiar a clareira? Há risco de perdê-la.',
         'O vento traz um cheiro estranho. Pode deixar uma Fera comigo até o amanhecer? Não garanto que volte.']}
};
function campSpeech(s,e){
 const [who,role]=e.person.split(' · ');
 const request=campRequests[who];
 if(!request)return e.speech;
 const known=s.trail.log.some(entry=>entry.person===e.person);
 return (known?'':'Sou '+who+', '+role+'. ')+verse(s,request.lines,11);
}
function campOffers(s,e){
 const request=campRequests[e.person?.split(' · ')[0]];
 return trailOfferable(s).filter(id=>!request||request.valid(CARDS[id]));
}
function trailOfferable(s){
 return Object.keys(s.deck).filter(id=>{
  if(!s.deck[id]||isBasicEnergy(id)||CARDS[id].type==='king')return false;
  if(!basicCreature(CARDS[id])||CARDS[id].reactionOnly)return true;
  return Object.keys(s.deck).some(k=>s.deck[k]>(k===id?1:0)&&basicCreature(CARDS[k])&&!CARDS[k].reactionOnly);
 });
}
function removeTrailCard(s,id,replace){
 forgetRecoveryCard(s,id);
 for(const p of [s.deck,s.inventory])if(!--p[id])delete p[id];
 if(replace)s.deck[replace]=(s.deck[replace]||0)+1;
 else if(dsize(s.deck)<40){
  const energy=Object.keys(s.deck).filter(k=>isBasicEnergy(k)).sort((a,b)=>s.deck[b]-s.deck[a])[0]||'e_inc';
  s.deck[energy]=(s.deck[energy]||0)+1;
  return ' Para manter 40 cartas, seu deck recebeu '+name(energy)+'.';
 }
 return '';
}
const bossReasons={
 fenrir:'quer caçar em paz. Seu Rei traz no manto o cheiro dos caçadores que levaram seus filhotes',
 curupira:'inverteu a trilha para despistar os madeireiros. Precisa saber se seu Rei veio com eles',
 deus_uivar:'quer a coroa do seu Rei para reunir as alcateias sob uma só lua',
 deus_selva:'jurou manter os mortais longe da nascente que dá voz às feras',
 boss_flora:'guarda a última semente da árvore que sustenta a floresta',
 boss_serpentes:'protege os ovos de sua ninhada. A trilha passa bem sobre o ninho',
 boss_dragoes:'precisa do ouro da sua coroa para selar a cratera antes da erupção',
 master_lua:'quer deter o amanhecer. Só a luz da sua coroa ainda atravessa o eclipse',
 master_selva:'precisa de uma chama do seu grimório para reacender o sol',
 master_flora:'quer que a floresta recupere a estrada tomada pelos homens',
 master_presas:'busca uma gota de sangue real para desfazer a maldição do seu povo',
 master_dragoes:'quer devolver os dragões às estrelas e precisa da magia do seu Rei',
 boss_cacadores:'conduz uma alcateia que quer tomar suas provisões e levar uma criatura como presa',
 boss_submundo:'quer gravar o nome do seu Rei no livro dos mortos e prendê-lo nas catacumbas',
 boss_elfos:'recebeu ordens de fechar a fronteira até encontrar quem roubou o vento',
 boss_rosas:'protege os botões que guardam a próxima primavera. Um passo em falso pode condenar o vale',
 boss_mares:'quer a sua carta de navegação para levar a frota de volta aos recifes'
};
const crownMotives={
 k1:['Focinhos farejam sua bolsa. As feras querem tomar suas provisões.','A matilha se abaixa entre as raízes. Está de olho nas criaturas que viajam com você.','Um rosnado corta a neblina. A alcateia cercou a estrada em busca de comida.'],
 vig_0:['Uma luz rubra acende nos túmulos. Os servos protegem a entrada das catacumbas.','O sino dos mortos toca. A patrulha do Submundo exige que você deixe a passagem.','A terra fica fria. Alguém cruzou o selo, e os servos vieram investigar.'],
 vig_20:['Pétalas cobrem a trilha. A corte está protegendo o jardim.','Galhos se fecham sobre a estrada. A guarda defende as mudas.','As flores se recolhem. A patrulha procura quem feriu o jardim.'],
 vig_19:['A maré sobe por baixo do cais. A patrulha fecha a passagem para os recifes.','Uma boia acende no escuro. A frota guarda a entrada do porto.','A água cobre suas pegadas. A guarda quer saber quem entrou na enseada.'],
 elf_king:['Uma flecha crava no chão. A patrulha fecha a fronteira de Silvavento.','O vento para de repente. Alguém atravessou o caminho dos elfos sem licença.','As folhas mudam de direção. Uma sentinela nota sua chegada.'],
 sylvara:['Raízes viram a terra. O bosque protege o que ainda cresce ali.','A trilha toca o coração da mata. Suas criaturas defendem a nascente.','O verde cobre as últimas pegadas. O bosque cerca quem chega perto.'],
 aureon:['As escamas na estrada ainda estão quentes. Você se aproximou de um ninho.','Pedras rolam pela encosta. Os dragões defendem a entrada da montanha.','Uma sombra passa sobre você. Você entrou no território dos dragões.'],
 nagara:['A areia se abre sob seus pés. O caminho passa sobre um ninho de serpentes.','As pedras chiam. As serpentes cercaram a água que sustenta o covil.','Um rastro sinuoso corta o chão. As serpentes defendem seu abrigo.'],
 caipora:['A mata apaga suas pegadas. Os guardiões vigiam quem entra.','As tochas se apagam. A selva protege as feras que vivem aqui.','O caminho dobra sozinho. Os guardiões afastam intrusos da nascente.']
};
function crownName(id){
 return id==='vig_0'?'Vespera, Rainha do Submundo':name(id);
}
function duelStory(s,p,{boss=false,graveLine='',passage=false}={}){
 const enemy=s.pending.storyEnemy||p.enemy;
 const allegiance=enemy===name(p.king)?enemy+' veio enfrentar você em pessoa.':enemy+' luta sob a coroa de '+crownName(p.king)+'.';
 const motive=graveLine||(passage?enemy+' aceita o desafio e fecha a passagem.':boss&&bossReasons[p.id]?enemy+' '+bossReasons[p.id]+'.':
  verse(s,crownMotives[p.king]||['Uma presença guarda esta passagem.','Alguém já esperava na trilha.','O clarão de um grimório corta a névoa.'],4));
 const cards=Object.entries(s.pending.cards).filter(([id,count])=>count>0&&CARDS[id]?.type==='creature')
  .sort(([a,x],[b,y])=>(b===p.icon)-(a===p.icon)||y-x).slice(0,2).map(([id])=>name(id));
 return motive+' '+allegiance+(cards.length?' Entre as cartas do adversário, você reconhece '+cards.join(' e ')+'.':'');
}

function trailDuel(s,e,boss=false,grave=false,profileId=null){
 const t=s.trail;
 const rank=Math.min(3,Math.floor(t.depth/5));
 const pool=ENEMY_PROFILES.filter(p=>p.cards&&CARDS[p.king]&&(boss?p.role==='Boss'||(t.bosses>=2&&p.role==='Master'):p.rank===rank&&!['Boss','Master'].includes(p.role)));
 const p=enemyById(profileId||(grave?'submundo_capanga':''))||pick(s,pool.length?pool:ENEMY_PROFILES.filter(x=>x.role===(boss?'Boss':'Buxinha')));
 prepareBattle(s,p.id,boss);
 const pending=s.pending;
 pending.hp=boss?Math.max(s.kingMax*2,60)+t.bosses*8:Math.max(p.hp||16,16+Math.floor(t.depth*.9));
 pending.rank=boss?Math.min(5,4+t.bosses):Math.max(rank,p.rank||0);
 if(grave)pending.storyEnemy='Caveirinho';
 const creatures=Object.entries(pending.cards).filter(([id])=>CARDS[id]?.type==='creature');
 const counts={};for(const [id,n] of creatures){const el=CARDS[id].el;counts[el]=(counts[el]||0)+n}
 const el=Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0];
 if(boss&&el)pending.aura={element:el,attack:1+Math.min(3,Math.floor(t.bosses/2))};
 if(grave)e.person='Caveirinho · guardião da passagem';
 const graveLine=grave?verse(s,['O selo se parte. A mão agarra a pá e uma voz ecoa lá de baixo. “Ei! Sou o Caveirinho, guardião desta passagem. Levei cem anos pra fechar isso! Agora se defenda!”','“Sou o Caveirinho! Guardo esse selo há cem anos e você me quebra ele?” O esqueleto puxa a pá e parte pra cima de você.','Você solta a última raiz. “Sou o Caveirinho, guardião daqui. Quem mexe no selo tem que me vencer!”'],4):'';
 e.line=duelStory(s,p,{boss,graveLine});
}
const crossings=[
 {person:'Dário · garimpeiro',gender:'m',items:{i2:'Preciso de fôlego pra cavar.',antidoto:'Tem veneno na poeira da mina.',farejar_ferramentas:'Perdi minha picareta no escuro.',reserva_energetica:'Minha broca ficou sem força.'},
  scenes:['Um veio de ouro pulsa na rocha. Um homem baixa a picareta e fecha a grade da mina.','Tlim! Uma pepita salta do túnel. Um homem a apanha antes que toque seus pés.','A montanha ronca. Um homem de barba dourada guarda a única saída da mina.'],
  thanks:['Dário abre a grade. “Pise onde o ouro brilhar.”','“Salvou meu turno!” Dário mostra um atalho por dentro da montanha.','Dário bate três vezes na pedra. Uma porta se abre na rocha.']},
 {person:'Rosa · guardiã da ponte',gender:'f',items:{i1:'Meus lobos estão com fome.',antidoto:'Uma víbora mordeu meu lobo.',i2:'Já faz duas noites que não durmo.',manada:'Meus lobos se perderam na bruma.'},
  scenes:['Uma mulher assobia. Dois lobos de névoa guardam a ponte.','A ponte balança sem vento. Uma mulher e seus lobos esperam na outra ponta.','Lobos rosnam sob as tábuas. Uma mulher ergue a mão e o rosnado cessa.'],
  thanks:['Rosa assobia. Os lobos abrem caminho.','“Vá comigo.” Rosa leva você até a outra margem.','Rosa sorri. Um lobo acompanha você pela ponte.']},
 {person:'Silas · jardineiro',gender:'m',items:{adubo:'O jardim está morrendo.',seiva_ritual:'O coração do bosque rachou.',renascer_flora:'A geada levou minhas mudas.',i2:'Preciso de forças pra podar tudo isso.',colheita_selva:'Minha aldeia precisa de comida.'},
  scenes:['Um espinheiro fecha o arco de pedra. Entre os galhos, um homem afia uma tesoura.','Um jardim inteiro cresce no meio da estrada. Um velho sai de dentro de uma flor.','Uma roseira prende sua capa. Um velho de luvas verdes espreita entre os espinhos.'],
  thanks:['Silas sopra no ramo mais alto. O espinheiro se abre.','“Cuidado com a barra da capa!” Silas afasta os espinhos.','Silas toca a terra. As raízes formam degraus até a estrada.']}
];
function askPassage(s,e){
 const choices=crossings.filter(c=>Object.keys(c.items).some(id=>CARDS[id]?.type==='item'&&s.deck[id]>0));
 const c=pick(s,choices.length?choices:crossings);
 const ids=Object.keys(c.items).filter(id=>CARDS[id]?.type==='item');
 const held=ids.filter(id=>s.deck[id]>0);
 const id=e.request=pick(s,held.length?held:ids);
 e.person=c.person;
 e.line=verse(s,c.scenes);
 const [who,role]=c.person.split(' · '),item=name(id);
 const hello=s.trail.log.some(x=>x.person===e.person)?'Outra vez você! ':'Sou '+who+', '+role+'. ';
 e.speech=hello+c.items[id]+' '+verse(s,[
  'Me dê a carta '+item+' e pode passar. Sem ela, só se me vencer.',
  'Tem '+item+'? Troco a passagem por essa carta. Ou prefere um duelo?',
  'Aceito a carta '+item+' pela passagem. Se quiser ficar com ela, prepare seu grimório.'
 ],12);
}
function canPayPassage(s,id){
 return CARDS[id]?.type==='item'&&s.deck[id]>0&&s.inventory[id]>0;
}
// The old "grave" key is retained for compatibility with saved routes.
const narrativeScenes=[
 ['rubra',['submundo_capanga','submundo_acolito','elite_rubra'],'O selo das catacumbas',['Uma mão de osso surge da terra. Um esqueleto pede ajuda, mas uma sentinela do Submundo vigia a passagem.','Uma pá treme junto a uma lápide. Caveirinho precisa escapar antes que a patrulha retorne.'],'Ajudar o esqueleto a escapar','Desafiar a sentinela','O esqueleto agradece e oferece uma carta escondida sob a lápide.','A sentinela recua e você recupera uma carta das catacumbas.'],
 ['howl',['patrulha','bandido_batedor','presas','cacador'],'O viajante perseguido',['Um viajante se esconde entre os troncos. A matilha saqueadora procura seu grimório.','Pegadas de lobos cercam uma carroça abandonada. Um sobrevivente pede ajuda para alcançar a estrada.'],'Guiar o viajante por uma trilha segura','Enfrentar a matilha','O viajante agradece com uma carta.','A matilha abandona o cerco. Você recolhe uma carta dos saqueadores.'],
 ['elfos',['elfos_batedor','elite_elfos'],'O mensageiro de Silvavento',['Um mensageiro elfo perdeu um pergaminho. Uma patrulha desconfia dos viajantes.','Uma flecha pousa aos seus pés com um bilhete: alguém precisa entregar uma mensagem antes do anoitecer.'],'Ajudar a entregar a mensagem','Aceitar o duelo da patrulha','O mensageiro lhe oferece uma carta de Silvavento.','A patrulha reconhece sua coragem e concede uma carta.'],
 ['rosas',['flores_morador','flores_guarda','elite_rosas'],'O jardim adormecido',['As flores de uma aldeia perderam a cor. Uma jardineira pede ajuda para salvar suas sementes.','Raízes cobrem uma fonte antiga. Uma moradora procura um caminho seguro, enquanto a guarda floral protege suas terras.'],'Ajudar a salvar as sementes','Desafiar a guarda floral','As primeiras pétalas se abrem e a moradora lhe entrega uma carta.','A guarda abre a passagem e você recebe uma carta do reino.'],
 ['mares',['pescador','mares_guarda','elite_maressa'],'O segredo das marés',['Uma rede prende as provisões de um pescador à margem. Um guardião das marés desafia os viajantes.','O rio recua e revela uma passagem. Um barqueiro precisa recuperar sua carga antes que a corrente volte.'],'Ajudar a recuperar a carga','Desafiar o guardião das marés','O barqueiro agradece com uma carta da Corte das Marés.','O guardião reconhece sua vitória e lhe oferece uma carta.'],
 ['wild',['viajante','brejo'],'O chamado da selva',['Um guardião da floresta procura uma criatura perdida. Um desafiante aguarda junto ao riacho.','A mata se fecha ao redor de um viajante. Ele teme os guardiões que protegem o bosque.'],'Ajudar a encontrar a trilha segura','Desafiar os guardiões da selva','O viajante lhe entrega uma carta da selva.','Os guardiões reconhecem sua força e concedem uma carta.'],
 ['flora',['elite_flora'],'As raízes do bosque',['Uma árvore ancestral murmura. Um zelador pede ajuda para proteger uma muda, enquanto o Guardião das Raízes espera um duelo.','Um círculo de plantas vivas protege uma nascente. Uma muda caída precisa voltar à terra.'],'Replantar a muda','Enfrentar o Guardião das Raízes','O bosque acolhe a muda e deixa uma carta entre as raízes.','As raízes abrem caminho. O guardião lhe concede uma carta.'],
 ['dragoes',['elite_dragoes'],'O ninho nas montanhas',['Uma casca de ovo brilha entre as rochas. Um cuidador pede ajuda para proteger o ninho, enquanto um domador desafia os viajantes.','Uma sombra alada cruza as montanhas. Um ninho precisa ser protegido do vento.'],'Ajudar a proteger o ninho','Aceitar o desafio do domador','O cuidador agradece com uma carta dos dragões.','O domador aceita a derrota e entrega uma carta de seu grimório.'],
 ['nuvens',['boss_nuvens'],'A caravana perdida',['Uma caravana do Reino das Nuvens perdeu provisões no desfiladeiro. Seus guardiões procuram ajuda.','Esferas de energia rolam pela areia. Um mensageiro precisa reunir a carga antes de voltar à caravana.'],'Ajudar a recolher as provisões','Desafiar a escolta da caravana','O mensageiro lhe oferece uma carta do Reino das Nuvens.','A escolta reconhece sua vitória e oferece uma carta.']
];
function narrativeRewardPool(ids){
 return [...new Set(ids)].filter(id=>CARDS[id]&&CARDS[id].type!=='king'&&!isBasicEnergy(id));
}
function createNarrative(s){
 const rank=Math.min(4,Math.floor(s.trail.depth/5));
 const available=narrativeScenes.map(scene=>{
  const [key,deckIds]=scene;
  const decks=deckIds.map(enemyById).filter(p=>p?.cards&&p.rank<=rank+1&&p.role!=='Master'&&narrativeRewardPool(Object.keys(p.cards)).length);
  const cards=narrativeRewardPool(Object.keys(CARDS).filter(id=>CARDS[id].expansionKey===key&&['comum','raro'].includes(CARDS[id].rar)));
  return {scene,decks,cards};
 }).filter(x=>x.decks.length&&x.cards.length);
 const fresh=available.filter(x=>x.scene[0]!==s.trail.lastNarrative);
 const choices=fresh.length?fresh:available;
 if(!choices.length)return null;
 const {scene,decks,cards}=pick(s,choices);
 const [key,,title,intro,help,fight,giftText,winText]=scene;
 const distance=Math.min(...decks.map(p=>Math.abs(p.rank-rank)));
 const opponent=pick(s,decks.filter(p=>Math.abs(p.rank-rank)===distance));
 const gift=selectRarityReward(cards,()=>rng(s));
 const pool=narrativeRewardPool(Object.keys(opponent.cards));
 const better=pool.filter(id=>CARDS[id].rar!=='comum');
 const prize=selectRarityReward(better.length?better:pool,()=>rng(s));
 if(!gift||!prize)return null;
 s.trail.lastNarrative=key;
 return {key,title,line:pick(s,intro),help,gift,giftText,fight,enemy:opponent.id,prize,winText};
}
function startNarrative(s,e){
 e.narrative=createNarrative(s);
 e.line=e.narrative?.line||'A estrada está silenciosa. Não há ninguém por aqui.';
}
function chooseNarrative(s,e,choice){
 if(s.phase!=='map'||s.trail.event!==e)return false;
 const n=e.narrative;
 if(n?.selected)return false;
 if(choice==='leave'){
  trailFinish(s,'Você decide não se envolver e segue pela estrada.');
  return true;
 }
 if(!n||!narrativeRewardPool([n.gift]).length)return false;
 if(choice==='help'){
  const note=reward(s,n.gift);
  if(!note)return false;
  trailFinish(s,n.giftText+' Você recebe '+name(n.gift)+'.',n.gift);
  s.report.notes=[note];s.report.giftFinish=s.lastGiftFinish;
  return true;
 }
 if(choice==='challenge'){
  const opponent=enemyById(n.enemy);
  if(!opponent?.cards?.[n.prize]||!narrativeRewardPool([n.prize]).length)return false;
  n.selected='challenge';
  trailDuel(s,e,false,false,opponent.id);
  e.line=n.fight+'. '+e.line;
  return true;
 }
 return false;
}
function openTrailNode(s,k){
 const t=s.trail,e=t.event={k,open:[],bought:[],line:''};
 if(k==='pass')askPassage(s,e);
 else if(k==='chest'){
  e.chest=chestLoot(s);
  e.line=e.chest?verse(s,['Sob as raízes de uma árvore antiga, você encontra um baú selado. O brasão no metal pertence a um dos reinos.','Entre pedras cobertas de musgo, um baú ainda guarda o selo de sua coleção. Três cartas repousam lá dentro.','Um brilho escapa de um baú esquecido à beira da estrada. A fechadura já cedeu.']):'O baú está vazio.';
 }
 else if(k==='bag'){
  const ids=trailPool(s).filter(id=>basicCreature(CARDS[id])&&!CARDS[id].reactionOnly);
  e.options=[];while(ids.length&&e.options.length<2){const id=selectRarityReward(ids,()=>rng(s));e.options.push(id);ids.splice(ids.indexOf(id),1)}
  e.line=e.options.length===2?verse(s,[
   'Dois viajantes deixam suas cartas na sua mochila. Vire as duas. Há lugar para um só no grimório. Quem vem conosco?','Duas cartas espiam pela costura da mochila. Vire as duas e escolha uma companhia para a viagem.',
   'Sua mochila se mexeu. Duas cartas querem sair! Vire cada uma para conhecer os viajantes e escolha quem vai com você.'
  ]):e.options.length?'Uma carta bate as pontas dentro da mochila. Vire-a para ver quem quer viajar com você.':'Você reconhece cada rosto na estrada. Todos já têm lugar no seu grimório.';
 }else if(k==='altar'){
  trailAltar(s,e);
  e.line=e.gift?verse(s,[
   'O altar oferece '+name(e.gift)+'. Para aceitar, deixe uma das criaturas abaixo na luz azul. Ela não voltará.','A pedra sussurra o nome de '+name(e.gift)+'. Quem entrar no círculo azul ficará aqui para sempre. Aceita a troca?',
   'Uma voz sai da pedra. “Uma vida por outra.” Escolha quem vai entregar em troca de '+name(e.gift)+', ou siga sem fazer o sacrifício.'
  ]):'A pedra toca as páginas do grimório e escurece. Nenhuma das suas criaturas serve para esta troca.';
 }else if(k==='camp'){
  const group=pick(s,[
   ['Lina','curandeira','Uma mulher costura um ferimento com um fio de luz. A cada ponto, a chama encolhe.'],
   ['Bento','barqueiro','Um barco está amarrado a um pinheiro. Lá embaixo, o rio corre morro acima.'],
   ['Nara','batedora','Uma mulher faz sinal de silêncio. Do outro lado da fogueira, alguma coisa imita a sua respiração.']
  ]);
  e.line=group[2];e.person=group[0]+' · '+group[1];
 }else if(k==='inn'){
  e.person='Mara · taverneira';
  e.line=verse(s,['Uma lanterna flutua até a porta da taverna. Lá dentro, a chuva soa bem distante.','Uma chave alada pousa na sua mão. Da taverna vem o cheiro de canela.','A porta se abre sozinha. Cheira a pão quente e lenha de macieira.']);
  e.speech=s.kingHp===s.kingMax?verse(s,['Sou Mara, a taverneira. Seu Rei está com a saúde em dia. Guarde o ouro pra volta!','Sou Mara, dona da taverna. Seu Rei está ótimo! Nem precisa gastar com pouso.','Sou Mara, a taverneira. Pelo passo firme, seu Rei já descansou bem. Guarde as moedas.'],4):verse(s,[
   'Sou Mara, a taverneira. Aqui até pesadelo fica do lado de fora. Onde seu Rei vai dormir?','Sou Mara, dona da casa. O fogo já está aceso. Que tal uma cama pro seu Rei?',
   'Sou Mara. Cuido desta taverna. Deixe a vigília comigo e escolha uma cama pro seu Rei.'
  ],2);
 }else if(k==='shop'){
  e.stock=[0,1,2].map(i=>trailStock(s,i));
  e.person='Íris · mercadora';
  e.line=e.stock.every(Boolean)?verse(s,['Uma mala se abre e três cartas deslizam até você.','Uma mala espirra. Três cartas voam pelo ar e pousam diante da mercadora.','Três cartas dançam sobre uma mesa. A mercadora estala os dedos e elas pousam.']):'Uma mercadora confere o fundo de uma mala que parece não ter fim.';
  e.speech=verse(s,['Sou Íris, a mercadora. Toque numa carta pra ver de perto. Comprou uma, eu viro outra.','Sou Íris, mercadora. Pode olhar de perto. Pra cada carta que vender, a mala me dá outra.','Sou Íris. Vendo cartas. Espie à vontade. Se levar uma, já tenho outra na manga.'],4);
 }else if(k==='grave')startNarrative(s,e);
 else trailDuel(s,e,k==='boss');
 // Quem já cruzou a trilha reconhece o viajante.
 if(e.person&&t.log.some(x=>x.person===e.person)){
  const who=e.person.split(' · ')[0];
  const welcome={
   Mara:s.kingHp===s.kingMax?verse(s,['Boa viagem, meu bem. Seu Rei está forte. Guarde o ouro!','Seu Rei está um brinco! Hoje pode poupar o ouro.','Nem parece que passaram a noite na estrada. Seu Rei está ótimo!'],4):s.kingHp*3<=s.kingMax?verse(s,['Pelos astros, mal reconheci seu Rei! Escolha uma cama. Hoje eu fico de guarda.','Depressa, escolha uma cama. Seu Rei mal se aguenta em pé.','Que susto! Seu Rei precisa descansar. Onde quer que eu o acomode?'],4):verse(s,['Deixei uma luz acesa pra vocês. Qual cama seu Rei prefere hoje?','Trouxe o Rei pra descansar? Ainda tenho quartos livres.','Que bom ver vocês! Escolha uma cama enquanto esquento a sopa.'],4),
   Íris:s.gold?verse(s,['Você chegou bem na hora. Quer ver o que a mala trouxe desta vez?','Olha quem voltou! Tenho cartas novas. Espie aqui.','Estava esperando você. Quer dar uma olhada nas cartas de hoje?'],4):verse(s,['Nem uma moeda? Pois olhe à vontade. Por enquanto, a vista é de graça.','Bolso vazio? Pode olhar assim mesmo!','A mala gosta de visitas, até de quem vem sem ouro.'],4)
  };
  if(welcome[who])e.speech=welcome[who];
 }
}
function trailFinish(s,line,gift){
 const t=s.trail,e=t.event,row=t.rows.shift();
 t.lane=trailLane(row,row.kinds.indexOf(e.k));
 t.depth++;if(e.k==='boss')t.bosses++;
 t.log.push({n:row.n,k:e.k,line:t.quickNote?t.quickNote+' '+line:line,person:e.person});
 delete t.quickNote;// Keep older steps on the map without retaining the full journal text.
 while(t.log.length>80)(t.archive??=[]).push(t.log.shift().k);
 t.event=null;s.pending=null;s.phase='result';s.report={title:trailTypes[e.k],text:line,gift,notes:[]};
 s.rewards=s.rewards.slice(-120);extendTrail(s);
}
function campRoll(s){
 if(rng(s)<.5)return -1;
 const v=dice(s,60);return v<30?0:v<50?1:v<57?2:3;
}
function trailCamp(s,e,id){
 const note=removeTrailCard(s,id),tier=campRoll(s);
 const gift=tier<0?null:pick(s,trailPool(s,tier,id));
 const who=e.person?.split(' · ')[0];
 const dawn={Lina:'O último ponto se fecha. Pela primeira vez, os feridos dormem em paz.',Bento:'Do outro lado do rio, uma lanterna pisca três vezes. O barco chegou.',Nara:'Perto do amanhecer, a respiração na mata enfim se cala.'};
 let line='Você deixa a carta '+name(id)+' com '+(who||'o grupo')+'. '+(dawn[who]||'A noite passa devagar.')+' ';
 if(gift){reward(s,gift);line+=verse(s,['Quando abre o grimório, encontra uma carta no lugar da sua. É '+name(gift)+'.','Uma carta espera no seu bolso. É '+name(gift)+'.','As cinzas desenham uma nova carta. Você recebe '+name(gift)+'.'],4)}
 else line+=verse(s,['Da sua carta, sobrou só um punhado de cinzas.','A carta se desfaz na primeira luz do dia.','Você procura a carta nas brasas. Só resta um canto de papel queimado.'],4);
 if(rng(s)<.32){const n=1+dice(s,4);s.gold+=n;line+=' No bolso, você encontra '+n+(n===1?' moeda de ouro.':' moedas de ouro.')}
 if(rng(s)<.4&&s.kingHp<s.kingMax){const n=Math.min(s.kingMax-s.kingHp,2+dice(s,5));s.kingHp+=n;line+=' Seu Rei recupera '+n+' de vida.'}
 trailFinish(s,line+note,gift);
}
function trailDescribe(id){
 const c=CARDS[id],m=c.moves?.[0];
 const tales={
  c1:'A Raposa Lunar desaparece na névoa. Quando a cauda volta a brilhar, o Salto de Névoa já acertou o alvo por 2 de dano.',
  c3:'O Lobo Jovem ainda tropeça nas próprias patas. Mas basta uma Energia qualquer para a Mordida Curta causar 1 de dano.',
  c5:'O Lobo Cinzento arranha por 2 de dano. Com duas Energias, ele ganha impulso e a Investida de Caça causa 4.',
  c8:'Olhe o focinho da Raposa do Mato. Uma vez por rodada, ela fareja as três primeiras cartas do deck e pode trazer uma Fera Básica para a sua mão.',
  c9:'O Cão Guardião dorme com uma orelha em pé. Uma vez por rodada, ele reduz em 1 o dano que outra Fera sua receberia.',
  saci:'Não pisque. O Saci ataca e já está de volta na sua mão, levando tudo o que estava anexado a ele.'
 };
 if(tales[id])return tales[id];
 const gifts=c.titles||[];
 const hint=gifts.includes('Defensor')?'Pode correr para proteger seu Rei. ':gifts.includes('Voar')?'Passa por cima dos Defensores que tentam interceptar o ataque. ':'';
 const move=m?.description||(m?.d>0?'Com '+m.n+', causa '+m.d+' de dano.':'');
 return ('A tinta ganha vida. É '+name(id)+'! '+hint+(c.ab?.d||'')+' '+(move||c.d||'')).trim();
}

const roadTrouble={
 thieves:['Rápido! Uma mão acaba de entrar no seu grimório. Jogue um D20 antes que os ladrões levem uma criatura!',
          'Tem gente no barranco! Segure o grimório e role um D20. Estão atrás das suas criaturas!',
          'A névoa se mexeu. Ladrões! Role um D20 para escapar com suas criaturas.'],
 flood:['Saia da ponte! A água subiu de uma vez. Role um D20 para levar seu Rei à margem.',
        'O rio arrebentou as pedras! Role um D20 antes que a correnteza alcance seu Rei.',
        'A ponte está cedendo. D20, depressa! Seu Rei precisa atravessar.'],
 sprites:['Luzes na sua bolsa! Os duendes farejaram o ouro. Role um D20!',
          'Feche a bolsa! Essas faíscas têm dedos. Role um D20 antes que levem seu ouro.',
          'Ouvi moedas tilintando. Duendes! Role um D20 e agarre a bolsa.']
};
function rollRoadTrouble(s,quick){
 const roll=quick.roll=1+dice(s,20);
 if(quick.kind==='thieves'){
  const ids=trailOfferable(s).filter(id=>CARDS[id].type==='creature');
  if(roll<=9&&ids.length){
   const id=pick(s,ids);
   quick.result='Os ladrões escapam com uma cópia de '+name(id)+'.'+removeTrailCard(s,id);
  }else quick.result=roll<=9?'Os ladrões fogem sem conseguir arrancar uma criatura do grimório.':'Você fecha o grimório nos dedos do ladrão. O bando foge de mãos vazias.';
 }else if(quick.kind==='flood'){
  const damage=roll<=9?Math.min(4,Math.max(0,s.kingHp-1)):0;
  s.kingHp-=damage;
  quick.result=damage?'A correnteza arrasta seu Rei até a margem. Ele perde '+damage+' de vida.':'Seu Rei alcança a margem quando a última tábua cede.';
 }else{
  const loss=Math.min(s.gold,3);
  if(roll>=17){s.gold+=2;quick.result='Os duendes fogem e deixam cair 2 moedas de ouro.'}
  else if(roll<=9&&loss){s.gold-=loss;quick.result='Os duendes saltam da bolsa com '+loss+(loss===1?' moeda de ouro.':' moedas de ouro.')}
  else quick.result='Você aperta o fecho da bolsa. Os duendes somem no escuro.';
 }
}
function trailAction(a,token){
 if(!state?.trail)return;
 const s=clone(state),t=s.trail,e=t.event;
 if(a==='log')return trailLog(s);
 if(a==='close')return draw();
 if(t.quick){
  const quick=t.quick;
  if(a==='roll'&&quick.roll==null)rollRoadTrouble(s,quick);
  else if(a==='resume'&&quick.roll!=null){
   t.quickNote='D20 · '+quick.roll+'. '+quick.result;
   delete t.quick;
   openTrailNode(s,quick.next);
  }else return;
  return worldCommit(s);
 }
 if(s.phase==='result'&&s.report.prizes?.length){
  if(a!=='prize'||!s.report.prizes.includes(token))return;
  const full=false;
  reward(s,token);
  delete s.report.prizes;
  const line=verse(s,['Você guarda '+name(token)+' no grimório.','Uma página dourada acolhe a carta '+name(token)+'.','A carta '+name(token)+' agora é sua.']);
  s.report.text=line;s.report.gift=token;
  t.log.at(-1).line+=' '+line;
  return worldCommit(s);
 }
 if(a==='continue'&&s.phase==='result'){s.phase='map';s.report=null;return worldCommit(s)}
 if(s.phase!=='map')return;
 if(!e){
  if(a!=='node')return;
  const row=t.rows[0],k=availableTrailNodes(t).find(x=>token===row.n+'-'+x);
  if(!k)return;
  if(t.depth>=1&&(t.lastQuick==null||row.n-t.lastQuick>=4)&&rng(s)<.08){
   const kind=pick(s,Object.keys(roadTrouble));
   t.quick={kind,next:k,line:verse(s,roadTrouble[kind],17)};
   t.lastQuick=row.n;
  }else openTrailNode(s,k);
  return worldCommit(s);
 }
 if(e.k==='pass'){
  const c=crossings.find(c=>c.person===e.person);
  if(a==='pay'&&token===e.request&&canPayPassage(s,token)){
   const note=removeTrailCard(s,token);
   trailFinish(s,'Você entrega a carta '+name(token)+'. '+verse(s,c.thanks,7)+note);
  }else if(a==='duel'){
   const opponent={ 'Dário':'patrulha', Rosa:'bandido_batedor', Silas:'flores_morador' };
   const who=e.person.split(' · ')[0];
   trailDuel(s,e,false,false,opponent[who]);
   s.pending.storyEnemy=e.person.split(' · ')[0];
   e.line=duelStory(s,enemyById(s.pending.id),{passage:true});
  }else return;
 }else if(e.k==='inn'){
  if(a==='leave')trailFinish(s,verse(s,['Mara acena da porta. “Se a noite apertar, siga a lanterna.” Você guarda o ouro e volta à estrada.','“Boa estrada!” Mara fecha a porta. Você segue sem gastar ouro.','Você segue sem dormir. A lanterna de Mara ilumina os primeiros passos.'],4));
  else if(a==='rest'){
   const room=rooms.find(r=>r.id===token);
   if(!room||s.gold<room.cost)return;
   const hp=roomHeal(s,room);if(!hp)return;
   s.gold-=room.cost;s.kingHp+=hp;
   const rest={bench:'A palha estala sob o cobertor. Em poucos minutos, seu Rei já está roncando.',bed:'As brasas contam histórias baixinho até seu Rei adormecer.',suite:'A água quente leva a poeira da estrada. Seu Rei dorme até o sol aquecer a janela.'};
   trailFinish(s,verse(s,[rest[room.id],({bench:'Seu Rei se enrola na manta de lã e dorme ao som da chuva.',bed:'O fogo desenha estrelas no teto até seu Rei pegar no sono.',suite:'A banheira se enche de flores. Seu Rei dorme entre lençóis de seda.'})[room.id],({bench:'A palha cheira a verão. Seu Rei fecha os olhos e descansa.',bed:'Mara atiça a lareira. O calor alivia as dores do seu Rei.',suite:'O travesseiro canta uma cantiga de ninar. Seu Rei só acorda com o sol.'})[room.id]],8)+' Por '+room.cost+' moedas, seu Rei recuperou '+hp+' de vida. Agora tem '+s.kingHp+' de '+s.kingMax+'.');
  }else return;
 }else if(e.k==='chest'){
  if(a==='open-chest'){
   const loot=e.chest,rewards=claimChest(s,loot);
   if(!rewards)return toast('Não foi possível abrir este baú.');
   trailFinish(s,'Você abriu o baú de '+royalExpansions[loot.key].name+'. As três cartas foram guardadas no grimório.');
   s.report.chest={key:loot.key,rewards};s.report.notes=rewards.map(x=>x.note);
  }else if(a==='leave')trailFinish(s,'Você deixa o baú para trás e segue viagem.');
  else return;
 }else if(e.k==='grave'){
  if(!chooseNarrative(s,e,a))return;
 }else if(a==='leave'&&['shop','altar','camp','bag'].includes(e.k)){
  if(e.k==='bag'&&e.options.length)return;
  const goodbye={
   shop:e.bought.length?'Íris fecha a mala. Você guarda suas compras no grimório. '+e.bought.map(name).join(', ')+'.':verse(s,['“Só olhando? Também gosto.” Íris sorri e fecha a mala.','“Até a próxima!” A mala de Íris acena com a alça.','Você guarda o ouro. Íris recolhe as cartas com um estalo de dedos.'],4),
   camp:verse(s,['Você se despede. A última brasa some entre as árvores. Suas cartas continuam com você.','Você segue sem deixar uma carta. Uma faísca acompanha seus passos.','Você acena e guarda bem o grimório. O fogo fica pra trás.'],4),
   altar:verse(s,['Você fecha o grimório. A pedra esfria e a trilha volta a aparecer.','Você recua. O altar se cobre de musgo outra vez.','A luz se apaga. Você leva todas as suas cartas consigo.'],4),
   bag:'Você aperta as alças da mochila e volta à estrada.'
  };
  trailFinish(s,goodbye[e.k]);
 }else if(a==='flip'&&e.k==='bag'&&e.options.includes(token)&&CARDS[token]){
  if(!e.open.includes(token))e.open.push(token);
  lastRead="";e.line=trailDescribe(token);
 }else if(a==='take'&&e.k==='bag'&&e.options.includes(token)&&e.open.includes(token)&&CARDS[token]){
  reward(s,token);trailFinish(s,verse(s,['Uma página se abre sozinha. O nome de '+name(token)+' aparece em tinta dourada. Agora vocês viajam juntos.','Um novo nome surge entre as páginas. É '+name(token)+'. A partir de hoje, vocês dividem a estrada.','Você guarda a carta de '+name(token)+' no grimório. Um segundo par de passos acompanha os seus.']),token);
 }else if(a==='select'&&['camp','altar'].includes(e.k)&&(e.k==='camp'?campOffers(s,e):e.options)?.includes(token)&&s.deck[token]){
  e.selected=token;
 }else if(a==='give'&&token===e.selected&&s.deck[token]){
  if(e.k==='camp'&&campOffers(s,e).includes(token))trailCamp(s,e,token);
  else if(e.k==='altar'&&peers(token,e.gift)&&(s.deck[e.gift]||0)<4){
   removeTrailCard(s,token,e.gift);reward(s,e.gift);
   if(deckErrors(s).length)return toast('Esta troca deixaria seu deck inválido.');
   trailFinish(s,verse(s,['A luz azul consome '+name(token)+'. No lugar, '+name(e.gift)+' entra no seu deck.','A pedra aceita '+name(token)+'. Seu deck recebe '+name(e.gift)+'.','A carta '+name(token)+' se desfaz em faíscas. Elas se juntam no seu deck e formam '+name(e.gift)+'.']),e.gift);
  }else return;
 }else if(a==='buy'&&e.k==='shop'){
  const i=e.stock.findIndex(x=>x&&x.id===token);if(i<0)return;
  const x=e.stock[i];if(s.gold<x.cost)return;
  s.gold-=x.cost;reward(s,token);e.bought.push(token);e.stock[i]=trailStock(s,i,token);
  e.line=verse(s,['Você guarda '+name(token)+'. ','Íris entrega a carta '+name(token)+'. ','A carta '+name(token)+' desliza até o seu grimório. '],e.bought.length+4)+(e.stock[i]?'Uma nova carta toma o lugar dela.':'A última carta da pilha é sua.');
  e.speech=e.stock[i]?verse(s,['Espere, essa aqui quase escapou!','Mais uma espiadinha?','Veja só o que saiu da mala.'],e.bought.length):'Dessa pilha não sobrou nem poeira.';

 }else return;
 worldCommit(s);
}
function bossSpoils(s,cards){
 const pool=Object.keys(cards).filter(id=>cards[id]>0&&CARDS[id]&&CARDS[id].type!=='king'&&!isBasicEnergy(id));
 const prize=[];
 const ultra=id=>CARDS[id].rar===ranks[3];
 const rare=id=>[ranks[1],ranks[2]].includes(CARDS[id].rar);
 function take(list){
  if(!list.length)return;
  const fresh=list;
  const id=pick(s,fresh.length?fresh:list);
  prize.push(id);pool.splice(pool.indexOf(id),1);
 }
 if(rng(s)<.08)take(pool.filter(ultra));
 while(prize.length<3&&pool.length){
  const best=pool.filter(rare),other=pool.filter(id=>!ultra(id));
  take(best.length?best:other.length?other:pool);
 }
 return shuffle(s,prize);
}
function finishTrailBattle(s,win,p,notes){
 const t=s.trail,e=t.event;
 if(!win){
  s.phase='lost';s.report={title:'Fim da jornada',text:verse(s,['Seu Rei cai diante de '+p.enemy+'. A última página se fecha. Por hoje, vou guardar a sua história.','A coroa do seu Rei toca o chão. '+p.enemy+' venceu. Aqui termina a jornada.','Você perdeu o duelo contra '+p.enemy+'. O mapa se desfaz entre seus dedos.'],4),notes:[]};return;
 }
 if(e.k==='grave'&&e.narrative?.selected==='challenge'){
  const n=e.narrative, gold=1+dice(s,3);
  s.gold+=gold;
  const id=n.enemy===p.id&&p.cards[n.prize]&&narrativeRewardPool([n.prize]).length?n.prize:null;
  if(id)notes.push(reward(s,id));
  trailFinish(s,n.winText+(id?' Você recebe '+name(id)+'.':'')+' Você recolhe '+gold+' moeda(s) de ouro.',id);
  s.report.notes=notes;if(id)s.report.giftFinish=s.lastGiftFinish;
  return;
 }
 const boss=e.k==='boss',gold=boss?8+dice(s,6)+t.bosses:1+dice(s,3);
 s.gold+=gold;
 const prizes=boss?bossSpoils(s,s.pending.cards):[];
 const royal=boss&&newStoryKings.includes(p.king)&&!D.royalEarned?.[p.king]&&!s.royalRewards?.includes(p.king)?p.king:null;
 if(royal){(s.royalRewards??=[]).push(royal);finishReward(s,royal);}
 const line=e.k==='grave'?verse(s,['“Tá bom, tá bom! Pode passar.” Caveirinho recolhe os ossos e volta ao posto. Você parte sem ele.','“Já chega! Você venceu!” Caveirinho abre caminho e fica na cova.','“Minha costela!” Caveirinho sai da frente. Você segue sem ele.'],4):boss?verse(s,['A coroa de '+p.enemy+' se parte. Do outro lado da passagem, uma estrada nova se desenha no mapa.','Você venceu '+p.enemy+'. A coroa vira pó e revela outra trilha.','O portão cede. A vitória sobre '+p.enemy+' abriu a estrada.'],4):verse(s,['Você vence o duelo contra '+p.enemy+'. Só agora os pássaros voltam a cantar.','Você derrota '+p.enemy+'. A estrada volta a aparecer sob a poeira.','A última carta de '+p.enemy+' cai no chão. A vitória é sua.']);
 trailFinish(s,line+' Você recolhe '+gold+(gold===1?' moeda de ouro.':' moedas de ouro.')+(royal?' O Rei '+name(royal)+' agora está na coleção.':''),royal);
 s.report.notes=notes;
 if(prizes.length){
  s.report.prizes=prizes;
  s.report.text+=' '+verse(s,['Separei estas cartas do baralho de '+p.enemy+'. Escolha uma.','Estas cartas estavam com '+p.enemy+'. Qual delas vai guardar?','Guarde uma lembrança do duelo. Escolha uma das cartas de '+p.enemy+'.']);
 }
}
const trailBtn=(a,label,id='',disabled=false)=>actionButton('t-'+a,label,id,disabled);
function trailFrame(s,line,html,speech='',sidebar=''){
 const scene=!!sidebar||html.startsWith('<section class="vTable');
 const talk='<div class="vEyes" aria-hidden="true"><i></i><i></i></div><div class="vSpeech" aria-live="polite"><p data-narrate>'+esc(line)+'</p>'+speech+'</div><div class="vBar"><b>♥ '+s.kingHp+'/'+s.kingMax+'</b><b>◈ '+s.gold+' ouro</b><span>Casa '+s.trail.depth+'</span>'+trailBtn('log','Diário')+'</div>';
 set(header(html.startsWith('<div class="vRoute"'))+'<main class="vigil"'+(s.trail.quick&&!sidebar&&html.startsWith('<section class="vTable vQuick"')?' data-urgent':'')+'>'+(scene?'<div class="vTalk">'+talk+sidebar+'</div>':talk)+html+'</main>',scene);
}
function trailLog(s){
 const t=s.trail;
 trailFrame(s,'Passe o dedo pela tinta. Cada linha guarda um pedaço do caminho que você fez.', '<section class="vLog">'+trailBtn('close','Voltar à jornada')+'<h2>'+esc(ORIGINS[s.origin]?.title||'Jornada')+'</h2><p>'+esc(s.world?.campaign?.truth||'Proteja seu Rei e derrote os chefes que guardam a estrada.')+'</p><p>Chefes vencidos · '+t.bosses+'</p>'+t.log.slice().reverse().map(x=>'<p><b>'+x.n+' · '+trailTypes[x.k]+'</b> '+esc(x.person||'')+'<br>'+esc(x.line)+'</p>').join('')+(s.phase==='map'?actionButton('abandonAdventure','Recomeçar história'):'')+'</section>');
}
const marks={
 pass:'M3 21V11A9 9 0 0 1 21 11V21H16V12A4 4 0 0 0 8 12V21ZM12 2V7M4 7L9 10M20 7L15 10',
 inn:'M2 11L12 3L22 11M5 9V21H19V9M9 21V14H15V21M12 8V11M10.5 9.5H13.5',
 bag:'M8 10V7Q8 2 12 2Q16 2 16 7V10M5 9Q12 6 19 9L21 21H3ZM7 14H17M12 14V17',
 chest:'M3 10V7Q3 4 7 4H17Q21 4 21 7V10ZM3 10H21V20H3ZM10 10V14H14V10M6 5V20M18 5V20',
 altar:'M3 17L12 3L21 17ZM12 10V22M6 21H18',
 camp:'M11 2C12 9 5 9 6 15C6 20 11 20 12 17C17 21 23 13 15 8L14 11ZM3 19L21 23M21 19L3 23',
 shop:'M3 10L6 3H18L21 10ZM5 11V21H19V11M9 21V15H15V21M10 3L9 10M14 3L15 10',
 fight:'M3 3L8 4L20 20M21 3L16 4L4 20M2 15L9 22M22 15L15 22M3 3L4 8L12 16M21 3L20 8L14 14',
 boss:'M2 5L7 11L12 3L17 11L22 5L19 18H5ZM6 22H18',
 grave:'M3 4Q8 2 12 6Q16 2 21 4V19Q16 17 12 21Q8 17 3 19ZM12 6V21M6 8L9 9M15 9L18 8M6 12L9 13M15 13L18 12'
};
function trailDirections(s,paths,forced){
 const t=s.trail,last=t.log.at(-1)?.k;
 if(forced)return paths[0]==='boss'?verse(s,[
  'Uma coroa de ferro fecha a estrada como um portão. O dono dela espera por você. É hora de desafiar o chefe.','Um trono vazio desliza até a estrada. O chefe se levantou para enfrentar você.',
  'Até os corvos se calam. Vê a coroa na névoa? Só passaremos se o seu Rei vencer esse duelo.'
 ]):verse(s,[
  'Pare. Está ouvindo? São passos dos dois lados da trilha. Proteja seu Rei, teremos de lutar.','As pegadas à nossa frente dão meia-volta. Estão vindo até nós! Prepare seu Rei.',
  'A trilha se fecha atrás de você. Alguém acaba de tirar a primeira carta. Abra o grimório, não há como fugir.'
 ]);
 const signs={
  pass:['uma sentinela pede ajuda','alguém vigia um portão','um viajante barra a passagem'],
  inn:['brilha a lanterna da taverna','há uma taverna de janelas acesas','uma taverna abre as portas'],
  camp:['há gente junto à fogueira','alguém atiça as brasas','uma fogueira estala na clareira'],
  shop:['uma mercadora espalha suas cartas','uma mercadora abre a mala','uma mercadora chama você'],
  grave:['uma história começa além da névoa','alguém espera sua decisão','o destino esconde um novo encontro'],
  bag:['dois viajantes pedem passagem','dois viajantes esperam companhia','dois viajantes acenam'],
  chest:['um baú reluz entre as raízes','um baú esquecido repousa na trilha','um brasão dourado brilha sobre um baú'],
  altar:['um altar pulsa em azul','uma carta flutua sobre o altar','um altar pede uma oferenda'],
  fight:['um inimigo monta guarda','alguém espera por um duelo','um desafiante saca uma carta']
 };
 const clues=paths.map((k,j)=>verse(s,signs[k]||['a trilha continua'],j+1));
 const start=!t.depth?verse(s,['Chegue mais perto.','A mata acordou.','Olhe além da névoa.']):
  verse(s,({
   pass:['A passagem ficou para trás.','A estrada se abre outra vez.','O caminho é seu.'],
   boss:['Além do portão, o mapa se estende.','O mapa ganha um novo trecho.','Outra região surge na névoa.'],
   fight:['A poeira baixa.','O silêncio volta.','A última faísca se apaga.'],
   shop:['A banca fica para trás.','A mala se fecha.','Íris acena de longe.'],
   grave:['Mais uma história fica para trás.','O grimório guarda sua decisão.','A estrada se abre para um novo capítulo.'],
   altar:['A luz azul se apaga.','A pedra se cala.','O altar vira pó.'],
   camp:['A fumaça fica para trás.','O vento leva as cinzas.','A fogueira some de vista.'],
   inn:['A lanterna ainda brilha ao longe.','A taverna fica para trás.','Mara acena da janela.'],
   bag:['A mochila balança no seu ombro.','Você aperta as alças.','A trilha faz uma curva.'],
   chest:['O baú fica para trás.','As cartas repousam no grimório.','A estrada esconde seus próximos segredos.']
  })[last]||[''],9);
 const guide=paths.length===1?'Adiante, '+clues[0]+'.':
  'À esquerda, '+clues[0]+'. À direita, '+clues.at(-1)+'.';
 const ask=paths.length>1?verse(s,['Por onde vamos?','Qual trilha você escolhe?','O que chama sua atenção?'],5):'';
 return [start,guide,ask].filter(Boolean).join(' ');
}
function trailMap(s){
 const t=s.trail,rows=t.rows,current=t.lane??0,pathsNow=availableTrailNodes(t);
 const pointX=lane=>180+lane*54;
 const cols=i=>rows[i].kinds.map((_,j)=>pointX(trailLane(rows[i],j)));
 let paths='',nodes='',trees='';
 for(let i=0;i<3;i++)cols(i).forEach((x,j)=>{
  const y=242-i*96,k=rows[i].kinds[j];
  const lane=trailLane(rows[i],j);
  const prevLanes=i?rows[i-1].kinds.map((_,p)=>trailLane(rows[i-1],p)):[current];
  for(const from of prevLanes.filter(p=>connectsTrail(p,lane))){
   const prev=pointX(from);
   paths+='<path d="M'+prev+' '+(y+96)+' C'+prev+' '+(y+50)+' '+x+' '+(y+54)+' '+x+' '+y+'"/>';
  }
  const blocked=i===0&&!pathsNow.includes(k);
  nodes+='<button '+(blocked?'class="vUnreachable" ':'')+'style="left:'+x/3.6+'%;top:'+y/3.7+'%" data-a="t-node" data-id="'+rows[i].n+'-'+k+'" '+(i||blocked?'disabled':'')+(blocked?' aria-label="'+esc(trailTypes[k])+' · fora da sua trilha"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+marks[k]+'"/></svg>'+trailTypes[k]+'</button>';
 });
 for(let i=0;i<88;i++){
  const x=(i*73+t.depth*19)%360,y=(i*47+13)%365;
  if(x<30||x>330||!rows.some((_,j)=>cols(j).some(cx=>Math.abs(x-cx)<48&&Math.abs(y-242+j*96)<48))&&Math.abs(x-180)>66)trees+='<use href="#fir" x="'+x+'" y="'+y+'"/>';
 }
 const archive=t.archive||[],offset=t.depth-t.log.length-archive.length;
 const past=archive.map((k,i)=>({k,n:offset+i+1})).concat(t.log).reverse().map(x=>'<li><svg viewBox="0 0 24 24"><path d="'+marks[x.k]+'"/></svg>'+x.n+' · '+trailTypes[x.k]+'</li>').join('');
 const forced=rows[0].kinds.length===1&&['fight','boss'].includes(pathsNow[0]);
 const warning=pathsNow.includes('boss')||(pathsNow.includes('fight')&&s.kingHp*2<=s.kingMax&&verse(s,[true,false,false],20));
 const advice=warning?verse(s,[
  'Sente o peso no ar? Antes de seguir, abra seu grimório e escolha quem pode proteger seu Rei.',
  'Há um duelo à frente. Ainda dá tempo de trocar as cartas que vêm falhando com você.',
  'Escute o silêncio. Quem guarda essa trilha é forte. Reveja o grimório enquanto ainda estamos no mapa.'
 ],21):'';
 const line=[trailDirections(s,pathsNow,forced),advice].filter(Boolean).join(' ');
 trailFrame(s,line,'<div class="vRoute" tabindex="0" role="region" aria-label="Mapa e caminho percorrido"><section class="vMap" aria-label="Mapa da jornada"><svg viewBox="0 0 360 370" aria-hidden="true"><defs><g id="fir"><path d="M0 0L-6 12H-3L-9 20H-1V24H1V20H9L3 12H6Z"/></g></defs><g opacity=".48">'+trees+'</g><g stroke="#502710" fill="none" stroke-width="2.4" stroke-dasharray="5 5">'+paths+'</g><circle cx="'+pointX(current)+'" cy="338" r="8"/><text x="'+pointX(current)+'" y="360" text-anchor="middle" font-size="12">Você</text></svg>'+nodes+'</section>'+(past?'<ol class="vPast" aria-label="Caminho percorrido">'+past+'</ol>':'')+'</div><small class="vGuide">'+(forced?'Combate obrigatório · Prepare seu deck':pathsNow.length===1?'Siga pela casa ligada à sua trilha':'Escolha uma das casas iluminadas')+'</small>');
 const view=root.querySelector('.vRoute');
 focusRoute(view);
 mapResize?.observe(view);
}
function eventCard(id,caption=''){
 return '<div class="storyTile">'+inspectTile(id)+'<strong>'+esc(name(id))+'</strong>'+(caption?'<small>'+esc(caption)+'</small>':'')+'</div>';
}
function campCards(s,ids,selected){
 return '<div class="campList" tabindex="0" role="region" aria-label="Cartas disponíveis para entregar">'+(ids.length?ids.map(id=>
  '<div class="campRow'+(id===selected?' vSelected':'')+'">'+inspectTile(id)+'<strong>'+esc(name(id))+'<small class="vCopies">'+esc(copiesInGrimoire(s,id))+'</small></strong>'+
  '<button data-a="t-select" data-id="'+esc(id)+'" aria-pressed="'+(id===selected)+'">'+(id===selected?'Selecionada':'Selecionar')+'</button></div>'
 ).join(''):'<p>Não há cartas disponíveis para entregar.</p>')+'</div>';
}
function copiesInGrimoire(s,id){
 return (s.deck[id]||0)+' no deck · '+(s.inventory[id]||0)+' no grimório';
}
function trailCards(s,ids,selected){
 return '<div class="vCards">'+ids.map(id=>'<div class="'+(id===selected?'vSelected':'')+'">'+eventCard(id,copiesInGrimoire(s,id))+trailBtn('select',id===selected?'Selecionada':'Selecionar',id)+'</div>').join('')+'</div>';
}
function inspectTile(id,finish){
 const exact=Object.hasOwn(CardFinishes.labels,finish);
 return '<button class="vInspect" data-a="inspect" data-id="'+esc(id)+'"'+(exact?' data-loot-finish="'+finish+'"':'')+' aria-label="Ampliar '+esc(name(id))+'">'+cardHTML(CARDS[id],null,undefined,exact?finish:CardFinishes.preferred(D,id))+'</button>';
}
function shopView(s,e,leave){
 const offers=e.stock.map((x,i)=>{
  const tier=['Comum','Rara','Super rara'][i];
  if(!x)return '<div class="vSold">'+tier+' · Esgotado</div>';
  const short=s.gold<x.cost;
  return '<div class="vOffer"><small>'+tier+'</small>'+inspectTile(x.id)+
    '<strong>'+esc(name(x.id))+'</strong><button data-a="t-buy" data-id="'+esc(x.id)+'" '+
    (short?'disabled ':'')+'aria-label="'+(short?'Ouro insuficiente para comprar ':'Comprar ')+esc(name(x.id))+' por '+x.cost+' de ouro">'+
    (short?'Preço':'Comprar')+' <b>◈ '+x.cost+'</b></button></div>';
 }).join('');
 const purchases=e.bought.length?'<section class="vPurchases" aria-label="Suas compras"><span>Compras <b>'+e.bought.length+'</b></span><div>'+e.bought.slice().reverse().map(inspectTile).join('')+'</div></section>':'<span class="vShopTip">Toque na carta para ampliar</span>';
 trailFrame(s,e.line,'<section class="vOffers" aria-label="Cartas à venda">'+offers+'</section>',e.speech?'<blockquote data-narrate data-person="Íris" data-role="mercadora" data-gender="f">'+esc(e.speech)+'</blockquote>':'',purchases+leave);
}
function trailDraw(s){
 const previousList=root.querySelector('.campList'),previousTop=previousList?.scrollTop;
 const t=s.trail,e=t.event,r=s.report,leave=trailBtn('leave','Seguir viagem');
 if(s.phase==='result'&&r.chest){
  const chest=r.chest;
  return trailFrame(s,r.text,'<section class="vTable vChest"><h2>'+esc(royalExpansions[chest.key]?.name||'Baú de cartas')+'</h2><div class="vCards vReveal vSpoils vChestRewards">'+chest.rewards.map(x=>'<div class="storyTile">'+inspectTile(x.id,x.finish)+'<strong>'+esc(name(x.id))+'</strong><small>'+esc(CARDS[x.id].rar+' · '+CardFinishes.labels[x.finish])+'</small></div>').join('')+'</div><p>3 cartas recebidas · Adicionadas ao inventário da jornada.</p>'+trailBtn('continue','Voltar ao mapa')+'</section>');
 }
 if(s.phase==='result'&&r.prizes?.length){
  const cards=r.prizes.map(id=>'<div>'+eventCard(id,CARDS[id].rar)+trailBtn('prize','Escolher',id)+'</div>').join('');
  return trailFrame(s,r.text,'<section class="vTable"><div class="vCards vReveal vSpoils">'+cards+'</div></section>');
 }
 if(s.phase==='result'||s.phase==='lost')return trailFrame(s,r.text,'<section class="vTable">'+(r.gift?(r.giftFinish?'<div class="storyTile">'+inspectTile(r.gift,r.giftFinish)+'<strong>'+esc(name(r.gift))+'</strong><small>'+esc(CardFinishes.labels[r.giftFinish])+' · Recebida</small></div>':eventCard(r.gift,'Recebida')):'')+(s.phase==='lost'?actionButton('restart','Nova jornada'):trailBtn('continue','Voltar ao mapa'))+'</section>');
 if(t.quick){
  const quick=t.quick,rolled=quick.roll!=null;
  return trailFrame(s,rolled?quick.result:quick.line,'<section class="vTable vQuick"><strong class="vDie">'+(rolled?quick.roll:'D20')+'</strong>'+ (rolled?trailBtn('resume','Seguir para '+trailTypes[quick.next]):trailBtn('roll','Rolar D20'))+'</section>');
 }
 if(!e)return trailMap(s);
 let html='',speech='';
 if(s.phase==='battle'){
  const p=adventureOpponent(s),a=s.pending.aura,err=deckErrors(s);
  html=eventCard(CARDS[p.icon]?p.icon:p.king,'')+'<div class="vEnemy"><strong>'+esc(p.enemy)+' · ♥ '+s.pending.hp+'</strong><small>Coroa adversária · '+esc(crownName(p.king))+'</small>'+(a?'<p>Criaturas inimigas de '+elements[a.element]+' recebem +'+a.attack+' de ataque.</p>':'')+esc(err[0]||'')+actionButton('battle','Enfrentar', '',!!err.length)+'</div>';
 }else if(e.k==='pass'){
  const [who,role]=e.person.split(' · '),c=crossings.find(c=>c.person===e.person);
  speech='<blockquote data-narrate data-person="'+esc(who)+'" data-role="'+esc(role)+'" data-gender="'+c.gender+'">'+esc(e.speech)+'</blockquote>';
  const ok=canPayPassage(s,e.request);
  html=eventCard(e.request,copiesInGrimoire(s,e.request))+'<div class="vEnemy"><strong>'+esc(e.person)+'</strong>'+trailBtn('pay',ok?'Entregar 1 cópia e passar':'Falta no deck',e.request,!ok)+trailBtn('duel','Desafiar para um duelo')+'</div>';
 }else if(e.k==='chest'){
  html='<svg class="vChestArt" viewBox="0 0 280 180" role="img" aria-label="Baú antigo fechado"><defs><linearGradient id="chestWood" x2="0" y2="1"><stop stop-color="#8b4b28"/><stop offset="1" stop-color="#3f2118"/></linearGradient><linearGradient id="chestMetal" x2="1" y2="1"><stop stop-color="#ffdc80"/><stop offset=".6" stop-color="#b47b32"/><stop offset="1" stop-color="#6f401c"/></linearGradient></defs><ellipse cx="140" cy="162" rx="108" ry="12" fill="#100b0a" opacity=".65"/><path d="M36 80V61Q36 28 70 24H210Q244 28 244 61V80Z" fill="url(#chestWood)" stroke="#2c170f" stroke-width="5"/><rect x="36" y="80" width="208" height="73" rx="8" fill="url(#chestWood)" stroke="#2c170f" stroke-width="5"/><path d="M62 27H80V153H62ZM200 27H218V153H200ZM36 76H244V90H36Z" fill="url(#chestMetal)" stroke="#70401b" stroke-width="2"/><path d="M126 69H154L160 84V110L140 124L120 110V84Z" fill="url(#chestMetal)" stroke="#ffe1a0" stroke-width="2"/><circle cx="140" cy="91" r="5" fill="#321e15"/><path d="M140 94V105" stroke="#321e15" stroke-width="5" stroke-linecap="round"/></svg>'+(e.chest?'<h2>Baú de coleção</h2><strong>'+esc(royalExpansions[e.chest.key].name)+'</strong><p>Três cartas da mesma expansão. Nenhum custo.</p>'+trailBtn('open-chest','Abrir baú'): '<p>Não há cartas neste baú.</p>')+leave;
  return trailFrame(s,e.line,'<section class="vTable vChest">'+html+'</section>');
 }else if(e.k==='bag'){
  html='<div class="vCards vReveal">'+e.options.map((id,i)=>e.open.includes(id)?'<div>'+eventCard(id)+trailBtn('flip','Ouvir descrição',id)+trailBtn('take','Levar comigo',id)+'</div>':'<button class="vBack" data-a="t-flip" data-id="'+esc(id)+'"><span>✧</span>Virar carta '+(i+1)+'</button>').join('')+'</div>'+(!e.options.length?leave:'');
 }else if(e.k==='inn'){
  speech='<blockquote data-narrate data-person="Mara" data-role="taverneira" data-gender="f">'+esc(e.speech)+'</blockquote>';
  const options=rooms.map(r=>{
   const heal=roomHeal(s,r),short=Math.max(0,r.cost-s.gold);
   return '<button data-a="t-rest" data-id="'+r.id+'" '+(!heal||short?'disabled':'')+'><span><strong>'+r.title+'</strong><small>'+r.bed+'</small></span><span class="innHeal">'+(heal?'♥ +'+heal:'Vida cheia')+'</span><span class="innPrice">◈ '+r.cost+(short&&heal?'<small>Falta '+short+'</small>':'')+'</span></button>';
  }).join('');
  return trailFrame(s,e.line,'<section class="vTable vInn" aria-label="Hospedagem"><h2>Taverna da Lanterna</h2>'+options+leave+'</section>',speech);
 }else if(e.k==='shop'){
  return shopView(s,e,leave);
 }else if(e.k==='grave'){
  const n=e.narrative,opponent=n&&enemyById(n.enemy);
  html='<h2>'+esc(n?.title||'Narrativa')+'</h2><div class="vNarrativeChoices">'+(n&&opponent?actionButton('t-help',n.help,'',false,'Recompensa: uma carta')+actionButton('t-challenge',n.fight,'',false,'Deck: '+opponent.name+' · '+opponent.difficulty+' · Recompensa se vencer: carta e ouro'):'')+actionButton('t-leave','Seguir viagem','',false,'Sem recompensa ou combate')+'</div>';
  return trailFrame(s,e.line,'<section class="vTable vNarrative">'+html+'</section>');
 }
 else{
  if(e.k==='camp'){
   speech='<blockquote data-narrate data-person="'+esc(e.person.split(' · ')[0])+'" data-role="'+esc(e.person.split(' · ')[1])+'" data-gender="'+(e.person.startsWith('Bento')?'m':'f')+'">'+esc(campSpeech(s,e))+'</blockquote>';
   html='<svg class="vFire" viewBox="0 0 320 84" aria-hidden="true"><defs><g id="traveller" fill="#1c1010" stroke="#ad6434" stroke-width="1.6"><path d="M0 66L4 31Q14 18 24 31L32 66Z"/><path d="M2 24Q6 -2 18 2L28 23Q15 34 2 24Z"/><path d="M8 20L16 10L22 22Z" fill="#090707"/><path d="M28 60L33 12"/></g></defs><use href="#traveller" x="30" y="9"/><use href="#traveller" x="85" y="3"/><use href="#traveller" x="205" y="5"/><use href="#traveller" x="254" y="11"/><path d="M136 76L184 66M136 66L184 76" stroke="#be693e" stroke-width="6"/><path d="M160 8Q166 32 173 30Q195 60 160 66Q130 61 146 30Q148 37 154 36Z" fill="#ff711c"/><path d="M160 35Q180 55 160 65Q143 58 160 35" fill="#ffde74"/></svg><small>'+esc(e.person)+'</small>';
  }else if(e.gift)html=eventCard(e.gift,'Você recebe')+'<div class="vSlot">'+(e.selected?eventCard(e.selected,'Você perde'):'Escolha uma carta para sacrificar')+'</div>';
  const ids=e.k==='camp'?campOffers(s,e):e.options?.filter(id=>s.deck[id])||[];
  html='<div class="vTradeTop">'+html+'</div>'+(e.k==='camp'?campCards:trailCards)(s,ids,e.selected)+'<div class="vActions">'+(ids.includes(e.selected)?trailBtn('give',(e.k==='camp'?'Entregar ':'Sacrificar ')+name(e.selected),e.selected):'')+leave+'</div>';
 }
 trailFrame(s,e.line,'<section class="vTable'+(s.phase==='battle'||e.k==='pass'?' vBattle':e.k==='camp'?' vTrade vCamp':e.k==='altar'?' vTrade':'')+'">'+html+'</section>',speech);
 const list=root.querySelector('.campList');
 if(list){
  if(previousList)list.scrollTop=previousTop;
  const row=list.querySelector('.vSelected');
  if(row){
   const box=row.getBoundingClientRect(),frame=list.getBoundingClientRect();
   if(box.top<frame.top)list.scrollTop+=box.top-frame.top-4;
   else if(box.bottom>frame.bottom)list.scrollTop+=box.bottom-frame.bottom+4;
  }
 }else if(e.selected)root.querySelector('.vTrade .vSelected')?.scrollIntoView({block:'nearest',inline:'center'});
}

function click(e){
 const b=e.target.closest('[data-a]');if(!b||b.disabled||b.dataset.wait!==undefined)return;const a=b.dataset.a,id=b.dataset.id;
 if(a.startsWith('recover-'))return recoveryAction(a.slice(8),id);
 if(a.startsWith('t-'))return trailAction(a.slice(2),id);
 if(a==='migrate'&&state&&!state.trail&&state.phase==='map'&&confirm('Entrar na jornada infinita? Você mantém Rei, vida, ouro e cartas. O caminho antigo será encerrado.'))return beginTrail(clone(state));
 if(a==='opening')return openingAction(id);
 if(a==='path')return pickPath(id);
 if(a==='road')return travelAction(id);
 if(a==='journal'&&state?.book)return journal(state);
 if(['arc','store','pay','shop','offer','purchase','remedy','useRemedy','challenge','commit','review','finishOld'].includes(a))return encounter(a,id);
 if(a==='sound'){ARCANE_AUDIO.open();return}
 if(a==='menu')return menu();if(a==='start'){const d=deckList('rogue').find(x=>x.id===id);if(!d||state||storageError)return;const seed=(globalThis.crypto?.getRandomValues(new Uint32Array(1))[0]??Date.now())>>>0;const s=makeState(d,seed);if(!deckErrors(s).length){s.gold=3;return beginTrail(s)}return;}
 if(a==='worldBack')return draw();
 if(a==='restart'||a==='abandonAdventure'){if(a==='restart'&&state?.phase==='lost'&&!recoveryReceipt(state))return toast('Salve as cartas recuperadas antes de recomeçar.');if(a==='restart'?!['won','lost'].includes(state?.phase):state?.phase!=='map')return;if(!confirm(a==='restart'?'Começar outra aventura? O registro atual será substituído.':'Abandonar a aventura atual? Você perderá somente o progresso e os recursos deste modo.'))return;try{localStorage.removeItem(OLD);localStorage.removeItem(KEY);state=null;deathPage=0;startScreen();}catch(e){toast('Não foi possível remover o save.');}return;}
 if(a==='advance')return advance(+id);if(a==='choice')return finishChoice(+id);if(a==='special')return specialAction(id);if(a==='buy')return specialAction('buy',id);if(a==='next')return next();if(a==='battle')return launch();if(a==='counterTrap')return launch(id);if(a==='inventory')return inventory();if(a==='inspect')return inspectCard(id,undefined,b.dataset.lootFinish);
}
root.addEventListener('click',click);btn.addEventListener('click',startScreen);
})();

