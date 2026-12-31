// Card registration and shared effects for both human seats and AI.
const starter={c3:4,c5:4,c6:2,c8:2,c9:2,c2:2,c7:2,m1:2,i1:2,i2:2,a1:2,f1:2,e_inc:8,e_terra:4};
const crowns={howl:'k1',wild:'caipora',flora:'sylvara',serpentes:'nagara',dragoes:'aureon'};
const channels={dragao_brasa:'chama',dragao_ventos:'ar',dragao_guardiao:'mares',dragao_montanha:'terra',dragao_arcano:'arcana'};
const activePowers=[...Object.keys(channels),'serpente_venenosa','serpente_alquimista','vig_12','vig_2','vig_4','vig_18','vig_3','vig_10','elfo_aprendiz','vig_16','vig_21','nuvens_protetora','nuvens_raposa','boitata','dalia','yara_vale','serpente_guarda'];
const crystalCost=['chama','arcana','mares','terra','ar'];
const isLive=c=>hasClass(c,'Planta Viva');
const activePowerUsed=u=>['dalia','yara_vale'].includes(u.c.id)?false:['vig_21','nuvens_protetora','nuvens_raposa','boitata'].includes(u.c.id)?u.expTurn===G.tn:u.expRound===roundNo();
const isSnake=c=>hasClass(c,'Serpente');
const isDragon=c=>hasClass(c,'Dragão');
const isUnderworld=c=>hasClass(c,'Submundo');
function addCards(){
 const c=CARDS;
 c.k1.name='Rei Lobisomem';
 c.caipora.d='Guardiã da Floresta • Uma vez por rodada, busque uma Básica com exatamente Fera e Mágica no deck e adicione à mão.';
 c.c6.ab.d='Outras Feras Básicas ganham +2 de dano por outra Fera Básica aliada, inclusive repetidas. Não acumula.';
 c.c7.ab={n:'Liderança Ancestral',d:'Enquanto esta criatura estiver em campo e não estiver congelada, cada Fera Básica sua causa +2 de dano nos ataques por outra Fera aliada em campo, inclusive de mesmo nome.'};
 c.c1.ab={n:'Rastro Lunar',d:'Ao entrar em campo, procure uma Armadilha no deck e adicione à mão. Embaralhe.'};
 expCard('chamado_matilha','Chamado da Matilha','spell','Busque até 2 Feras Básicas de nomes diferentes no deck. Embaralhe.');
 expCard('formacao','Formação Defensiva','trap','Quando uma Fera sua for atacada, você pode ativar esta Armadilha. Reduza o dano dos ataques de todas as criaturas adversárias em 1 para cada outra Fera sua em campo, até o final da rodada.',{anyTrap:true});
 expCard('manada','Manada Selvagem','item','Recupere até 2 Javalis do descarte para a mão.');
 expCard('conhecimento_selva','Conhecimento da Selva','spell','Compre 2 cartas ou 4 se controlar uma criatura com exatamente Fera e Mágica.');
 expCard('cinzas','Cinzas do Boitatá','item','Recupere uma Magia Ritual do descarte.');
 c.sylvara.name='Sylvara';c.sylvara.kingSkill='Seiva Restauradora';
 c.sylvara.d='Seiva Restauradora • Uma vez por rodada, cure uma Planta Viva aliada em 2 por par de cartas de Energia da Floresta descartadas das suas criaturas.';
 for(const {id} of PLANT_CHAIN){
   if(c[id].plantGrowth)c[id].ab.d='Sempre que uma criatura adversária for derrotada, busque uma Planta Viva no deck ou descarte e adicione à mão. Embaralhe se buscar no deck.';
 }
 c.raiz_prisao.ab={n:'Raízes Dominantes',d:'Enquanto estiver em campo, o adversário não pode jogar Locais.'};
 c.colheita_selva.d='Olhe as 5 cartas do topo do deck. Pegue até 2 Energias da Floresta ou criaturas Planta Viva e embaralhe as demais no deck.';
 c.renascer_flora.type='spell';
 expCard('fotossintese','Fotossíntese','spell','Anexe até 2 Energias da Floresta do deck a uma Planta Viva aliada. Embaralhe.');
 expCard('adubo','Adubo Natural','item','Anexe uma Energia da Floresta do descarte a uma Planta Viva Básica aliada.');
 expCr('flor_renascer','Flor do Renascimento','floresta',6,1,[M('Espinhos',2,'floresta,floresta')],{classifications:['Planta Viva'],ab:{n:'Nutrientes',d:'Uma vez por rodada, ao evoluir uma Planta Viva, anexe uma Energia da Floresta do descarte à criatura evoluída.'}});
 expCard('nagara','Nagara','king','Pacto Venenoso • Uma vez por rodada, envenene uma Serpente aliada sem Veneno e compre uma carta.',{hp:30,pack:'serpentes',kingSkill:'Pacto Venenoso'});
 for(const id of ['serpente_venenosa','serpente_alquimista']){
   c[id].el='arcana';c[id].moves[0].cost=['arcana'];
 }
 c.serpente_venenosa.ab={act:1,n:'Presas Tóxicas',d:'Uma vez por rodada, troque de coluna com outra criatura sua e envenene a criatura escolhida.'};
 c.serpente_alquimista.ab.d='Uma vez por rodada, anexe uma Energia do deck a uma Serpente aliada. Embaralhe.';
 const snake={classifications:['Serpente','Fera']};
 expCr('ovos','Ovos de Serpente','arcana',3,0,[M('Rachadura',1,'arcana')],{classifications:['Serpente']});
 expCr('mamba','Mamba Negra','arcana',12,2,[M('Mordida Letal',5,'arcana,arcana,arcana')],{...snake,prev:'ovos',ab:{n:'Potência Tóxica',d:'Enquanto estiver Envenenada, Mordida Letal causa +6 de dano.'}});
 expCr('coral','Serpente Coral','arcana',7,1,[M('Mordida Dupla',3,'arcana,arcana')],{...snake,ab:{n:'Veneno Compartilhado',d:'Ao ser Envenenada, pode envenenar a criatura à frente.'}});
 expCr('serpente_guarda','Guardiã das Presas','arcana',9,2,[{...M('Mordida Tóxica',4,'arcana'),condition:'poison',description:'Envenene a criatura atingida, se permanecer em campo.'}],{prev:'serpente_venenosa',classifications:['Serpente','Fera','Guerreiro'],rar:'super raro',expansionKey:'serpentes',ab:{act:1,n:'Presas Tóxicas',d:'Uma vez por rodada, troque de coluna com outra criatura sua e envenene a criatura escolhida.'}});
 expCr('gorgona_dunas','Górgona das Dunas','arcana',10,2,[M('Mordida Múltipla',5,'arcana,arcana,arcana')],{prev:'ovos',classifications:['Serpente','Fera','Mágica'],rar:'super raro',expansionKey:'serpentes'});
 c.transfusao_toxica.type='item';c.transfusao_toxica.d='Transfira até 3 de dano de uma aliada Envenenada para uma criatura adversária.';
 expCard('frasco','Frasco de Veneno','item','Envenene uma criatura de qualquer lado.');
 expCard('vampiricas','Presas Vampíricas','tool','Ao causar dano de ataque a uma criatura Envenenada, cure 2 de vida da criatura equipada.',{tgt:1});
 expCard('escamas','Escamas Renovadas','tool','A criatura equipada mantém o Veneno sem perder vida por ele.',{tgt:1});
 expCard('deserto','Deserto das Serpentes','scenario','Uma vez por rodada, cada jogador pode recuperar uma Energia Arcana do descarte se controlar uma Serpente Envenenada.');
 c.aureon.name='Aureon';
 c.dragao_prisma.moves=[{n:'Rajada Prismática',d:15,cost:crystalCost}];
 c.dragao_renascido.ab.d+=' Anexe até 2 Energias Básicas de tipos diferentes do descarte.';
 c.dragao_bebe.ab.d='Seus Dragões Renascidos ganham +1 de vida máxima por Dragão Bebê em campo.';
 c.dragao_guardiao.el='mares';c.dragao_guardiao.moves[0].cost=['mares','inc'];
 expCr('dragao_montanha','Dragão das Montanhas','terra',12,3,[M('Impacto Rochoso',7,'terra,terra,inc')],{classifications:['Dragão'],titles:['Defensor']});
 expCr('dragao_arcano','Dragão Arcano','arcana',9,1,[M('Pulso Arcano',5,'arcana,arcana')],{classifications:['Dragão','Mágica']});
 for(const [j,[id,el]] of Object.entries(channels).entries()){
   c[id].ab={act:1,n:['Absorção de Chamas','Corrente Ascendente','Maré Celestial','Núcleo Terrestre','Canalização Arcana'][j],d:'Uma vez por rodada, anexe uma Energia '+ENN[el]+' do deck a um Dragão no seu campo. Embaralhe.'};
 }
 for(const id of ['dragao_bebe',...Object.keys(channels)])delete c[id].dragonBoost;
 expCard('ninho','Ninho Dracônico','scenario','Uma vez por rodada, ao perder um Dragão em combate, recupere uma Energia Básica dele para a mão.');
 expCard('chamado_dragoes','Chamado dos Dragões','spell','Busque até 2 Dragões Básicos de elementos diferentes no deck. Embaralhe.');
 PACKS.howl.name='Pacote da Lua Cheia';
 for(const [key,groups] of Object.entries({
   howl:[[],['chamado_matilha','formacao']],wild:[['manada'],['conhecimento_selva','cinzas']],
   flora:[['adubo'],['fotossintese','flor_renascer']],serpentes:[['frasco','ovos'],['coral','vampiricas','escamas','serpente_guarda','gorgona_dunas'],['deserto','mamba']],
   dragoes:[[],['dragao_arcano','dragao_montanha','chamado_dragoes'],['ninho']]
 })){
   groups.forEach((ids,n)=>PACKS[key].tiers[n].push(...ids));
   PACKS[key].tiers[2].push(crowns[key]);
 }
}
addCards();
function liveUnits(p){return crs(p).map(s=>get(p,s))}
function cerberosLifeBonus(p,u){
 return u.c.id==='cerberos'&&!frozen(u)?p.disc.filter(id=>hasAny(id,['Fera','Submundo'])).length:0;
}
function syncLife(){
 const fallen=[];
 for(const p of G.p){
   const units=liveUnits(p);
   const roseActive=p.king==='vig_20'&&(p.roseTurn===G.tn||p.roseTurn===G.tn-1);
   for(const u of units){
     const sea=seaStats(p,u).life;
     const extra=sea+units.filter(x=>x!==u&&!frozen(x)&&((x.c.id==='dragao_bebe'&&u.c.id==='dragao_renascido'))).length+(roseActive&&isLive(u)?u.roseLife||0:0)+cerberosLifeBonus(p,u);
     const old=u.lifeAura||0;
     u.lifeAura=extra;
     const formerSea=u.seaLife||0;
     u.hp=Math.min(u.c.hp+extra,u.hp+sea-formerSea+Math.max(0,(extra-sea)-(old-formerSea)));
     u.seaLife=sea;
     if(u.hp<=0)fallen.push([G.p.indexOf(p),laneOf(p,u)]);
   }
 }
 for(const [i,s] of fallen)leaveField(i,s,'destroy',1-i);
 if(fallen.length)syncLife();
}
function roseGarden(i){
 const p=G.p[i],plants=liveUnits(p).filter(isLive);
 if(!plants.length)return no('Você precisa controlar uma Planta Viva.');
 const bonus=2*plants.length;
 p.alfa=true;
 p.roseTurn=G.tn;
 for(const u of plants)u.roseLife=bonus;
 syncLife();
 for(const u of plants)FXQ.push({pi:i,s:laneOf(p,u),t:'+'+bonus});
 sfx('skillForest');
 log('Jardim das Rosas • As Plantas Vivas de '+p.name+' ganharam '+bonus+' HP.', i);
 return ok;
}
function nourish(p,u){
 if(!isLive(u))return;
 for(const x of liveUnits(p)){
   const n=p.disc.indexOf('e_floresta');
   if(n>=0&&x.c.id==='flor_renascer'&&!frozen(x)&&x.nourished!==roundNo()){
     x.nourished=roundNo();p.disc.splice(n,1);u.en.push('floresta');
   }
 }
}
function royalChoice(i,pick){
 const p=G.p[i],forest=p.king==='sylvara';
 const targets=expUnits(p,u=>forest?hasClass(u,'Planta Viva')&&u.hp<u.c.hp:isSnake(u)&&!u.poison);
 const groups=[expGroup(forest?'Planta Viva ferida':'Serpente para envenenar',targets)];
 if(forest){
   const list=crs(p).flatMap(s=>get(p,s).en.flatMap((e,n)=>e==='floresta'?[{id:'e_floresta',ref:s+'_'+n,tag:get(p,s).c.name+' · '+s+' #'+(n+1)}]:[]));
   groups.push(expGroup('Descarte pares de cartas de Energia da Floresta',list,2,list.length-list.length%2));
 }
 if(groups.some(g=>g.list.length<g.min))return no('Sem alvos ou energias suficientes.');
 if(!i&&pick===undefined)return {multi:{title:kingSkillName(p.king),groups}};
 if(i&&pick===undefined){
   if(!forest){
     const ranked=targets.map(x=>{const u=get(p,x.ref),threat=botThreat(p,x.ref);const score=u.c.id==='ovos'?-1000:u.hp<=1?-1000:u.c.id==='mamba'?(u.tool==='escamas'?200:90)+(u.c.moves.some(m=>canPay(u,m.cost))?50:0):u.tool==='escamas'?70:p.hand.length<=3&&u.hp>2&&threat<u.hp-1?15:-100;return {...x,score};}).sort((x,y)=>y.score-x.score);
     if(!ranked.length||ranked[0].score<=0||!p.deck.length)return no('Aguarde uma Serpente segura para o Pacto Venenoso.');
     pick=[[ranked[0].ref]];
   }else pick=expAuto(groups);
   if(forest)pick[1]=pick[1].slice(-2);
 }
 if(!expChoicesValid(groups,pick)||forest&&pick[1].length%2)return no('Escolha um alvo válido e descarte pares completos.');
 const u=get(p,pick[0][0]);
 p.alfa=true;
 if(forest){
   for(const ref of pick[1].slice().sort((a,b)=>+b.split('_')[1]-a.split('_')[1])){
     const [s,n]=ref.split('_');get(p,s).en.splice(+n,1);p.disc.push('e_floresta');
   }
   healSelva(i,pick[0][0],pick[1].length);
 }else{applyCondition(u,'poison');draw(i)}
 sfx('skillForest');return ok;
}
// Reino das Nuvens: effects stored on the individual field unit, not the card definition.
function cloudWingTargets(p){return liveUnits(p).filter(u=>u.c.el==='terra'&&!hasTitle(u,'Voar'));}
function cloudWingUsed(p){return p.nimbeliaRound===roundNo();}
function nimbeliaWings(i){
 const p=G.p[i];
 if(G.over||G.cur!==i||G.followUp||p.king!=='nimbelia'||cloudWingUsed(p))return no('Asas das Nuvens indisponível.');
 const units=cloudWingTargets(p);
 if(!units.length)return no('Nenhuma criatura Terrestre sem Voar em seu campo.');
 for(const u of units)u.cloudFlight=G.tn;
 p.nimbeliaRound=roundNo();p.alfa=true;
 sfx('skillForest');log('Asas das Nuvens • '+units.length+' criatura(s) Terrestre(s) receberam Voar.',i);
 return ok;
}
function cloudSearchValue(p,id){
 const c=CARDS[id],hand=p.hand;
 if(id==='nuvens_orbes')return liveUnits(p).length&&!hand.includes(id)?95:5;
 if(id==='nuvens_vila')return G.scen?.id!=='nuvens_vila'&&!hand.includes(id)?90:5;
 if(id==='nuvens_reprimenda')return G.scen?.id==='nuvens_vila'&&!hand.includes(id)?85:12;
 if(id==='nuvens_batedora')return liveUnits(p).some(u=>u.c.id==='nuvens_protetora')&&!hand.includes(id)?75:5;
 if(c.type==='energy')return liveUnits(p).some(u=>u.c.moves.some(m=>energyMissing(u.en,m.cost,u.owner)>energyMissing([...u.en,c.e],m.cost,u.owner)))?70:10;
 return archetypeSearchValue(p,id)+(c.type==='item'&&!hand.includes(id)?15:0);
}
function niraVision(i,u,pick){
 const p=G.p[i],list=expZone(p,'deck',c=>c.type==='item'||c.type==='spell');
 if(!list.length)return no('Sem Itens ou Magias no deck.');
 if(i===1)list.sort((x,y)=>cloudSearchValue(p,y.id)-cloudSearchValue(p,x.id));
 const groups=[expGroup('Escolha um Item ou uma Magia',list)];
 if(i===0&&pick===undefined)return {multi:{title:u.c.ab.n,groups}};
 const picks=pick??expAuto(groups);
 if(!expChoicesValid(groups,picks))return no('Escolha inválida.');
 expTake(p,'deck',picks[0],'hand',true);u.expTurn=G.tn;
 ANIMQ.push({t:'skill',pi:i,s:laneOf(p,u),id:u.c.id},{t:'draw',pi:i});
 log('Visão Além do Alcance • '+p.name+' buscou um Item ou Magia.',i);sfx('skillSearch');
 return ok;
}
function dunesArrival(i){
 discardScenario();
 G.scen={id:'nuvens_vila',o:i};
}
function dunesSummoned(i){
 const targets=G.p.flatMap((p,pi)=>crs(p).map(s=>({pi,s,u:get(p,s)}))).filter(x=>x.u.c.el!=='terra');
 // This is damage from a Local, not an attack: exactly two per affected creature.
 for(const {pi,s,u} of targets){
   if(get(G.p[pi],s)!==u)continue;
   u.hp-=2;FXQ.push({pi,s,t:'-2'});log('Vila das Dunas • '+u.c.name+' perdeu 2 HP.',i);
 }
 for(const {pi,s,u} of targets)if(get(G.p[pi],s)===u&&u.hp<=0)leaveField(pi,s,'destroy',i);
}
function dunesAttackBonus(u){
 return u?.c.el==='terra'&&u.dunesRound===roundNo()?(u.dunesDamage||0):0;
}
function dunesReprimand(i){
 for(const p of G.p)for(const u of liveUnits(p))if(u.c.el==='terra'){
   const previous=dunesAttackBonus(u);u.dunesRound=roundNo();u.dunesDamage=previous+4;
 }
 log('Reprimenda da Capataz • Criaturas Terrestres em campo receberam +4 de dano nesta rodada.',i);
}

