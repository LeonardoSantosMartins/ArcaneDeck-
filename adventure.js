/* RP Cards / Aventura — isolated save and native Arcane Deck combat. */
(() => {
'use strict';
if(window!==top && location.search==='?referee')return;
const KEY='arcane_adventure_v1', VERSION=1;
const RACES=['Humanos','Homens-Planta','Elfos do Vento','Monstros da Noite','Criaturas do Submundo','Atantas','Terríveis'];
const REGIONS={forest:{name:'Floresta do Crepúsculo',races:['Homens-Planta','Monstros da Noite'],boss:'fenrir'}};
const ORIGINS={
 revenge:{title:'Em busca de vingança',icon:'⚔',art:'c9',first:['hunter','ruins'],description:'Alguém tirou de você aquilo que mais importava. Agora, você segue os rastros do responsável.',chapter:'As cinzas do passado',prologue:'O fogo já se apagou, mas as lembranças permanecem. Entre os destroços de seu antigo lar, você encontra um símbolo gravado em metal. Um viajante afirma ter visto o mesmo símbolo nas mãos de um caçador que cruzou a Floresta do Crepúsculo. Com seu Rei e seu grimório, você parte em busca de respostas.',lead:'O viajante mencionou uma cabana nas proximidades. Talvez seu ocupante conheça a origem do símbolo.',journal:'Você deixou as cinzas do passado para descobrir quem foi o responsável.'},
 knowledge:{title:'Em busca de conhecimento',icon:'✦',art:'raiz_prisao',first:['shrine','ruins'],description:'Antigas magias e segredos esquecidos o atraem para os lugares que outros temem explorar.',chapter:'O chamado do desconhecido',prologue:'Há tempos você estuda relatos sobre cartas que guardam a essência de criaturas e forças ancestrais. Em um manuscrito incompleto, encontra a descrição de um santuário oculto na Floresta do Crepúsculo. Os últimos estudiosos que procuraram o local jamais retornaram. Ainda assim, você decide seguir seus passos.',lead:'O manuscrito descrevia um altar entre raízes gigantes. Seu primeiro destino é o santuário.',journal:'Você partiu atrás do conhecimento perdido no interior da floresta.'},
 adventure:{title:'Em busca de aventura',icon:'♜',art:'c8',first:['wolf','fox'],description:'O mundo é maior que as histórias que ouviu. Você quer explorar, conhecer criaturas e criar sua própria lenda.',chapter:'Além da última estrada',prologue:'Ao amanhecer, você deixa para trás a estrada conhecida. Os viajantes da última estalagem contaram histórias sobre criaturas estranhas, ruínas esquecidas e caminhos que mudam entre as árvores. Você não sabe o que encontrará, mas leva consigo seu Rei, suas cartas e a vontade de descobrir o mundo.',lead:'Um ruído baixo vem de dentro da mata. Você decide investigar o primeiro mistério de sua jornada.',journal:'Você atravessou a última estrada conhecida em busca de sua própria história.'},
 refuge:{title:'Em busca de um lugar seguro',icon:'⌂',art:'s2',first:['village','bridge'],description:'Cansado dos perigos do mundo, você procura um lugar onde possa recomeçar e encontrar paz.',chapter:'Um lugar para chamar de lar',prologue:'As estradas tornaram-se perigosas. Depois de muitas noites sem descanso, você ouve rumores sobre uma aldeia escondida na Floresta do Crepúsculo, onde viajantes ainda encontram abrigo. Sem saber se as histórias são verdadeiras, você reúne suas cartas e parte em busca de um novo lar.',lead:'Uma tênue luz entre as árvores indica a direção de uma aldeia. Você segue o caminho.',journal:'Você deixou a estrada em busca de abrigo e de uma nova vida.'}
};
const esc=escDeck, clone=x=>JSON.parse(JSON.stringify(x));
const root=document.createElement('section');root.id='adventure';root.className='screen';document.body.appendChild(root);
const style=document.createElement('style');style.textContent=`
#adventure{flex-direction:column;min-height:0;background:radial-gradient(ellipse at 50% 0,#344135,#101c19 55%,#090f13);color:#eadfc4;overflow:auto}
#adventure *{box-sizing:border-box}#adventure h2,#adventure h3{margin:0;color:#e8cb88}#adventure button{white-space:normal;background:linear-gradient(#31483b,#172820);border:1px solid #a18a54;color:#f2e4c2}#adventure button:disabled{opacity:.4;cursor:not-allowed;filter:none}
.ad-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:10px 18px;background:#0d1816;border-bottom:1px solid #8d7845;position:sticky;top:0;z-index:5}.ad-head small,.ad-kicker{color:#b8b49b;letter-spacing:1.5px;text-transform:uppercase;font-size:10px}.ad-head h2{font-size:clamp(19px,3vw,30px)}.ad-actions{display:flex;gap:4px;flex-wrap:wrap}.ad-stats{display:flex;gap:14px;align-items:center;flex-wrap:wrap;font-size:14px}.ad-hp{color:#e59d91}
.ad-page{max-width:1100px;width:100%;margin:0 auto;padding:16px;flex:1;min-height:0}.ad-intro{text-align:center;max-width:720px;margin:24px auto}.ad-intro h2{font-size:clamp(26px,5vw,48px)}.ad-muted{color:#bdb9a8;font-size:13px}.ad-decks{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}.ad-deck{text-align:center;padding:12px;border:1px solid #706849;background:#12241f;border-radius:8px}.ad-deck .card{margin:0 auto;--cw:100px;--ch:140px}
.ad-map-scroll{overflow-x:auto;overflow-y:hidden;border:1px solid #74643d;border-radius:12px;min-height:220px;background:#111e1c;box-shadow:inset 0 0 35px #0009;scrollbar-color:#a28e58 #101a16}.ad-map{position:relative;width:1900px;height:350px;isolation:isolate;background:radial-gradient(ellipse at 18% 68%,#63805266,transparent 31%),radial-gradient(ellipse at 80% 25%,#65775a66,transparent 28%),linear-gradient(150deg,#172e28,#314839 47%,#121f20);overflow:hidden}.ad-map:after{content:'';position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse at 48% 45%,transparent 25%,#0b1518b8 100%);pointer-events:none}.ad-terrain{position:absolute;inset:0;width:100%;height:100%;z-index:-2}.ad-fog{position:absolute;inset:0;pointer-events:none;background:linear-gradient(105deg,transparent 5%,#a7b6a018 24%,transparent 45%,#a7b6a019 73%,transparent);animation:ad-mist 15s ease-in-out infinite alternate;z-index:-1}@keyframes ad-mist{to{transform:translateX(80px)}}.ad-node{position:absolute;transform:translate(-50%,-50%);width:62px;height:46px;border-radius:50%!important;box-shadow:0 7px 0 #101915,0 10px 15px #0009;display:grid;place-items:center;font-size:22px;padding:0!important;margin:0!important}.ad-node span{position:absolute;top:54px;width:108px;font-size:11px;text-shadow:0 2px 4px black;color:#ede5c9;text-align:center}.ad-node.done{background:#48604a!important;opacity:.8}.ad-node.next{border:2px solid #f6cd77!important;box-shadow:0 6px 0 #4d3a1c,0 0 22px #e7b85c88;animation:ad-pulse 1.8s infinite}.ad-node.locked{filter:grayscale(1);opacity:.46}.ad-node.boss{background:#572f36!important}.ad-marker{position:absolute;transform:translate(-50%,-100%);font-size:32px;filter:drop-shadow(0 3px 3px #000);pointer-events:none;z-index:2}@keyframes ad-pulse{50%{filter:brightness(1.3)}}
.ad-story{display:grid;grid-template-columns:minmax(170px,1fr) minmax(230px,1.3fr);gap:18px;background:#10211edb;border:1px solid #74643d;border-radius:12px;overflow:hidden;box-shadow:0 12px 40px #0007}.ad-art{position:relative;min-height:205px;background:linear-gradient(#213a30,#101e1b);overflow:hidden}.ad-art .artw{position:absolute;inset:0;width:100%;height:100%;background-position:center;background-size:cover}.ad-art:after{content:'';position:absolute;inset:0;background:linear-gradient(transparent 50%,#0c1715a8);pointer-events:none}.ad-story-body{padding:18px 18px 18px 0}.ad-story-body p{line-height:1.5}.ad-choices{display:grid;gap:6px}.ad-choices button{text-align:left;margin:0;padding:10px}.ad-choices small{display:block;opacity:.7}.ad-log{margin:12px 0;font-size:13px;color:#c7c2af}.ad-log p{margin:4px 0}.ad-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(136px,1fr));gap:12px;align-items:start}.ad-card{background:#12241f;border:1px solid #5d6550;border-radius:8px;text-align:center;padding:7px}.ad-card .card{--cw:100px;--ch:140px;margin:auto}.ad-card button{padding:4px 10px}.ad-card small{display:block;margin:5px 0}.ad-toolbar{position:sticky;top:65px;background:#101d19;z-index:4;padding:10px 0}.ad-report{max-width:680px;margin:18px auto;background:#162820;padding:24px;border:1px solid #9a8050;border-radius:10px;text-align:center}.ad-report p{line-height:1.5}.ad-error{color:#ffaaa2}
.ad-origin-tag{color:#e6cf91;font-style:italic}.ad-origins{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.ad-origin{display:flex;flex-direction:column;text-align:left;padding:0!important;overflow:hidden;border-radius:10px!important;margin:0!important;min-width:0;transition:transform .2s,filter .2s}.ad-origin:hover,.ad-origin:focus-visible{transform:translateY(-3px);filter:brightness(1.16)}.ad-origin-art{position:relative;height:145px;overflow:hidden;background:#1b2b23}.ad-origin-art .artw{position:absolute;inset:0;width:100%;height:100%;background-size:cover;background-position:center}.ad-origin-art:after{content:'';position:absolute;inset:0;background:linear-gradient(transparent,#13241dc0)}.ad-origin-copy{padding:12px}.ad-origin-copy h3{font-size:18px}.ad-origin-copy p{font-size:13px;line-height:1.4;margin:8px 0}.ad-origin-icon{font-size:23px;color:#e6c680}.ad-prologue-actions{text-align:center;margin:10px}.ad-prologue{margin-top:14px}.ad-prologue .ad-art{min-height:300px}.ad-prologue .ad-story-body p{font-size:17px;line-height:1.65}.ad-lead{font-style:italic;color:#e4c78a;border-left:2px solid #a28e58;padding-left:12px}@media(max-width:800px){.ad-origins{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-height:550px){.ad-origin-art{height:85px}.ad-origin-copy{padding:8px}.ad-origin-copy h3{font-size:15px}.ad-prologue .ad-art{min-height:190px}.ad-prologue .ad-story-body p{font-size:14px;line-height:1.5}}@media(max-width:420px){.ad-origins{grid-template-columns:1fr 1fr}.ad-origin-copy h3{font-size:14px}.ad-origin-copy p{font-size:12px}}@media(max-height:550px){.ad-head{padding:5px 10px}.ad-page{padding:8px}.ad-map{height:300px}.ad-story-body{padding:10px 10px 10px 0}.ad-story-body p{margin:8px 0}.ad-intro{margin:8px auto}.ad-toolbar{top:48px}}@media(max-width:520px){.ad-story{grid-template-columns:1fr}.ad-art{min-height:125px}.ad-story-body{padding:10px}.ad-head{position:relative}.ad-toolbar{top:0}}@media(prefers-reduced-motion:reduce){.ad-fog,.ad-node.next{animation:none}}
`;document.head.appendChild(style);
const btn=document.querySelector('#adventureMode')||document.createElement('button');btn.id='adventureMode';btn.classList.add('primary');btn.textContent='Modo Aventura';if(!btn.isConnected)document.querySelector('#modes').insertBefore(btn,document.querySelector('#free'));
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
 try{const raw=localStorage.getItem(KEY);if(!raw)return null;const s=JSON.parse(raw);
 if(s.version!==VERSION||!REGIONS[s.region]||!CARDS[s.king]||!Array.isArray(s.route)||!s.route.length||!Number.isInteger(s.position)||s.position<0||s.position>=s.route.length||!['origin','prologue','map','event','battle','result','won','lost'].includes(s.phase)||!s.inventory||!s.deck||!Array.isArray(s.history)||!s.flags)throw Error('save incompatível');
 if(s.phase==='prologue'&&!Object.hasOwn(ORIGINS,s.origin))throw Error('prólogo inválido');return s;}catch(e){storageError='Save da Aventura indisponível ou incompatível. Nenhum progresso antigo foi sobrescrito.';return null;}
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
 const s=clone(state),o=ORIGINS[id];s.origin=id;s.flags['origin_'+id]=true;s.route=generate(s);s.phase='prologue';s.history.push({position:0,event:'origin',choice:o.title,result:o.journal});if(persist(s))draw();
}
function enterWorld(){if(state?.phase!=='prologue')return;const s=clone(state);s.phase='map';if(persist(s))draw();}
function reward(s,id){
 if(!CARDS[id]||CARDS[id].type==='king'||isBasicEnergy(id))return '';
 if(owned(s,id)>=4){const n=value(id);s.gold+=n;s.rewards.push({id,converted:true,gold:n});return name(id)+' repetida → +'+n+' moedas';}
 s.inventory[id]=(s.inventory[id]||0)+1;s.rewards.push({id,converted:false});return '+1 '+name(id);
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
 s.report={title:e.title,text:o.text,notes:result.notes};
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
function header(actions=true){
 const s=state;return '<header class="ad-head"><div><small>RP Cards · Modo Aventura</small><h2>'+REGIONS.forest.name+'</h2></div>'+(s?'<div class="ad-stats"><span>'+esc(name(s.king))+'</span>'+(ORIGINS[s.origin]?'<span class="ad-origin-tag">'+esc(ORIGINS[s.origin].title)+'</span>':'')+'<span class="ad-hp">♥ '+s.kingHp+'/'+s.kingMax+'</span><span>◈ '+s.gold+' moedas</span><span>'+dsize(s.deck)+' cartas</span></div>':'')+'<div class="ad-actions">'+(s&&actions&&!['origin','prologue','won','lost'].includes(s.phase)?'<button data-a="inventory">Inventário / Deck</button>':'')+'<button data-a="menu">Menu</button></div></header>';
}
function set(html){root.innerHTML=html;root.scrollTop=0;show('adventure');}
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
 set(header(false)+'<main class="ad-page"><div class="ad-kicker">Prólogo · Passo 3 de 3</div><div class="ad-story ad-prologue"><div class="ad-art">'+artHTML(CARDS[o.art])+'</div><div class="ad-story-body"><div class="ad-kicker">Mestre da Mesa · '+esc(o.title)+'</div><h2>'+esc(o.chapter)+'</h2><p>'+esc(o.prologue)+'</p><p class="ad-lead">'+esc(o.lead)+'</p><div class="ad-choices">'+actionButton('enterWorld','Iniciar jornada')+'</div></div></div></main>');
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
 story(p.enemy,p.icon,(s.report?s.report.text+' ':'')+p.strategy+' · '+enemyHP(p,s.kingMax)+' HP.'+(errors.length?' '+errors[0]:''),actionButton('battle','Enfrentar '+p.enemy,'',!!errors.length)+actionButton('inventory','Editar deck'));
}
function report(){
 const s=state,r=s.report||{title:'Fim da aventura',text:'A jornada terminou.',notes:[]},end=['won','lost'].includes(s.phase);
 set(header(false)+'<main class="ad-page"><div class="ad-report"><div class="ad-kicker">'+(s.phase==='won'?'Aventura concluída':s.phase==='lost'?'Derrota definitiva':'Consequências')+'</div><h2>'+esc(r.title)+'</h2><p>'+esc(r.text)+'</p>'+r.notes.map(n=>'<p>'+esc(n)+'</p>').join('')+(end?'<p>O progresso e as recompensas desta aventura permanecem separados da coleção principal.</p>'+actionButton('restart','Nova aventura')+actionButton('menu','Menu'):actionButton('next','Continuar exploração')+actionButton('inventory','Editar deck'))+'</div></main>');
}
function draw(){draft=null;if(!state)return startScreen();if(state.phase==='origin')return originView();if(state.phase==='prologue')return prologueView();if(state.phase==='map')return map();if(state.phase==='event')return eventView();if(state.phase==='battle')return battleView();return report();}
function inventory(){
 if(!state)return;draft??=clone(state.deck);
 const s=state,errors=deckErrors(s,draft),ids=Object.keys(CARDS).filter(id=>CARDS[id].type!=='king'&&(owned(s,id)>0||draft[id]));
 const scroll=root.scrollTop;
 set(header(false)+'<main class="ad-page"><div class="ad-toolbar"><h2>Inventário da aventura · '+dsize(draft)+' / 60</h2><p class="ad-muted">Rei fixo · Energia básica disponível livremente · Cartas ganhas podem ser equipadas.</p>'+(errors.length?'<p class="ad-error">'+esc(errors[0])+'</p>':'')+actionButton('saveDeck','Salvar deck','',!!errors.length)+actionButton('cancelDeck','Voltar')+'</div><div class="ad-cards">'+ids.map(id=>{const n=draft[id]||0,max=owned(s,id);return '<div class="ad-card"><div data-a="inspect" data-id="'+id+'">'+cardHTML(CARDS[id])+'</div><small>'+esc(name(id))+' · '+n+'/'+(max===Infinity?'∞':max)+'</small>'+actionButton('minus','−',id,!n)+actionButton('plus','+',id,n>=max||dsize(draft)>=60)+'</div>';}).join('')+'</div></main>');
 root.scrollTop=scroll;
}
function launch(){
 if(state?.phase!=='battle'||deckErrors(state).length||window.referee)return;
 const s=state,p=enemyById(s.pending.id),hp=enemyHP(p,s.kingMax),boss=s.pending.boss;
 // Adventure is not D.run. All the actual combat rules and AI are shared.
 RUN={adventure:true,endless:true,king:s.king,kingHp:s.kingHp,kingMax:s.kingMax,deck:clone(s.deck),lvl:s.position-1,enemyRoute:[],loot:[],gold:0,phase:'battle'};
 UI={};busy=false;FXQ.length=ANIMQ.length=0;NEW.clear();
 closeChoice();$('#pop').style.display='none';$('#abandon').textContent='Pausar aventura';
 const enemy=Object.entries(s.pending.cards).flatMap(([id,n])=>Array(n).fill(id));
 G={level:RUN.lvl,aiRank:p.rank,profile:p,p:[mkP('Você',s.kingHp,playerDeck(),s.kingMax,s.king),mkP(p.enemy,hp,enemy,hp,p.king)],pending:[],cur:0,over:false,scen:null,tn:0,boss};
 $('#log').innerHTML='';show('game');log('⚔ Aventura: '+esc(p.enemy));if(boss)sfx('boss');Stage.versus(G.p);startTurn(Math.random()<.5?0:1);
}
const oldEnd=endGame;
endGame=function(w,why){
 if(!RUN?.adventure)return oldEnd(w,why);
 if(!G||G.over)return;
 const s=clone(state),match=G,win=w===0,p=enemyById(s.pending.id),boss=s.pending.boss;
 G.over=true;busy=false;UI={};G.pending.length=0;G.p.forEach(x=>crs(x).forEach(k=>stopBreath(get(x,k))));
 s.kingHp=Math.max(0,G.p[0].hp);const notes=[];
 if(win){const gold=boss?10:1+Math.floor(rng(s)*5);s.gold+=gold;notes.push('+'+gold+' moedas');const pool=Object.keys(p.cards).filter(id=>CARDS[id]&&CARDS[id].type!=='king'&&!isBasicEnergy(id));if(pool.length)notes.push(reward(s,pick(s,pool)));s.phase=boss?'won':'result';}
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
 if(a==='menu')return menu();if(a==='start'){const d=deckList('rogue').find(x=>x.id===id);if(!d||state||storageError)return;const seed=(globalThis.crypto?.getRandomValues(new Uint32Array(1))[0]??Date.now())>>>0;const s=makeState(d,seed);if(!deckErrors(s).length&&persist(s))draw();return;}
 if(a==='origin')return chooseOrigin(id);
 if(a==='enterWorld')return enterWorld();
 if(a==='backDeck'){if(state?.phase!=='origin')return;try{localStorage.removeItem(KEY);state=null;startScreen();}catch(e){toast('Não foi possível voltar.');}return;}
 if(a==='restart'||a==='abandonAdventure'){if(a==='restart'?!['won','lost'].includes(state?.phase):state?.phase!=='map')return;if(!confirm(a==='restart'?'Começar outra aventura? O registro atual será substituído.':'Abandonar a aventura atual? Você perderá somente o progresso e os recursos deste modo.'))return;try{localStorage.removeItem(KEY);state=null;startScreen();}catch(e){toast('Não foi possível remover o save.');}return;}
 if(a==='advance')return advance(+id);if(a==='choice')return finishChoice(+id);if(a==='special')return specialAction(id);if(a==='buy')return specialAction('buy',id);if(a==='next')return next();if(a==='battle')return launch();if(a==='inventory')return inventory();if(a==='inspect')return inspectCard(id);
 if(a==='cancelDeck'){draft=null;return draw();}
 if(a==='plus'||a==='minus'){if(!draft||!CARDS[id])return;const n=draft[id]||0;if(a==='plus'&&n<owned(state,id)&&dsize(draft)<60)draft[id]=n+1;if(a==='minus'&&n>0){if(n===1)delete draft[id];else draft[id]=n-1;}return inventory();}
 if(a==='saveDeck'&&draft&&!deckErrors(state,draft).length){const s=clone(state);s.deck=clone(draft);if(persist(s))draw();}
}
root.addEventListener('click',click);btn.addEventListener('click',startScreen);
})();
