// Encantos da Selva: novas cartas e efeitos. IDs antigos permanecem intactos.
const SELVA_IDS=new Set(['menino_selvagem','curupira','chamas_selva','redemoinho','saci','vitoria_regia','grande_riacho','iara','peixes','boto_cardume','isca_pesca','totem']);
cr('menino_selvagem','Menino Selvagem','chama',8,0,[{n:'Perseverança',d:1,cost:['chama'],disableJump:true,description:'Desativa Pulo desta criatura até o fim da rodada.'},{n:'Saltar',d:0,cost:[]}],{classifications:['Fera','Mágica'],titles:['Pulo'],rar:'comum',customArt:'./ilustracoes/Menino%20Selvagem.png',customArtReady:true});
cr('curupira','Curupira','chama',10,2,[M('Ira da Floresta',3,'chama,chama')],{prev:'menino_selvagem',classifications:['Mágica'],titles:['Defensor'],rar:'ultra raro',ab:{n:'Caminhos Invertidos',d:'Uma vez por rodada, quando o adversário atacar, procure uma Energia no deck, adicione à mão e embaralhe.'}});
O('chamas_selva','Chamas da Selva','spell','chamas_selva','raro','Cause 5 de dano a uma criatura adversária. Com uma aliada de Chamas, cause também 1 de dano às outras criaturas adversárias.');
O('redemoinho','Redemoinho','spell','redemoinho','raro','O adversário devolve todas as cartas da mão ao deck, embaralha e compra 2 cartas.',{fx:i=>{const p=G.p[1-i];returnHandToDeck(p);shuf(p.deck);for(let n=0;n<2&&!G.over;n++)draw(1-i);}});
cr('saci','Saci','ar',4,0,[M('Ventania',1,'inc')],{classifications:['Mágica'],titles:['Pulo'],rar:'ultra raro',ab:{n:'Travessura',d:'Uma vez por rodada, ao entrar em campo, você poderá descartar uma Energia anexada a uma criatura adversária de sua escolha.'}});
O('vitoria_regia','Vitória-Régia','item','vitoria_regia','comum','Florescer: cure 2 HP de uma criatura aliada. Se Grande Riacho estiver em campo, cure 6 HP.',{tgt:1,fx:(i,s)=>{const c=get(G.p[i],s);if(!c)return 'Escolha uma criatura aliada.';if(c.hp>=c.c.hp)return 'A criatura já está com vida cheia.';healSelva(i,s,G.scen?.id==='grande_riacho'?6:2);}});
O('grande_riacho','Grande Riacho','scenario','grande_riacho','ultra raro','Cada jogador pode descartar uma carta Peixes da mão ou do próprio campo, com seus anexos, para curar 1 HP de uma criatura Mares sua.',{el:'mares',fx:i=>{discardScenario();G.scen={id:'grande_riacho',o:i};}});
cr('iara','Iara','mares',10,2,[M('Encanto das Águas',3,'mares,mares')],{prev:'peixes',classifications:['Fera','Mágica'],titles:['Mergulhar'],rar:'ultra raro',ab:{act:1,n:'Canto Hipnótico',d:'Uma vez por rodada, troque duas criaturas adversárias de coluna, sem custo.'}});
cr('peixes','Peixes','mares',3,1,[M('Mordida',1,'mares')],{classifications:['Fera'],titles:['Mergulhar'],rar:'raro',ab:{n:'Cardume',d:'Ao entrar em campo, você poderá procurar outra carta Peixes no deck, revelá-la, adicioná-la à mão e embaralhar.'}});
cr('boto_cardume','Boto Rosa','mares',7,1,[M('Investida Aquática',3,'mares,inc')],{classifications:['Fera','Mágica'],rar:'comum',ab:{act:1,n:'Companheiro do Cardume',d:'Uma vez por rodada, se controlar Peixes, recupere uma Energia Mares do descarte para a mão.'}});
O('isca_pesca','Isca de Pesca','item','isca_pesca','comum','Escolha Peixes no descarte ou no deck e adicione à mão. Se buscar no deck, embaralhe-o.',{pick:i=>fishOptions(G.p[i]),pickNo:'Nenhum Peixes no deck ou descarte.',fx:(i,s,pick)=>{const p=G.p[i],list=fishOptions(p);const ref=pick??list[0]?.ref;if(!ref||!list.some(x=>x.ref.src===ref.src&&x.ref.n===ref.n))return 'Nenhum Peixes válido.';p.hand.push(p[ref.src].splice(ref.n,1)[0]);if(ref.src==='deck')shuf(p.deck);}});
function fishOptions(p){return ['disc','deck'].flatMap(src=>p[src].flatMap((id,n)=>id==='peixes'?[{id,ref:{src,n},deckSearch:true,tag:src==='deck'?'Deck':'Descarte'}]:[]));}
function healSelva(i,s,n){const c=get(G.p[i],s);if(!c)return 0;const amount=Math.min(n,c.c.hp+(c.lifeAura||0)-c.hp);if(amount>0){c.hp+=amount;FXQ.push({pi:i,s,t:'+'+amount});log(c.c.name+' recupera '+amount+' HP.', i);}return amount;}
function retreatCost(c){if(!c||c.tool==='nuvens_condutor')return 0;const def=c.c??c;if(def.el==='mares'&&G?.scen?.id==='reino_mares'&&G.p.some(p=>p.king==='vig_19'))return 0;return Math.max(0,def.ret);}
function selvaUsed(c){return c.selvaRound===roundNo();}
function selvaEntry(i,c){if(!c||!['peixes','saci','c1','nuvens_correio'].includes(c.c.id))return;if(c.c.id==='saci'&&G.p[i].saciRound===roundNo())return;(G.selvaPending??=[]).push({i,id:c.c.id,round:roundNo()});}
function selvaAttack(i){const d=G.p[1-i];for(const s of crs(d)){const c=get(d,s);if(c.c.id==='curupira'&&!selvaUsed(c))(G.selvaPending??=[]).push({i:1-i,id:'curupira',unit:c,round:roundNo()});}}
function selvaOptions(e){const p=G.p[e.i],op=G.p[1-e.i];if(e.id==='coral'){const u=get(op,e.lane);return u&&!u.poison?[{...fieldChoice(op,e.lane,e.i),tag:'Envenenar criatura à frente'}]:[];}if(e.id==='c1')return expZone(p,'deck',c=>c.type==='trap');if(e.id==='saci'){if(p.saciRound===e.round)return [];return crs(op).flatMap(s=>get(op,s).en.map((v,n)=>({id:'e_'+v,fieldSide:1-e.i,fieldSlot:s,ref:{s,n},tag:(concealedField(1-e.i,s,e.i)?'Criatura submersa · Coluna '+(+s[1]+1):get(op,s).c.name)+' · '+(n+1)})));}return p.deck.flatMap((id,n)=>(e.id==='peixes'?id==='peixes':CARDS[id].type==='energy')?[{id,ref:n,tag:'Deck'}]:[]);}
function applySelvaEntry(e,ref){const p=G.p[e.i];if(e.id==='coral')return applyCondition(get(G.p[1-e.i],e.lane),'poison');if(e.id==='c1'&&CARDS[p.deck[ref]]?.type==='trap'){expTake(p,'deck',[ref],'hand',true);return true;}if(e.id==='saci'){if(p.saciRound===e.round)return false;const c=get(G.p[1-e.i],ref.s);if(!c||!Number.isInteger(ref.n)||ref.n<0||ref.n>=c.en.length)return false;G.p[1-e.i].disc.push('e_'+c.en.splice(ref.n,1)[0]);p.saciRound=e.round;log('Travessura • Saci descartou uma Energia de '+c.c.name+'.', e.i);return true;}if(e.id==='curupira'&&e.unit.selvaRound===e.round)return false;const id=p.deck[ref];if(!Number.isInteger(ref)||!id||(e.id==='peixes'?id!=='peixes':CARDS[id].type!=='energy'))return false;p.hand.push(p.deck.splice(ref,1)[0]);shuf(p.deck);if(e.id==='curupira')e.unit.selvaRound=e.round;log((e.id==='curupira'?'Caminhos Invertidos':'Cardume')+' • '+CARDS[id].name+' foi revelada e adicionada à mão.', e.i);return true;}
function optionalSelvaChoice(title,list){if(list.some(x=>x.fieldSide!=null))return new Promise(resolve=>boardChoice(title,list,1,1,refs=>resolve(refs[0]),()=>resolve(null)));list=eligibleChoicesFirst(displayDeckChoices(list));return new Promise(resolve=>{const finish=ref=>{closeChoice();resolve(ref);};openChoice(`<h2>${title}</h2><p>Escolha uma carta ou ignore a habilidade.</p><div class="row pick choiceRail">${list.map((x,i)=>`<button class="cardChoice" data-selva-pick="${i}" ${x.ok===false?'disabled':''}>${choiceCardHTML(x)}<span>${escDeck(choiceLabel(x))}</span></button>`).join('')}</div><button id="skipSelva">Não usar</button>`,()=>finish(null));for(const b of modal.querySelectorAll('[data-selva-pick]'))b.onclick=()=>{const x=list[+b.dataset.selvaPick];if(x&&x.ok!==false)finish(x.ref);};$('#skipSelva').onclick=()=>finish(null);});}
// Mensageiro: reveal the top two, attach every Energy to the same allied unit.
function windDeliveryOptions(p){
 return p.deck.slice(0,2).map((id,ref)=>({id,ref,energy:CARDS[id]?.type==='energy'}));
}
function windDeliveryApply(i,top,slot){
 const p=G.p[i],u=get(p,slot);
 if(G.over||!u||!Array.isArray(top)||!top.length||top.length!==Math.min(2,p.deck.length)||top.some((x,k)=>x.ref!==k||p.deck[k]!==x.id))return false;
 const energies=top.filter(x=>CARDS[x.id]?.type==='energy');
 if(!energies.length)return false;
 for(const x of energies.slice().reverse())p.deck.splice(x.ref,1);
 u.en.push(...energies.map(x=>CARDS[x.id].e));
 ANIMQ.push({t:'skill',pi:i,s:slot,id:'nuvens_correio'});
 sfx('energy');log('Entrega dos Ventos • '+u.c.name+' recebeu '+energies.length+' Energia(s).',i);
 return true;
}
function windDeliveryAI(i,top,slots){
 const p=G.p[i],energies=top.filter(x=>x.energy).map(x=>CARDS[x.id].e);
 const score=s=>{const u=get(p,s);if(frozen(u))return -1000;return Math.max(0,...u.c.moves.map(m=>(energyMissing(u.en,m.cost,u.owner)-energyMissing([...u.en,...energies],m.cost,u.owner))*30+(energyMissing([...u.en,...energies],m.cost,u.owner)===0&&energyMissing(u.en,m.cost,u.owner)>0?25:0)))+energies.reduce((n,e)=>n+archetypeEnergyBonus(p,u,e),0)-u.en.length;};
 return slots.slice().sort((x,y)=>score(y)-score(x))[0];
}
function askWindDelivery(i,top,slots){
 return new Promise(resolve=>{
   const found=top.filter(x=>x.energy).length;
   if(found&&slots.length){
    const label=top.map(x=>CARDS[x.id].name).join(' + ')+' · Escolha quem recebe a energia';
    return boardChoice(label,slots.map(s=>fieldChoice(G.p[i],s,i)),1,1,refs=>resolve(refs[0]),()=>resolve(null));
   }
   const finish=()=>{closeChoice();resolve(null)};
   openChoice('<h2>Entrega dos Ventos</h2><p>'+(top.length?'Nenhuma energia para ligar.':'O deck está vazio.')+'</p><div class="row pick foxTop">'+top.map(x=>choiceCardHTML({...x,finish:zoneFinish(G.p[i],'deck',x.ref)})).join('')+'</div><button id="windDeliveryDone">Concluir</button>',finish);
   $('#windDeliveryDone').onclick=finish;
 });
}
async function resolveWindDelivery(i,match){
 const p=G.p[i],top=windDeliveryOptions(p),slots=crs(p);
 const slot=i===1&&!window.referee?(top.some(x=>x.energy)?windDeliveryAI(i,top,slots):null):await onlineChoice(i,()=>askWindDelivery(i,top,slots));
 if(G!==match||G.over)return;
 if(slot!=null)windDeliveryApply(i,top,slot);
 render();
}

