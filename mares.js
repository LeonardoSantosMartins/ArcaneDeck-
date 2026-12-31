// Corte das Marés. Registrar antes da montagem dos pacotes.
const COASTAL_AMBUSH_DAMAGE=5;
const seaArtFocus={"sereia_profundezas":38,"pescador_costa":36,"marinheira_real":65,"lombre":46,"hrim":52,"jovem_hrim":25,"historiadora_costeira":54,"ferreiro_caranguejo":60,"devota_oceano":40,"coracao_mar":51,"arauto_diluvio":45,"reino_mares":50,"canhao_mar":48,"povo_costeiro":64,"tartaruga_peregrina":40};
function registerSeaCards(){
 const opts=(rar,extra={})=>({rar,expansionKey:'mares',expansion:royalExpansions.mares.name,...extra});
 const active=(n,d)=>({n,d,act:1});
 const unit=(id,name,hp,ret,atk,cost,rar,cls,ab,move='Ataque')=>{
  expCr(id,name,'mares',hp,ret,[M(move,atk,cost)],opts(rar,{classifications:Array.isArray(cls)?cls:[cls],seaActive:!!ab?.act,...(ab?{ab}:{})}));
 };
 // Ficha acessível pelo ID para renderização e sincronização, fora dos catálogos.
 expCr('tempestade','Tempestade','inc',1,0,[{n:'Ventos Violentos',d:1,cost:[]}],{classifications:[],token:true,seaPlaceholder:false,customArt:'./ilustracoes/Tempestade.png',customArtReady:true});
 Object.defineProperty(CARDS,'tempestade',{enumerable:false});
 const king=CARDS.vig_19;
 king.el='mares';king.kingSkill='Domínio das Correntes';
 king.royalSkills=[{n:king.kingSkill,d:'Uma vez por turno, mova uma criatura para outra coluna do mesmo lado. Troque as criaturas se o destino estiver ocupado.'},{n:'Soberania dos Mares',d:'Com Reino dos Mares em campo, todas as criaturas Mares têm recuo zero.'}];
 king.d=king.royalSkills.map(a=>a.n+' • '+a.d).join('\n');
 Object.assign(CARDS.vig_11,opts('raro',{name:'Nadir, Guarda do Porto',ab:{n:'Patrulha Incansável',d:'+1 de ataque por nome diferente de criatura Mares no seu descarte.'}}));
 Object.assign(CARDS.liria,opts('super raro',{ab:{n:'Vazante do Lodo',d:'Ao ser convocada especialmente do deck, descarte todas as Energias das criaturas Mares dos dois lados. Cause 1 de dano ao Rei adversário por Energia descartada.'}}));
 Object.assign(CARDS.mares_feiticeira,opts('ultra raro',{kind:'ritual',basic:0,hp:9,ret:2,moves:[{n:'Fúria do Oceano',d:4,cost:[]}],ab:{n:'Fúria do Oceano',d:'Somente pelo ritual Coração do Mar. Ataque até 5 criaturas adversárias. Descarte 2 Energias Mares do deck por alvo.'}}));
 Object.assign(CARDS.hrim,opts('ultra raro',{kind:'evolution',basic:0,prev:'jovem_hrim',classifications:['Guerreiro','Elemental Água'],ab:{n:'Maldição do Dilúvio',d:'Todas as criaturas Mares em campo recebem −2 de ataque e de vida.'},extraAbilities:[{n:'Poder das Runas',d:'+1 de ataque e de vida por carta Mares no seu campo.'}]}));
 unit('jovem_hrim','Jovem Hrim',5,1,1,'mares','comum','Elemental Água',null,'Punho Rúnico');
 CARDS.jovem_hrim.d='Uma criatura que ainda não despertou todo o seu poder rúnico.';
 unit('lombre','Lombre, o Guarda',7,2,2,'mares,inc','super raro',['Pessoa Animal','Guerreiro'],{n:'Autoridade Real',d:'Com Reino dos Mares em campo, desative os títulos das criaturas adversárias.'});
 CARDS.lombre.titles=['Defensor'];
 unit('pescador_costa','Pescador da Costa',5,1,2,'mares,inc','raro','Guerreiro',active('Pesca Diária','Uma vez por rodada, descarte uma carta da mão para anexar uma Energia Mares do seu deck a qualquer criatura Mares Básica em campo. Embaralhe o deck. Não conta no limite de anexação.'));
 unit('devota_oceano','Devota do Oceano',4,1,1,'mares','raro','Pessoa Animal',active('Devoção Sagrada','Uma vez por turno, busque Coração do Mar no deck e adicione à mão.'));
 unit('ferreiro_caranguejo','Ferreiro Caranguejo',6,2,2,'mares,inc','raro','Pessoa Animal',active('Forja Costeira','Uma vez por turno, descarte uma Energia da mão ou do campo. Busque uma Ferramenta no deck e adicione à mão.'));
 unit('tartaruga_peregrina','Tartaruga Peregrina',8,3,3,'mares,inc,inc','comum','Pessoa Animal',null,'Casco Errante');
 unit('marinheira_real','Marinheira Real',5,1,2,'mares','comum','Guerreiro',null,'Sabre Real');
 unit('arauto_diluvio','Arauto do Dilúvio',5,1,2,'mares,inc','raro','Elemental Água',active('Profecia do Dilúvio','Uma vez por turno, busque uma criatura com Hrim no nome no deck e adicione à mão.'));
 unit('sereia_profundezas','Sereia das Profundezas',6,2,3,'mares,mares','super raro','Pessoa Animal',{n:'Cântico Abissal',d:'Todas as criaturas que não sejam Mares recebem −1 de vida.'});
 unit('historiadora_costeira','Historiadora Costeira',5,1,1,'inc','raro',['Guerreiro','Mágica'],active('Conhecimento Ancestral','Uma vez por turno, descarte uma Energia Mares da mão ou do campo. Busque uma Magia Ritual no deck e adicione à mão.'));
 const support=(id,name,type,d,rar,extra)=>expCard(id,name,type,d,opts(rar,{seaPlaceholder:type==='trap',...extra}));
 support('caranguejo_praia','Caranguejo na Praia','trap','Emboscada Costeira • Quando o adversário convocar uma criatura, cause '+COASTAL_AMBUSH_DAMAGE+' de dano a ela.','raro',{el:'mares',seaTrigger:'summon',seaPlaceholder:false,flavor:'Um simples passeio pela praia pode terminar com uma dolorosa surpresa.'});
 support('tempestade_mar','Tempestade no Mar','trap','Quando uma criatura adversária for colocar uma carta do deck em uma coluna livre, cancele o efeito e convoque ali a ficha Tempestade (Incolor, 1 HP, recuo 0, Ventos Violentos: 1 de dano sem Energias).','super raro',{el:'mares',seaTrigger:'deck',seaPlaceholder:false,flavor:'Nem mesmo os navegadores mais experientes conseguem desafiar a fúria do oceano.'});
 support('coracao_mar','Coração do Mar','spell','Devolva 5 Energias Mares anexadas às suas criaturas ao deck. Convoque Nerissa do deck, mão ou descarte.','super raro',{ritualTarget:'mares_feiticeira'});
 support('povo_costeiro','Povo Costeiro','item','Busque até 2 Magias, Itens ou Ferramentas que mencionem Mares no nome ou efeito e adicione à mão. Embaralhe o deck.','raro');
 support('reino_mares','Reino dos Mares','scenario','Todas as criaturas com o título Defensor recebem +5 de vida.','super raro',{el:'mares'});
 support('canhao_mar','Canhão do Mar','tool','Equipe em uma criatura Mares. Ela causa +5 de dano ao atacar e perde sua próxima oportunidade de ataque.','super raro',{tgt:1});
}
// Consumir somente a primeira armadilha compatível, em ordem de coluna.
function triggerSeaTrap(i,event,hitSlot=null){
 const side=1-i,p=G.p[side],slot=SIDE.find(s=>CARDS[raw(p,s)?.trap]?.seaTrigger===event);
 if(!slot||G.over)return false;
 const id=raw(p,slot).trap;
 const finish=raw(p,slot).finish,target=hitSlot&&get(G.p[i],hitSlot);put(p,slot,null);discardUsedCard(side,id,finish,slot,target?0:160,target?{slot:hitSlot,id:target.c.id}:null);
 ANIMQ.push({t:'trigger',pi:side,s:slot,id});sfx('trap');
 log('Armadilha • '+CARDS[id].name,side);
 return true;
}
function seaSummoned(i,slot,evolution=false){
 const u=get(G.p[i],slot);
 if(!u)return;
 if(triggerSeaTrap(i,'summon',slot)){
  syncLife();
  if(get(G.p[i],slot)===u)dmg(i,slot,COASTAL_AMBUSH_DAMAGE,1-i);
 }
 if(!evolution&&!G.over&&G.scen?.id==='nuvens_vila')dunesSummoned(i);
}
// Apenas efeitos de criaturas com destino de campo definido. A carta original permanece no deck.
function stormInstead(i,slot){
 if(!SIDE.includes(slot)||raw(G.p[i],slot)||!triggerSeaTrap(i,'deck'))return false;
 const u=mkCr(CARDS.tempestade,i);
 put(G.p[i],slot,u);NEW.add(u.uid);
 ANIMQ.push({t:'play',pi:i,s:slot,id:'tempestade',type:'creature'});
 log('Tempestade no Mar • Efeito cancelado. Tempestade ocupa a coluna '+(+slot[1]+1)+'.',1-i);
 seaSummoned(i,slot);syncLife();return true;
}
function seaTitlesOff(u){
 if(!u?.c||!G?.p||G.scen?.id!=='reino_mares')return false;
 const side=G.p.findIndex(p=>liveUnits(p).includes(u));
 return side>=0&&liveUnits(G.p[1-side]).some(x=>x.c.id==='lombre'&&!frozen(x));
}
function seaStats(p,u){
 const all=G.p.flatMap(liveUnits),count=id=>all.filter(x=>x.c.id===id&&!frozen(x)).length;
 let bonus=0;
 if(u.c.el==='mares'){
  bonus=-2*count('hrim');
  if(u.c.id==='hrim'&&!frozen(u)){
   if(CARDS[p.king]?.el==='mares')bonus++;
   bonus+=liveUnits(p).reduce((n,x)=>n+Number(x.c.el==='mares')+x.en.filter(e=>e==='mares').length+Number(CARDS[x.tool]?.el==='mares'),0);
   if(G.scen?.o===G.p.indexOf(p)&&CARDS[G.scen.id]?.el==='mares')bonus++;
  }
 }
 return {attack:bonus,life:bonus+(G.scen?.id==='reino_mares'&&hasTitle(u,'Defensor')?5:0)-(u.c.el==='mares'?0:count('sereia_profundezas'))};
}
function seaPower(p,u){
 let n=seaStats(p,u).attack;
 if(u.tool==='canhao_mar'&&u.c.el==='mares')n+=5;
 if(u.c.id==='vig_11'&&!frozen(u))n+=new Set(p.disc.map(id=>CARDS[id]).filter(c=>c?.type==='creature'&&c.el==='mares').map(c=>c.name)).size;
 return n;
}
function seaEntry(i,u,fromDeck){
 if(!fromDeck||u.c.id!=='liria')return;
 let total=0;
 for(const p of G.p)for(const x of liveUnits(p))if(x.c.el==='mares'){
  total+=x.en.length;p.disc.push(...x.en.splice(0).map(e=>'e_'+e));
 }
 if(total){log('Vazante do Lodo • '+total+' Energias descartadas.',i);dmg(1-i,'k',total,i);}
}
function seaCosts(p,onlyWater,allowHand){
 const out=allowHand?expZone(p,'hand',c=>c.type==='energy'&&(!onlyWater||c.id==='e_mares')).map(x=>({...x,ref:'hand:'+x.ref,tag:'Da mão'})):[];
 for(const slot of crs(p)){
  const u=get(p,slot);
  u.en.forEach((e,n)=>{if(!onlyWater||e==='mares')out.push({id:'e_'+e,ref:slot+':'+n,tag:u.c.name+' · coluna '+(+slot[1]+1)+' · '+(n+1)});});
 }
 return out;
}
function paySea(p,refs,dest){
 for(const ref of refs.slice().sort((a,b)=>Number(b.split(':')[1])-Number(a.split(':')[1]))){
  const [s,k]=ref.split(':');
  p[dest].push(s==='hand'?p.hand.splice(+k,1)[0]:'e_'+get(p,s).en.splice(+k,1)[0]);
 }
}
function seaRitual(i){
 const p=G.p[i],id='mares_feiticeira',slots=SIDE.filter(s=>!raw(p,s));
 const sources=['hand','deck','disc'].flatMap(z=>expZone(p,z,c=>c.id===id).map(x=>({...x,ref:z+':'+x.ref,deckSearch:true})));
 const groups=[expGroup('Devolva 5 Energias Mares ao deck',seaCosts(p,true,false),5,5),expGroup('Convoque Nerissa',sources),{...expGroup('Escolha a coluna',slots.map(ref=>({ref,id}))),summonSlot:true}];
 return {groups,run:([cost,[ref],[slot]])=>{
  const [zone,index]=ref.split(':'),copy=takeBattleCopy(p,p[zone],Number(index));paySea(p,cost,'deck');shuf(p.deck);
  const u=mkCr(CARDS[id],i);u.finish=copy.finish;put(p,slot,u);NEW.add(u.uid);
  ANIMQ.push({t:'play',pi:i,s:slot,id,type:'creature',materials:cost.map(()=>'e_mares')});
  log('Coração do Mar • Nerissa foi convocada.',i);seaSummoned(i,slot);
 }};
}
function dailyFishingTargets(i){
 const eligible=u=>u.c.el==='mares'&&basicCreature(u);
 return [i,1-i].flatMap(side=>expUnits(G.p[side],eligible,i).map(x=>({...x,ref:side===i?x.ref:'op:'+x.ref,tag:(side===i?'Aliada · ':'Rival · ')+x.tag})));
}
function seaAbility(i,u,pick){
 const p=G.p[i],id=u.c.id,fish=id==='pescador_costa',forge=id==='ferreiro_caranguejo',history=id==='historiadora_costeira';
 if(fish&&u.fished===roundNo())return no('Pesca Diária já usada nesta rodada.');
 const match={devota_oceano:c=>c.id==='coracao_mar',arauto_diluvio:c=>c.type==='creature'&&/hrim/i.test(c.name),ferreiro_caranguejo:c=>c.type==='tool',historiadora_costeira:c=>c.type==='spell'&&!!c.ritualTarget};
 const groups=[];
 if(fish){
  if(!p.deck.includes('e_mares'))return no('Sem Energia Mares no deck.');
  groups.push(expGroup('Descarte uma carta da mão',expZone(p,'hand')));
  groups.push(expGroup('Escolha uma criatura Mares Básica em campo',dailyFishingTargets(i)));
 }else{
  if(forge||history)groups.push(expGroup('Descarte uma Energia'+(history?' Mares':''),seaCosts(p,history,true)));
  groups.push(expGroup('Escolha uma carta do deck',expZone(p,'deck',match[id])));
 }
 if(groups.some(g=>!g.list.length))return no('Sem custo ou alvo disponível.');
 if(i===0&&pick===undefined)return {multi:{title:u.c.ab.n,groups}};
 if(i===1&&pick===undefined&&!window.referee){
  if(fish){
   const discard=aiDiscard(p);
   const allies=groups[1].list.filter(x=>!x.ref.startsWith('op:'));
   if(!allies.length||botDiscardValue(p,p.hand[discard])>=90)return no('Sem descarte seguro.');
   const gain=x=>botEnergyGain(p,get(p,x.ref),'mares');
   allies.sort((a,b)=>gain(b)-gain(a));
   pick=[[discard],[allies[0].ref]];
  }else if(id==='arauto_diluvio')pick=[[botSearchPick(p,groups[0].list)]];
 }
 const chosen=pick??expAuto(groups);
 if(!expChoicesValid(groups,chosen))return no('Escolha inválida.');
 if(fish){
  const ref=chosen[1][0],enemy=ref.startsWith('op:'),slot=enemy?ref.slice(3):ref,target=get(G.p[enemy?1-i:i],slot);
  if(!target||target.c.el!=='mares'||!basicCreature(target))return no('Escolha uma criatura Mares Básica.');
  expTake(p,'hand',chosen[0],'disc');
  takeBattleCopy(p,p.deck,p.deck.indexOf('e_mares'));
  shuf(p.deck);target.en.push('mares');u.fished=roundNo();
  log('Pesca Diária • '+target.c.name+' recebe uma Energia Mares do deck.',i);
 }else{
  if(forge||history)paySea(p,chosen[0],'disc');
  expTake(p,'deck',chosen.at(-1),'hand',true);
 }
 u.ab=true;log(u.c.ab.n+' • '+u.c.name,i);return ok;
}

