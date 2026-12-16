// Evaluate in a disposable test tab after loading the game. No save writes.
()=>{
  const checks=[];
  function check(ok,name){if(!ok)throw Error(name);checks.push(name)}
  RUN={free:true,lvl:0};
  G={p:[0,1].map(i=>mkP('P'+i,30,Array(40).fill('javali'),30,'k1')),cur:0,tn:3,pending:[],scen:null};
  const [p,q]=G.p;
  p.hand=['javali','cuca','e_tripla','e_inc','boitata'];
  check(!play(1,0,'a').ok&&!play(0,1,'a').ok&&!play(0,4,'a').ok,'turn, evolution and ritual guards');
  check(play(0,0,'a').ok&&!doAttack(0,'k',0).ok,'summon and attack cost');
  check(play(0,1,'a').ok&&energyTotal(p.act.en,0)===3&&!play(0,1,'a').ok,'special energy and turn limit');
  check(!move(0,'a','b0',[]).ok&&move(0,'a','b0',[0]).ok&&p.disc.includes('e_tripla'),'retreat cost');
  check(play(0,0,'b0').ok&&p.bench[0].c.id==='cuca','evolution');
  p.hand=['chamado','boitata','javali','javali','javali'];
  check(!play(0,0,'a',{indices:[2,2,3],hp:5,to:'a'}).ok,'duplicate ritual payment');
  check(play(0,0,'a',{indices:[2,3,4],hp:5,to:'a'}).ok&&p.hp===25&&fireBonus(0,p.bench[0])===5,'ritual and continuous buff');
  leaveField(0,'a','discard');
  check(fireBonus(0,p.bench[0])===0,'buff expires');
  put(p,'a',mkCr(CARDS.javali,0));put(q,'a',mkCr(CARDS.curupira,1));
  check(!targets(0).includes('k')&&targets(0,mkCr(CARDS.rasga,0)).includes('k'),'defender and flying');
  p.hand=['vitoria_regia','bosque_energizado'];p.act.hp=1;
  check(play(0,0,'a').ok&&p.act.hp===3,'healing item');
  p.spell=false;
  check(play(0,0).ok&&energyTotal(['floresta','floresta'],0)===4,'forest multiplier');
  applyCondition(p.act,'ice');applyCondition(p.act,'poison');
  p.act.en=['inc'];check(!doAttack(0,'a',0).ok,'ice');
  tickConditions(1);check(p.act.hp===2,'poison');
  return checks;
}