function builderCandidates(p){
 return expPeek(p,5,c=>basicCreature(c)&&hasClass(c,'Elfo')&&c.hp<=5&&!c.reactionOnly);
}
function applyBuilderSummon(i,index,slot){
 const p=G.p[i],x=builderCandidates(p).find(x=>x.ref===index&&x.ok);
 if(!x||!SIDE.includes(slot)||raw(p,slot))return false;
 if(stormInstead(i,slot))return true;
 const copy=takeBattleCopy(p,p.deck,index),u=mkCr(CARDS[copy.id],i);u.finish=copy.finish;put(p,slot,u);NEW.add(u.uid);
 selvaEntry(i,u);seaEntry(i,u,true);ANIMQ.push({t:'play',pi:i,s:slot,id:copy.id,type:'creature'});sfx('summon');
 log('Erguer a Aldeia • '+u.c.name+' foi convocado do topo do deck.',i);seaSummoned(i,slot);syncLife();return true;
}
async function resolveElfBuilder(e,match){
 const i=e.i,p=G.p[i],u=liveUnits(p).find(u=>u.uid===e.uid);
 if(!u||frozen(u))return;
 const list=builderCandidates(p),slots=SIDE.filter(s=>!raw(p,s)),eligible=slots.length?list.filter(x=>x.ok):[];
 if(!list.length)return;
 let index=eligible[0]?.ref;
 if(i===0||window.referee){
  const shown=slots.length?list:list.map(x=>({...x,ok:false}));
  const group=expGroup('Veja as 5 cartas do topo · '+(eligible.length?'escolha um Elfo Básico de até 5 HP':'sem alvo ou espaço disponível'),shown,eligible.length?1:0,eligible.length?1:0);
  const chosen=await onlineChoice(i,()=>new Promise(resolve=>expansionChoice({title:'Erguer a Aldeia',groups:[group]},resolve,()=>resolve(eligible.length?[[eligible[0].ref]]:[[]]))));
  index=chosen?.[0]?.[0];
 }
 if(G!==match||G.over||index==null||!eligible.some(x=>x.ref===index))return;
 const slot=await reactionSlot(i,slots);
 if(G!==match||G.over)return;
 if(slot!=null)applyBuilderSummon(i,index,slot);else if(!window.referee&&slots.length)applyBuilderSummon(i,index,slots[0]);
 render();
}
async function resolveSelva(){const match=G;while(G===match&&!G.over&&G.selvaPending?.length){const e=G.selvaPending.shift();if(e.id==='elfo_construtor'){await resolveElfBuilder(e,match);continue;}if(e.id==='nuvens_correio'){await resolveWindDelivery(e.i,match);continue;}const list=selvaOptions(e);if(!list.length)continue;const ref=e.i===1&&!window.referee?list[0].ref:await onlineChoice(e.i,()=>optionalSelvaChoice({coral:'Veneno Compartilhado',c1:'Rastro Lunar',curupira:'Caminhos Invertidos',peixes:'Cardume',saci:'Travessura'}[e.id],list));if(G!==match||G.over)return;if(ref!==null)applySelvaEntry(e,ref);render();}}
function activeSelva(i,s,pick){const p=G.p[i],c=get(p,s),op=G.p[1-i];if(!c||selvaUsed(c))return no('Habilidade já usada nesta rodada.');if(c.c.id==='boto_cardume'){if(!crs(p).some(s=>get(p,s).c.id==='peixes'))return no('Você precisa controlar Peixes.');const n=p.disc.indexOf('e_mares');if(n<0)return no('Sem Energia Mares no descarte.');p.hand.push(p.disc.splice(n,1)[0]);c.selvaRound=roundNo();log('Companheiro do Cardume • Energia Mares recuperada.', i);return ok;}const groups=[expGroup('Canto Hipnótico · escolha duas criaturas adversárias',expUnits(op,()=>true,i),2,2)];
 if(groups[0].list.length<2)return no('São necessárias duas criaturas adversárias.');
 if(i===0&&pick===undefined)return {multi:{title:'Canto Hipnótico',groups}};
 const picks=pick??expAuto(groups);if(!expChoicesValid(groups,picks))return no('Escolha duas criaturas.');
 const [[from,to]]=picks,old=get(op,from);put(op,from,get(op,to));put(op,to,old);c.selvaRound=roundNo();log('Canto Hipnótico • Criaturas adversárias trocaram de posição.', i);return ok;}