// Vigia Raposa: authoritative D6 result and unconditional knockout of poisoned foes.
function foxPoisonRoll(random=Math.random){return 1+Math.floor(random()*6);}
function foxPoisonAbility(i,u,pick,random=Math.random){
 const p=G.p[i],op=G.p[1-i];
 if(G.over||G.cur!==i||G.followUp||u?.c.id!=='nuvens_raposa'||frozen(u)||!laneOf(p,u)||activePowerUsed(u))return no('Flecha Venenosa indisponível.');
 const list=expUnits(op,v=>!v.poison,i);
 if(!list.length)return no('Nenhuma criatura adversária sem Veneno.');
 const groups=[expGroup('Escolha uma criatura para envenenar',list)];
 if(i===0&&pick===undefined)return {multi:{title:u.c.ab.n,groups}};
 if(i===1&&pick===undefined)list.sort((x,y)=>{const value=t=>{const v=get(op,t.ref);return v.hp+v.en.length*4+(v.c.moves.some(m=>canPay(v,m.cost))?12:0);};return value(y)-value(x);});
 const picks=pick??expAuto(groups);
 if(!expChoicesValid(groups,picks))return no('Alvo inválido.');
 const target=get(op,picks[0][0]);
 if(!target||target.poison)return no('Alvo inválido.');
 u.expTurn=G.tn;
 const roll=foxPoisonRoll(random),success=roll%2===1;
 ANIMQ.push({t:'foxDice',pi:i,roll});
 log('Flecha Venenosa • D6: '+roll+' ('+(success?'ímpar, sucesso':'par, falhou')+').',i);
 if(success)applyCondition(target,'poison');
 return ok;
}
function foxPoisonKnockout(i,m,attack=new Set()){
 if(!m?.poisonKnockout||G.over)return;
 const p=G.p[1-i],victims=crs(p).map(s=>({s,u:get(p,s)})).filter(x=>x.u.poison);
 for(const {s,u} of victims)if(get(p,s)===u&&!condutorProtect(1-i,s,attack)){
   log('Flecha Fatal • '+u.c.name+' foi nocauteada por estar Envenenada.',i);
   leaveField(1-i,s,'destroy',i);
 }
}

