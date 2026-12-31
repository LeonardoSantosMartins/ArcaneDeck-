// Disposable isolated browser context, run after loading a fresh profile.
async()=>{
 const tests=[];
 function check(v,name){if(!v)throw Error(name);tests.push(name)}
 const initial=SAVE.def();
 check(dsize(initial.rogueDecks[0].cards)===40&&initial.col.k1&&!initial.col.caipora,'starter');
 const old=SAVE.migrate({version:4,col:{javali:2},gold:31,deck:{king:'aureon',cards:{javali:2}}});
 check(old.col.aureon===1&&old.gold===31&&old.col.javali===2&&!old.col.sylvara,'equipped king migration');
 check(!deckIconArt('c9').includes('titleBadge')&&cardHTML(CARDS.c9).includes('titleBadge'),'icon only');
 for(const [k,v] of Object.entries(crowns)){
   check(PACKS[k].tiers[2].includes(v)&&CARDS[v].rar==='ultra raro',k);
 }
 const rng=Math.random;
 try{
  Math.random=()=>0;
  for(const [key,limit] of Object.entries({flora:25,wild:30,serpentes:40,dragoes:50})){
   const king=crowns[key];
   D.kingPacks[key]=limit-2;
   check(!packDraw(key).includes(king)&&D.kingPacks[key]===limit-1,key+' before guarantee');
   check(!packDraw(key,{loot:[]}).includes(king)&&D.kingPacks[key]===limit-1,key+' run excluded');
   check(packDraw(key).includes(king)&&D.kingPacks[key]===limit,key+' guarantee');
  }
 }finally{Math.random=rng}
 const gold=D.gold;acquire('caipora');acquire('caipora');
 check(D.col.caipora===1&&D.gold===gold+50,'duplicates');
 check(ENEMY_PROFILES.every(e=>!deckIssues(e.cards,true).length&&CARDS[e.king]?.type==='king'&&Object.entries(e.cards).every(([id,n])=>isBasicEnergy(id)||n<=4)),'all enemy decks');
 check(ENEMY_PROFILES.filter(e=>e.rank===5).every(e=>!e.cards.e_inc),'master energy');
 const run={map:[[{t:'start',x:50,to:[]}]],path:[[0,0]],enemyRoute:[],phase:'map',lvl:0,endless:true};
 for(let n=1;n<=120;n++){
   extendEndless(run);
   if(!validEndlessRun(run))throw Error('map '+n);
   const j=run.map[n-1][run.path.at(-1)[1]].to[0];
   run.path.push([n,j]);run.lvl++;
   if(canExtract(run)!==[0,5].includes(n%6))throw Error('exit '+n);
 }
 check(run.enemyRoute.length===120,'120 stages');
 RUN={free:true,lvl:0};
 G={p:[0,1].map(i=>mkP('P'+i,30,Array(40).fill('javali'),30,'k1')),cur:0,tn:3,pending:[],scen:null};
 const [p,q]=G.p;
 const unit=(player,s,id)=>{const u=mkCr(CARDS[id],G.p.indexOf(player));put(player,s,u);return u};
 check(CARDS.c6.prev==='c3'&&CARDS.c6.kind==='evolution'&&!isB('c6')&&isB('c3')&&CARDS.c7.prev==='c6','wolf evolution chain');
 let a=unit(p,'a','c8');unit(p,'b0','c6');unit(p,'b1','c6');
 check(power(0,a,a.c.moves[0])===1,'evolved wolves do not count as basic beasts');
 unit(p,'b2','c3');
 check(power(0,a,a.c.moves[0])===3,'pack aura does not stack');
 unit(p,'b1','c7');syncLife();syncLife();
 check(a.hp===4&&power(0,a,a.c.moves[0])===7,'elder aura counts all other Feras and no longer grants HP');
 put(p,'b2',null);
 check(forestBasic('javali')&&!forestBasic('c8')&&!forestBasic('saci'),'Caipora');
 p.king='sylvara';a=unit(p,'a','planta_colosso');a.hp=17;
 a.en=['floresta','floresta','floresta'];p.bench[0].en=['floresta'];
 G.scen={id:'bosque_energizado',o:0};
 check(power(0,a,a.c.moves[0])===16,'forest damage');
 check(!newKingAbility(0,[['a'],['a_0']]).ok&&newKingAbility(0,[['a'],['a_0','b0_0']]).ok&&a.hp===19&&a.en.length===2,'Sylvara physical pairs');
 unit(q,'a','raiz_prisao');p.hand=['s1','deserto'];
 check(!play(0,0).ok&&!play(0,1).ok&&moveCheck(p,'a','b2').ok,'root blocks locations only');
 p.deck=['planta_broto','planta_muda','raiz_prisao','e_floresta','planta_colosso'];p.disc=[];
 check(plantGrowthOptions(p).map(x=>x.id).join(',')==='planta_broto,planta_muda,raiz_prisao,planta_colosso','living plants');
 p.king='nagara';p.alfa=false;p.hand=['mamba'];a=unit(p,'a','ovos');
 check(newKingAbility(0,[['a']]).ok&&play(0,0,'a').ok,'poison egg');
 a=p.act;a.tool='presa_toxica';
 check(power(0,a,a.c.moves[0])===14,'Mamba');
 a.hp=7;p.hand=['transfusao_toxica'];
 check(play(0,0,null,[['a:3'],['a']]).ok&&a.hp===10&&q.act.hp===4&&!p.spell,'transfer 3');
 unit(p,'b0','serpente_venenosa');unit(p,'b1','serpente_alquimista');
 check(ability(0,'b0',[['b1']]).ok&&p.act.poison,'promotion');
 const cost=CARDS.dragao_prisma.moves[0].cost;
 check(canPay({en:crystalCost},cost)&&!canPay({en:['inc',...crystalCost.slice(1)]},cost),'five colors');
 a=unit(p,'b0','dragao_prisma');
 for(const [id,e] of Object.entries(channels)){
   unit(p,'a',id);p.deck=['e_'+e];
   if(!ability(0,'a',[['b0'],[0]]).ok||ability(0,'a').ok)throw Error(id);
 }
 check(canPay(a,cost)&&power(0,a,a.c.moves[0])===15,'five dragons');
 unit(p,'a','dragao_bebe');unit(p,'b1','dragao_renascido');syncLife();
 check(p.bench[1].hp===15,'reborn life');
 const dragonBalance={"dragao_bebe":[8,4],"dragao_ventos":[8,4],"dragao_arcano":[9,5],"dragao_brasa":[10,6],"dragao_guardiao":[11,5],"dragao_montanha":[12,7],"dragao_prisma":[8,15],"dragao_renascido":[14,null]};
 for(const [id,[hp,dmg]] of Object.entries(dragonBalance)){
   check(CARDS[id].hp===hp&&hp>7&&(dmg===null?!CARDS[id].moves.length:CARDS[id].moves[0].d===dmg),'dragon balance '+id);
 }
 p.hand=['grimorio_vivo','conhecimento_selva','conhecimento_selva','conhecimento_selva'];p.deck=Array(20).fill('javali');
 check(play(0,0).ok&&play(0,0).ok&&play(0,0).ok&&!play(0,0).ok,'grimoire cap');
 return tests;
}