function fishSacrificeOptions(p){
 return expZone(p,'hand',c=>c.id==='peixes').map(x=>({...x,ref:'hand:'+x.ref})).concat(expUnits(p,u=>u.c.id==='peixes'));
}
function healRiacho(i,pick){
 const p=G.p[i];
 if(G.over||G.cur!==i||G.followUp||p.elfAttackChain||G.scen?.id!=='grande_riacho')return no('Grande Riacho indisponível.');
 const targets=expUnits(p,u=>u.c.el==='mares'&&u.hp<u.c.hp+(u.lifeAura||0)),costs=fishSacrificeOptions(p).filter(x=>targets.some(t=>t.ref!==x.ref));
 if(!costs.length||!targets.length)return no('Requer Peixes e uma criatura Mares ferida.');
 const groups=[expGroup('Descarte Peixes da mão ou campo',costs),{...expGroup('Cure 1 HP de outra criatura Mares sua',targets),excludeCostTarget:true}];
 if(i===0&&pick===undefined)return {multi:{title:'Grande Riacho',groups}};
 if(pick===undefined){const cost=costs.find(x=>targets.some(t=>t.ref!==x.ref));if(!cost)return no('Sem alvo após descartar Peixes.');pick=[[cost.ref],[targets.find(t=>t.ref!==cost.ref).ref]];}
 if(!expChoicesValid(groups,pick)||pick[0][0]===pick[1][0])return no('Escolha Peixes e um alvo diferente.');
 const [[cost],[target]]=pick;
 if(cost.startsWith('hand:'))expTake(p,'hand',[Number(cost.slice(5))],'disc');else leaveField(i,cost,'discard');
 healSelva(i,target,1);return ok;
}

 // Totem: sacrifica a própria criatura para causar dano de efeito, não um ataque.