function channel(i,s,pick){
 const p=G.p[i],u=get(p,s),id=u.c.id,el=channels[id],swap=['serpente_venenosa','serpente_guarda'].includes(id);
 if(activePowerUsed(u)||G.followUp)return no('Habilidade indisponível.');
 if(id==='nuvens_raposa')return foxPoisonAbility(i,u,pick);
 if(id==='nuvens_protetora')return niraVision(i,u,pick);
 if(id==='vig_12')return groveTransfer(i,s,pick);
 if(id==='vig_16')return solarGarden(i,u,pick);
 if(id==='boitata')return fireBreathPower(i,u,pick);
 if(id==='dalia')return carnivorePower(i,u,pick);
 if(id==='yara_vale')return iriaSacrifice(i,u,pick);
 if(id==='vig_21')return hiddenRoots(i,u,pick);
 if(id==='vig_10')return attachDiscardEnergyToElf(i,u,pick);
 if(id==='vig_4')return discardEnergyWithKael(i,s,pick);
 if(id==='elfo_aprendiz')return summonElfFromDeck(i,u,pick);
 if(['vig_2','vig_18','vig_3'].includes(id))return clearingPowers(i,s,pick);
 const targets=expUnits(p,x=>swap?x!==u:el?isDragon(x):isSnake(x));
 const groups=[expGroup(swap?'Trocar e envenenar':'Receber energia',targets)];
 if(!swap)groups[0].fieldEnergy=true;
 if(!swap)groups.push(expGroup('Escolha uma energia',expZone(p,'deck',c=>c.type==='energy'&&(!el||c.e===el))));
 if(groups.some(g=>!g.list.length))return no('Sem alvos ou energias disponíveis.');
 if(!i&&pick===undefined)return {multi:{title:u.c.ab.n,groups}};
 if(i&&swap&&pick===undefined){
   const m=targets.find(x=>x.id==='mamba'&&!get(p,x.ref).poison&&get(p,x.ref).hp>1);
   if(!m||botThreat(p,s)>=get(p,m.ref).hp-1||botThreat(p,m.ref)>=u.hp)return no('Aguarde uma troca segura para envenenar a Mamba.');
   pick=[[m.ref]];
 }
 targets.sort((a,b)=>['mamba','dragao_prisma','dragao_renascido'].includes(b.id)-['mamba','dragao_prisma','dragao_renascido'].includes(a.id));
 let picks=pick??expAuto(groups);
 if(i===1&&pick===undefined&&el&&p.king==='aureon'){
   const ranked=targets.map(t=>({ref:t.ref,score:dragonEnergyPriority(get(p,t.ref),el)})).sort((a,b)=>b.score-a.score);
   if(!ranked[0]?.score)return no('Sem energia útil.');
   picks=[[ranked[0].ref],[groups[1].list[0].ref]];
 }
 if(i===1&&pick===undefined&&!swap&&!el){
   let best=null;for(const t of targets)for(const e of groups[1].list){const v=get(p,t.ref),gain=botEnergyGain(p,v,CARDS[e.id].e)-(botThreat(p,t.ref)>=v.hp?80:0)+(v.c.id==='ovos'&&p.hand.includes('mamba')&&v.en.length<3?40:0);if(!best||gain>best.gain)best={gain,t:t.ref,e:e.ref};}
   if(!best||best.gain<=0)return no('Aguarde uma Energia útil para as Serpentes.');picks=[[best.t],[best.e]];
 }
 if(!expChoicesValid(groups,picks))return no('Escolha inválida.');
 const to=picks[0][0],v=get(p,to);
 u.expRound=roundNo();
 if(swap){put(p,to,u);put(p,s,v);applyCondition(v,'poison');sfx('move')}
 else{v.en.push(CARDS[p.deck.splice(picks[1][0],1)[0]].e);shuf(p.deck);sfx('energy')}
 return ok;
}
function attachDiscardEnergyToElf(i,source,pick){
 const p=G.p[i];
 const energies=expZone(p,'disc',c=>c.type==='energy');
 const targets=expUnits(p,u=>hasClass(u,'Elfo'));
 if(!energies.length||!targets.length)return no('Requer uma Energia no descarte e um Elfo seu em campo.');
 if(i===1){
   const pairs=targets.flatMap(t=>energies.map(e=>({t,e,value:elfEnergyValue(p,get(p,t.ref),CARDS[e.id].e)}))).sort((a,b)=>b.value-a.value);
   if(!pairs[0]?.value)return no('Nenhuma Energia útil agora.');
   const best=pairs[0];
   targets.sort((a,b)=>Number(b.ref===best.t.ref)-Number(a.ref===best.t.ref));
   energies.sort((a,b)=>Number(b.ref===best.e.ref)-Number(a.ref===best.e.ref));
 }
 const groups=[expGroup('Escolha uma Energia do descarte',energies),
   {...expGroup('Escolha um Elfo aliado',targets),fieldEnergy:true}];
 if(i===0&&pick===undefined)return {multi:{title:source.c.ab.n,groups}};
 const picks=pick??expAuto(groups);
 if(!expChoicesValid(groups,picks))return no('Escolha inválida.');
 const [[from],[to]]=picks,id=p.disc.splice(from,1)[0],target=get(p,to);
 target.en.push(CARDS[id].e);
 source.expRound=roundNo();
 sfx('energy');
 log(source.c.ab.n+' • '+target.c.name+' recebe '+CARDS[id].name+' do descarte.', i);
 return ok;
}
function discardEnergyWithKael(i,s,pick){
 const p=G.p[i],u=get(p,s);
 const energies=expZone(p,'deck',c=>c.type==='energy');
 if(!energies.length)return no('Sem Energias no deck.');
 if(i===1&&pick===undefined){
   if(!expUnits(p,v=>v.c.id==='vig_10'&&v.expRound!==roundNo()&&!frozen(v)).length)
     return no('Aguarde Lúmira para recuperar as Energias.');
   if(p.disc.filter(id=>id==='e_arcana').length>=3&&p.hand.filter(id=>id==='e_arcana').length>=2)return no('O descarte já tem Energias suficientes.');
   energies.sort((a,b)=>Number(b.id==='e_arcana')-Number(a.id==='e_arcana'));
 }
 const groups=[expGroup('Escolha de 1 a 3 Energias do deck',energies,1,Math.min(3,energies.length))];
 if(i===0&&pick===undefined)return {multi:{title:u.c.ab.n,groups}};
 const picks=pick??expAuto(groups);
 if(!expChoicesValid(groups,picks))return no('Escolha inválida.');
 expTake(p,'deck',picks[0],'disc',true);
 leaveField(i,s,'return');
 sfx('skillJump');
 log(u.c.ab.n+' • '+picks[0].length+' Energia(s) do deck foram descartadas. '+u.c.name+' voltou à mão.', i);
 return ok;
}
function summonElfFromDeck(i,source,pick){
 const p=G.p[i];
 const energies=expZone(p,'hand',c=>c.id==='e_arcana');
 const elves=expZone(p,'deck',c=>c.type==='creature'&&basicCreature(c)&&hasClass(c,'Elfo')&&!c.reactionOnly);
 const slots=fieldSlots.filter(s=>!raw(p,s));
 if(energies.length<2||!elves.length||!slots.length)
   return no('Requer 2 Energias Arcanas na mão, um Elfo Básico no deck e um espaço livre.');
 if(i===1&&pick===undefined){
   if(slots.length<=1&&liveUnits(p).length)return no('Reserve uma coluna para cartas de suporte.');
   elves.sort((a,b)=>elfSummonValue(p,b.id)-elfSummonValue(p,a.id));
   if(elfSummonValue(p,elves[0].id)<0)return no('Já há suportes suficientes.');
   const preferred=archetypeSlot(p,elves[0].id,slots);
   slots.sort((a,b)=>Number(b===preferred)-Number(a===preferred));
 }
 const groups=[
   expGroup('Descarte 2 Energias Arcanas da mão',energies,2,2),
   expGroup('Escolha um Elfo Básico do deck',elves),
   {...expGroup('Escolha um espaço livre',slots.map(ref=>({ref}))),summonSlot:true}
 ];
 if(i===0&&pick===undefined)return {multi:{title:source.c.ab.n,groups}};
 const picks=pick??expAuto(groups);
 if(!expChoicesValid(groups,picks))return no('Escolha inválida.');
 const [cost,[index],[slot]]=picks,id=p.deck[index];
 expTake(p,'hand',cost,'disc');
 if(stormInstead(i,slot)){source.expRound=roundNo();shuf(p.deck);return ok;}
 p.deck.splice(index,1);
 shuf(p.deck);
 source.expRound=roundNo();
 const unit=mkCr(CARDS[id],i);
 put(p,slot,unit);
 NEW.add(unit.uid);
 selvaEntry(i,unit);
 ANIMQ.push({t:'play',pi:i,s:slot,id,type:'creature'});
 sfx('summon');
 log(source.c.ab.n+' • '+p.name+' convocou '+unit.c.name+' do deck.', i);seaSummoned(i,slot);
 return ok;
}
function hiddenRoots(i,source,pick){
 const p=G.p[i],targets=expUnits(p,isLive);
 const energies=['disc','deck'].flatMap(zone=>
   expZone(p,zone,c=>c.id==='e_chama').map(card=>({...card,ref:zone+':'+card.ref})));
 if(!targets.length||!energies.length)return no('Requer uma Planta Viva aliada e uma Energia de Chamas no deck ou descarte.');
 if(i===1)targets.sort((a,b)=>{
   const gain=ref=>{const u=get(p,ref);return Math.max(0,...u.c.moves.map(m=>energyMissing(u.en,m.cost,i)-energyMissing([...u.en,'chama'],m.cost,i)));};
   return gain(b.ref)-gain(a.ref);
 });
 const groups=[expGroup('Escolha uma Energia de Chamas',energies),
   {...expGroup('Escolha uma Planta Viva sua',targets),fieldEnergy:true}];
 if(i===0&&pick===undefined)return {multi:{title:source.c.ab.n,groups}};
 const picks=pick??expAuto(groups);
 if(!expChoicesValid(groups,picks))return no('Escolha inválida.');
 const [[ref],[slot]]=picks,[zone,index]=ref.split(':');
 p[zone].splice(Number(index),1);
 get(p,slot).en.push('chama');
 if(zone==='deck')shuf(p.deck);
 source.expTurn=G.tn;
 sfx('energy');
 log(source.c.ab.n+' • '+get(p,slot).c.name+' recebeu uma Energia de Chamas.', i);
 return ok;
}
function packAttackBonus(a,others){
 if(!isB(a))return 0;
 if(others.some(u=>u.c.id==='c7'&&!frozen(u)))return 2*others.filter(u=>hasClass(u,'Fera')).length;
 return others.some(u=>u.c.id==='c6'&&!frozen(u))?2*others.filter(isB).length:0;
}
function formationPenalty(p){return p?.formationRound===roundNo()?p.formationDamage||0:0;}
function activateFormation(attacker,defender,pi){
 const amount=Math.max(0,liveUnits(defender).filter(u=>hasClass(u,'Fera')).length-1);
 attacker.formationDamage=formationPenalty(attacker)+amount;attacker.formationRound=roundNo();
 log('Formação Defensiva • ataques adversários causam −'+attacker.formationDamage+' de dano até o fim da rodada.',pi);
}
function foxUsed(u){return u.foxRound===roundNo();}
function frostWindTargets(){return G.p.flatMap(liveUnits).filter(u=>!u.poison&&!u.ice);}
function frostWind(){
 const targets=frostWindTargets();
 for(const u of targets)applyCondition(u,'ice');
 return targets.length;
}
function iriaAttackBonus(u){return u?.c.id==='yara_vale'&&u.iriaTurn===G.tn?u.iriaDamage||0:0;}
function iriaSacrifice(i,u,pick){
 const p=G.p[i],targets=expUnits(p,v=>v!==u&&hasClass(v,'Fera'));
 if(!targets.length)return no('Requer uma Fera sua em campo.');
 const groups=[expGroup('Descarte uma Fera sua e todos os anexos',targets)];
 if(i===0&&pick===undefined)return {multi:{title:u.c.ab.n,groups}};
 if(pick===undefined){
  const target=targets.find(x=>{const v=get(p,x.ref);return v.hp<=2&&!v.en.length&&!v.tool&&!['c6','c7'].includes(v.c.id);});
  if(!target||!u.c.moves.some(m=>canPay(u,m.cost)))return no('Preserve as Feras.');
  pick=[[target.ref]];
 }
 if(!expChoicesValid(groups,pick))return no('Escolha uma Fera válida.');
 leaveField(i,pick[0][0],'discard');
 u.iriaDamage=iriaAttackBonus(u)+2;u.iriaTurn=G.tn;
 log('Sacrifício da Alcateia • '+u.c.name+' recebe +'+u.iriaDamage+' de dano até o fim do turno.',i);return ok;
}
function fireBreathPower(i,u,pick){
 const p=G.p[i];
 if(p.hp<=1)return no('Seu Rei deve manter pelo menos 1 HP.');
 const group={...expGroup('Escolha quantos HP sacrificar',Array.from({length:p.hp-1},(_,k)=>({id:p.king,ref:k+1,tag:(k+1)+' HP'}))),hpPayment:true};
 if(i===0&&pick===undefined)return {multi:{title:u.c.ab.n,groups:[group]}};
 if(pick===undefined){
  const attackers=liveUnits(p).filter(v=>v!==u&&fireAlly(v)&&!frozen(v)&&v.c.moves.some(m=>canPay(v,m.cost)));
  const cuca=p.hand.length&&attackers.find(v=>v.c.id==='cuca'&&!v.ab&&mayAttack(v));
  if(!attackers.length||u.breath&&!cuca)return no('Aguarde uma oportunidade de ataque.');
  const risk=SIDE.reduce((n,s)=>n+botThreat(p,s),0);
  // Feitiço loses one point after discarding, plus the first-hit tool bonus.
  const second=cuca?power(i,cuca,cuca.c.moves[0])-1-(cuca.tool==='f1'&&!cuca.hit?2:0):0;
  const goal=cuca?Math.max(0,21-second):5;
  const amount=Math.min(goal,p.hp-risk-(cuca?5:1));
  if(amount<1)return no('Proteja o Rei.');
  pick=[[amount]];
 }
 if(!expChoicesValid([group],pick))return no('Sacrifício inválido.');
 const hp=pick[0][0];p.hp-=hp;u.breath=(u.breath||0)+hp;u.summoner=i;u.expTurn=G.tn;
 FXQ.push({pi:i,s:'k',t:'-'+hp});log('Sopro da Cobra de Fogo • −'+hp+' HP do Rei. Bônus acumulado +'+u.breath+'.',i);
 return ok;
}
function carnivorePower(i,u,pick){
 const p=G.p[i],targets=expUnits(p,v=>v!==u&&isLive(v));
 if(!targets.length||u.hp<=1)return no('Requer outra Planta Viva sua e pelo menos 2 HP.');
 const groups=[expGroup('Descarte outra Planta Viva sua e seus anexos',targets)];
 if(i===0&&pick===undefined)return {multi:{title:u.c.ab.n,groups}};
 if(pick===undefined){const target=targets.find(x=>get(p,x.ref).hp<=2&&!get(p,x.ref).en.length);if(!target||!u.c.moves.some(m=>canPay(u,m.cost)))return no('Preserve as Plantas Vivas.');pick=[[target.ref]];}
 if(!expChoicesValid(groups,pick))return no('Escolha válida necessária.');
 leaveField(i,pick[0][0],'discard');u.hp--;u.carnivoreDamage=(u.carnivoreDamage||0)+3;
 FXQ.push({pi:i,s:laneOf(p,u),t:'-1'});log('Planta Carnívora • Dália perde 1 HP e acumula +'+u.carnivoreDamage+' de dano.',i);
 return ok;
}
function solarGarden(i,source,pick){
 const p=G.p[i],rival=G.p[1-i];
 const cost=expUnits(p,isLive),enemies=expUnits(rival);
 if(!cost.length||!enemies.length)return no('Requer uma Planta Viva sua e uma criatura adversária.');
 const groups=[expGroup('Descarte uma Planta Viva sua e seus anexos',cost),
   expGroup('Escolha a criatura adversária que recebe o dano',enemies)];
 if(i===0&&pick===undefined)return {multi:{title:source.c.ab.n,groups}};
 if(i===1&&pick===undefined){
   let best=null;
   for(const from of cost){
     const unit=get(p,from.ref);
     for(const target of enemies){
       const foe=get(rival,target.ref);
       if(damagePreview(rival,foe,unit.hp).amount<foe.hp)continue;
       const score=foe.c.hp-unit.c.hp-unit.en.length;
       if(score>=0&&(!best||score>best.score))best={score,from:from.ref,to:target.ref};
     }
   }
   if(!best)return no('Aguarde uma troca favorável.');
   pick=[[best.from],[best.to]];
 }
 if(!expChoicesValid(groups,pick))return no('Escolha inválida.');
 const [[from],[to]]=pick,amount=get(p,from).hp;
 source.expRound=roundNo();
 leaveField(i,from,'discard');
 dmg(1-i,to,amount,i);
 log('Jardim Solar • A vida da Planta Viva descartada era '+amount+' HP.', i);
 return ok;
}
function clearingPowers(i,s,pick){
 const p=G.p[i],u=get(p,s),id=u?.c.id;
 if(!u||G.over||G.cur!==i||G.followUp||p.elfAttackChain||frozen(u)||u.expRound===roundNo())return no('Habilidade indisponível.');
 let groups;
 if(id==='vig_2'){

   if(p.hp>=p.max)return no('Seu Rei já está com vida cheia.');
   groups=[expGroup('Descarte uma Energia anexada à Druida',u.en.map((e,n)=>({id:'e_'+e,ref:n,tag:'Energia '+ENN[e]+' · '+(n+1)})))];
 }else if(id==='vig_3'){
   const targets=expUnits(p,v=>v.hp<v.c.hp+(v.lifeAura||0));
   if(p.hp<p.max)targets.push({id:p.king,ref:'k',tag:'Seu Rei · '+p.hp+' HP'});
   groups=[expGroup('Descarte uma Energia de Chamas anexada a Solária',u.en.flatMap((e,n)=>e==='chama'?[{id:'e_chama',ref:n,tag:'Energia de Chamas · '+(n+1)}]:[])),
     expGroup('Escolha sua criatura ferida ou seu Rei',targets)];
 }else if(id==='vig_18'){
   groups=[expGroup('Escolha uma criatura Guerreiro do deck',expZone(p,'deck',c=>hasClass(c,'Guerreiro')))];
 }else return no('Habilidade indisponível.');
 if(groups.some(g=>g.list.length<g.min))return no('Sem cartas ou alvos disponíveis.');
 if(i===0&&pick===undefined)return {multi:{title:u.c.ab.n,groups}};
 if(i===1&&pick===undefined&&id==='vig_2'){
   const missing=p.max-p.hp;
   if(missing<2)return no('Aguarde para recuperar mais vida.');
   const m=u.c.moves[0],loss=x=>energyMissing(u.en.filter((_,n)=>n!==x.ref),m.cost,i);
   groups[0].list.sort((a,b)=>loss(a)-loss(b));
   if(loss(groups[0].list[0])>energyMissing(u.en,m.cost,i)&&missing<5)return no('Preserve a Energia para atacar.');
 }

 const picks=pick??expAuto(groups);if(!expChoicesValid(groups,picks))return no('Escolha inválida.');
 const ref=picks[0][0];
 if(id==='vig_2'){
   p.disc.push('e_'+u.en.splice(ref,1)[0]);const healed=Math.min(2,p.max-p.hp);p.hp+=healed;FXQ.push({pi:i,s:'k',t:'+'+healed});sfx('heal');log('Seiva Curativa • '+p.name+' recuperou '+healed+' HP do Rei.', i);
 }else if(id==='vig_3'){
   const target=picks[1][0];
   p.disc.push('e_'+u.en.splice(ref,1)[0]);
   if(target==='k'){
     const healed=Math.min(3,p.max-p.hp);
     p.hp+=healed;
     FXQ.push({pi:i,s:'k',t:'+'+healed});
     log('Chama Vital • '+p.name+' recuperou '+healed+' HP do Rei.', i);
   }else{
     healSelva(i,target,3);
     log('Chama Vital • '+p.name+' curou uma criatura.', i);
   }
   sfx('heal');
 }else if(id==='vig_18'){
   expTake(p,'deck',[ref],'hand',true);ANIMQ.push({t:'draw',pi:i});sfx('skillForest');log('Escolta • '+p.name+' buscou uma criatura Guerreiro.', i);
 }
 u.expRound=roundNo();return ok;
}
function groveTransfer(i,s,pick){
 const p=G.p[i],u=get(p,s),targets=expUnits(p,isLive);
 const sources=crs(p).flatMap(from=>targets.some(t=>t.ref!==from)?get(p,from).en.map((e,n)=>({id:'e_'+e,ref:from+'_'+n,tag:get(p,from).c.name+' · Energia '+ENN[e]+' #'+(n+1)})):[]);
 const groups=[expGroup('Escolha a Energia a mover',sources),expGroup('Escolha outra Planta Viva aliada',targets.filter(t=>sources.some(x=>x.ref.split('_')[0]!==t.ref)))];
 if(groups.some(g=>!g.list.length))return no('Sem Energia ou Planta Viva de destino.');
 if(i===0&&pick===undefined)return {multi:{title:u.c.ab.n,groups}};
 if(i===1&&pick===undefined){let best=null;for(const x of sources){const [from,n]=x.ref.split('_'),a=get(p,from),e=a.en[+n];for(const t of targets){if(t.ref===from)continue;const b=get(p,t.ref),gain=Math.max(0,...b.c.moves.map(m=>energyMissing(b.en,m.cost,i)-energyMissing([...b.en,e],m.cost,i))),loss=Math.max(0,...a.c.moves.map(m=>energyMissing(a.en.filter((_,j)=>j!==+n),m.cost,i)-energyMissing(a.en,m.cost,i)));const score=gain*2-loss*2;if(score>0&&(!best||score>best.score))best={score,picks:[[x.ref],[t.ref]]};}}if(!best)return no('Nenhuma transferência útil.');pick=best.picks;}
 if(!expChoicesValid(groups,pick))return no('Seleção inválida.');const [[ref],[to]]=pick,[from,n]=ref.split('_');if(from===to)return no('Escolha outra criatura.');
 const a=get(p,from),b=get(p,to),e=a.en.splice(+n,1)[0];b.en.push(e);u.expRound=roundNo();sfx('energy');log('Fluxo das Raízes • '+a.c.name+' transferiu Energia para '+b.c.name+'.', i);return ok;
}
function lunarKing(i,pick,mode='search'){
 const p=G.p[i];if(G.over||G.cur!==i||G.followUp||p.king!=='vig_0')return no('Habilidade do Rei indisponível.');
 if(mode==='search'){
  if(p.alfa)return no('Vigília Lunar já usada.');const groups=[expGroup('Escolha uma criatura do Submundo',expZone(p,'deck',isUnderworld))];if(!groups[0].list.length)return no('Sem criaturas do Submundo no deck.');if(i===0&&pick===undefined)return {multi:{title:'Vigília Lunar',groups}};const picks=pick??expAuto(groups);if(!expChoicesValid(groups,picks))return no('Escolha inválida.');expTake(p,'deck',picks[0],'hand',true);p.alfa=true;ANIMQ.push({t:'draw',pi:i});sfx('skillForest');log('Vigília Lunar • '+p.name+' buscou uma criatura do Submundo.', i);return ok;
 }
 if(mode!=='summon'||p.lunarSummon)return no('Convocação Lunar indisponível.');
 const slots=fieldSlots.filter(s=>!raw(p,s)),creatures=expZone(p,'hand',c=>isUnderworld(c)&&basicCreature(c)&&!c.reactionOnly),energy=expZone(p,'hand',c=>c.id==='e_arcana');
 const groups=[expGroup('Descarte uma Energia Arcana',energy),expGroup('Escolha uma criatura Básica do Submundo',creatures),{...expGroup('Escolha um espaço livre',slots.map(ref=>({ref}))),summonSlot:true}];if(groups.some(g=>!g.list.length))return no('Requer Energia Arcana, criatura Básica do Submundo e espaço livre.');if(i===0&&pick===undefined)return {multi:{title:'Convocação Lunar',groups}};
 const picks=pick??expAuto(groups);if(!expChoicesValid(groups,picks))return no('Escolha inválida.');const [[e],[k],[s]]=picks,id=p.hand[k],cost=p.hand[e];for(const n of [e,k].sort((a,b)=>b-a))p.hand.splice(n,1);p.disc.push(cost);const u=mkCr(CARDS[id],i);put(p,s,u);NEW.add(u.uid);selvaEntry(i,u);p.lunarSummon=true;ANIMQ.push({t:'play',pi:i,s,id,type:'creature'});sfx('summon');log('Convocação Lunar • '+p.name+' convoca '+u.c.name+'.', i);seaSummoned(i,s);return ok;
}
const copyLimit=id=>CARDS[id].type==='king'?1:4;
const exchange=id=>({'comum':1,'raro':3,'super raro':7,'ultra raro':15})[CARDS[id]?.rar]||1;
function packDraw(key,run=null){
 const ids=rollPack(key);
 if(run)return ids;
 const counts=D.kingPacks??={},sources=packSources(key);
 const due=sources.filter(({id,king,limit})=>{
  if(D.col[king])return false;
  counts[id]=(counts[id]||0)+1;
  return counts[id]>=limit;
 });
 for(const {king} of due){
  if(ids.includes(king))continue;
  // Never overwrite the other king's only copy, even if both guarantees coincide.
  const slot=ids.findLastIndex((id,i)=>!sources.some(s=>s.king===id)||ids.indexOf(id)!==i);
  ids[slot]=king;
 }
 return ids;
}
function desert(i){
 const p=G.p[i],n=p.disc.indexOf('e_arcana');
 if(G.over||G.cur!==i||G.followUp||G.scen?.id!=='deserto'||p.desert===roundNo()||n<0||!liveUnits(p).some(x=>isSnake(x)&&x.poison))return no('Requer uma Serpente Envenenada e Energia Arcana no descarte.');
 p.hand.push(p.disc.splice(n,1)[0]);p.desert=roundNo();return ok;
}
async function inheritEnergy(match,i,u){
 const p=match.p[i],taken=new Set();
 for(let j=0;j<2;j++){
   const list=expZone(p,'disc',c=>isBasicEnergy(c)&&!taken.has(c.e));
   if(!list.length)break;
   if(i===1&&!window.referee&&p.king==='aureon')list.sort((a,b)=>dragonEnergyPriority(u,CARDS[b.id].e)-dragonEnergyPriority(u,CARDS[a.id].e));
   const n=i&&!window.referee?list[0].ref:await onlineChoice(i,()=>optionalSelvaChoice('Herança Dracônica · Energia '+(j+1)+'/2',list));
   if(G!==match||G.over||!list.some(x=>x.ref===n))break;
   const e=CARDS[p.disc.splice(n,1)[0]].e;taken.add(e);u.en.push(e);
 }
}

