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
 const origin=s.origin, names=shuffle(s,NPC_NAMES),profiles=['fenrir','curupira','cacador','elite_serpentes','elite_flora','elite_dragoes'].map(enemyById).filter(Boolean),p=pick(s,profiles);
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
 if(!w.edges[edge]&&['road','woods','ruins'].includes(id)){w.edges[edge]=true;if(rng(s)<.35){worldBattle(s,id==='ruins'?'presas':'patrulha',false,true);s.report={title:'Emboscada',text:'Uma criatura ou patrulha o surpreende na trilha. O adversário pode começar com uma armadilha preparada.',notes:[]};}}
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
 else if(action==='sell'&&['village','camp'].includes(loc)&&CARDS[id]&&CARDS[id].type!=='king'&&!isBasicEnergy(id)&&owned(s,id)>(s.deck[id]||0)){s.inventory[id]--;const n=value(id);s.gold+=n;worldReport(s,'Comércio','O comerciante aceita sua carta.',['−1 '+name(id),'+'+n+' moedas']);}
 else if(action==='job'&&loc==='village'&&!w.side.delivery){w.side.delivery='active';worldReport(s,'Pedido da curandeira','A curandeira pede um Antídoto para tratar um morador. Você pode trazer a carta quando quiser.');}
 else if(action==='deliver'&&loc==='village'&&w.side.delivery==='active'&&owned(s,'antidoto')>0){const r=apply(s,outcome('',spend('antidoto'),money(4),flag('villageAlly')));w.side.delivery='done';worldReport(s,'Pedido concluído','O morador se recupera e a vila agradece.',r.notes);}
 else if(action==='hunt'&&['woods','ruins'].includes(loc)&&!w.side['hunt_'+loc]){w.side['hunt_'+loc]='active';worldBattle(s,loc==='woods'?'raposa':'cacador');s.pending.job='hunt_'+loc;}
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
`;document.head.appendChild(style);
const btn=document.querySelector('#adventureMode')||document.createElement('button');btn.id='adventureMode';btn.classList.add('primary');btn.textContent='Modo História';if(!btn.isConnected)document.querySelector('#modes').insertBefore(btn,document.querySelector('#free'));
let state=null, storageError='', draft=null;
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
 for(const [id,q] of Object.entries(cards))if(!CARDS[id]||CARDS[id].type==='king'||!Number.isInteger(q)||q<1||q>Math.min(60,owned(s,id)))errors.push('Quantidade inválida: '+name(id));
 return errors;
}
function persist(s){
 try{localStorage.setItem(KEY,JSON.stringify(s));state=s;storageError='';return true;}
 catch(e){storageError='Não foi possível salvar a aventura. A ação não foi aplicada.';toast(storageError);return false;}
}
function load(){
 try{const raw=localStorage.getItem(KEY)||localStorage.getItem(OLD);if(!raw)return null;const s=JSON.parse(raw);
 if(s.version===1){s.version=VERSION;if(s.world)beginBook(s)}
 if(s.version!==VERSION||!REGIONS[s.region]||!CARDS[s.king]||!Array.isArray(s.route)||!s.route.length||!Number.isInteger(s.position)||s.position<0||s.position>=s.route.length||!['origin','prologue','map','event','battle','result','won','lost'].includes(s.phase)||!s.inventory||!s.deck||!Array.isArray(s.history)||!s.flags)throw Error('save incompatível');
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
 let i=0;return [{type:'start',id:'start'}].concat(sequence.map(id=>id==='fight'?{type:'battle',id:['patrulha','raposa','presas'][i++]}:id==='boss'?{type:'boss',id:REGIONS[s.region].boss}:special[id]?{type:id,id}:{type:'event',id}));
}
function makeState(d,seed){
 const s={version:VERSION,seed,rng:seed,region:'forest',king:d.king,kingMax:CARDS[d.king].hp,kingHp:CARDS[d.king].hp,deck:clone(d.cards),inventory:{},gold:0,position:0,phase:'origin',origin:null,flags:{},history:[],rewards:[],route:[{type:'start',id:'start'}],pending:null};
 for(const [id,n] of Object.entries(d.cards))if(!isBasicEnergy(id))s.inventory[id]=Math.min(4,n);
 return s;
}
function chooseOrigin(id){
 if(state?.phase!=='origin'||!Object.hasOwn(ORIGINS,id))return;
 const s=clone(state),o=ORIGINS[id];s.origin=id;s.flags['origin_'+id]=true;s.world=newWorld(s);beginBook(s);s.phase='prologue';s.history.push({position:0,event:'origin',choice:o.title,result:s.world.campaign.truth});if(persist(s))draw();
}
function enterWorld(){if(state?.phase!=='prologue')return;const s=clone(state);s.phase='map';if(persist(s))draw();}
function reward(s,id){
 if(!CARDS[id]||CARDS[id].type==='king'||isBasicEnergy(id))return '';
 if(owned(s,id)>=4){
 const alt=goods.find(k=>owned(s,k)<4);if(alt)return reward(s,alt);return 'Limite de cópias atingido.';
 }
 s.inventory[id]=(s.inventory[id]||0)+1;s.rewards.push({id,converted:false});s.lastGift=id;return 'Carta recebida · '+name(id);
}

function requirement(s,r){return !r||((!r.card||owned(s,r.card)>0)&&(!r.gold||s.gold>=r.gold)&&(!r.flag||s.flags[r.flag]));}
function reqText(r){return !r?'':r.card?'Requer '+name(r.card):r.gold?'Requer '+r.gold+' moedas':r.flag?'Requer uma decisão anterior':'';}
function apply(s,o){
 const notes=[];let battleId=null;
 for(const e of o.effects){
  if(e.spend){if(!owned(s,e.spend)||isBasicEnergy(e.spend))throw Error('Carta indisponível');s.inventory[e.spend]--;if((s.deck[e.spend]||0)>s.inventory[e.spend]){if(--s.deck[e.spend]===0)delete s.deck[e.spend];}notes.push('−1 '+name(e.spend));}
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
 else if(type==='chest'&&action==='open'){const loot=pick(s,['c3','c8','i1','antidoto','totem'].filter(x=>CARDS[x]));notes=[reward(s,loot)];text='O baú revela uma carta esquecida.';}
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

let reading=false,utter=null,voiceEpoch=0;
try{reading=localStorage.getItem('arcane_voice')==='on'}catch{}
function silence(){
 voiceEpoch++;root.querySelectorAll('.speaking').forEach(el=>el.classList.remove('speaking'));
 if(utter){window.speechSynthesis?.cancel();utter=null}
}
window.ArcaneAdventure.silence=silence;
function voiceLabel(){
 const b=root.querySelector('[data-a=voice]');
 if(b){b.textContent=reading?'🔊 Voz ligada':'🔈 Ouvir';b.setAttribute('aria-pressed',String(reading))}
}
function narrate(){
 silence();
 if(!reading||document.hidden||!root.classList.contains('on'))return;
 const engine=window.speechSynthesis;
 function failed(){
  reading=false;voiceLabel();
  root.querySelector('.voiceNote').textContent='Não foi possível ouvir a Mestre. Verifique se há uma voz em português no aparelho.';
 }
 if(!engine||!window.SpeechSynthesisUtterance)return failed();
 const epoch=voiceEpoch;
 const main=root.querySelector('main');

 if(!main||!main.querySelector('[data-narrate]'))return;
 const lines=[];
 for(const el of main.querySelectorAll('[data-narrate]')){
  const who=el.dataset.person;
  if(who)lines.push({el,phrase:who+', '+el.dataset.role+', diz.',intro:true});
  const text=el.innerText.trim().replace(/\s+/g,' ');
  for(const phrase of text.match(/.{1,165}(?:\s|$)/gu)||[])lines.push({el,phrase});
 }
 function profile(el){
  const br=engine.getVoices().filter(v=>/^pt[-_]BR/i.test(v.lang));
  const voices=br.length?br:engine.getVoices().filter(v=>/^pt/i.test(v.lang));
  const women=voices.filter(v=>/maria|francisca|thalita|luciana|fernanda|camila|vit[oó]ria|let[ií]cia|joana|helena|raquel|isabela|female|feminina|ant[oô]nia|yara|brenda|beatriz|ana\b/i.test(v.name));
  const men=voices.filter(v=>/daniel|antonio|antônio|felipe|ricardo|fabio|fábio|carlos|duarte|joaquim|tiago|bento|masculin|\bmale\b/i.test(v.name));
  const feminine=women[0]||voices.find(v=>!men.includes(v))||voices[0];
  const male=el.dataset.gender==='m',actor=el.dataset.person;
  const voice=!actor?feminine:male?men[0]||voices.find(v=>v!==feminine&&!women.includes(v))||feminine:women[1]||feminine;
  const tone=actor?[...actor].reduce((sum,c)=>sum+c.charCodeAt(0),0)%5:0;
  return {voice,pitch:!actor?(women.length?1:1.13):male?.80+tone*.035:1.06+tone*.04,rate:actor?.91+tone*.025:.96};
 }
 function speak(){
  if(epoch!==voiceEpoch||!reading)return;
  root.querySelector('.speaking')?.classList.remove('speaking');if(!lines.length){utter=null;return}
  const {el,phrase,intro}=lines.shift();el.classList.add('speaking');const u=utter=new SpeechSynthesisUtterance(phrase);
  const {voice,pitch,rate}=profile(intro?{dataset:{}}:el);u.lang=voice?.lang||'pt-BR';if(voice)u.voice=voice;u.pitch=pitch;u.rate=rate;u.onend=speak;
  u.onerror=()=>{if(epoch===voiceEpoch)failed()};
  try{engine.speak(u)}catch{failed()}
 }
 speak();
}
document.addEventListener('visibilitychange',()=>document.hidden?silence():narrate());
function header(actions=true){
 const s=state;
 return '<header class="ad-head"><button data-a="menu">‹ Menu</button><button data-a="voice" aria-label="Leitura em voz alta da Mestre">🔈 Ouvir</button>'+
 (s&&actions?'<button data-a="inventory">Deck · '+dsize(s.deck)+'</button>':'<strong>História</strong>')+'</header><div class="voiceNote" role="status"></div>';
}
function set(html){root.innerHTML=html;root.scrollTop=0;show('adventure');voiceLabel();narrate()}

function startScreen(){
 state=load();draft=null;
 if(state)return draw();
 const decks=deckList('rogue').filter(d=>D.col[d.king]&&deckErrors({deck:d.cards,inventory:Object.fromEntries(Object.entries(D.col).map(([id,n])=>[id,Math.min(4,n)]))}).length===0);
 set(header(false)+'<main class="ad-page"><div class="ad-intro"><div class="ad-kicker">Prólogo · Passo 1 de 3</div><h2>O caminho das cartas</h2><p>Escolha seu Rei e deck inicial, antes de decidir por que sua jornada começa. O que conquistar ou gastar ficará apenas nesta aventura.</p><p class="ad-muted">A morte encerra a jornada. Seu Rei não poderá ser substituído.</p>'+(storageError?'<p class="ad-error">'+esc(storageError)+'</p>':'')+'</div><div class="ad-decks">'+decks.map(d=>'<div class="ad-deck">'+cardHTML(CARDS[d.king])+'<h3>'+esc(d.name)+'</h3><p>'+dsize(d.cards)+' cartas</p><button data-a="start" data-id="'+esc(d.id)+'" '+(storageError?'disabled':'')+'>Escolher deck</button></div>').join('')+'</div>'+(!decks.length?'<p>Monte um deck de Aventura válido (40 a 60 cartas) em Meus decks antes de iniciar.</p>':'')+'</main>');
}
function originView(){
 set(header(false)+'<main class="ad-page"><div class="ad-intro"><div class="ad-kicker">Prólogo · Passo 2 de 3</div><h2>O que o trouxe até aqui?</h2><p>O mundo é vasto e perigoso. Cada viajante carrega uma razão para deixar o passado para trás. Qual é a sua?</p></div><div class="ad-origins">'+Object.entries(ORIGINS).map(([id,o])=>'<button class="ad-origin" data-a="origin" data-id="'+id+'"><div class="ad-origin-art">'+artHTML(CARDS[o.art])+'</div><div class="ad-origin-copy"><span class="ad-origin-icon">'+o.icon+'</span><h3>'+esc(o.title)+'</h3><p>'+esc(o.description)+'</p></div></button>').join('')+'</div><div class="ad-prologue-actions">'+actionButton('backDeck','‹ Escolher outro deck')+'</div></main>');
}
function prologueView(){
 const o=ORIGINS[state.origin];
 set(header(false)+'<main class="ad-page"><div class="ad-kicker">Prólogo · Passo 3 de 3</div><div class="ad-story ad-prologue"><div class="ad-art">'+artHTML(CARDS[o.art])+'</div><div class="ad-story-body"><div class="ad-kicker">Mestre da Mesa · '+esc(o.title)+'</div><h2>'+esc(o.chapter)+'</h2><p data-narrate>'+esc(state.world?state.world.campaign.truth+' Você reúne coragem e decide deixar sua antiga vida para trás. Ainda não sabe para onde ir ou em quem confiar.':o.prologue)+'</p><p data-narrate class="ad-lead">'+esc(state.world?'Ponha seu deck sobre a mesa. Cada carta que levar pode mudar o caminho.':o.lead)+'</p><div class="ad-choices">'+actionButton('enterWorld','Iniciar jornada')+'</div></div></div></main>');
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
 set(header()+'<main class="ad-page"><div class="ad-kicker">Mestre da Mesa · Região I</div><p>'+esc(s.position===0&&ORIGINS[s.origin]?ORIGINS[s.origin].lead:'Avance para o próximo ponto da trilha. Cada escolha deixa uma marca no mundo.')+'</p><div class="ad-map-scroll"><div class="ad-map">'+terrain()+'<div class="ad-fog"></div>'+s.route.map((n,i)=>{const [x,y]=point(i),done=i<=s.position,available=i===s.position+1;return '<button class="ad-node '+(done?'done':available?'next':'locked')+' '+(n.type==='boss'?'boss':'')+'" style="left:'+x+'px;top:'+(y/350*100)+'%" data-a="advance" data-id="'+i+'" '+(available?'':'disabled')+' aria-label="'+esc(label(n))+'">'+icons[n.type]+'<span>'+esc(label(n))+'</span></button>';}).join('')+'<div class="ad-marker" style="left:'+marker[0]+'px;top:'+(marker[1]/350*100)+'%">♟</div></div></div><div class="ad-log"><h3>Diário da aventura</h3>'+s.history.slice(-4).reverse().map(h=>'<p>'+esc(h.result)+'</p>').join('')+(!s.history.length?'<p>A jornada começa.</p>':'')+'</div><div class="ad-prologue-actions">'+actionButton('abandonAdventure','Abandonar esta aventura')+'</div></main>');
 const sc=root.querySelector('.ad-map-scroll');sc.scrollLeft=Math.max(0,marker[0]-sc.clientWidth/2);
}

// A single persisted transition per action. Tokens reject clicks from stale scenes.
function beginBook(s){
 const order=shuffle(s,[3,5,7]);
 s.book={order,culprit:Math.floor(rng(s)*3),variants:ARCOS.map(()=>rng(s)<.5),done:[],active:null,step:0,answers:{},wins:{},barter:{}};
}
function validBook(b){
 if(!b||!Array.isArray(b.done)||!Array.isArray(b.order)||[...b.order].sort().join()!=='3,5,7'||!Number.isInteger(b.step)||b.step<0||b.step>5)return false;
 const path={order:b.order,active:null,done:[]};
 for(const i of b.done){
  if(!available(path).includes(i)||!ARCOS[i].choices.some(c=>c.flag===b.answers[i]))return false;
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

const goods=['i1','antidoto','chamado_matilha','isca_pesca','planta_broto','vento_gelido','formacao','peixes','redemoinho','dragao_bebe','chamas_selva','cinzas','ovos','e_tripla','novo_horizonte'];
function linear(s){
 const b=s.book;
 if(!b){const copy=clone(s);beginBook(copy);if(persist(copy))draw();return}
 if(b.active!==null)return scene(s);
 const paths=available(b);
 if(!paths.length)return set(header()+'<main class="ad-page"><div class="ad-report"><h2>O fim da jornada</h2>'+actionButton('journal','Diário')+legacy(s)+actionButton('abandonAdventure','Iniciar nova história')+'</div></main>');
 if(paths.length>1)return page(s,15,'Encruzilhada','Três caminhos, um juramento','Abro seu mapa sobre a mesa. A tinta só desenha estradas que você ainda não percorreu. Qual delas devo seguir com o dedo?',paths.map(i=>actionButton('arc',ARCOS[i].place,String(i))).join('')+actionButton('journal','Diário'));
 const copy=clone(s);copy.book.active=paths[0];copy.book.step=0;if(persist(copy))scene(copy);
}
function page(s,art,place,title,body,buttons,extra=''){
 set(header()+'<main class="chronicle" style="--scene:url(story/'+art+'.jpg)"><aside><small>Capítulo '+Math.min(15,s.book.done.length+1)+' de 15</small><h2>'+esc(place)+'</h2></aside><article><small>A Mestre da Mesa</small><h1>'+esc(title)+'</h1><p data-narrate>'+esc(body)+'</p>'+extra+'<div class="decisions">'+buttons+'</div></article></main>');
}

function personal(s){
 const c=s.world.campaign;
 if(c.status==='complete'&&c.resolution!=='epilogue')return goalEnding(c,false);
 if(c.origin!=='revenge')return goalEnding(c,false);
 return c.incident==='missing'?'Na lista de evacuados você encontra o nome de quem procurava. Ao anoitecer, vocês se reencontram no cais.':c.incident==='theft'?'No fundo do cofre de provas, você recupera '+c.object+'. O recibo identifica quem pagou pelo roubo.':'A ordem de fechar os portões custou a vida de quem você amava. Dara leva a prova ao conselho. Pela primeira vez, o nome de '+c.relative+' é lido em praça pública.';
}
function legacy(s){
 const b=s.book;
 return '<p data-narrate>'+esc(personal(s))+'</p>'+b.done.map(i=>'<p><b>'+esc(ARCOS[i].place)+'</b> · <span data-narrate>'+esc(DESFECHOS[b.answers[i]]||ARCOS[i].closing)+'</span></p>').join('')+'<h3>Cartas obtidas</h3><p>'+esc(s.rewards.filter(r=>!r.converted).map(r=>name(r.id)).join(' · ')||'Nenhuma')+'</p>';
}

// Goal, witness, role, voice, testimony, discovery, decision.
const beats=[
['Descobrir por que Leônidas veio até sua casa.','Leônidas','morador de Brumavale','m','A carroça da vila quebrou na estrada. Achei esta pedra junto à roda. A capitã Dara mandou este bilhete para você.','A pedra da carroça tem o mesmo símbolo que a capa do meu grimório.','Você já guardou a pedra e o grimório. Antes de sair, Leônidas conta que duas famílias ficaram sem abrigo na névoa. Você pode deixar a chave com ele para acolhê-las ou trancar a casa e marcar a trilha para conseguir voltar. Nos dois casos, vocês seguem para a oficina.'],
['Descobrir onde foi parar a farinha da vila.','Dara','capitã da guarda','f','Caio viu pegadas de lobo. Isso não explica como sumiram seis sacos de farinha. Ajude André a testar a pedra antes que os guardas saiam para caçar.','André abriu a trava com a pedra. Bento levou farinha para os refugiados. O resto ficou na estrada.','A vila precisa comer hoje. Marta pode assar o pouco que sobrou agora, ou Bento pode consertar a carroça e trazer o restante antes de escurecer. Quem você ajuda primeiro?'],
['Examinar as pegadas na ponte do bosque.','Rei Lobisomem','guardião da ponte','m','Minha matilha também foi atacada. Olhe as pegadas perto do lobo ferido. Desde quando uma pata deixa marcas de pregos?','Um caçador usou uma pata de ferro para incriminar os lobos. A pedra revelou três caminhos.','O lobo está livre, mas ainda há armadilhas. Você fica para desarmá-las ou leva a prova a Dara para impedir outra caçada?'],
['Descobrir por que o Grande Riacho corre ao contrário.','Iara','guardiã das águas','f','O rio recua cada vez que o barqueiro cobra a passagem. Venha comigo até a corrente presa no fundo.','Um contrato encantado faz o rio recuar a cada cobrança.','A vila precisa de água. Você pode abrir um canal antigo agora ou pedir a Iara que desfaça o contrato que sustenta o feitiço.'],
['Identificar o que impede as plantas de crescer.','Lótus','curandeira da floresta','f','Antes de expulsar Morghélia, vamos olhar sob os fungos. Se forem a causa, a madeira estará morta.','O ferro da runa apodreceu a raiz. Morghélia tentava protegê-la.','Morghélia pode tentar salvar a raiz com um enxerto. Isolar o trecho doente protege as outras árvores, mas custa uma parte do bosque.'],
['Encontrar os viajantes desaparecidos na serra.','Eryndor','guia dos elfos','m','Os animais voltaram sem os viajantes. O vento parou perto do marco de pedra. Procure sinais de vida lá embaixo.','O marco invertido prendeu os viajantes na gruta. Encontrei as Runas dos Elementos.','Virar o marco pode devolver o vento e abrir a saída. Se preferir evitar o risco, conduza as famílias pelo desfiladeiro.'],
['Comparar as ordens das duas caravanas.','Mirela','mensageira das caravanas','f','Cada grupo recebeu uma ordem para atacar o outro. Antes de erguerem as armas, mostre os dois papéis a Tami.','Tico falsificou as ordens. O Pingente Rúnico estava escondido no sino.','A fraude acabou. Agora as caravanas precisam atravessar a ponte. Elas viajarão juntas ou em horários separados?'],
['Localizar os remédios que sumiram no porto.','Nadir','oficial da guarda costeira','m','Uma mergulhadora viu o carregamento debaixo do navio de Baltro. Encontre essa testemunha antes que o navio parta.','Baltro desviou remédios para uma aldeia isolada e separou uma caixa para vender.','Baltro oferece devolver a caixa se puder terminar a entrega à aldeia. Você aceita o acordo ou entrega o registro à guarda?'],
['Entender por que o palácio alaga e os recifes secam.','Maressa','rainha dos Mares','f','A mesma comporta controla a água dos dois lados. Vá com Aster até a eclusa e descubra o que a travou.','Uma página do Diário travou a eclusa. Ela descreve desvios nas seis correntes.','Os barcos precisam do canal e os recifes precisam de água. Você propõe horários alternados ou reserva uma passagem para os recifes?'],
['Recuperar a página apagada do Diário.','Aureon','guardião do ninho','m','Aproxime o Pingente das Runas, longe dos ovos. A luz do dragão vai revelar a escrita que tentaram apagar.','A névoa surgiu quando abriram as passagens sem todos os guardiões presentes.','A página prova o que aconteceu. Você distribui cópias, confia o original a Aureon ou sela a lembrança para evitar que alguém a altere?'],
['Encontrar o registro original da votação.','Vespera','princesa do Submundo','f','Estão culpando meu povo pelo incêndio. Os escribas guardam os votos originais. Ajude a tirar os registros das chamas.','Vários povos assinaram a ordem. Alguém apagou os nomes de quem protestou.','O fogo se aproxima. Você escolta os escribas que podem testemunhar ou guia os moradores pelo aqueduto?'],
['Conferir se os depoimentos dos mortos são verdadeiros.','Ossírio','guardião das lembranças','m','Eles repetem as mesmas palavras. Confira os horários nos dois registros. Quem ainda estava na sala quando a votação terminou?','Os depoimentos foram copiados. A Máscara do Rei autenticava os votos.','Ossírio pode tentar separar as lembranças. Apagar as velas interrompe o ritual agora, mas silencia as testemunhas.'],
['Abrir a passagem para a câmara da Vigília.','Rei ancestral','soberano dos Terríveis','m','Encaixe a Máscara no autômato. Ele mostrará as duas entradas. Só uma permite que meu povo envie uma testemunha.','Uma galeria aceita a guarda. A outra só permite que eu passe sem testemunhas.','Você pede uma testemunha ao Rei ou atravessa sozinho, sem falar em nome dos Terríveis?'],
['Identificar quem falsificou as autorizações.','Dara','capitã da guarda','f','Compare as assinaturas com as pistas que guardou. Precisamos de um nome antes de decidir quem ficará com as chaves.','As autorizações têm a mesma marca sob a rasura.','Agora você sabe quem alterou os votos. Todos os povos devem decidir juntos, as passagens devem ser fechadas ou cada comunidade deve cuidar da sua parte?'],
['Voltar a Brumavale e decidir onde viver.','Lia','moradora de Brumavale','f','Você vai ficar para ensinar a gente a ler os mapas? Ou ainda tem caminho lá fora que ninguém conhece?','Recebi notícias das comunidades que visitei.','Sua missão terminou. Você quer ensinar na vila ou partir para desenhar novos mapas?']
];
function objective(s){
 const b=s.book,n=b.active,t=b.step;
 if(s.phase==='battle')return 'Preparar o deck e enfrentar '+enemyById(s.pending.id).enemy+'.';
 if(s.phase==='result')return 'Revisar o deck antes de continuar.';
 if(n===null)return b.done.length===15?'Jornada concluída.':available(b).length>1?'Escolher a próxima região.':beats[available(b)[0]][0];
 if(n===0)return ['Receber Leônidas à porta.','Ler o bilhete da capitã Dara.','Levar a pedra e o grimório à oficina de André.','Decidir o que fazer com a casa antes de partir.','Seguir com Leônidas até Brumavale.','Entregar a pedra a André na oficina.'][t];
 if(t<2)return beats[n][0];
 if(t===2||t===3)return ['','Decidir como abastecer a vila.','Escolher como proteger a matilha.','Devolver água à vila.','Escolher como tratar a raiz.','Resgatar as famílias.','Organizar a travessia.','Decidir o destino da carga.','Dividir a água dos canais.','Proteger a prova.','Escolher quem escoltar.','Decidir se o ritual continua.','Escolher uma galeria.','Decidir o futuro das passagens.','Escolher seu próximo caminho.'][n];
 return t===4?'Descobrir o resultado da sua decisão.':n===14?'Ler as últimas notícias.':'Seguir para a próxima etapa.';
}
// Reconstruct introductions from the saved chapter order and actual choices.
const cast=[
[0,0,'Leônidas','vizinho e mensageiro','m','Sou Leônidas. Moro na casa do outro lado da ponte. Vim entregar um recado da guarda.'],
[0,1,'Dara','capitã da guarda de Brumavale','f'],
[0,2,'André','ferreiro de Brumavale','m'],
[1,0,'André','ferreiro de Brumavale','m','Sou André. Conserto as carroças da vila. Posso testar essa pedra na trava.'],
[1,0,'Dara','capitã da guarda de Brumavale','f','Eu sou Dara, a capitã que escreveu o bilhete. Estou investigando o sumiço da farinha.'],
[1,1,'Caio','testemunha que encontrou as pegadas','m'],
[1,2,'Ylva','rastreadora da guarda','f','Meu nome é Ylva. Sigo rastros para a guarda. Venha ver aonde a farinha nos levou.'],
[1,2,'Bento','carroceiro que transporta a farinha','m','Eu sou Bento. A carroça é minha. Não podia deixar aquelas famílias com fome.'],
[1,3,'Marta','padeira da vila','f'],
[1,4,'Marta','padeira da vila','f','Sou Marta. Cuido do forno da praça. Com sua ajuda, todos comem hoje.','mediacao'],
[1,5,'Aldo','historiador da vila','m','Sou Aldo. Estudo os caminhos antigos da vila.'],
[2,0,'Rei Lobisomem','protetor da matilha e da ponte','m','Sou o Rei Lobisomem. Protejo esta ponte e os lobos que vivem aqui.'],
[3,0,'Caipora','guardiã das trilhas','f','Sou Caipora. Guio viajantes pela mata. Hoje até eu voltei à mesma curva.'],
[3,0,'Saci','batedor da mata','m','Me chamam de Saci. Espio as trilhas do alto das árvores.'],
[3,0,'Curupira','guardião dos rastros da floresta','m'],
[3,1,'Iara','guardiã das águas','f','Sou Iara. Cuido deste riacho.'],
[3,2,'Boto','conhecedor dos barqueiros','m','Sou o Boto. Conheço todos os barqueiros daqui.'],
[3,2,'Cuca','feiticeira que decifra encantamentos','f','Sou Cuca. Posso ler o feitiço preso à corrente.'],
[3,5,'Boitatá','serpente de fogo que vigia as margens','m'],
[4,0,'Sylvara','rainha da Floresta','f','Sou Sylvara, rainha desta floresta. Preciso descobrir por que os brotos pararam de crescer.'],
[4,0,'Espinho','guarda do bosque','m','Sou Espinho. Vigio a entrada do bosque.'],
[4,0,'Morghélia','especialista em fungos e enxertos','f'],
[4,1,'Lótus','curandeira da floresta','f','Sou Lótus. Trato das raízes doentes.'],
[4,2,'Vinhara','jardineira da corte','f','Sou Vinhara. Cuido das plantas da rainha.'],
[4,4,'Morghélia','especialista em fungos e enxertos','f','Eu sou Morghélia. Uso fungos para proteger as raízes.','cura'],
[4,4,'Solária','guardiã das flores','f','Sou Solária. Quando adoeço, as flores também perdem a luz.','cura'],
[4,4,'Basalto','construtor de barreiras de pedra','m','Sou Basalto. Posso conter a doença com uma barreira.','quarentena'],
[5,0,'Eryndor','guia dos elfos da serra','m','Sou Eryndor. Guio as expedições pela serra.'],
[5,0,'Kael','vigia da passagem','m','Sou Kael. Vigio a subida da serra.'],
[5,0,'Nym','rastreadora da expedição','f','Sou Nym. Reconheço nossos animais pelo som dos sinos.'],
[5,5,'Mirela','mediadora das caravanas','f'],
[6,0,'Mirela','mediadora das caravanas','f','Sou Mirela. Tento resolver as disputas entre estas caravanas.'],
[6,0,'Corvax','mensageiro das caravanas','m','Sou Corvax. Entreguei as cartas, mas não fui eu quem as escreveu.'],
[6,2,'Tami','perita em documentos','f','Sou Tami. Examino documentos para identificar falsificações.'],
[6,2,'Otar','inspetor do pedágio','m','Sou Otar. Inspeciono esta ponte.'],
[6,2,'Tico','cobrador do pedágio','m'],
[6,4,'Rask','chefe da primeira caravana','m','Sou Rask. Conduzo a primeira caravana.','pacto'],
[6,4,'Jiro','chefe da segunda caravana','m','Sou Jiro. A segunda caravana vem comigo.','pacto'],
[7,0,'Nadir','oficial da guarda costeira','m','Sou Nadir. Investigo o desaparecimento dos remédios do porto.'],
[7,0,'Celina','comerciante do cais','f','Sou Celina. Minha banca recebe os remédios da vila.'],
[7,1,'Baltro','capitão pirata','m'],
[7,2,'Aster','representante dos Atantas','f','Sou Aster. Represento as famílias dos recifes.'],
[7,3,'Baltro','capitão pirata','m','Sou Baltro, capitão deste navio. Posso explicar o que fiz com a carga.'],
[8,0,'Maressa','rainha dos Mares','f','Sou Maressa. Cabe a mim decidir como repartir as águas do reino.'],
[9,0,'Aureon','guardião do ninho dos dragões','m','Sou Aureon. Guardo os ovos e as memórias dos dragões.'],
[10,0,'Vespera','princesa do Submundo','f','Sou Vespera, princesa do Submundo. Estou retirando os moradores das ruas em chamas.'],
[10,5,'Ossírio','guardião das lembranças dos mortos','m'],
[11,0,'Ossírio','guardião das lembranças dos mortos','m','Sou Ossírio. Preservo a memória de quem já morreu.'],
[12,0,'Rei ancestral','soberano dos Terríveis','m','Sou o Rei ancestral dos Terríveis. Meu povo protege esta passagem.'],
[14,0,'Lia','moradora que toca o sino da vila','f','Sou Lia. Toco o sino para guiar quem volta pela névoa.'],
[14,2,'Ruan','dono da taverna','m','Sou Ruan. Guardo na taverna as cartas que chegam para os viajantes.'],
[14,4,'Nico','aprendiz de cartógrafo','m','Me chamo Nico. Estou aprendendo a desenhar mapas.','aldeia']
];
function people(s){
 const b=s.book,met=new Map(),heard=new Map(),now=[];
 for(const n of b.done.concat(b.active===null?[]:[b.active])){
  const step=n===b.active?b.step:6;
  for(const [chapter,t,name,job,gender,line,flag] of cast){
   if(chapter!==n||t>step||(flag&&b.answers[n]!==flag)||met.has(name))continue;
   if(!line){heard.set(name,job);continue}
   met.set(name,job);heard.delete(name);
   if(step===t)now.push(dialogue(name,job,gender,line));
  }
  if(n===13&&step>=2){const [who,job]=CONSPIRADORES[b.culprit].name.split(', ');heard.set(who.replace('A arquivista ',''),job||'arquivista da Vigília')}
 }
 const group=(label,items)=>items.size?'<h3>'+label+'</h3><dl>'+Array.from(items,([name,job])=>'<dt>'+esc(name)+'</dt><dd>'+esc(job)+'</dd>').join('')+'</dl>':'';
 return {intro:now.join(''),list:group('Pessoas que conheci',met)+group('Pessoas de quem ouvi falar',heard)};
}
function journal(s){
 const b=s.book,entries=[];
 for(const n of [...b.done,...(b.active===null?[]:[b.active])]){
  const t=n===b.active?b.step:6,row=beats[n],c=ARCOS[n].choices.find(x=>x.flag===b.answers[n]);
  const notes=[t>=2?row[5]:t===1?row[1]+' me disse: '+row[4].split('. ')[0]+'.':row[0]];
  if(n===0&&t===0)notes[0]='Leônidas veio até minha casa com um embrulho.';
  if(n===0&&t===1)notes[0]='Leônidas trouxe uma pedra da carroça quebrada e um bilhete de Dara.';
  if(n===0&&t>=2)notes.push(b.done.includes(1)||b.active===1?'Entreguei a pedra a André em Brumavale.':'Preciso levar a pedra e o grimório à oficina de André, em Brumavale.');
  if(t>=2&&[1,6,11,13].includes(n)){const v=CONSPIRADORES[b.culprit];notes.push(n===13?'Descobri quem alterou os votos. '+v.name+'.':v.trace)}
  if(b.wins[n])notes.push('Venci o duelo.');
  if(c){notes.push(b.detour?.[n]|| (n===4&&s.flags.treated?'Usei meu Antídoto nas raízes.':'Minha escolha foi '+c.label.charAt(0).toLowerCase()+c.label.slice(1)+'.'))}
  if(n===1&&t>=5)notes.push('Aldo indicou outra pedra no Bosque das Presas.');
  entries.unshift('<h3>'+esc(ARCOS[n].place)+'</h3>'+notes.map(x=>'<p data-narrate>'+esc(x)+'</p>').join(''));
 }
 set(header()+'<main class="ad-page"><div class="ad-report memories">'+actionButton('worldBack','Voltar à história')+'<h2>Meu diário</h2><h3>Objetivo atual</h3><p>'+esc(objective(s))+'</p><h3>Por que parti</h3><p data-narrate>'+esc(s.world.campaign.truth)+'</p>'+people(s).list+'<h2>Minhas lembranças</h2>'+entries.join('')+actionButton('abandonAdventure','Recomeçar história')+'</div></main>');
}

function dialogue(who,role,gender,line){
 return '<div class="speaker"><strong>'+esc(who)+' · '+esc(role)+'</strong><p data-narrate data-gender="'+gender+'" data-person="'+esc(who)+'" data-role="'+esc(role)+'">'+esc(line)+'</p></div>';
}
function scene(s){
 const b=s.book,n=b.active,a=ARCOS[n],t=b.step,v=CONSPIRADORES[b.culprit];
 const act=(label,k)=>actionButton('step',label,n+'-'+t+'-'+k);
 const row=beats[n];
 const clue=[1,6,11].includes(n)?v.trace:n===13?v.name+' — '+v.motive:'';
 const sceneArt=[22,5,15,16,2,14,13,6,19,10,0,9,21,12,1][n];
 let body=a.intro,buttons=act(n===0?'Ouvir Leônidas':'Ouvir '+row[1],'go'),extra='';
 if(t===1){
  body=n===0?'Leônidas abre o embrulho. Há uma pedra com um desenho gravado e um bilhete dobrado.':'Você se aproxima para ouvir o que '+row[1]+' tem a dizer.';
  extra=dialogue(row[1],row[2],row[3],row[4]);
  buttons=act(n===0?'Ler o bilhete de Dara':n===1?'Testar a pedra na trava':'Investigar','go');
 }
 if(t===2){
  body=a.clue;buttons=act(n===0?'Guardar a pedra e o grimório na bolsa':'Decidir o que fazer','go');
  if(n===0)extra=dialogue('Dara','capitã da guarda, em um bilhete','f','Sou Dara, capitã da guarda de Brumavale. Por favor, leve esta pedra à oficina do ferreiro André, na praça de Brumavale. Leve também seu grimório. André precisa comparar o desenho da pedra com o do livro para abrir a trava da carroça e descobrir o que aconteceu com a farinha.');
  if(clue)extra='<blockquote data-narrate>'+esc(clue)+'</blockquote>';
 }
 if(t===3){
 body=(b.wins[n]?'O guardião aceita ouvir sua decisão. ':'')+row[6];
 buttons=a.choices.map((c,i)=>act(c.label,i)).join('');
 if(a.boss&&!b.wins[n])buttons+=act('Desafiar '+enemyById(n===2?'fenrir':'deus_uivar').enemy+' em duelo','fight');
 if(n===2&&s.flags.mediacao)buttons+=act('Oferecer o pão da praça e seguir o lobo','bread');
 if(n===8&&s.flags.baltro)buttons+=act('Mostrar o manifesto e exigir passagem','proof');
 if(n===13&&s.flags.terriveis)buttons+=act('Chamar a testemunha das galerias','witness');
 if(n===4&&s.deck.antidoto)buttons+=act('Usar Antídoto do deck para salvar as raízes','heal');
 if([1,5,7,10,12].includes(n)&&!b.barter[n]&&owned(s,goods[n])<4)buttons+=actionButton('shop','Mercador · Trocar por '+name(goods[n]),String(n));
 }
 if(t===4){body=(b.detour?.[n]||'')+(n===4&&s.flags.treated?'O frasco se esvazia. No lugar do Antídoto, uma Energia da Floresta brota no deck. ':'')+a.choices.find(c=>c.flag===b.answers[n]).result;buttons=act('Ouvir o desfecho','go')}
 if(t===5){body=a.closing;buttons=act(n===14?'Ler o epílogo':n===0?'Entrar na oficina':n===1?'Ir ao Bosque das Presas':'Seguir viagem','go');if(n===1)extra=dialogue('Aldo','historiador da vila','m','Essa marca era usada pela Vigília, a antiga guarda das estradas. Há uma pedra igual na ponte do bosque. Compare as duas para descobrir por que a névoa está escondendo os caminhos.');}
 if(n===14&&t===3)extra=legacy(s);
 page(s,t===2?sceneArt:a.art,a.place,a.title,body,buttons,people(s).intro+extra+'<div class="aim"><b>Objetivo</b> '+esc(objective(s))+'</div><footer>'+actionButton('journal','Diário')+'</footer>');
}
function swap(s,id,item){
 if(!s.deck[id]||isBasicEnergy(id)||id===item||owned(s,item)>=4)return;
 const next=clone(s);
 for(const pile of [next.deck,next.inventory])if(!--pile[id])delete pile[id];
 reward(next,item);next.deck[item]=(next.deck[item]||0)+1;
 if(!deckErrors(next).length)return next;
}
function shop(cmd,id){
 if(state?.phase!=='map')return;
 const s=state,b=s.book,n=b.active,item=goods[n];
 if(b.step!==3||![1,5,7,10,12].includes(n)||b.barter[n]||owned(s,item)>=4)return;
 const options=Object.keys(s.deck).filter(k=>swap(s,k,item));
 if(cmd==='shop')return page(s,8,'Mercador','Comprar '+name(item),'O mercador estende a mão. Uma carta do seu deck paga a compra. Qual delas você oferece?',options.map(k=>actionButton('offer',name(k),k)).join('')+actionButton('worldBack','Não comprar'));
 if(!options.includes(id))return;
 if(cmd==='offer')return page(s,8,'Mercador','Confirmar troca','Você entrega uma cópia de '+name(id)+' e recebe '+name(item)+' no lugar dela.',actionButton('purchase','Confirmar compra',n+':'+id)+actionButton('worldBack','Cancelar'));
 const next=swap(s,id,item);next.book.barter[n]=true;next.phase='result';next.report={title:'Compra concluída',text:name(item)+' entrou no lugar de '+name(id)+'.',notes:[]};worldCommit(next);
}



function arcAction(cmd,id){
 if(state?.phase!=='map'||!state.world||!validBook(state.book))return;
 const s=clone(state),b=s.book,n=b.active,t=b.step;
 
if(cmd==='arc'){
  if(n!==null){if(id===String(n))scene(s);return}
  if(!available(b).includes(+id))return;
  b.active=+id;b.step=0;s.world.day++;
 }else{
  if(n===null||cmd!=='step'||!id.startsWith(n+'-'+t+'-'))return;
  let k=id.split('-')[2];const a=ARCOS[n];if(t===3&&n===4&&k==='heal'&&s.deck.antidoto){if(!--s.deck.antidoto)delete s.deck.antidoto;if(!--s.inventory.antidoto)delete s.inventory.antidoto;s.deck.e_floresta=(s.deck.e_floresta||0)+1;s.flags.treated=true;k='0'}
  if(t===3){
   const forks={bread:[2,'mediacao','0','O lobo aceita o pão e conduz você até as armadilhas. '],proof:[8,'baltro','0','Maressa lê o documento em voz alta. O almirante entrega a chave. '],witness:[13,'terriveis','0','A testemunha reconhece o sinete falso. Ninguém ousa contestar o voto. ']};
   if(Object.hasOwn(forks,k)){
    const [where,flag,index,line]=forks[k];if(n!==where||!s.flags[flag])return;
    (b.detour??={})[n]=line;k=index;
   }
   if(k==='fight'&&a.boss&&!b.wins[n]){
    worldBattle(s,n===2?'fenrir':'deus_uivar',true);s.pending.chapter=n;return worldCommit(s);
   }
   if(!/^\d+$/.test(k)||!a.choices[+k])return;
   const c=a.choices[+k];b.answers[n]=c.flag;s.flags[c.flag]=true;worldNote(s,(b.detour?.[n]||"")+c.result,c.label);
  }else if(k!=='go')return;
  if(t===2)worldNote(s,a.clue+([1,6,11].includes(n)?' '+CONSPIRADORES[b.culprit].trace:n===13?' '+CONSPIRADORES[b.culprit].name:''),a.title);
  if(t===5){
   if(!b.answers[n]||b.done.includes(n))return;
   b.done.push(n);b.active=null;b.step=0;
   let ending=a.closing;
   if(n===14){const c=s.world.campaign;ending+=' '+personal(s);if(c.status!=='complete'){c.resolution='epilogue';c.status='complete'}}
   else if([0,1,2,4,6,8,9,12,13].includes(n)){
 const item=n===2&&s.flags.prova?'totem':n===8&&s.flags.comporta?'peixes':n===4&&s.flags.quarentena?'raiz_prisao':goods[n];
 s.phase='result';s.report={title:'Uma carta para sua jornada',narrative:true,text:'Coloco uma carta sobre a mesa. Você pode ajustar seu deck antes de partirmos.',notes:[reward(s,item)]};
 }
worldNote(s,ending,a.title);return worldCommit(s);
  }
  b.step++;
 }
 if(persist(s))scene(s);
}

function worldView(){
 const s=state,w=s.world,c=w.campaign,p=PLACES[w.location],button=(a,label,id='',disabled=false,hint='')=>actionButton(a,label,id,disabled,hint);
 let actions='';
 if(w.location==='home'&&!w.supplied)actions+=button('world:supplies','Preparar recursos da jornada','','', 'Recolher cartas e moedas');
 if(w.supplied){
 if(NPCS[w.location])actions+=button('world:talk','Conversar com '+w.npc[w.location]+' · '+NPCS[w.location],'',false,'Pedir informações e rumores');
 if(['home','village','camp'].includes(w.location))actions+=button('world:rest',w.location==='village'?'Descansar na estalagem · 2 moedas':'Descansar e recuperar HP','',w.lastRest===w.day||s.kingHp===s.kingMax||(w.location==='village'&&s.gold<2));
 if(['village','camp'].includes(w.location))actions+=button('worldShop','Entrar no comércio');
 if(w.location==='village'){if(!w.side.delivery)actions+=button('world:job','Falar com a curandeira · pedido de ajuda');else if(w.side.delivery==='active')actions+=button('world:deliver','Entregar Antídoto à curandeira','',!owned(s,'antidoto'));}
 for(const id of PLACE_EVENTS[w.location]||[])actions+=button('world:event',w.completed[id]?'✓ '+EventDatabase[id].title:'Investigar: '+EventDatabase[id].title,id,!!w.completed[id]);
 if(['woods','ruins'].includes(w.location))actions+=button('world:hunt','Investigar atividade hostil','',!!w.side['hunt_'+w.location]);
 if(w.location==='hideout'&&c.status==='active'){actions+=button('world:goal','Confrontar '+(enemyById(c.target)?.enemy||'o guardião do território'),'',c.found.length<3);if(canPeace(s))actions+=button('world:peace',c.origin==='knowledge'?'Estudar e registrar o segredo':c.origin==='refuge'?'Negociar abrigo com os habitantes':'Registrar a descoberta sem lutar');}
 }
 const coords={home:[12,70],village:[28,57],road:[43,33],woods:[59,22],river:[42,80],camp:[57,55],ruins:[75,43],shrine:[74,79],hideout:[91,25]};
 const edges=Object.entries(PLACES).flatMap(([k,v])=>v.links.filter(j=>k<j&&w.known.includes(k)&&w.known.includes(j)).map(j=>'<line x1="'+coords[k][0]+'" y1="'+coords[k][1]+'" x2="'+coords[j][0]+'" y2="'+coords[j][1]+'" stroke="#a48b55" stroke-width=".7" stroke-dasharray="2 1"/>')).join('');
 const nodes=w.known.map(k=>'<button class="ad-world-node '+(k===w.location?'current':'')+'" style="left:'+coords[k][0]+'%;top:'+coords[k][1]+'%" data-a="travel" data-id="'+k+'" '+(!w.supplied||!worldKnown(w).includes(k)?'disabled':'')+' title="'+esc(PLACES[k].name)+'">'+PLACES[k].icon+'<small>'+esc(PLACES[k].name)+'</small></button>').join('');
 set(header()+'<main class="ad-page">'+quest(s)+'<div class="ad-world-top"><div><div class="ad-kicker">Dia '+w.day+' · '+esc(ORIGINS[s.origin].title)+'</div><h2>'+esc(p.name)+'</h2><p>'+esc(w.notice||p.body)+'</p></div>'+button('worldJournal','Diário / missões')+'</div><div class="ad-world-layout"><div><div class="ad-world-map"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+edges+'</svg>'+nodes+'</div><h3>Viajar</h3><div class="ad-travel">'+worldKnown(w).map(k=>button('travel',(w.visited.includes(k)?'Voltar / ir para ':'Explorar ')+PLACES[k].name,k,!w.supplied)).join('')+'</div></div><div class="ad-world-local"><div class="ad-art">'+artHTML(CARDS[p.art])+'</div><p>'+esc(p.body)+'</p><div class="ad-choices">'+actions+'</div></div></div><div class="ad-log"><h3>Objetivo pessoal</h3><p>'+esc(c.status==='complete'?'Objetivo concluído. Você pode continuar explorando.':c.found.length?'Pistas descobertas: '+c.found.length+' / 3. Investigue os relatos.':'Você ainda não tem pistas. Converse com os habitantes.')+'</p></div><div class="ad-prologue-actions">'+button('abandonAdventure','Abandonar esta aventura')+'</div></main>');
}
function worldJournal(){
 const s=state,w=s.world,c=w.campaign;
 set(header(false)+'<main class="ad-page"><div class="ad-report"><div class="ad-kicker">Diário de viagem</div>'+quest(s)+'<p>'+s.book.done.map(i=>esc(ARCOS[i].title)+' · '+esc(ARCOS[i].choices.find(c=>c.flag===s.book.answers[i]).label)).join('<br>')+'</p><h2>'+esc(ORIGINS[s.origin].title)+'</h2><p>'+esc(c.truth)+'</p><h3>Pistas · '+c.found.length+'/3</h3>'+c.found.map(i=>'<p>'+esc(c.clues[i])+'</p>').join('')+(!c.found.length?'<p>Nenhuma pista descoberta.</p>':'')+'<h3>Missões</h3><p>'+esc(w.side.delivery==='done'?'Pedido da curandeira · concluído':w.side.delivery==='active'?'Pedido da curandeira · entregar Antídoto na vila':'Nenhuma missão secundária ativa.')+'</p><p>'+esc(c.status==='complete'?'Objetivo pessoal concluído':'Objetivo pessoal em andamento')+'</p><h3>Últimos acontecimentos</h3>'+s.history.slice(-10).reverse().map(h=>'<p>'+esc(h.result)+'</p>').join('')+actionButton('worldBack','Voltar')+'</div></main>');
}
function worldShop(){
 const s=state,w=s.world;if(!['village','camp'].includes(w.location))return;
 set(header(false)+'<main class="ad-page"><h2>Comércio de '+esc(PLACES[w.location].name)+'</h2><p>Seu saldo: '+s.gold+' moedas. Cartas são recursos; você pode vender cópias que não estão equipadas.</p><h3>Comprar</h3><div class="ad-cards">'+worldStock(w).map(id=>'<div class="ad-card">'+cardHTML(CARDS[id])+actionButton('world:buy','Comprar · '+price(id),id,s.gold<price(id))+'</div>').join('')+'</div><h3>Vender</h3><div class="ad-travel">'+Object.keys(s.inventory).filter(id=>CARDS[id]&&owned(s,id)>(s.deck[id]||0)).map(id=>actionButton('world:sell',name(id)+' · +'+value(id)+' moedas',id)).join('')+'</div>'+actionButton('worldBack','Sair do comércio')+'</main>');
}
function story(title,art,body,buttons){
 set(header()+'<main class="ad-page"><div class="ad-story"><div class="ad-art">'+(CARDS[art]?artHTML(CARDS[art]):'')+'</div><div class="ad-story-body"><div class="ad-kicker">Mestre da Mesa</div><h2>'+esc(title)+'</h2><p>'+esc(body)+'</p><div class="ad-choices">'+buttons+'</div></div></div></main>');
}
const actionButton=(a,label,id='',disabled=false,hint='')=>'<button data-a="'+a+'" data-id="'+esc(id)+'" '+(disabled?'disabled':'')+'>'+esc(label)+(hint?'<small>'+esc(hint)+'</small>':'')+'</button>';
function eventView(){
 const s=state,n=s.route[s.position],e=EventDatabase[n.id];
 if(e)return story(e.title,e.art,e.body,e.choices.map((c,i)=>actionButton('choice',c.label,String(i),!requirement(s,c.req),reqText(c.req))).join(''));
 const sp=special[n.id];if(!sp)return;
 let buttons='';
 if(n.type==='camp')buttons=actionButton('special','Descansar e salvar (+10 HP)','rest')+actionButton('inventory','Reorganizar deck')+actionButton('menu','Salvar e sair');
 if(n.type==='chest')buttons=actionButton('special','Abrir baú','open');
 if(n.type==='merchant')buttons=(s.report?'<p>'+esc(s.report.notes.join(' · '))+'</p>':'')+stock(s).map(id=>actionButton('buy',name(id)+' · '+price(id)+' moedas',id,s.gold<price(id))).join('')+actionButton('special','Trocar Lobo Jovem por Antídoto','trade',!owned(s,'c3')||!!s.merchantBought?.trade);
 story(sp.title,sp.art,sp.body,buttons+actionButton('special','Continuar viagem','leave'));
}
function battleView(){
 const s=state,p=enemyById(s.pending.id),errors=deckErrors(s);
 story(p.enemy,p.icon,(s.report?s.report.text+' ':'')+p.strategy+' · '+enemyHP(p,s.kingMax)+' HP.'+(errors.length?' '+errors[0]:''),actionButton('battle','Enfrentar '+p.enemy,'',!!errors.length)+(s.pending.ambush?Object.keys(s.deck).filter(id=>CARDS[id]?.type==='trap'&&s.deck[id]>0).map(id=>actionButton('counterTrap','Preparar '+name(id)+' antes do combate',id,!!errors.length)).join(''):'')+actionButton('inventory','Editar deck'));
}
function report(){
 const s=state,r=s.report||{title:'Fim da aventura',text:'A jornada terminou.',notes:[]},end=['won','lost'].includes(s.phase);
 set(header(false)+'<main class="ad-page"><div class="ad-report"><div class="ad-kicker">'+(s.phase==='won'?'Aventura concluída':s.phase==='lost'?'Derrota definitiva':'Consequências')+'</div><h2>'+esc(r.title)+'</h2><p'+(r.narrative?' data-narrate':'')+'>'+esc(r.text)+'</p>'+r.notes.filter(n=>!String(n).includes('moedas')).map(n=>'<p>'+esc(n)+'</p>').join('')+(end?'<p>O progresso e as recompensas desta aventura permanecem separados da coleção principal.</p>'+actionButton('restart','Nova aventura')+actionButton('menu','Menu'):actionButton('inventory','Editar deck')+actionButton('next','Continuar história'))+'</div></main>');
}
function draw(){draft=null;if(!state)return startScreen();if(state.phase==='origin')return originView();if(state.phase==='prologue')return prologueView();if(state.phase==='map')return state.world?linear(state):map();if(state.phase==='event'&&state.book){const copy=clone(state);copy.phase='map';if(persist(copy))draw();return}if(state.phase==='event')return eventView();if(state.phase==='battle')return battleView();return report();}
function inventory(){
 if(!state)return;draft??=clone(state.deck);
 const s=state,errors=deckErrors(s,draft),ids=Object.keys(CARDS).filter(id=>CARDS[id].type!=='king'&&(owned(s,id)>0||draft[id]));
 ids.sort((a,b)=>Number(b===s.lastGift)-Number(a===s.lastGift));const scroll=root.querySelector('.ad-toolbar')?root.scrollTop:0;
 set(header(false)+'<main class="ad-page"><div class="ad-toolbar"><h2>Editar deck · '+dsize(draft)+' / 60</h2><p class="ad-muted">Só as cartas equipadas podem ser usadas na história.</p>'+(errors.length?'<p class="ad-error">'+esc(errors[0])+'</p>':'')+actionButton('saveDeck','Salvar deck','',!!errors.length)+actionButton('cancelDeck','Voltar')+'</div><div class="ad-cards">'+ids.map(id=>{const n=draft[id]||0,max=owned(s,id);return '<div class="ad-card"><div data-a="inspect" data-id="'+id+'">'+cardHTML(CARDS[id])+'</div><small>'+(id===s.lastGift?'★ ':'')+esc(name(id))+' · '+n+'/'+(max===Infinity?'∞':max)+'</small>'+actionButton('minus','−',id,!n)+actionButton('plus','+',id,n>=max||dsize(draft)>=60)+'</div>';}).join('')+'</div></main>');
 root.scrollTop=scroll;
}
function launch(counterTrap){
 if(state?.phase!=='battle'||deckErrors(state).length||window.referee)return;
 const s=state,p=enemyById(s.pending.id),hp=enemyHP(p,s.kingMax),boss=s.pending.boss;if(!s.pending.ambush||CARDS[counterTrap]?.type!=='trap'||!s.deck[counterTrap])counterTrap=null;
 // Adventure is not D.run. All the actual combat rules and AI are shared.
 RUN={adventure:true,endless:true,king:s.king,kingHp:s.kingHp,kingMax:s.kingMax,deck:clone(s.deck),lvl:s.position-1,enemyRoute:[],loot:[],gold:0,phase:'battle'};
 UI={};busy=false;FXQ.length=ANIMQ.length=0;NEW.clear();
 closeChoice();$('#pop').style.display='none';$('#abandon').textContent='Pausar aventura';
 const enemy=Object.entries(s.pending.cards).flatMap(([id,n])=>Array(n).fill(id));const trap=s.pending.ambushTrap;if(trap&&enemy.includes(trap))enemy.splice(enemy.indexOf(trap),1);
 const ownDeck=playerDeck();if(counterTrap)ownDeck.splice(ownDeck.indexOf(counterTrap),1);
 G={level:RUN.lvl,aiRank:p.rank,profile:p,p:[mkP('Você',s.kingHp,ownDeck,s.kingMax,s.king),mkP(p.enemy,hp,enemy,hp,p.king)],pending:[],cur:0,over:false,scen:null,tn:0,boss};
 if(trap)G.p[1].bench[0]={trap};if(counterTrap)G.p[0].bench[0]={trap:counterTrap};
 $('#log').innerHTML='';show('game');log('⚔ Aventura: '+esc(p.enemy));if(trap)log('O inimigo preparou uma armadilha no Banco.');if(boss)sfx('boss');Stage.versus(G.p);startTurn(Math.random()<.5?0:1);
}
const oldEnd=endGame;
endGame=function(w,why){
 if(!RUN?.adventure)return oldEnd(w,why);
 if(!G||G.over)return;
 const s=clone(state),match=G,win=w===0,p=enemyById(s.pending.id),boss=s.pending.boss;
 G.over=true;busy=false;UI={};G.pending.length=0;G.p.forEach(x=>crs(x).forEach(k=>stopBreath(get(x,k))));
 s.kingHp=Math.max(0,G.p[0].hp);const notes=[];
 if(win){if(s.pending.chapter!=null)s.book.wins[s.pending.chapter]=true;const pool=Object.keys(p.cards).filter(id=>CARDS[id]&&CARDS[id].type!=='king'&&!isBasicEnergy(id));if(pool.length)notes.push(reward(s,pick(s,pool)));s.phase=boss&&!s.world?'won':'result';if(s.world&&s.pending.job)s.world.side[s.pending.job]='done';if(s.world&&s.pending.goal){s.world.campaign.status='complete';s.world.campaign.resolution='battle';if(s.world.campaign.origin==='knowledge')notes.push(reward(s,s.world.campaign.relic));notes.push(goalEnding(s.world.campaign,true));}}
 else s.phase='lost';
 s.history.push({position:s.position,event:p.id,choice:'batalha',result:win?'Derrotou '+p.enemy:'Derrotado por '+p.enemy});s.pending=null;s.report={title:win?(boss?'Guardião derrotado!':'Vitória!'):'O Rei caiu',text:String(why).replace(/<[^>]*>/g,''),notes};
 const saved=persist(s);
 Stage.reset();window.Studio?.finale(win,G.p[0].king);sfx(win?'win':'loss','fx',.35);render();
 setTimeout(()=>{if(G!==match)return;if(!saved){const m=$('#modal');m.classList.add('on');m.innerHTML='<h2>Falha ao salvar o resultado</h2><p>O encontro anterior permanece salvo.</p><button onclick="toMenu()">Menu</button>';return;}closeChoice();G=null;RUN=null;draw();},850);
};
const oldAbandon=abandonRun;
abandonRun=function(){if(!RUN?.adventure)return oldAbandon();if(G?.over)return;if(confirm('Pausar aventura? A batalha será reiniciada ao retornar, com o mesmo inimigo e deck.'))menu();};
function click(e){
 const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,id=b.dataset.id;
 if(a==='journal'&&state?.book)return journal(state);
 if(a==='purchase'){const [n,k]=id.split(':');if(String(state?.book?.active)===n)return shop(a,k);return}
 if(a==='shop'||a==='offer')return shop(a,id);
 if(a==='arc'||a==='step')return arcAction(a,id);
 if(a==='voice'){root.querySelector('.voiceNote').textContent='';reading=!reading;try{localStorage.setItem('arcane_voice',reading?'on':'off')}catch{}voiceLabel();narrate();return}if(a==='menu')return menu();if(a==='start'){const d=deckList('rogue').find(x=>x.id===id);if(!d||state||storageError)return;const seed=(globalThis.crypto?.getRandomValues(new Uint32Array(1))[0]??Date.now())>>>0;const s=makeState(d,seed);if(!deckErrors(s).length&&persist(s))draw();return;}
 if(a==='origin')return chooseOrigin(id);
 if(a==='worldBack')return draw();
 if(a==='enterWorld')return enterWorld();
 if(a==='backDeck'){if(state?.phase!=='origin')return;try{localStorage.removeItem(OLD);localStorage.removeItem(KEY);state=null;startScreen();}catch(e){toast('Não foi possível voltar.');}return;}
 if(a==='restart'||a==='abandonAdventure'){if(a==='restart'?!['won','lost'].includes(state?.phase):state?.phase!=='map')return;if(!confirm(a==='restart'?'Começar outra aventura? O registro atual será substituído.':'Abandonar a aventura atual? Você perderá somente o progresso e os recursos deste modo.'))return;try{localStorage.removeItem(OLD);localStorage.removeItem(KEY);state=null;startScreen();}catch(e){toast('Não foi possível remover o save.');}return;}
 if(a==='advance')return advance(+id);if(a==='choice')return finishChoice(+id);if(a==='special')return specialAction(id);if(a==='buy')return specialAction('buy',id);if(a==='next')return next();if(a==='battle')return launch();if(a==='counterTrap')return launch(id);if(a==='inventory')return inventory();if(a==='inspect')return inspectCard(id);
 if(a==='cancelDeck'){draft=null;return draw();}
 if(a==='plus'||a==='minus'){if(!draft||!CARDS[id])return;const n=draft[id]||0;if(a==='plus'&&n<owned(state,id)&&dsize(draft)<60)draft[id]=n+1;if(a==='minus'&&n>0){if(n===1)delete draft[id];else draft[id]=n-1;}return inventory();}
 if(a==='saveDeck'&&draft&&!deckErrors(state,draft).length){const s=clone(state);s.deck=clone(draft);if(persist(s))draw();}
}
root.addEventListener('click',click);btn.addEventListener('click',startScreen);
})();

