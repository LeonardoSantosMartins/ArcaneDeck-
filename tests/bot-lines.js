// Evaluate in a disposable loaded game tab.
()=>{
 const check=(ok,label)=>{if(!ok)throw Error(label)};
 RUN={free:true,lvl:0};
 const fresh=(king='caipora')=>{
  G={p:['k1',king].map(k=>mkP(k,30,Array(40).fill('javali'),30,k)),cur:1,tn:4,level:3,pending:[],scen:null};
  const p=G.p[1];p.hand=[];p.deck=[];return p;
 };
 for(const d of ENEMY_PROFILES){
  const p=fresh(d.king);
  p.deck=Object.entries(d.cards).flatMap(([id,n])=>Array(n).fill(id));
  const choices=expZone(p,'deck',c=>c.type==='creature');
  const pick=botSearchPick(p,choices);
  check(basicCreature(p.deck[pick])&&!CARDS[p.deck[pick]].reactionOnly,d.id+' opening');
  for(const id of Object.keys(d.cards)){
   const prev=CARDS[id].prev;
   if(!prev)continue;
   put(p,'b0',mkCr(CARDS[prev],1));
   check(botSearchValue(p,id)>=100,d.id+' '+id);
   put(p,'b0',null);
  }
 }
 let p=fresh('k1');
 p.hand=['c7'];p.deck=['c3','c6','c7'];
 check(botSearchPick(p,expZone(p,'deck'))===0,'wolf basic');
 put(p,'b0',mkCr(CARDS.c3,1));
 check(botSearchPick(p,expZone(p,'deck'))===1,'wolf bridge');
 p=fresh('vig_19');p.hand=['coracao_mar','mares_feiticeira','e_mares'];
 check(botDiscardValue(p,'coracao_mar')>botDiscardValue(p,'mares_feiticeira'),'Nerissa from discard');
 const fisher=mkCr(CARDS.pescador_costa,1);
 fisher.en=Array(5).fill('mares');put(p,'b0',fisher);
 p.disc.push(p.hand.splice(1,1)[0]);
 G.tn=1;check(!play(1,0).ok,'no opening ritual');
 G.tn=4;
 check(seaBotStep(1,false)&&liveUnits(p).some(u=>u.c.id==='mares_feiticeira'),'Nerissa from discard with five energy');
 p=fresh();p.hand=['chamado','boitata','cuca','javali','javali','javali','e_mares','e_mares','e_mares','e_mares'];
 const boar=mkCr(CARDS.javali,1);boar.en=['mares','mares'];put(p,'b0',boar);
 const evo=aiEvolution(p);
 check(evo?.s==='b0'&&play(1,evo.k,evo.s).ok,'evolve before ritual');
 check(play(1,p.hand.indexOf('chamado')).ok,'three other boars');
 const slot=crs(p).find(s=>get(p,s).c.id==='boitata');
 check(botUseAbility(p,slot)&&p.hp>=5,'safe breath');
 check(!botUseAbility(p,slot),'once per turn');
 const enemy=G.p[0];enemy.hp=60;G.resolving=true;
 check(doAttack(1,'k',0,false,'b0').ok,'first');
 const first=60-enemy.hp;
 check(ability(1,'b0',aiDiscard(p)).ok,'discard');
 check(doAttack(1,'k',0,false,'b0').ok,'second');
 const second=60-first-enemy.hp;
 check(first>20&&second>20&&!mayAttack(get(p,'b0')),'two strikes');
 return {profiles:ENEMY_PROFILES.length,first,second,king:p.hp};
}