const enemyDeckGroups=['Saqueadores','Vigilantes','Monstros','Guardas','Mistérios','Elite','Reis'];
const enemyGroupById={
 patrulha:'Saqueadores',bandido_batedor:'Saqueadores',cacador:'Saqueadores',boss_cacadores:'Saqueadores',
 elfos_batedor:'Vigilantes',normal_lua:'Vigilantes',
 raposa:'Monstros',presas:'Monstros',brejo:'Monstros',submundo_capanga:'Monstros',fenrir:'Monstros',
 flores_morador:'Guardas',flores_guarda:'Guardas',mares_guarda:'Guardas',boss_elfos:'Guardas',boss_mares:'Guardas',
 viajante:'Mistérios',pescador:'Mistérios',submundo_acolito:'Mistérios',boss_submundo:'Mistérios',curupira:'Mistérios',
 elite_elfos:'Reis',elite_rosas:'Reis',elite_maressa:'Reis'
};
function enemyDeckGroup(p){
 return enemyGroupById[p.id]||(p.role==='Master'?'Reis':p.rank>=2?'Elite':'Mistérios');
}
function enemyMatches(p,key){
 return key==='Todos'||enemyDeckGroup(p)===key;
}
function tuneOpponents(){
 const builds={
  flora:['sylvara','planta_colosso','Evolui o Broto, protege o Bosque e energiza o Colosso.',{
   planta_broto:4,planta_muda:4,planta_arvore:3,planta_ancia:3,planta_colosso:2,
   raiz_prisao:3,flor_renascer:3,evolucao_guiada:3,bosque_energizado:2,colheita_selva:3,
   fotossintese:3,adubo:2,renascer_flora:1,e_floresta:18}],
  serpentes:['nagara','mamba','Promove a Mamba, envenena as próprias Serpentes e transfere dano.',{
   ovos:4,mamba:4,coral:3,serpente_venenosa:4,serpente_alquimista:4,presa_toxica:3,frasco:2,
   escamas:2,transfusao_toxica:3,farejar_ferramentas:2,deserto:2,vampiricas:2,e_arcana:17}],
  dragoes:['aureon','dragao_prisma','Carrega o Prismático no Banco e prepara o Renascido.',{
   dragao_bebe:3,dragao_brasa:3,dragao_ventos:3,dragao_guardiao:3,dragao_montanha:3,
   dragao_arcano:3,dragao_prisma:4,dragao_renascido:3,chamado_dragoes:3,ninho:2,
   troca_estrategica:2,e_ar:5,e_chama:5,e_terra:5,e_arcana:5,e_mares:5}],
  lua:['k1','c7','Reúne a matilha, protege o Rei e reage com armadilhas.',{
   c1:2,c3:3,c5:4,c6:4,c7:3,c8:3,c9:4,formacao:2,a1:3,f1:2,chamado_matilha:3,m1:2,s1:2,e_terra:12,e_ar:7}],
  selva:['caipora','cuca','Recupera Javalis e acumula cartas para o ataque duplo da Cuca.',{
   javali:4,cuca:4,boitata:2,chamado:2,manada:3,conhecimento_selva:3,cinzas:1,peixes:4,
   boto_cardume:3,boto:2,iara:2,m3:2,redemoinho:2,isca_pesca:2,e_mares:18}]
 };
 function build(key,changes={}){
   const [king,icon,strategy,cards]=builds[key];
   return {king,icon,strategy,cards:{...cards,...changes}};
 }
 for(const key of ['flora','serpentes','dragoes']){
   Object.assign(enemyById('deus_'+key),build(key));
   Object.assign(enemyById('elite_'+key),build(key,({flora:{planta_colosso:1,fotossintese:1},serpentes:{mamba:2,transfusao_toxica:1},dragoes:{dragao_prisma:2,dragao_renascido:1}})[key]));
 }
 Object.assign(enemyById('deus_uivar').cards,{c3:1,formacao:2,chamado_matilha:2,e_terra:10});
 Object.assign(enemyById('deus_selva').cards,{boto_cardume:2,manada:2,conhecimento_selva:2,e_mares:10});
 const entries=[
  ['normal_lua','Luna','Caçada Noturna','lua',2,{c6:2,c7:1,c9:2,a1:1}],
  ['normal_flora','Nara','Jardim Jovem','flora',2,{planta_colosso:1,planta_ancia:1,bosque_energizado:1}],
  ['elite_veneno','Víbora','Ciclo Tóxico','serpentes',4,{coral:4,frasco:4}],
  ['elite_lua','Argos','Vigília Lunar','lua',4,{formacao:4,a1:1}],
  ['elite_aguas','Jaci','Maré da Selva','selva',4,{iara:4,grande_riacho:2}],
  ['boss_flora','Sequoia','Muralha Viva','flora',4,{raiz_prisao:4,bosque_energizado:4}],
  ['boss_serpentes','Krait','Ninho da Mamba','serpentes',4,{escamas:4,deserto:3,mamba:2,gorgona_dunas:2}],
  ['boss_dragoes','Ígneo','Círculo dos Cinco','dragoes',4,{dragao_brasa:4,dragao_montanha:4}],
  ['master_lua','Selene','Eclipse Total','lua',5,{a1:4,formacao:3}],
  ['master_selva','Tupã','Chama Ancestral','selva',5,{chamado:4,boitata:3,manada:4}],
  ['master_flora','Gaia','Colossos Eternos','flora',5,{planta_colosso:4,planta_ancia:4,fotossintese:4}],
  ['master_presas','Sibilo','Veneno Carmesim','serpentes',5,{vampiricas:4,presa_toxica:4,transfusao_toxica:4,mamba:2,gorgona_dunas:2,serpente_guarda:2,coral:1}],
  ['master_dragoes','Orion','Estrelas Renascidas','dragoes',5,{dragao_renascido:4,dragao_arcano:4,ninho:3}]
 ];
 for(const [id,enemy,name,key,rank,changes] of entries){
   const role=id.startsWith('boss_')?'Boss':rank===5?'Master':'Elite';
   ENEMY_PROFILES.push({id,enemy,name,rank,role,difficulty:levels[rank],hp:role==='Elite'?rank===2?26:38:null,...build(key,changes)});
 }
 ENEMY_PROFILES.sort((a,b)=>a.rank-b.rank);
}
tuneOpponents();
function countSpell(p){p.castCount=(p.castCount||0)+1;p.spell=p.castCount>=(p.grimoire?2:1)}

// Uma família por conjunto de quatro ilustrações. Efeitos resolvidos também pela IA.
const storyFamilies=['Vigília Lunar','Batedores do Vento','Jardim Solar','Corte das Marés','Ordem da Pétala','Raízes Veladas'];
const storyRules=['Eco fúnebre causa +2 de dano para cada par completo de Energias Arcanas no seu descarte (2 × o número de pares).','+2 de dano se tiver outro Batedor do Vento em campo.','+2 de dano se tiver outra Planta Viva em campo.','+2 de dano se tiver mais cartas na mão que o rival.','+2 de dano se estiver ferido.','+2 de dano se controlar pelo menos duas Plantas Vivas com Energia anexada.'];
const lunarSkills=[
 {mode:'search',n:'Vigília Lunar',d:'Uma vez por rodada, pegue uma criatura do Submundo do deck, adicione à mão e embaralhe.'},
 {mode:'summon',n:'Convocação Lunar',d:'Uma vez por rodada, descarte uma Energia Arcana da mão e convoque especialmente uma criatura Básica do Submundo da mão.'}
];
const storySet=[
[0,'Vespera','king'],
[1,'Dança das Fadas','spell'],
[2,'Druida da Clareira','floresta','Planta Viva|Mágica','Cipó',5,1],
[2,'Solária, Flor de Fogo','chama','Planta Viva','Raio solar',7,2],
[1,'Kael do Entardecer','ar','Guerreiro|Elfo|Planta Viva','Flecha',5,1],
[2,'Vinhara','floresta','Planta Viva','Sementes',5,1],
[3,'Bênção das Marés','spell'],
[3,'Vitória-Régia','mares','Planta Viva|Fera|Mágica','Luar',6,4],
[5,'Festival das Raízes','scenario'],
[0,'Ossírio','arcana','Mágica|Submundo','Eco fúnebre',7,2],
[1,'Lúmira, Pequena Exploradora','arcana','Elfo|Mágica','Refração',5,1],
[3,'Nadir, Guarda das Marés','mares','Guerreiro','Arpão',6,2],
[5,'Anciã do Bosque','floresta','Planta Viva|Mágica','Raízes',12,2],
[4,'Cavaleiro Lebre','floresta','Fera|Pessoa Animal|Guerreiro','Investida',6,2],
[4,'Espinho, Guarda Élfico','arcana','Guerreiro|Elfo','Lança verde',7,2],
[1,'Vaelor, Caçador Exilado','arcana','Guerreiro|Elfo','Corte lunar',6,2],
[2,'Tulipa de Âmbar','floresta','Planta Viva','Pólen',6,2],
[4,'Portal da Primavera','scenario'],
[4,'Guarda da Íris','floresta','Guerreiro|Planta Viva','Ataque de Pétalas',8,2],
[3,'Maressa','king'],
[5,'Rosélia','king'],
[5,'Morghélia, Esporomante','chama','Planta Viva|Mágica','Esporos',6,2],
[1,'Refúgio Botânico','scenario'],
[1,'Patrulheiros Élficos','arcana','Guerreiro|Elfo','Rajada',6,2]
];
storySet.forEach(([family,name,el,classes,attack,hp,d],i)=>{
 const id='vig_'+i,opts={family,storyArt:i,expansion:storyFamilies[family],rar:i===7||hp>=7?'ultra raro':d===1?'comum':'raro'};
 if(i===19)expCard(id,name,'king','Correntes Livres • Todas as criaturas do elemento Mares em campo têm custo de recuo zero.',{...opts,rar:'ultra raro',hp:30,kingSkill:'Correntes Livres',royalTitle:'Rainha dos Mares'});
 else if(el==='king')expCard(id,name,'king',i===20?'Jardim das Rosas • Uma vez por turno, suas Plantas Vivas em campo ganham +2 HP para cada Planta Viva sua em campo, incluindo elas mesmas. Dura até o início do seu próximo turno.':lunarSkills.map(a=>a.n+' • '+a.d).join('\n\n'),{...opts,rar:'ultra raro',hp:30,kingSkill:i===20?'Jardim das Rosas':'Vigília Lunar',...(i===0?{royalSkills:lunarSkills,royalTitle:'Princesa do Submundo'}:{})});
 else if(el==='scenario')expCard(id,name,el,i===8?'Todas as criaturas Planta Viva causam +1 de dano para cada carta de Energia enviada ao descarte neste turno.':i===17?'Todos os Guerreiros em campo causam +1 de dano para cada Energia da Floresta anexada a eles.':i===22?'Uma vez por turno, descarte uma Energia da Floresta da mão e cure 5 HP de uma criatura sua.':'Suas criaturas de '+opts.expansion+' causam +1 de dano.',opts);
 else if(el==='spell')expCard(id,name,el,i===1?'Descarte quantas cartas da mão desejar (pelo menos uma). Pegue do deck a mesma quantidade de criaturas Planta Viva e/ou Energias da Floresta, adicione à mão e embaralhe.':i===6?'Anexe uma Energia Mares do seu deck a uma criatura sua e embaralhe. Não conta no limite de anexação.':'Busque uma criatura de '+opts.expansion+' no deck e adicione à mão. Embaralhe.',opts);
 else if(i===10)expCr(id,name,el,hp,1,[],{
   ...opts,classifications:classes.split('|'),titles:['Mergulhar'],
   ab:{act:1,n:'Resgate Arcano',d:'Uma vez por rodada, pegue uma Energia do seu descarte e anexe a um Elfo seu em campo. Não conta no limite de anexação.'}
 });
 else if(i===13)expCr(id,name,el,hp,1,[M(attack,d,'inc')],{
   ...opts,rar:'comum',classifications:classes.split('|'),petalOrder:true,
   ab:{n:'Ordem da Pétala',d:'Você pode convocar esta criatura da mão em adição à convocação normal.'}
 });
 else if(i===16||i===21)expCr(id,name,el,hp,1,[M(attack,d,el+',inc')],{
   ...opts,classifications:classes.split('|'),prev:'vig_5',
   ab:i===16
     ?{act:1,n:'Jardim Solar',d:'Uma vez por rodada, descarte uma Planta Viva sua em campo e todos os seus anexos. Cause dano a uma criatura adversária igual ao HP atual que a Planta Viva tinha ao ser descartada.'}
     :{act:1,n:'Raízes Veladas',d:'Uma vez por turno, anexe uma Energia de Chamas do seu deck ou descarte a uma Planta Viva sua. Embaralhe o deck se buscar nele. Não conta no limite de anexação.'}
 });
 else if(i===15)expCr(id,name,el,hp,1,[M('Corte Lunar',5,'arcana,arcana,arcana,arcana,arcana')],{
   ...opts,classifications:classes.split('|'),prev:'vig_10',ab:{n:'Retorno Arcano',d:'Ao evoluir esta criatura, escolha até 5 Energias do seu descarte e adicione-as à sua mão.'}
 });
 else if(i===23)expCr(id,name,el,hp,1,[M(attack,d,el+',inc')],{
   ...opts,classifications:classes.split('|'),
   ab:{n:'Força da Patrulha',d:'Rajada causa +1 de dano para cada Elfo em campo dos dois lados, incluindo esta criatura.'}
 });
 else expCr(id,name,el,hp,hp>=7?2:1,[M(attack,d,d===1?'inc':el+',inc')],{...opts,classifications:classes.split('|'),...(i===5?{}:i===3?{prev:'vig_5',ab:{act:1,n:'Chama Vital',d:'Uma vez por rodada, descarte uma Energia de Chamas anexada a esta criatura e cure 3 HP de uma criatura sua ou do seu Rei.'}}:i===2?{ab:{act:1,n:'Seiva Curativa',d:'Uma vez por rodada, descarte uma Energia anexada a esta criatura e cure 2 HP do seu Rei.'}}:i===4?{ab:{act:1,n:'Trilha do Entardecer',d:'Escolha até 3 Energias do seu deck e descarte-as. Se descartar pelo menos uma, embaralhe o deck e devolva Kael à sua mão. Descarte os anexos dele.'}}:i===18?{ab:{act:1,n:'Escolta',d:'Uma vez por rodada, pegue uma criatura Guerreiro do seu deck, adicione à mão e embaralhe.'}}:i===7?{ab:{n:'Renascimento das Águas',d:'Quando esta criatura for destruída, convoque especialmente uma criatura Básica do seu deck em um espaço livre do seu campo. Embaralhe o deck.'}}:i===12?{prev:'vig_5',titles:['Defensor'],ab:{act:1,n:'Fluxo das Raízes',d:'Uma vez por rodada, mova uma Energia anexada a uma criatura sua para outra criatura Planta Viva sua. Não conta no limite de anexação.'}}:{ab:{n:opts.expansion,d:storyRules[family]}})});
});
CARDS.vig_14.moves=[M('Lança Verde',2,'arcana')];CARDS.vig_14.ab={n:'Força da Ferida',d:'+3 de dano se estiver ferido.'};
function storyPower(i,a,others){
 const f=a.c.family;if(f==null||a.c.id==='vig_5')return 0;
 const p=G.p[i],local=G.scen?.o===i;
 const active=[p.disc.includes('e_arcana'),others.some(x=>x.c.family===1),others.some(isLive),p.hand.length>G.p[1-i].hand.length,a.hp<a.c.hp+(a.lifeAura||0),[a,...others].filter(x=>isLive(x)&&x.en.length).length>=2][f];
 const localBonus=local&&!['vig_8','vig_17','vig_22'].includes(G.scen.id)&&CARDS[G.scen.id]?.family===f?1:0;
 if(a.c.id==='vig_9')return localBonus+2*Math.floor(p.disc.filter(id=>id==='e_arcana').length/2);
 if(a.c.id==='vig_14')return localBonus+(a.hp<a.c.hp+(a.lifeAura||0)?3:0);
 if(a.c.id==='vig_23')return localBonus+G.p.flatMap(liveUnits).filter(u=>hasClass(u,'Elfo')).length;
 if(['vig_10','vig_15','vig_12','vig_7','vig_2','vig_3','vig_4','vig_13','vig_16','vig_18','vig_21'].includes(a.c.id))return localBonus;
 return localBonus+(active?2:0);
}

// Decks temáticos: exercitam os Reis e as sinergias da nova expansão.
ENEMY_PROFILES.push({id:'elite_rosas',enemy:'Rosélia',name:'Jardim das Rosas',rank:3,role:'Elite',difficulty:levels[3],hp:30,king:'vig_20',icon:'vig_12',strategy:'Amplia a vida de suas Plantas Vivas e redistribui Energias com a Anciã.',cards:{vig_12:4,vig_3:4,vig_5:4,vig_16:4,vig_21:3,planta_broto:4,vig_8:2,fotossintese:3,adubo:2,e_floresta:18,e_chama:4}},{id:'elite_rubra',enemy:'Vespera',name:'Vigília Lunar',rank:3,role:'Elite',difficulty:levels[3],hp:30,king:'vig_0',icon:'vig_9',strategy:'Busca criaturas do Submundo e as convoca especialmente com Energia Arcana.',cards:{vig_9:4,vig_10:2,vig_15:2,chamado_criatura:4,m3:4,i2:4,e_arcana:28,e_inc:4}});
ENEMY_PROFILES.sort((a,b)=>a.rank-b.rank);

