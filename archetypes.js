// Card registration and shared effects for both human seats and AI.
const starter={c3:4,c5:4,c6:2,c8:2,c9:2,c2:2,c7:2,m1:2,i1:2,i2:2,a1:2,f1:2,e_inc:8,e_terra:4};
const crowns={howl:'k1',wild:'caipora',flora:'sylvara',serpentes:'nagara',dragoes:'aureon'};
const channels={dragao_brasa:'chama',dragao_ventos:'ar',dragao_guardiao:'mares',dragao_montanha:'terra',dragao_arcano:'arcana'};
const activePowers=[...Object.keys(channels),'serpente_venenosa','serpente_alquimista'];
const crystalCost=['chama','arcana','mares','terra','ar'];
const isLive=c=>hasClass(c,'Planta Viva');
const isSnake=c=>hasClass(c,'Serpente');
const isDragon=c=>hasClass(c,'Dragão');
function addCards(){
 const c=CARDS;
 c.k1.name='Rei Lobisomem';
 c.caipora.d='Guardiã da Floresta • Uma vez por rodada, busque uma Básica com exatamente Fera e Mágica no deck e adicione à mão.';
 c.c6.ab.d='Outras Feras Básicas ganham +2 de dano por outra Fera Básica aliada, inclusive repetidas. Não acumula.';
 c.c7.ab={n:'Liderança Ancestral',d:'Mantém Instinto da Matilha. Outras Feras aliadas ganham +1 de vida máxima.'};
 c.c1.ab={n:'Rastro Lunar',d:'Ao entrar em campo, procure uma Armadilha no deck e adicione à mão. Embaralhe.'};
 expCard('chamado_matilha','Chamado da Matilha','spell','Busque até 2 Feras Básicas de nomes diferentes no deck. Embaralhe.');
 expCard('formacao','Formação Defensiva','trap','Quando uma Fera sua for atacada, reduza o dano em 1 por outra Fera aliada, até 4.',{anyTrap:true});
 expCard('manada','Manada Selvagem','item','Recupere até 2 Javalis do descarte para a mão.');
 expCard('conhecimento_selva','Conhecimento da Selva','spell','Compre 2 cartas ou 3 se controlar uma criatura com exatamente Fera e Mágica.');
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
 c.serpente_venenosa.ab={act:1,n:'Presas Tóxicas',d:'Uma vez por rodada, promova uma criatura do seu Banco, trocando com a Ativa. A promovida fica Envenenada.'};
 c.serpente_alquimista.ab.d='Uma vez por rodada, anexe uma Energia do deck a uma Serpente aliada. Embaralhe.';
 const snake={classifications:['Serpente','Fera']};
 expCr('ovos','Ovos de Serpente','arcana',3,0,[M('Rachadura',1,'arcana')],{classifications:['Serpente']});
 expCr('mamba','Mamba Negra','arcana',12,2,[M('Mordida Letal',5,'arcana,arcana,arcana')],{...snake,prev:'ovos',ab:{n:'Potência Tóxica',d:'Enquanto estiver Envenenada, Mordida Letal causa +6 de dano.'}});
 expCr('coral','Serpente Coral','arcana',7,1,[M('Mordida Dupla',3,'arcana,arcana')],{...snake,ab:{n:'Veneno Compartilhado',d:'Ao ser Envenenada, pode envenenar a Ativa adversária.'}});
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
 expCr('dragao_montanha','Dragão das Montanhas','terra',9,3,[M('Impacto Rochoso',5,'terra,terra,inc')],{classifications:['Dragão'],titles:['Defensor']});
 expCr('dragao_arcano','Dragão Arcano','arcana',5,1,[M('Pulso Arcano',3,'arcana,arcana')],{classifications:['Dragão','Mágica']});
 for(const [j,[id,el]] of Object.entries(channels).entries()){
   c[id].ab={act:1,n:['Absorção de Chamas','Corrente Ascendente','Maré Celestial','Núcleo Terrestre','Canalização Arcana'][j],d:'Uma vez por rodada, anexe uma Energia '+ENN[el]+' do deck a um Dragão no seu Banco. Embaralhe.'};
 }
 for(const id of ['dragao_bebe',...Object.keys(channels)])delete c[id].dragonBoost;
 expCard('ninho','Ninho Dracônico','scenario','Uma vez por rodada, ao perder um Dragão em combate, recupere uma Energia Básica dele para a mão.');
 expCard('chamado_dragoes','Chamado dos Dragões','spell','Busque até 2 Dragões Básicos de elementos diferentes no deck. Embaralhe.');
 PACKS.howl.name='Pacote da Lua Cheia';
 for(const [key,groups] of Object.entries({
   howl:[[],['chamado_matilha','formacao']],wild:[['manada'],['conhecimento_selva','cinzas']],
   flora:[['adubo'],['fotossintese','flor_renascer']],serpentes:[['frasco','ovos'],['coral','vampiricas','escamas'],['deserto','mamba']],
   dragoes:[[],['dragao_arcano','dragao_montanha','chamado_dragoes'],['ninho']]
 })){
   groups.forEach((ids,n)=>PACKS[key].tiers[n].push(...ids));
   PACKS[key].tiers[2].push(crowns[key]);
 }
}
addCards();
function liveUnits(p){return crs(p).map(s=>get(p,s))}
function syncLife(){
 for(const p of G.p){
   const units=liveUnits(p);
   for(const u of units){
     const extra=units.filter(x=>x!==u&&!frozen(x)&&((x.c.id==='c7'&&hasClass(u,'Fera'))||(x.c.id==='dragao_bebe'&&u.c.id==='dragao_renascido'))).length;
     const old=u.lifeAura||0;
     u.lifeAura=extra;
     u.hp=Math.min(u.c.hp+extra,u.hp+Math.max(0,extra-old));
   }
 }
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
   targets.sort((a,b)=>Number(b.id==='mamba')-Number(a.id==='mamba'));
   pick=expAuto(groups);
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
function channel(i,s,pick){
 const p=G.p[i],u=get(p,s),id=u.c.id,el=channels[id],swap=id==='serpente_venenosa';
 if(u.expRound===roundNo()||G.followUp)return no('Habilidade indisponível.');
 const targets=expUnits(p,x=>swap?x!==p.act:el?x!==p.act&&isDragon(x):isSnake(x));
 const groups=[expGroup(swap?'Promover e envenenar':'Receber energia',targets)];
 if(!swap)groups[0].fieldEnergy=true;
 if(!swap)groups.push(expGroup('Escolha uma energia',expZone(p,'deck',c=>c.type==='energy'&&(!el||c.e===el))));
 if(groups.some(g=>!g.list.length))return no('Sem alvos ou energias disponíveis.');
 if(!i&&pick===undefined)return {multi:{title:u.c.ab.n,groups}};
 if(i&&swap&&!targets.some(x=>x.id==='mamba'))return no('Aguarde a Mamba.');
 targets.sort((a,b)=>['mamba','dragao_prisma','dragao_renascido'].includes(b.id)-['mamba','dragao_prisma','dragao_renascido'].includes(a.id));
 const picks=pick??expAuto(groups);
 if(!expChoicesValid(groups,picks))return no('Escolha inválida.');
 const to=picks[0][0],v=get(p,to);
 u.expRound=roundNo();
 if(swap){put(p,to,p.act);put(p,'a',v);applyCondition(v,'poison');sfx('move')}
 else{v.en.push(CARDS[p.deck.splice(picks[1][0],1)[0]].e);shuf(p.deck);sfx('energy')}
 return ok;
}
const copyLimit=id=>CARDS[id].type==='king'?1:4;
const exchange=id=>copyLimit(id)===1?50:5;
function packDraw(key,run=null){
 const ids=rollPack(key),king=crowns[key];
 if(!run&&!D.col[king]){
   const counts=D.kingPacks??={};counts[key]=(counts[key]||0)+1;
   if(counts[key]>=PACKS[key].guarantee&&!ids.includes(king))ids[2]=king;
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
   const n=i&&!window.referee?list[0].ref:await onlineChoice(i,()=>optionalSelvaChoice('Herança Dracônica · Energia '+(j+1)+'/2',list));
   if(G!==match||G.over||!list.some(x=>x.ref===n))break;
   const e=CARDS[p.disc.splice(n,1)[0]].e;taken.add(e);u.en.push(e);
 }
}

function enemyMatches(p,key){return key==='Todos'||(key==='Boss'?p.role==='Boss':p.difficulty===key)}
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
  ['boss_serpentes','Krait','Ninho da Mamba','serpentes',4,{escamas:4,deserto:3}],
  ['boss_dragoes','Ígneo','Círculo dos Cinco','dragoes',4,{dragao_brasa:4,dragao_montanha:4}],
  ['master_lua','Selene','Eclipse Total','lua',5,{a1:4,formacao:3}],
  ['master_selva','Tupã','Chama Ancestral','selva',5,{chamado:4,boitata:3,manada:4}],
  ['master_flora','Gaia','Colossos Eternos','flora',5,{planta_colosso:4,planta_ancia:4,fotossintese:4}],
  ['master_presas','Sibilo','Veneno Carmesim','serpentes',5,{vampiricas:4,presa_toxica:4,transfusao_toxica:4}],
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
const storyRules=['+2 de dano se houver 3 ou mais cartas no seu descarte.','+2 de dano se tiver outro Batedor do Vento em campo.','+2 de dano se tiver outra Planta Viva em campo.','+2 de dano se tiver mais cartas na mão que o rival.','+2 de dano se estiver ferido.','+2 de dano se tiver um Local em campo.'];
const storySet=[
[0,'Bruxa da Lua Rubra','chama','Mágica','Labareda',6,2],
[1,'Corrida das Fadas','spell'],
[2,'Druida da Clareira','floresta','Mágica','Cipó',5,1],
[2,'Solária, Dríade do Sol','floresta','Planta Viva','Raio solar',7,2],
[1,'Kael do Entardecer','ar','Guerreiro','Flecha',5,1],
[2,'Vinhara, Jardineira','floresta','Planta Viva','Sementes',5,1],
[3,'Audiência no Mercado','spell'],
[3,'Espírito da Vitória-Régia','mares','Planta Viva|Mágica','Luar',6,2],
[5,'Feira das Árvores','scenario'],
[0,'Ossírio, Voz dos Mortos','arcana','Mágica','Eco fúnebre',7,2],
[0,'Portadora do Cristal','arcana','Dragão|Pessoa Animal','Refração',5,1],
[3,'Nadir, Guarda do Porto','mares','Guerreiro','Arpão',6,2],
[5,'Anciã do Bosque','floresta','Mágica','Raízes',6,2],
[4,'Sentinela Lebre','terra','Fera|Pessoa Animal|Guerreiro','Investida',6,1],
[4,'Espinho, Guarda Élfico','floresta','Guerreiro','Lança verde',7,2],
[0,'Vigia da Ruína Lunar','arcana','Guerreiro','Corte lunar',6,2],
[2,'Tulipa, Ninfa do Vale','floresta','Planta Viva','Pólen',6,2],
[4,'Portão das Flores','scenario'],
[4,'Íris e sua Guarda','floresta','Guerreiro|Mágica','Escolta',8,2],
[3,'Maressa das Marés','mares','Mágica','Ressaca',7,2],
[5,'Bromélia das Rosas','floresta','Planta Viva','Espinhos',7,2],
[5,'Morghélia dos Esporos','chama','Planta Viva|Mágica','Esporos',6,2],
[1,'Refúgio Botânico','scenario'],
[1,'Patrulha de Silvavento','ar','Guerreiro','Rajada',6,2]
];
storySet.forEach(([family,name,el,classes,attack,hp,d],i)=>{
 const id='vig_'+i,opts={family,storyArt:i,expansion:storyFamilies[family],rar:hp>=7?'ultra raro':d===1?'comum':'raro'};
 if(el==='scenario')expCard(id,name,el,'Suas criaturas de '+opts.expansion+' causam +1 de dano.',opts);
 else if(el==='spell')expCard(id,name,el,'Busque uma criatura de '+opts.expansion+' no deck e adicione à mão. Embaralhe.',opts);
 else expCr(id,name,el,hp,hp>=7?2:1,[M(attack,d,d===1?'inc':el+',inc')],{...opts,classifications:classes.split('|'),ab:{n:opts.expansion,d:storyRules[family]}});
});
function storyPower(i,a,others){
 const f=a.c.family;if(f==null)return 0;
 const p=G.p[i],local=G.scen?.o===i;
 const active=[p.disc.length>=3,others.some(x=>x.c.family===1),others.some(x=>hasClass(x,'Planta Viva')),p.hand.length>G.p[1-i].hand.length,a.hp<a.c.hp+(a.lifeAura||0),local][f];
 return (active?2:0)+(local&&CARDS[G.scen.id]?.family===f?1:0);
}