function seaKingMove(i,pick){
 const p=G.p[i],foe=G.p[1-i];
 const options=(side,enemy)=>SIDE.filter(s=>!raw(side,s)||get(side,s)).map(s=>{
  const info=get(side,s)?fieldChoice(side,s,i):{id:'reino_mares',tag:'Coluna '+(+s[1]+1)+' · livre'};
  return {...info,ref:enemy?'op:'+s:s,tag:(enemy?'Rival · ':'Aliada · ')+info.tag};
 });
 const slots=[...options(p,false),...options(foe,true)];
 const groups=[expGroup('Escolha a criatura',slots.filter(x=>x.id!=='reino_mares')),{...expGroup('Destino no mesmo lado do campo',slots),seaDestination:true}];
 if(!groups[0].list.length)return no('Nenhuma criatura em campo.');
 if(i===0&&pick===undefined)return {multi:{title:'Domínio das Correntes',groups}};
 if(!expChoicesValid(groups,pick))return no('Escolha duas posições válidas.');
 const [[a],[b]]=pick,enemy=a.startsWith('op:');
 if(a===b||enemy!==b.startsWith('op:'))return no('Escolha outra coluna do mesmo lado.');
 const side=enemy?foe:p,from=a.slice(-2),to=b.slice(-2),u=get(side,from),other=get(side,to);
 put(side,from,other);put(side,to,u);p.alfa=true;sfx('move');
 log('Domínio das Correntes • Colunas '+(+from[1]+1)+' e '+(+to[1]+1)+'.',i);return ok;
}
function seaTargets(i){
 const p=G.p[i],opp=G.p[1-i],list=expUnits(opp,u=>!isSubmerged(1-i,u),i);
 const max=Math.min(5,list.length,Math.floor(p.deck.filter(id=>id==='e_mares').length/2));
 return expGroup('Escolha até '+max+' alvos · 2 Energias Mares do deck por alvo',list,1,max);
}
async function seaStrike(i){
 const match=G,g=seaTargets(i);
 if(!g.max){log('Fúria do Oceano • Sem alvo ou Energia Mares suficiente no deck.',i);return [];}
 const refs=i===1&&!window.referee?g.list.slice().sort((x,y)=>get(G.p[1-i],x.ref).hp-get(G.p[1-i],y.ref).hp).slice(0,g.max).map(x=>x.ref):
 await onlineChoice(i,()=>new Promise(resolve=>expansionChoice({title:'Fúria do Oceano',groups:[g]},p=>resolve(p[0]),()=>resolve([]))));
 if(G!==match||G.over||!expChoicesValid([seaTargets(i)],[refs]))return [];
 const p=G.p[i];
 expTake(p,'deck',expZone(p,'deck',c=>c.id==='e_mares').slice(0,refs.length*2).map(x=>x.ref),'disc');
 log('Fúria do Oceano • '+refs.length*2+' Energias Mares descartadas.',i);
 return refs;
}