const newStoryKings=['vig_0','vig_20','elf_king','vig_19','nimbelia'];
expCard('elf_king','Aelthar','king','Marcha dos Elfos • Cada criatura Elfo sua pode atacar uma vez a mais por turno. Os custos de Energia e as regras de alvo continuam valendo.',{hp:30,rar:'ultra raro',kingSkill:'Marcha dos Elfos',family:1,expansion:storyFamilies[1],storyArt:23,customArt:'./ilustracoes/rei-dos-elfos.webp',customArtReady:true});


function botanicalRefuge(i,pick){
 const p=G.p[i];if(G.over||G.cur!==i||G.followUp||p.elfAttackChain||G.scen?.id!=='vig_22'||G.scen.o!==i||p.refugeTurn===G.tn)return no('Refúgio Botânico indisponível.');
 const groups=[expGroup('Descarte uma Energia da Floresta da mão',expZone(p,'hand',c=>c.id==='e_floresta')),expGroup('Escolha uma criatura sua ferida',expUnits(p,u=>u.hp<u.c.hp+(u.lifeAura||0)))];
 if(groups.some(g=>!g.list.length))return no('Requer Energia da Floresta na mão e uma criatura ferida.');
 if(i===0&&pick===undefined)return {multi:{title:'Refúgio Botânico',groups}};
 if(i===1&&pick===undefined)groups[1].list.sort((a,b)=>{const missing=x=>{const u=get(p,x.ref);return u.c.hp+(u.lifeAura||0)-u.hp;};return missing(b)-missing(a);});
 const picks=pick??expAuto(groups);if(!expChoicesValid(groups,picks))return no('Seleção inválida.');
 const [[k],[s]]=picks;p.disc.push(p.hand.splice(k,1)[0]);healSelva(i,s,5);p.refugeTurn=G.tn;sfx('heal');log('Refúgio Botânico • '+p.name+' curou uma criatura.', i);return ok;
}
ENEMY_PROFILES.push({id:'elite_elfos',enemy:'Aelthar',name:'Marcha de Silvavento',rank:3,role:'Elite',difficulty:levels[3],hp:30,king:'elf_king',icon:'vig_23',strategy:'Ataca em sequência com seus Elfos.',cards:{vig_4:4,vig_14:4,vig_23:4,vig_1:4,vig_22:2,i2:4,m3:3,chamado_criatura:3,e_ar:16,e_floresta:12}});
ENEMY_PROFILES.sort((a,b)=>a.rank-b.rank);

ENEMY_PROFILES.push({id:'elite_maressa',enemy:'Maressa',name:'Correntes Livres',rank:3,role:'Elite',difficulty:levels[3],hp:30,king:'vig_19',icon:'vig_11',strategy:'Usa criaturas dos Mares com recuo gratuito.',cards:{vig_7:4,vig_11:4,peixes:4,boto_cardume:4,iara:2,boto:2,grande_riacho:2,i2:4,m3:3,e_mares:20,e_inc:5}});
ENEMY_PROFILES.sort((a,b)=>a.rank-b.rank);

// New Underworld creatures. Their artwork is stored locally with the other card illustrations.
expCr('cerberos','Cerberos, o Cão Protetor','arcana',15,3,[M('Mordida Tríplice',5,'inc,arcana')],{prev:'c9',classifications:['Fera','Submundo'],rar:'ultra raro',expansionKey:'rubra',ab:{n:'Guardião das Almas',d:'Recebe +1 HP máximo por criatura Fera ou Submundo no seu descarte (cada carta conta uma vez).'},extraAbilities:[{n:'Fúria Tríplice',d:'Após atacar, pode descartar 2 Energias anexadas para atacar novamente, mantendo o custo do golpe. Até 3 ataques por turno.'}]});
expCr('caveirinho','Caveirinho','arcana',4,1,[M('Pancada de Osso',1,'arcana')],{classifications:['Submundo'],rar:'comum',expansionKey:'rubra'});
expCr('caveira_guerreira','Caveira Guerreira','arcana',8,2,[M('Corte Sepulcral',4,'arcana,arcana')],{classifications:['Submundo','Guerreiro'],rar:'raro',expansionKey:'rubra',titles:['Defensor']});
// Nimbélia — Reino das Nuvens.
expCard('nimbelia','Nimbélia','king','Asas das Nuvens · Uma vez por rodada, conceda o título Voar a todas as suas criaturas Terrestres que já estão em campo, até o fim do turno, enquanto permanecerem em campo.',{hp:30,rar:'ultra raro',royalTitle:'Rainha das Nuvens',kingSkill:'Asas das Nuvens',expansionKey:'nuvens'});
expCr('nuvens_correio','Mensageiro dos Ventos','terra',6,1,[M('Rasante',2,'terra')],{classifications:['Fera','Pessoa Animal'],rar:'super raro',expansionKey:'nuvens',ab:{n:'Entrega dos Ventos',d:'Ao entrar em campo, revele as 2 cartas do topo do seu deck. Anexe todas as Energias reveladas a uma única criatura sua em campo. As demais cartas permanecem no topo, na mesma ordem.'}});
expCard('nuvens_condutor','Condutor das Dunas','tool','A criatura equipada tem custo de recuo 0. Se fosse destruída pelo ataque de uma criatura, descarte esta Ferramenta em vez disso. A criatura sobrevive com 1 HP.',{tgt:1,rar:'raro',expansionKey:'nuvens'});
expCr('nuvens_escorpiao','Escorpião Errante','terra',8,2,[M('Golpe de Ferrão',4,'terra,terra')],{classifications:['Fera','Pessoa Animal','Guerreiro'],rar:'raro',expansionKey:'nuvens'});
expCard('nuvens_batedora','Caçada Noturna','spell','Se Nira, Guardiã do Desfiladeiro estiver em seu campo, escolha qualquer carta do seu deck, adicione à mão e embaralhe.',{rar:'raro',expansionKey:'nuvens'});
expCr('nuvens_protetora','Nira, Guardiã do Desfiladeiro','terra',8,2,[M('Golpe de Proteção',3,'terra,terra')],{prev:'nuvens_rato',classifications:['Fera','Pessoa Animal','Guerreiro'],rar:'raro',expansionKey:'nuvens',ab:{act:1,n:'Visão Além do Alcance',d:'Uma vez por turno, escolha 1 Item ou Magia do seu deck, adicione à mão e embaralhe.'}});
expCr('nuvens_rato','Nira, Pequena Errante','terra',4,1,[M('Pancada Rápida',1,'terra')],{classifications:['Fera','Pessoa Animal'],rar:'comum',expansionKey:'nuvens'});
expCr('nuvens_raposa','Vigia Raposa','terra',6,1,[{...M('Flecha Fatal',1,'terra'),description:'Nocauteie todas as criaturas adversárias Envenenadas.',poisonKnockout:true}],{classifications:['Fera','Pessoa Animal','Guerreiro'],rar:'super raro',expansionKey:'nuvens',ab:{act:1,n:'Flecha Venenosa',d:'Uma vez por turno, escolha uma criatura adversária e lance um dado de 6 lados. Se sair 1, 3 ou 5, Envenene a criatura.'}});
expCard('nuvens_vila','Vila das Dunas','scenario','Sempre que uma criatura for convocada, todas as criaturas de elementos diferentes de Terrestre em ambos os lados recebem 2 de dano.',{rar:'super raro',expansionKey:'nuvens'});
expCard('nuvens_orbes','Orbes Extraviados','spell','Busque até 3 Energias de tipos diferentes no seu deck. Anexe cada uma a uma criatura sua em campo, como desejar. Embaralhe o deck. Não conta no limite de anexação do turno.',{rar:'super raro',expansionKey:'nuvens'});
expCard('nuvens_reprimenda','Reprimenda da Capataz','spell','Se Vila das Dunas estiver em campo, todas as criaturas Terrestres atualmente em campo, dos dois lados, recebem +4 de dano nos ataques até o fim desta rodada.',{rar:'raro',expansionKey:'nuvens'});
// Artes 18 e 19 pertencem às expansões reais já existentes.
expCr('elfo_aprendiz','Aprendiz de Silvavento','arcana',5,1,[M('Disco Arcano',2,'arcana')],{classifications:['Elfo','Mágica'],rar:'comum',expansionKey:'elfos',ab:{act:1,n:'Chamado de Silvavento',d:'Uma vez por rodada, descarte 2 Energias Arcanas da mão para convocar especialmente um Elfo Básico do seu deck em um espaço livre. Embaralhe o deck.'}});
expCr('mares_feiticeira','Nerissa, Druida das Marés','mares',7,2,[M('Onda Mágica',4,'mares,mares')],{classifications:['Mágica'],rar:'raro',expansionKey:'mares'});
const royalExpansions={
 howl:{king:'k1',name:'Rei Lobisomem — Alcateia da Lua'},
 wild:{king:'caipora',name:'Caipora — Guardiões Selvagens'},
 flora:{king:'sylvara',name:'Sylvara — Bosque Primordial'},
 serpentes:{king:'nagara',name:'Nagara — Presas Venenosas'},
 dragoes:{king:'aureon',name:'Aureon — Ascensão Dracônica'},
 rubra:{king:'vig_0',name:'Vespera — Vigília Lunar'},
 elfos:{king:'elf_king',name:'Aelthar — Silvavento'},
 mares:{king:'vig_19',name:'Maressa — Corte das Marés'},
 rosas:{king:'vig_20',name:'Rosélia — Reino das Flores'},
 nuvens:{king:'nimbelia',name:'Nimbélia — Reino das Nuvens'}
};
const rarityLevels=['comum','raro','super raro','ultra raro'];
function rebalanceCollection(){
 for(const [key,p] of Object.entries(PACKS))for(const [n,ids] of p.tiers.entries())for(const id of ids){if(CARDS[id]){CARDS[id].expansionKey=key;CARDS[id].rar=rarityLevels[n===2?3:n];}}
 const storyKeys=['rubra','rosas','rosas','rosas','elfos','rosas','mares','mares','rosas','rubra','elfos','mares','rosas','rosas','elfos','elfos','rosas','rosas','rosas','mares','rosas','rosas','rosas','elfos'];
 storyKeys.forEach((key,n)=>CARDS['vig_'+n].expansionKey=key);
 for(const [key,e] of Object.entries(royalExpansions)){CARDS[e.king].expansionKey=key;CARDS[e.king].rar='ultra raro';}
 const common=['c1','c2','c3','c4','c5','menino_selvagem','javali','boto_cardume','peixes','planta_broto','ovos','dragao_bebe','vig_5','vig_10','vig_11','vig_13','vig_23','i1','antidoto','manada','isca_pesca'];
 const rare=['c8','c9','f1','s1','s2','m2','adubo','planta_muda','planta_arvore','dragao_brasa','dragao_ventos','dragao_guardiao','dragao_montanha','dragao_arcano','coral','frasco','escamas','vig_2','vig_3','vig_14','vig_16','vig_18','vig_21','vig_22','vig_6','vig_15','chamado_criatura','evolucao_guiada','colheita_selva','farejar_ferramentas','troca_estrategica'];
 const superRare=['c6','c7','m1','i2','a1','m3','formacao','chamado_matilha','conhecimento_selva','boto','cuca','rasga','saci','chamas_selva','redemoinho','grande_riacho','raiz_prisao','bosque_energizado','planta_ancia','fotossintese','flor_renascer','grimorio_vivo','renascer_flora','serpente_venenosa','serpente_alquimista','mamba','presa_toxica','vampiricas','transfusao_toxica','deserto','armadilha_gelida','vento_gelido','ninho','chamado_dragoes','e_tripla','vig_1','vig_4','vig_9','vig_12'];
 // Overrides for powerful reusable searches, acceleration, and hand reset.
 superRare.push('vig_6','vig_18','novo_horizonte','totem','gorgona_dunas','serpente_guarda');rare.push('c1','reserva_energetica');
 const ultra=['boitata','curupira','chamado','iara','planta_colosso','dragao_prisma','dragao_renascido','vig_7','vig_8','vig_17'];
 for(const [n,ids] of [common,rare,superRare,ultra].entries())for(const id of ids)if(CARDS[id]&&CARDS[id].type!=='king')CARDS[id].rar=rarityLevels[n];
 for(const c of Object.values(CARDS)){
   if(isBasicEnergy(c)){c.rar='comum';continue;}
   c.expansionKey??=c.pack&&royalExpansions[c.pack]?c.pack:'howl';
   c.expansion=royalExpansions[c.expansionKey].name;
   if(c.type==='king')c.rar='ultra raro';
   else if(!rarityLevels.includes(c.rar))c.rar=c.rar==='incomum'?'raro':'comum';
 }
 // Keep legacy pack compatibility, but use the same rarity definitions as the collection.
 for(const [key,p] of Object.entries(PACKS)){const ids=[...new Set(p.tiers.flat())];p.tiers=rarityLevels.map(r=>ids.filter(id=>CARDS[id]?.rar===r));}
}
rebalanceCollection();
// Travessia: basic creatures with plain damage only.
const crossingCards=[
 ['folhim','Folhim, Salto da Mata','floresta',4,1,'Bote de Folhas',2,'floresta,inc',['Fera','Planta Viva'],'flora','comum'],
 ['hrim','Hrim, Gigante das Runas','mares',9,4,'Martelo Glacial',5,'mares,mares,inc,inc',['Guerreiro','Mágica'],'mares','super raro'],
 ['liria','Líria, Ninfa do Lodo','mares',5,1,'Onda de Lodo',2,'mares,inc',['Mágica'],'mares','super raro'],
 ['bravio','Bravio, Guardião do Vale','floresta',8,3,'Chifres de Carvalho',4,'floresta,floresta,inc',['Fera','Planta Viva'],'flora','raro'],
 ['yara_vale','Íria, Lâmina do Vale','inc',6,2,'Corte da Alcateia',3,'inc,inc',['Guerreiro'],'howl','raro'],
 ['gralha','Gralha da Penumbra','ar',5,1,'Rasante',2,'ar,inc',['Fera'],'rubra','comum'],
 ['dalia','Dália, Flor Devoradora','floresta',8,3,'Mandíbulas de Espinhos',5,'floresta,floresta,floresta,inc',['Planta Viva','Fera'],'rosas','super raro']
];
for(const [id,name,el,hp,ret,move,damage,cost,classifications,expansionKey,rar] of crossingCards){
 expCr(id,name,el,hp,ret,[M(move,damage,cost)],{classifications,expansionKey,rar,expansion:royalExpansions[expansionKey].name});
 // Later packs are assembled from the catalogue below.
 PACKS[expansionKey]?.tiers[rarityLevels.indexOf(rar)].push(id);
}

registerSeaCards();
CARDS.yara_vale.ab={act:1,n:'Sacrifício da Alcateia',d:'Descarte uma Fera sua em campo e todos os seus anexos. Esta criatura recebe +2 de dano nos ataques até o fim do turno.'};
CARDS.gralha.ab={n:'Rotas da Penumbra',d:'Enquanto esta criatura estiver em campo e não estiver congelada, suas criaturas podem trocar de coluna com outras criaturas suas, pagando o custo de recuo da criatura movida.'};
CARDS.dalia.ab={act:1,n:'Planta Carnívora',d:'Descarte outra Planta Viva sua em campo e todos os seus anexos. Dália perde 1 HP e recebe +3 de dano cumulativo enquanto permanecer em campo. Deve conservar pelo menos 1 HP.'};
expCr('elfo_jovem','Lior, Jovem Elfo','arcana',4,0,[M('Flecha Curta',1,'arcana')],{classifications:['Elfo'],rar:'comum',expansionKey:'elfos',expansion:royalExpansions.elfos.name,customArt:'./ilustracoes/Lior%2C%20Jovem%20Elfo.png',customArtReady:true});
expCr('elfo_construtor','Thalen, Elfo Construtor','arcana',7,1,[M('Martelo Arcano',2,'arcana')],{prev:'elfo_jovem',classifications:['Elfo','Guerreiro'],rar:'super raro',expansionKey:'elfos',expansion:royalExpansions.elfos.name,customArt:'./ilustracoes/Thalen%2C%20Elfo%20Construtor.png',customArtReady:true,ab:{n:'Erguer a Aldeia',d:'Ao evoluir, veja as 5 cartas do topo do seu deck. Convoque especialmente um Elfo Básico de até 5 HP, se houver um e um espaço livre. As demais cartas permanecem na mesma ordem.'}});

