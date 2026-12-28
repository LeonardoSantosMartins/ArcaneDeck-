// Execute depois do cadastro das cartas e do ajuste geral dos decks inimigos.
function configureSeaBots(){
 const plan=botPlans.vig_19;
 plan.focus='Posiciona a guarda com Maressa, equipa o Canhão e prepara o ritual de Nerissa.';
 plan.core=['vig_11','lombre','jovem_hrim','hrim','pescador_costa','mares_feiticeira'];
 plan.support=['coracao_mar','reino_mares','canhao_mar','povo_costeiro','vig_6'];
 const builds={
  pescador:['pescador_costa','Equipe o Canhão com ajuda do Ferreiro.',{
   pescador_costa:4,marinheira_real:4,tartaruga_peregrina:3,vig_11:3,ferreiro_caranguejo:2,
   canhao_mar:3,vig_6:2,novo_horizonte:3,caranguejo_praia:2
  }],
  mares_guarda:['jovem_hrim','Busque Hrim com o Arauto e proteja Lombre com o Reino.',{
   jovem_hrim:4,hrim:3,arauto_diluvio:3,lombre:3,vig_11:3,pescador_costa:3,
   reino_mares:3,vig_6:2,novo_horizonte:3,tempestade_mar:2
  }],
  elite_maressa:['mares_feiticeira','Acumule energias para o ritual de Nerissa.',{
   pescador_costa:4,devota_oceano:3,historiadora_costeira:2,mares_feiticeira:3,vig_11:3,lombre:2,
   coracao_mar:3,povo_costeiro:3,vig_6:3,reino_mares:2,novo_horizonte:3
  }],
  boss_mares:['hrim',plan.focus,{
   pescador_costa:4,lombre:3,vig_11:3,jovem_hrim:3,hrim:2,arauto_diluvio:2,
   devota_oceano:2,mares_feiticeira:2,ferreiro_caranguejo:1,canhao_mar:2,reino_mares:2,
   coracao_mar:3,povo_costeiro:2,vig_6:2,novo_horizonte:2
  }]
 };
 for(const p of ENEMY_PROFILES){
  if(p.king!=='vig_19'||!Object.hasOwn(builds,p.id))continue;
  const [icon,strategy,cards]=builds[p.id];
  cards.e_mares=40+4*p.rank-Object.values(cards).reduce((a,b)=>a+b,0);
  Object.assign(p,{cards,icon,strategy});
 }
}

function seaEventOpponent(profile){
 return {...profile,icon:'lombre',strategy:'Defenda o cais com Lombre e armadilhas costeiras.',cards:{
  lombre:4,vig_11:3,pescador_costa:3,sereia_profundezas:3,ferreiro_caranguejo:2,marinheira_real:2,
  reino_mares:3,canhao_mar:3,caranguejo_praia:3,tempestade_mar:2,vig_6:2,novo_horizonte:2,e_mares:20
 }};
}

// Uma ação por vez. O laço principal anima e resolve reações antes de reavaliar.
function seaBotStep(i,allowMove=true){
 if(i!==1||G.over||G.cur!==i||G.followUp||window.referee)return false;
 const p=G.p[i],slots=crs(p),units=liveUnits(p);
 const use=(id,s)=>{
  const k=p.hand.indexOf(id);
  return k>=0&&play(i,k,s)?.ok;
 };
 const water=units.reduce((n,u)=>n+u.en.filter(e=>e==='mares').length,0);
 const place=freeSlot(p);
 if(water>=5&&place&&!p.spell&&use('coracao_mar',place))return true;
 if(G.scen?.id!=='reino_mares'&&units.some(u=>u.c.el==='mares')&&use('reino_mares'))return true;
 for(const s of slots){
  const u=get(p,s),id=u.c.id;
  if(!u.c.ab?.act||u.ab||frozen(u))continue;
  if(id==='ferreiro_caranguejo'&&(p.hand.includes('canhao_mar')||water>=4))continue;
  if(id==='historiadora_costeira'&&(p.hand.includes('coracao_mar')||water>=4))continue;
  if(id==='pescador_costa'&&p.hand.length===1&&['coracao_mar','hrim'].includes(p.hand[0]))continue;
  if(['arauto_diluvio','devota_oceano','pescador_costa','historiadora_costeira','ferreiro_caranguejo'].includes(id)&&ability(i,s)?.ok)return true;
 }
 if(!p.hand.includes('coracao_mar')&&use('povo_costeiro'))return true;
 if(p.hand.includes('canhao_mar')){
  const candidates=slots.filter(s=>{
   const u=get(p,s);
   return u.c.el==='mares'&&!u.tool&&!frozen(u)&&u.c.moves.some(m=>canPay(u,m.cost));
  });
  const score=s=>botLaneAttack(get(p,s),s,undefined,5)?.score||0;
  const best=candidates.sort((a,b)=>score(b)-score(a))[0];
  if(best&&use('canhao_mar',best))return true;
 }
 if(!allowMove||p.king!=='vig_19'||p.alfa)return false;
 // Comparar o resultado das duas colunas, inclusive o dano que o Rei deixará de sofrer.
 const value=(u,s)=>u?botPositionValue(p,u,s).score:-botThreat(p,s)*5;
 let best=null;
 for(const from of slots)for(const to of SIDE){
  if(from===to||raw(p,to)&&!get(p,to))continue;
  const a=get(p,from),b=get(p,to);
  const gain=value(a,to)+value(b,from)-value(a,from)-value(b,to);
  if(gain>3&&(!best||gain>best.gain))best={from,to,gain};
 }
 return !!best&&!!newKingAbility(i,[[best.from],[best.to]])?.ok;
}