cr('totem','Totem','inc',3,0,[],{classifications:['Mágica'],rar:'comum',ab:{act:1,n:'Sacrifício',d:'Descarte este Totem do campo para causar 5 de dano de efeito a qualquer criatura adversária.'}});
const TOTEM_SACRIFICE_DAMAGE=5;
function sacrificeTotem(i,s,pick){
  const p=G.p[i],op=G.p[1-i],c=get(p,s);
  if(G.over||G.cur!==i||G.followUp||c?.c.id!=='totem')return no('Sacrifício indisponível.');
  const list=crs(op).map(t=>fieldChoice(op,t,i));
  if(!list.length)return no('Não há criaturas adversárias para atingir.');
  if(i===0&&pick===undefined)return {choose:{title:'Sacrifício do Totem • Escolha uma criatura adversária',list}};
  if(i===1&&pick===undefined){
    const score=t=>{const u=get(op,t),n=damagePreview(op,u,TOTEM_SACRIFICE_DAMAGE).amount;return Math.min(n,u.hp)*6+(n>=u.hp?75:0)+(hasTitle(u,'Defensor')?12:0)+u.en.length*3;};
    pick=list.map(x=>x.ref).sort((a,b)=>score(b)-score(a))[0];
  }
  if(!list.some(x=>x.ref===pick))return no('Alvo inválido.');
  leaveField(i,s,'discard');
  log('Sacrifício • Totem descartado para causar 5 de dano de efeito.', i);
  dmg(1-i,pick,TOTEM_SACRIFICE_DAMAGE);
  return ok;
}