const newShopPacks={
  rubra:['Vigília Lunar',110,1,40],
  elfos:['Silvavento',100,5,30],
  mares:['Corte das Marés',100,1,30],
  rosas:['Reino das Flores',85,2,25],
  nuvens:['Reino das Nuvens',115,3,40],
};
for(const [key,[name,price,stars,guarantee]] of Object.entries(newShopPacks)){
  crowns[key]=royalExpansions[key].king;
  const cards=Object.values(CARDS).filter(c=>c.expansionKey===key&&!isBasicEnergy(c)&&!c.pendingEffect);
  PACKS[key]={name:'Pacote · '+name,price,stars,guarantee,
    tiers:rarityLevels.map(rarity=>cards.filter(c=>c.rar===rarity).map(c=>c.id))};
}

// Uma coleção por pacote. Preservar as chaves de progresso e recompensas.
const packPlaces={
 rubra:'Picos nevados',mares:'Ilhas do norte',howl:'Floresta das encostas',
 wild:'Lagos do oeste',rosas:'Reino das Flores',elfos:'Silvavento',
 serpentes:'Deserto das dunas',dragoes:'Montanhas do leste',nuvens:'Planícies da Caatinga',
 flora:'Campos do sul'
};
function packSources(key){
 return [{id:key,king:crowns[key],limit:PACKS[key].guarantee}];
}
function packProgress(key){
 return packSources(key).map(({id,king,limit})=>{
  const name=escDeck(CARDS[king].name);
  return name+' · '+(D.col[king]?'✓':Math.min(limit,D.kingPacks?.[id]||0)+'/'+limit);
 }).join('<br>');
}
function rarityRewardWeight(id){return ({'comum':70,'raro':23,'super raro':6,'ultra raro':1})[CARDS[id]?.rar]||0;}
// Roll rarity first, then choose uniformly within that rarity. No artificial guaranteed rare if a pool contains none.
function selectRarityReward(ids,random=Math.random){
 const unique=[...new Set(ids)].filter(id=>CARDS[id]&&CARDS[id].type!=='king'&&!isBasicEnergy(id));
 if(!unique.length)return null;
 const groups=rarityLevels.map(r=>unique.filter(id=>CARDS[id].rar===r)),weights=[70,23,6,1];
 const total=weights.reduce((n,w,i)=>n+(groups[i].length?w:0),0);
 let roll=random()*total;
 for(let i=0;i<groups.length;i++)if(groups[i].length){roll-=weights[i];if(roll<0)return groups[i][Math.min(groups[i].length-1,Math.floor(random()*groups[i].length))];}
 return unique[0];
}
function rebuildEnemyFactions(){
 const add=(id,enemy,name,faction,rank,king,icon,strategy,cards,role=rank<2?'Buxinha':rank===4?'Boss':rank===5?'Master':'Elite')=>{
   const p={id,enemy,name,faction,rank,king,icon,strategy,cards:{...cards},role,difficulty:levels[rank],hp:role==='Boss'||role==='Master'?null:[16,20,26,32,38,45][rank]};
   const old=enemyById(id);if(old)Object.assign(old,p);else ENEMY_PROFILES.push(p);
 };
 add('patrulha','Matilha Saqueadora','Saque na Estrada','Alcateia da Lua',0,'k1','c2','Feras de caça, ataques baratos e armadilhas simples.',{c2:4,c3:4,c4:4,c5:3,c1:3,i1:3,m2:2,a1:1,e_terra:9,e_arcana:5,e_ar:4,e_inc:6});
 add('cacador','Predador das Sombras','Caçada da Meia-Noite','Alcateia da Lua',3,'k1','rasga','Combina rastreadores, Defensor, armadilhas e Rasga Mortal.',{javali:4,rasga:3,c4:4,c8:3,c9:2,c2:3,f1:2,a1:3,i2:2,m2:2,e_arcana:12,e_terra:7,e_ar:5,e_inc:4});
 add('bandido_batedor','Batedora da Matilha','Trilha dos Salteadores','Alcateia da Lua',1,'k1','c1','Usa animais rápidos para cercar viajantes.',{c1:4,c2:4,c3:4,c4:3,c5:3,m2:3,i1:3,a1:2,e_ar:8,e_terra:8,e_arcana:6,e_inc:4});
 add('boss_cacadores','Líder da Matilha Saqueadora','Cerco das Feras','Alcateia da Lua',4,'k1','rasga','Rastreia a presa, acelera energia e ignora Defensores com Rasga Mortal.',{javali:4,rasga:4,c4:4,c8:4,c9:3,c2:3,f1:3,a1:3,i2:3,m2:2,e_arcana:12,e_terra:7,e_ar:5,e_inc:3});
 add('submundo_capanga','Servo das Catacumbas','Ossos e Cinzas','Submundo',0,'vig_0','caveirinho','Esqueletos simples e feras arcanas.',{caveirinho:4,caveira_guerreira:2,vig_9:1,c4:4,c2:3,c3:3,m2:2,i1:3,e_arcana:18,e_inc:6,e_terra:2});
 add('submundo_acolito','Acólito da Lua Rubra','Ritos da Necrópole','Submundo',2,'vig_0','vig_9','Busca Ossírio, descarta Energia Arcana e usa criaturas de apoio.',{caveirinho:4,caveira_guerreira:3,vig_9:4,c4:4,javali:3,rasga:2,frasco:2,chamado_criatura:3,i2:2,e_arcana:23,e_inc:3});
 add('elite_rubra','Vespera','Vigília Lunar','Submundo',3,'vig_0','vig_9','Convocação Lunar, descarte Arcana e suporte de feras sombrias.',{caveirinho:4,caveira_guerreira:4,vig_9:4,c4:3,javali:3,rasga:2,serpente_venenosa:2,frasco:2,chamado_criatura:3,i2:3,e_arcana:24,e_inc:4});
 add('boss_submundo','Arquimago das Catacumbas','Eclipse da Necrópole','Submundo',4,'vig_0','vig_9','Ossírio apoiado por criaturas arcanas, Veneno e convocações extras.',{caveirinho:4,caveira_guerreira:4,vig_9:4,c4:3,javali:3,rasga:3,serpente_venenosa:3,serpente_alquimista:2,frasco:2,transfusao_toxica:2,i2:3,e_arcana:27});
 add('elfos_batedor','Batedor de Silvavento','Primeira Patrulha','Elfos de Silvavento',1,'elf_king','vig_23','Elfos básicos com energias suficientes para ataques individuais.',{vig_23:4,vig_10:4,vig_4:3,vig_14:3,vig_15:3,c1:3,m2:2,e_ar:9,e_arcana:14,e_floresta:3,e_inc:2});
 add('elite_elfos','Aelthar','Marcha de Silvavento','Elfos de Silvavento',3,'elf_king','vig_23','Ataca em sequência com Elfos em campo.',{vig_4:4,vig_14:4,vig_23:4,vig_10:4,vig_15:4,i2:4,chamado_criatura:3,e_ar:8,e_floresta:3,e_arcana:16,e_inc:2});
 add('boss_elfos','General de Silvavento','Tempestade de Flechas','Elfos de Silvavento',4,'elf_king','vig_15','Mantém vários Elfos energizados e ataca em sequência.',{vig_4:4,vig_14:4,vig_23:4,vig_10:2,elfo_aprendiz:4,vig_15:2,i2:4,m3:2,chamado_criatura:2,vento_gelido:2,e_ar:8,e_floresta:3,e_arcana:17});
 add('flores_morador','Guarda do Bairro das Flores','Jardim Popular','Reino das Flores',0,'vig_20','vig_5','Plantas simples e proteção de campo.',{vig_5:4,vig_13:4,planta_broto:4,vig_16:3,vig_18:2,i1:3,adubo:2,e_floresta:20,e_terra:4,e_inc:2});
 add('flores_guarda','Guarda da Corte Floral','Muralha de Pétalas','Reino das Flores',2,'vig_20','vig_18','Busca guerreiros e protege o Rei com Plantas Vivas.',{vig_5:4,vig_18:4,vig_12:2,vig_13:3,vig_2:3,planta_broto:3,vig_1:2,adubo:2,e_floresta:22,e_terra:5});
 add('elite_rosas','Rosélia','Jardim das Rosas','Reino das Flores',3,'vig_20','vig_12','Vida extra, cura e redistribuição de Energia.',{vig_12:3,vig_3:3,vig_5:4,vig_16:4,vig_21:3,vig_2:3,vig_8:2,vig_22:2,vig_1:2,fotossintese:2,e_floresta:22,e_chama:6});
 add('boss_rosas','Guardião da Primavera','Festival das Raízes','Reino das Flores',4,'vig_20','vig_12','Combina descarte de Energia, vida extra e convocações especiais.',{vig_12:4,vig_2:4,vig_3:3,vig_5:4,vig_18:3,vig_8:3,vig_17:3,vig_1:2,fotossintese:2,e_floresta:24,e_chama:6});
 add('pescador','Pescador da Costa','Rede de Pesca','Reino dos Mares',1,'vig_19','peixes','Peixes e criaturas aquáticas com recuo gratuito.',{peixes:4,boto_cardume:4,vig_11:4,vig_7:1,iara:1,isca_pesca:3,vig_6:2,e_mares:24,e_inc:3});
 add('mares_guarda','Guarda das Marés','Patrulha Costeira','Reino dos Mares',2,'vig_19','vig_11','Troca criaturas livremente e acelera Energia Mares.',{vig_11:4,peixes:4,boto_cardume:4,iara:2,boto:2,vig_7:2,vig_6:3,i2:2,e_mares:24,e_inc:3});
 add('elite_maressa','Maressa','Correntes Livres','Reino dos Mares',3,'vig_19','vig_11','Recuo gratuito, Mergulhar e aceleração de Energia.',{vig_7:3,vig_11:4,peixes:4,boto_cardume:4,iara:3,boto:3,vig_6:3,grande_riacho:2,i2:2,e_mares:26,e_inc:4});
 add('boss_mares','Almirante das Marés','Cerco dos Recifes','Reino dos Mares',4,'vig_19','vig_7','Rotaciona atacantes e usa Vitória-Régia para manter o campo.',{vig_7:4,vig_11:2,mares_feiticeira:4,peixes:2,boto_cardume:4,iara:4,boto:3,vig_6:4,grande_riacho:2,i2:3,e_mares:24,e_inc:4});
 add('boss_nuvens','Nimbélia','Caravana das Nuvens','Reino das Nuvens',4,'nimbelia','nuvens_correio','Criaturas Terrestres, com ataques simples e evolução de Nira.',{nuvens_correio:4,vig_13:4,nuvens_escorpiao:4,nuvens_protetora:4,nuvens_rato:4,nuvens_raposa:4,e_terra:32});
 const factionByKing={k1:'Alcateia da Lua',caipora:'Guardiões Selvagens',sylvara:'Bosque Primordial',nagara:'Serpentes',aureon:'Dragões',vig_0:'Submundo',vig_20:'Reino das Flores',elf_king:'Elfos de Silvavento',vig_19:'Reino dos Mares',nimbelia:'Reino das Nuvens'};
 for(const p of ENEMY_PROFILES){
   p.faction??=factionByKing[p.king]||'Viajantes';
   // Validate and normalize the older lists as well. Preserve their tactical core and cap non-basic copies.
   for(const [id,n] of Object.entries(p.cards)){if(!CARDS[id]||CARDS[id].type==='king'||!Number.isInteger(n)||n<=0)delete p.cards[id];else if(!isBasicEnergy(id))p.cards[id]=Math.min(n,4);}
   const size=()=>Object.values(p.cards).reduce((a,b)=>a+b,0);
   const basics=Object.keys(p.cards).filter(id=>basicCreature(id)&&!CARDS[id].reactionOnly);
   if(!basics.length)throw Error('Deck inimigo sem criatura básica: '+p.id);
   const energies=Object.keys(p.cards).filter(isBasicEnergy).sort((a,b)=>p.cards[b]-p.cards[a]);
   const energy=energies[0]||'e_inc';
   while(size()<40)p.cards[energy]=(p.cards[energy]||0)+1;
   while(size()>60){const id=Object.keys(p.cards).filter(isBasicEnergy).sort((a,b)=>p.cards[b]-p.cards[a])[0];if(!id||p.cards[id]<=1)break;p.cards[id]--;}
 }
 ENEMY_PROFILES.sort((a,b)=>a.rank-b.rank||a.faction.localeCompare(b.faction,'pt-BR')||a.enemy.localeCompare(b.enemy,'pt-BR'));
}
rebuildEnemyFactions();

/* Rebalance decks against the registered card definitions. Encounter IDs remain stable. */
function refreshEnemyDecks(){
 const cloud=(id,enemy,name,rank,cards)=>ENEMY_PROFILES.push({id,enemy,name,rank,role:rank<2?'Buxinha':'Elite',difficulty:levels[rank],hp:rank<2?20:32,king:'nimbelia',icon:'nuvens_correio',faction:'Reino das Nuvens',strategy:'Criaturas Terrestres, evolução de Nira e apoio de cartas genéricas.',cards});
 cloud('nuvens_batedor','Batedor das Dunas','Trilha da Caravana',1,{nuvens_correio:4,nuvens_rato:4,nuvens_raposa:3,nuvens_escorpiao:2,nuvens_protetora:2,c2:3,i1:2,i2:2});
 cloud('elite_nuvens','Guardiã da Caravana','Defesa do Desfiladeiro',3,{nuvens_correio:4,nuvens_rato:4,nuvens_protetora:3,nuvens_escorpiao:4,nuvens_raposa:4,c2:3,i2:4,chamado_criatura:3,troca_estrategica:2});
 for(const p of ENEMY_PROFILES){
   const set=x=>Object.assign(p.cards,x),high=p.rank>=4;
   const drop=(...ids)=>ids.forEach(id=>delete p.cards[id]);
   if(p.king==='elf_king'){
     set({elfo_aprendiz:p.rank<2?3:4,vig_23:4,vig_10:p.rank<2?2:3,vig_14:p.rank<2?2:4,vig_15:p.rank<2?0:2});
     drop('vig_1','vig_22');p.strategy='Elfos Arcanos, Patrulheiros fortalecidos por outros Elfos e ataques extras de Aelthar.';
   }
   if(p.king==='vig_19'){set({mares_feiticeira:p.rank<2?2:4,vig_11:4,vig_6:p.rank<2?2:3});p.strategy='Recuo gratuito, aceleração de Energia Mares e atacantes aquáticos.';}
   if(p.king==='vig_0'){set({caveirinho:4,caveira_guerreira:p.rank<2?2:4,vig_9:p.rank<2?2:4});p.strategy='Criaturas do Submundo, busca de Vespera, convocação lunar e defesa com Caveira Guerreira.';}
   if(p.king==='vig_20'){set({vig_5:4,vig_13:p.rank<2?3:4,vig_2:3,vig_18:p.rank<2?2:3});if(p.rank>=2)set({vig_12:2,vig_1:2,fotossintese:2});if(p.rank>=3)set({vig_16:2,vig_21:2,vig_3:2});p.strategy='Jardim das Rosas, Plantas Vivas, Cavaleiro Lebre e suporte de Energia.';}
   if(p.king==='nagara'){set({ovos:4,serpente_venenosa:4,serpente_alquimista:3,coral:3,serpente_guarda:2,gorgona_dunas:high?2:1,mamba:high?3:2,frasco:2,escamas:2});p.strategy='Pacto Venenoso, Serpentes Arcanas, evoluções de Ovos e proteção contra o próprio Veneno.';}
   if(p.king==='aureon'){set({dragao_arcano:3,dragao_montanha:3,dragao_guardiao:3,dragao_ventos:3,dragao_brasa:3,chamado_dragoes:3,dragao_prisma:high?3:2,dragao_renascido:high?2:1});p.strategy='Forja Dracônica, cinco canais elementais, Dragão Prismático e Herança Dracônica.';}
   if(p.king==='caipora'&&p.rank>=3){set({javali:4,conhecimento_selva:2,manada:2});if(p.cards.boitata)set({chamado:Math.max(2,p.cards.chamado||0),cinzas:1});p.strategy='Javalis, evoluções da Selva e reciclagem de recursos; Rituais quando disponíveis.';}
   if(p.king==='sylvara')set({planta_broto:4,flor_renascer:4,raiz_prisao:4,fotossintese:high?3:2});
   if(p.id==='boss_nuvens')p.cards={nuvens_correio:4,nuvens_rato:4,nuvens_protetora:4,nuvens_escorpiao:4,nuvens_raposa:4,c2:3,i2:4,chamado_criatura:3,troca_estrategica:2};
   if(p.id==='deus_uivar'){
     p.cards={c6:4,c7:3,c9:4,c5:4,c8:3,c4:3,c2:2,c1:2,chamado_matilha:2,formacao:2,a1:2,i2:2,f1:1,m1:1};
     p.strategy='Matilha Divina: máxima sinergia de Feras Básicas, Lobo Ancião, Defensores, aceleração e armadilhas.';
     p.allFullArt=true;
   }
   for(const [id,n] of Object.entries(p.cards)){const c=CARDS[id];if(!c||c.type==='king'||c.pendingEffect||!Number.isInteger(n)||n<=0||c.type==='energy')delete p.cards[id];else p.cards[id]=Math.min(4,n);}
   const ensure=id=>{const c=CARDS[id];if(c?.prev){p.cards[c.prev]=Math.max(p.cards[c.prev]||0,Math.min(4,p.cards[id]||1));ensure(c.prev);}if(id==='dragao_renascido')p.cards.dragao_prisma=Math.max(2,p.cards.dragao_prisma||0);};
   for(const id of Object.keys(p.cards))ensure(id);
   if(p.cards.boitata){p.cards.javali=4;p.cards.chamado=Math.max(2,p.cards.chamado||0);}
   const target=[40,44,48,52,56,60][p.rank],nonTarget=target-Math.round(target*.43);
   const sum=()=>Object.values(p.cards).reduce((a,b)=>a+b,0);
   const attacker=id=>basicCreature(id)&&!CARDS[id].reactionOnly&&CARDS[id].moves.length>0;
   const basicCount=()=>Object.entries(p.cards).reduce((n,[id,q])=>n+(attacker(id)?q:0),0);
   const required=id=>Object.keys(p.cards).some(x=>CARDS[x]?.prev===id)||(id==='javali'&&p.cards.boitata)||(id==='chamado'&&p.cards.boitata)||(id==='dragao_prisma'&&p.cards.dragao_renascido);
   const expansion=CARDS[p.king].expansionKey;
   const basics=Object.values(CARDS).filter(c=>c.expansionKey===expansion&&attacker(c.id)).sort((a,b)=>a.moves[0].cost.length-b.moves[0].cost.length||a.id.localeCompare(b.id));
   while(basicCount()<12){const c=basics.find(c=>(p.cards[c.id]||0)<4);if(!c)break;p.cards[c.id]=(p.cards[c.id]||0)+1;}
   while(sum()>nonTarget){
     const choices=Object.keys(p.cards).filter(id=>!required(id)&&(!attacker(id)||basicCount()>12)).sort((a,b)=>{
       const score=id=>{const c=CARDS[id];return (c.expansionKey!==expansion?8:0)+(c.type!=='creature'?5:0)+(c.kind==='evolution'?2:0)+(p.cards[id]>1?2:0)+(id===p.icon?-20:0);};
       return score(b)-score(a)||p.cards[b]-p.cards[a]||a.localeCompare(b);
     });
     if(!choices.length)break;const id=choices[0];if(--p.cards[id]===0)delete p.cards[id];
   }
   while(sum()<nonTarget){const c=basics.find(c=>(p.cards[c.id]||0)<4);if(c)p.cards[c.id]=(p.cards[c.id]||0)+1;else{const id=['chamado_criatura','i2','troca_estrategica','m3','antidoto'].find(id=>(p.cards[id]||0)<4);if(!id)break;p.cards[id]=(p.cards[id]||0)+1;}}
   // Allocate actual required colors, including channels and king abilities.
   const weights={};const weight=(el,n)=>{if(el!=='inc'&&CARDS['e_'+el]?.type==='energy')weights[el]=(weights[el]||0)+n;};
   for(const [id,n] of Object.entries(p.cards)){const c=CARDS[id];if(c.type!=='creature')continue;for(const m of c.moves)for(const el of m.cost)weight(el,n/Math.max(1,c.moves.length));if(channels[id])weight(channels[id],n);}
   if(['elf_king','vig_0','nagara'].includes(p.king))weight('arcana',12);
   if(['vig_20','sylvara'].includes(p.king))weight('floresta',12);
   if(p.king==='vig_19')weight('mares',12);
   if(p.king==='nimbelia')weight('terra',12);
   if(p.cards.vig_21)weight('chama',p.cards.vig_21*2);
   if(p.cards.vig_4)weight('arcana',p.cards.vig_4);
   if(p.king==='aureon')for(const el of crystalCost)weight(el,5);
   if(!Object.keys(weights).length)weight(p.king==='k1'?'terra':p.king==='caipora'?'mares':'arcana',1);
   const colors=Object.keys(weights).sort(),quota=target-sum();
   if(quota<colors.length*2)throw Error('Energias insuficientes: '+p.id);
   for(const el of colors)p.cards['e_'+el]=2;
   for(let left=quota-colors.length*2;left>0;left--){const el=colors.slice().sort((a,b)=>weights[b]/(p.cards['e_'+b]+1)-weights[a]/(p.cards['e_'+a]+1)||a.localeCompare(b))[0];p.cards['e_'+el]++;}
 }
 ENEMY_PROFILES.sort((a,b)=>a.rank-b.rank||a.faction.localeCompare(b.faction,'pt-BR')||a.enemy.localeCompare(b.enemy,'pt-BR'));
}
refreshEnemyDecks();

/* Master dragon deck — based on the player's reference list, reduced to 60. */
const prismMaster=enemyById('deus_dragoes');
prismMaster.cards={
 dragao_arcano:3,dragao_montanha:3,dragao_brasa:3,dragao_ventos:3,dragao_guardiao:3,dragao_prisma:3,dragao_renascido:3,
 chamado_criatura:3,chamado_dragoes:2,novo_horizonte:3,m3:2,redemoinho:2,i2:4,oferta_floral:1,ninho:2,
 e_ar:4,e_arcana:4,e_chama:4,e_mares:4,e_terra:4
};
prismMaster.strategy='Reúne dois ou três Dragões elementais, completa a Rajada Prismática com cinco elementos e, se necessário, expõe o Prismático para Herança Dracônica. O Renascido copia a Rajada de 15 de dano.';
prismMaster.icon='dragao_prisma';
prismMaster.dragonShowcase=true;

// Bot decisions only. Never bypass normal summon, retreat, destruction or energy rules.
function dragonCore(u){return u?.c.id==='dragao_prisma'||u?.c.id==='dragao_renascido';}
function dragonEnergyPriority(u,e){
 if(!u||!isDragon(u))return 0;
 const gain=Math.max(0,...u.c.moves.map(m=>energyMissing(u.en,m.cost,1)-energyMissing([...u.en,e],m.cost,1)));
 if(!gain)return 0;
 return dragonCore(u)?250+(u.c.id==='dragao_renascido'?30:0)+20*(5-energyMissing(u.en,u.c.moves[0].cost,1)):20;
}
function dragonDiscardValue(p,id){
 if(id==='dragao_renascido')return p.hand.filter(x=>x===id).length===1?100:35;
 if(id==='dragao_prisma')return p.hand.filter(x=>x===id).length===1&&!liveUnits(p).some(dragonCore)?90:25;
 if(CARDS[id].type==='energy')return p.hand.filter(x=>x===id).length===1?65:15;
 if(channels[id])return !liveUnits(p).some(u=>u.c.id===id)?40:10;
 return p.hand.filter(x=>x===id).length>1?0:5;
}
function dragonSearchValue(p,id){
 const units=liveUnits(p),hand=p.hand;
 if(id==='dragao_prisma')return !units.some(dragonCore)&&!hand.includes(id)?100:10;
 if(id==='dragao_renascido')return !hand.includes(id)&&!units.some(u=>u.c.id===id)?90:0;
 if(channels[id]){
   const distinct=!units.some(u=>u.c.id===id)&&!hand.includes(id);
   const core=units.find(dragonCore);
   return 25+(distinct?40:0)+(core&&dragonEnergyPriority(core,channels[id])?25:0)+(id==='dragao_montanha'?5:0);
 }
 return basicCreature(id)&&!CARDS[id].reactionOnly?5:0;
}
function dragonThreat(lane,u){
 const foe=get(G.p[0],lane);
 if(!foe||frozen(foe))return 0;
 return Math.max(0,...foe.c.moves.filter(m=>canPay(foe,m.cost)).map(m=>damagePreview(G.p[1],u,power(0,foe,m)).amount));
}
function dragonSummonSlot(p,id,slots){
 const c=CARDS[id],u={c,en:[],hp:c.hp,owner:1};
 const sacrifice=id==='dragao_prisma'&&p.hand.includes('dragao_renascido')&&G.p[0].hp>0;
 // Prefer exposed Prismático only when its death can trigger the replacement.
 const score=s=>{
   const threat=dragonThreat(s,u);
   if(id==='dragao_prisma')return sacrifice?(threat>=c.hp?100:0)-threat*.01: -threat*10+(get(G.p[0],s)?0:2);
   if(channels[id])return -threat*5+(get(G.p[0],s)?0:2);
   return 0;
 };
 return slots.slice().sort((x,y)=>score(y)-score(x))[0];
}
function dragonRetreatPlan(p){
 const enemy=G.p[0];
 // Do not sacrifice a creature if our current board already has a lethal attack.
 if(liveUnits(p).some(u=>aiAttack(u)?.score>=10000))return null;
 for(const from of crs(p)){
   const u=get(p,from);
   if(!dragonCore(u)||frozen(u))continue;
   const isPrism=u.c.id==='dragao_prisma',rebirth=isPrism&&p.hand.includes('dragao_renascido');
   const currentThreat=dragonThreat(from,u);
   const slots=SIDE.filter(s=>!raw(p,s));
   for(const to of slots){
     const check=moveCheck(p,from,to);if(!check.ok)continue;
     const cost=check.cost;
     const refs=u.en.map((e,k)=>({e,k,score:u.c.moves.some(m=>m.cost.includes(e))&&u.en.filter(x=>x===e).length===1?1:0})).sort((x,y)=>x.score-y.score);
     const idx=[];let paid=0;for(const x of refs){if(paid>=cost)break;idx.push(x.k);paid+=energyWeight(x.e,1);}
     if(paid<cost)continue;
     const remaining=u.en.filter((_,k)=>!idx.includes(k));
     const m=u.c.moves[0],ready=m&&energyMissing(remaining,m.cost,1)===0;
     const lethal=ready&&targets(1,u,to)[0]==='k'&&damagePreview(enemy,null,power(1,u,m)).amount>=enemy.hp;
     if(lethal)return {from,to,idx};
     if(rebirth&&currentThreat<u.hp&&dragonThreat(to,u)>=u.hp&&!aiAttack(u))return {from,to,idx};
     if(!rebirth&&currentThreat>=u.hp&&dragonThreat(to,u)<u.hp&&(!aiAttack(u)||ready))return {from,to,idx};
   }
 }
 return null;
}

/* Archetype-specific priorities; only normal legal actions are executed. */
const botPlans={
 k1:{name:'Alcateia · Instinto da Matilha',focus:'Reúne lobos, preserva o Lobo da Alcateia e usa Uivo do Alfa para multiplicar atacantes.',core:['c6','c7','c9'],support:['chamado_matilha','formacao','m1']},
 caipora:{name:'Selva · Reciclagem e ritual',focus:'Mantém Javalis para o ritual, busca Feras Mágicas e recicla recursos. Usa Boitatá ou Iara conforme o deck.',core:['javali','cuca','curupira','peixes','boto_cardume'],support:['manada','conhecimento_selva','cinzas']},
 sylvara:{name:'Bosque · Evolução',focus:'Convoca brotos, acelera Floresta, busca evoluções disponíveis e protege as criaturas que crescem.',core:['planta_broto','flor_renascer','raiz_prisao'],support:['fotossintese','evolucao_guiada','adubo','bosque_energizado']},
 nagara:{name:'Serpentes · Veneno',focus:'Prepara Ovos para Mamba, envenena aliados que aproveitam o efeito e protege a Mamba com Escamas.',core:['ovos','mamba','serpente_alquimista','serpente_venenosa'],support:['escamas','frasco','deserto','presa_toxica']},
 aureon:{name:'Dragões · Rajada e herança',focus:'Reúne dragões elementais, carrega o Prismático e prepara o Renascido para copiar a Rajada de 15.',core:['dragao_prisma','dragao_renascido',...Object.keys(channels)],support:['chamado_dragoes','chamado_criatura','ninho']},
 vig_0:{name:'Submundo · Convocação lunar',focus:'Busca criaturas do Submundo, descarta Arcana e convoca especialmente para alimentar Ossírio.',core:['vig_9','caveira_guerreira','caveirinho'],support:['chamado_criatura','novo_horizonte','i2']},
 vig_20:{name:'Flores · Jardim e cura',focus:'Enche o campo com Plantas Vivas, usa convocação extra e Jardim das Rosas, cura e transfere Energias.',core:['vig_5','vig_13','vig_12','vig_21'],support:['fotossintese','adubo','vig_17','vig_22']},
 elf_king:{name:'Elfos · Marcha de Silvavento',focus:'Aprendiz descarta duas Arcanas para convocar Lúmira. Mantém 1–2 suportes, energiza Patrulheiros e evolui Lúmira carregada para Vaelor. Recupera até 5 Energias na evolução e ataca duas vezes.',core:['elfo_aprendiz','vig_10','vig_23','vig_15'],support:['oferta_floral','novo_horizonte','evolucao_guiada','renascer_flora','m3']},
 vig_19:{name:'Mares · Mobilidade',focus:'Acelera Mares, prepara evolução dos Peixes e reposiciona atacantes com recuo gratuito para explorar colunas abertas.',core:['peixes','iara','boto_cardume','vig_7','mares_feiticeira'],support:['vig_6','isca_pesca','grande_riacho']},
 nimbelia:{name:'Nuvens · Pressão terrestre',focus:'Nira busca suporte, Nimbélia concede Voar e Vila das Dunas fortalece a pressão terrestre com Reprimenda da Capataz.',core:['nuvens_rato','nuvens_protetora','nuvens_escorpiao','nuvens_correio'],support:['nuvens_orbes','nuvens_vila','nuvens_reprimenda','nuvens_batedora','nuvens_condutor','chamado_criatura','i2','troca_estrategica']}
};
function vaelorRecovery(p){
 const list=expZone(p,'disc',c=>c.type==='energy');
 list.sort((a,b)=>Number(b.id==='e_arcana')-Number(a.id==='e_arcana'));
 return expGroup('Retorno Arcano · escolha até 5 Energias para a mão',list,0,Math.min(5,list.length));
}
const unitCount=(p,id)=>liveUnits(p).filter(u=>u.c.id===id).length;
function elfSummonValue(p,id){
 const lum=unitCount(p,'vig_10'),learn=unitCount(p,'elfo_aprendiz'),patrol=unitCount(p,'vig_23');
 const handEnergy=p.hand.filter(x=>x==='e_arcana').length;
 if(id==='elfo_aprendiz')return !learn&&handEnergy>=2?110:learn?25:70;
 if(id==='vig_10')return lum===0?100:lum===1&&patrol+learn>0?75:-90;
 if(id==='vig_23')return 85+(patrol===0?15:0);
 if(id==='vig_4')return lum&&p.disc.filter(x=>x==='e_arcana').length<3?55:12;
 if(id==='vig_14')return 45;
 return -20;
}
function elfEnergyValue(p,u,e){
 if(!u||!hasClass(u,'Elfo')||frozen(u))return 0;
 if(u.c.id==='vig_10'){
   if(e!=='arcana'||!p.hand.includes('vig_15')||u.en.filter(x=>x==='arcana').length>=5)return 0;
   return 32+u.en.filter(x=>x==='arcana').length*6;
 }
 const moves=u.c.moves||[];
 let best=0;
 for(const m of moves){
   const before=energyMissing(u.en,m.cost,1),after=energyMissing([...u.en,e],m.cost,1);
   if(after>=before)continue;
   best=Math.max(best,(after===0?120:48)+(u.c.id==='vig_23'?32:u.c.id==='vig_15'?40:0)+m.d*3);
 }
 return best;
}
function archetypeSummonValue(p,id){
 const c=CARDS[id],plan=botPlans[p.king],units=liveUnits(p);
 if(p.king==='elf_king')return elfSummonValue(p,id);
 let score=plan?.core.includes(id)?30:0;
 if(p.king==='k1'&&id==='c3'&&p.hand.includes('c6')&&!unitCount(p,'c6'))score+=65;
 if(p.king==='k1'&&id==='c7'&&!unitCount(p,id))score+=25;
 if(p.king==='caipora'&&id==='javali'&&p.hand.includes('chamado')&&p.hand.includes('boitata')&&p.hand.filter(x=>x===id).length<=3)return -100;
 if(p.king==='nagara'&&id==='ovos'&&p.hand.some(x=>CARDS[x].prev===id))score+=60;
 if(p.king==='nagara'&&id==='serpente_alquimista'&&!unitCount(p,id))score+=35;
 if(p.king==='vig_0'&&id==='vig_9')score+=35;
 if(p.king==='vig_19'&&id==='peixes'&&p.hand.includes('iara'))score+=45;
 if(p.king==='vig_19'&&id==='vig_7'&&units.length<3)score+=25;
 if(p.king==='vig_20'&&isLive(c))score+=25;
 if(p.king==='sylvara'&&c.plantGrowth)score+=25;
 if(p.king==='nimbelia'&&id==='nuvens_rato'&&p.hand.includes('nuvens_protetora'))score+=55;
 return score;
}
function archetypeSlot(p,id,slots){
 if(p===G.p[1])return botSafeSlot(p,id,slots);
 if(p.king==='aureon')return dragonSummonSlot(p,id,slots);
 const c=CARDS[id],unit={c,hp:c.hp,en:[],owner:1};
 const score=s=>{
   const foe=get(G.p[0],s),danger=dragonThreat(s,unit);
   if(id==='vig_10')return foe?-20-danger:40;
   if(id==='vig_7'&&p.king==='vig_19')return danger>=c.hp?45:foe?10:0;
   const support=['elfo_aprendiz','flor_renascer','ovos','serpente_alquimista','nuvens_rato'].includes(id);
   return (foe?0:30)-danger*(support?5:2)+(hasTitle(id,'Defensor')&&foe?15:0);
 };
 return slots.slice().sort((a,b)=>score(b)-score(a))[0];
}
function archetypeSearchValue(p,id){
 const c=CARDS[id];
 if(p.king==='elf_king'){
   if(id==='vig_15')return unitCount(p,'vig_10')&&!p.hand.includes(id)?130:10;
   return hasClass(c,'Elfo')?elfSummonValue(p,id)+(p.hand.includes(id)?-25:0):0;
 }
 if(c.prev)return unitCount(p,c.prev)?100: p.hand.includes(c.prev)?45:5;
 return archetypeSummonValue(p,id)+(p.hand.includes(id)?-20:0)+(basicCreature(c)?15:0);
}
function elfDiscardValue(p,id){
 if(id==='e_arcana')return p.hand.filter(x=>x===id).length>2&&unitCount(p,'vig_10')?8:55;
 if(id==='vig_15'&&unitCount(p,'vig_10')&&p.hand.filter(x=>x===id).length===1)return 120;
 if(id==='vig_10'||id==='vig_23'||id==='elfo_aprendiz')return p.hand.filter(x=>x===id).length>1?10:85;
 return p.hand.filter(x=>x===id).length>1?0:25;
}
function archetypeEnergyBonus(p,u,e){
 if(p.king==='elf_king')return elfEnergyValue(p,u,e);
 if(p.king==='aureon')return dragonEnergyPriority(u,e);
 if(p.king==='nagara'&&u.c.id==='ovos'&&p.hand.includes('mamba')&&e==='arcana'&&u.en.length<3)return 55;
 if(p.king==='sylvara'&&isLive(u)&&p.hand.some(id=>CARDS[id].prev===u.c.id)&&e==='floresta')return 35;
 if(p.king==='nimbelia'&&u.c.id==='nuvens_rato'&&p.hand.includes('nuvens_protetora')&&u.en.length<2&&e==='terra')return 25;
 return 0;
}
function tacticalFreeMove(p){
 if(p.king!=='vig_19'&&!liveUnits(p).some(u=>u.tool==='nuvens_condutor'))return null;
 let best=null;
 for(const from of crs(p)){
   const u=get(p,from);if(p.king!=='vig_19'&&u.tool!=='nuvens_condutor'||frozen(u)||!u.c.moves.some(m=>canPay(u,m.cost)))continue;
   for(const to of SIDE.filter(s=>!raw(p,s))){
     const legal=moveCheck(p,from,to);if(!legal.ok||legal.cost!==0)continue;
     const m=u.c.moves.filter(m=>canPay(u,m.cost)).sort((a,b)=>power(1,u,b)-power(1,u,a))[0];
     const hit=s=>{const t=targets(1,u,s)[0],v=t==='k'?null:get(G.p[0],t);return t==='k'?(power(1,u,m)>=G.p[0].hp?10000:power(1,u,m)*5):v?Math.min(v.hp,power(1,u,m))+(power(1,u,m)>=v.hp?20:0):0;};
     const gain=hit(to)-hit(from)+Math.max(0,dragonThreat(from,u)-dragonThreat(to,u));
     if(gain>4&&(!best||gain>best.gain))best={from,to,gain,idx:[]};
   }
 }
 return best;
}
// Keep the known encounter IDs and rank sizes. User list: 20 elves + 14 support + 16 Arcana (50).
const elfReference={elfo_aprendiz:4,vig_14:2,vig_4:2,vig_10:4,vig_23:4,vig_15:4,evolucao_guiada:1,novo_horizonte:4,m3:2,redemoinho:1,renascer_flora:1,m2:1,oferta_floral:4,e_arcana:16};
const elfLists={
 elfos_batedor:{elfo_aprendiz:4,vig_14:2,vig_4:2,vig_10:4,vig_23:4,vig_15:2,evolucao_guiada:1,novo_horizonte:3,m3:1,oferta_floral:2,renascer_flora:1,e_arcana:18},
 elite_elfos:{...elfReference,e_arcana:18},
 boss_elfos:{...elfReference,e_arcana:22}
};
for(const p of ENEMY_PROFILES){
 p.hp=CARDS[p.king].hp;
 p.plan=botPlans[p.king]?.name||p.faction;
 p.strategy=botPlans[p.king]?.focus||p.strategy;
 if(elfLists[p.id])p.cards={...elfLists[p.id]};
}
// Swap only surplus generic support/creatures for theme enablers, keeping totals unchanged.
function ensureBotCard(p,id,n,replaceIds){
 if(!CARDS[id]||CARDS[id].pendingEffect)return;
 while((p.cards[id]||0)<n){
  const donor=replaceIds.find(x=>x!==id&&(p.cards[x]||0)>1&&!Object.keys(p.cards).some(k=>CARDS[k]?.prev===x));
  if(!donor)break;
  p.cards[donor]--;p.cards[id]=(p.cards[id]||0)+1;
 }
}
for(const p of ENEMY_PROFILES){
 if(p.rank<2||p.king==='elf_king'||p.id==='deus_dragoes')continue;
 if(p.king==='k1')ensureBotCard(p,'chamado_matilha',2,['m2','i1','f1','a1']);
 if(p.king==='caipora')ensureBotCard(p,'conhecimento_selva',2,['redemoinho','vitoria_regia','m3','isca_pesca']);
 if(p.king==='sylvara')ensureBotCard(p,'fotossintese',2,['raiz_prisao','colheita_selva','flor_renascer']);
 if(p.king==='nagara')ensureBotCard(p,'escamas',2,['frasco','vampiricas','farejar_ferramentas']);
 if(p.king==='aureon')ensureBotCard(p,'i2',2,['dragao_bebe','troca_estrategica','ninho']);
 if(p.king==='vig_0')ensureBotCard(p,'chamado_criatura',2,['c4','frasco','i2']);
 if(p.king==='vig_20')ensureBotCard(p,'fotossintese',2,['vig_1','vig_8','vig_18']);
 if(p.king==='vig_19')ensureBotCard(p,'i2',2,['boto_cardume','vig_11','peixes']);
 if(p.king==='nimbelia'){
  const donors=['c2','troca_estrategica','i2','chamado_criatura','nuvens_raposa','nuvens_escorpiao','nuvens_correio'];
  for(const id of ['nuvens_vila','nuvens_reprimenda','nuvens_batedora'])ensureBotCard(p,id,2,donors);
  ensureBotCard(p,'nuvens_orbes',1,donors);
  ensureBotCard(p,'nuvens_condutor',1,donors);
 }
}


// Resource packages complement each king. Preserve rank size, Energy, and evolution chains.
const resourcePackages={
 k1:{m3:2,i2:3,redemoinho:1,nuvens_condutor:1},
 caipora:{conhecimento_selva:2,m3:2,i2:2,manada:2,redemoinho:1,cinzas:1},
 sylvara:{fotossintese:2,evolucao_guiada:2,adubo:1,renascer_flora:2,grimorio_vivo:1,m3:1},
 nagara:{evolucao_guiada:2,frasco:2,escamas:2,m3:2,i2:2,transfusao_toxica:1,farejar_ferramentas:1,vento_gelido:1},
 aureon:{nuvens_orbes:2,chamado_dragoes:2,m3:2,i2:2,redemoinho:1,ninho:1,reserva_energetica:1},
 vig_0:{m3:3,i2:2,evolucao_guiada:1,renascer_flora:1,grimorio_vivo:1,redemoinho:1},
 vig_20:{fotossintese:2,adubo:1,m3:2,renascer_flora:1,grimorio_vivo:1,evolucao_guiada:1},
 elf_king:{m3:2,evolucao_guiada:1,renascer_flora:1,oferta_floral:1,i2:2,redemoinho:1},
 vig_19:{vig_6:3,m3:2,i2:2,evolucao_guiada:1,redemoinho:1,renascer_flora:1,grande_riacho:1},
 nimbelia:{i2:2,m3:2,nuvens_vila:1,nuvens_reprimenda:1,nuvens_batedora:1,nuvens_condutor:1,evolucao_guiada:1}
};
const botResourceNotes={
 k1:'Uivo do Alfa já convoca do deck/descarte; Novo Horizonte, Recicladora e Drink mantêm a mão e os ataques.',
 caipora:'Conhecimento da Selva, renovação da mão e recuperação de Javalis/Energias sustentam as evoluções e rituais.',
 sylvara:'Busca evoluções, acelera Floresta, renova a mão e recupera Básicas e Itens.',
 nagara:'Renova a mão e recupera Arcana, preservando Veneno, Escamas e a evolução dos Ovos.',
 aureon:'Busca Dragões, acelera elementos distintos com Orbes, Forja e canais, recicla Energias e renova a mão.',
 vig_0:'Recupera Arcana gasta na Convocação Lunar, busca evoluções e renova a mão.',
 vig_20:'Recupera Plantas Vivas, acelera Energias e mantém a mão para sustentar o Jardim.',
 elf_king:'Recicla Arcana, busca Vaelor e renova a mão sem desperdiçar combinações prontas.',
 vig_19:'Bênção das Marés, Drink e Recicladora sustentam atacantes móveis e evoluções de Peixes.',
 nimbelia:'Mensageiro e Nira geram recursos; Vila e Reprimenda pressionam, Novo Horizonte reabastece a mão.'
};
function rebalanceBotResources(p){
 const cards=p.cards,target=[40,44,48,52,56,60][p.rank],core=new Set(botPlans[p.king]?.core||[]);
 const entries=()=>Object.entries(cards),total=()=>entries().reduce((n,[,q])=>n+q,0);
 const basic=id=>basicCreature(id)&&!CARDS[id].reactionOnly&&CARDS[id].moves.length>0;
 const basics=()=>entries().reduce((n,[id,q])=>n+(basic(id)?q:0),0);
 const energy=()=>entries().reduce((n,[id,q])=>n+(isBasicEnergy(id)?q:0),0);
 const floorEnergy=Math.max(16,Math.min(energy(),Math.round(target*.40))),locked={};
 if(p.king==='k1')for(const id of ['chamado_matilha','chamado_criatura','m1'])delete cards[id];
 const desired={novo_horizonte:4,...resourcePackages[p.king]};
 if(p.king==='caipora'){if(!cards.boitata)delete desired.cinzas;if(!cards.javali)delete desired.manada;}
 if(p.king==='nimbelia'){if(!cards.nuvens_protetora)delete desired.nuvens_batedora;if(cards.nuvens_orbes)desired.nuvens_orbes=1;}
 if(p.king==='k1'&&cards.c9)desired.c9=Math.min(4,cards.c9+1);
 if(p.rank<2)for(const id of Object.keys(desired))if(id!=='novo_horizonte')desired[id]=Math.min(desired[id],id==='i2'||id==='m3'?2:1);
 function minCopies(id){
   const c=CARDS[id],q=cards[id]||0;
   if(isBasicEnergy(id))return Math.min(q,2);
   if(c.type!=='creature')return id==='chamado'&&cards.boitata?Math.min(q,2):0;
   const chain=entries().filter(([x])=>CARDS[x]?.prev===id).reduce((n,[,v])=>Math.max(n,v),0);
   if(id==='javali'&&cards.boitata)return Math.min(q,4);
   if(id==='dragao_prisma'&&cards.dragao_renascido)return Math.min(q,2);
   if(id==='dragao_renascido'&&p.id==='deus_dragoes')return Math.min(q,3);
   return Math.max(1,Math.min(q,chain),core.has(id)?Math.min(q,2):0);
 }
 function donor(except){
   return entries().filter(([id,q])=>id!==except&&q>Math.max(locked[id]||0,minCopies(id))&&(!basic(id)||basics()>12)&&(!isBasicEnergy(id)||energy()>floorEnergy)).sort(([x,q],[y,r])=>{
     const score=(id,n)=>{const c=CARDS[id];return (isBasicEnergy(id)?-70:c.type!=='creature'?70:core.has(id)?0:30)+(desired[id]?-35:0)+(n>2?8:0)+(c.expansionKey!==CARDS[p.king].expansionKey?8:0)+(id===p.icon?-20:0);};
     return score(y,r)-score(x,q)||r-q||x.localeCompare(y);
   })[0]?.[0];
 }
 const dec=id=>{if(--cards[id]===0)delete cards[id];};
 // Two existing forest lists have fewer than 12 Basic attackers: repair before adding support.
 while(basics()<12){
   const c=Object.values(CARDS).filter(c=>basic(c.id)&&!c.pendingEffect&&(cards[c.id]||0)<4&&c.moves.every(m=>m.cost.every(e=>e==='inc'||cards['e_'+e]))).sort((x,y)=>Number(y.expansionKey===CARDS[p.king].expansionKey)-Number(x.expansionKey===CARDS[p.king].expansionKey)||Number(!!cards[y.id])-Number(!!cards[x.id])||x.moves[0].cost.length-y.moves[0].cost.length||x.id.localeCompare(y.id))[0];
   if(!c)throw Error('No legal Basic: '+p.id);
   if(total()>=target){const d=donor(c.id);if(!d)throw Error('No slot for Basic: '+p.id);dec(d);}
   cards[c.id]=(cards[c.id]||0)+1;
 }
 for(const [id,n] of Object.entries(desired)){
   if(!CARDS[id]||CARDS[id].pendingEffect)continue;
   while((cards[id]||0)<n){
     if(total()>=target){const d=donor(id);if(!d)break;dec(d);}
     cards[id]=(cards[id]||0)+1;
   }
   locked[id]=Math.min(cards[id]||0,n);
 }
 while(total()>target){const d=donor();if(!d)throw Error('Cannot preserve deck size: '+p.id);dec(d);}
 while(total()<target){const id=entries().filter(([id])=>isBasicEnergy(id)).sort((x,y)=>y[1]-x[1])[0]?.[0];if(!id)throw Error('No basic Energy: '+p.id);cards[id]++;}
 p.strategy+=' '+(botResourceNotes[p.king]||'');
}
for(const p of ENEMY_PROFILES)rebalanceBotResources(p);
configureSeaBots();
