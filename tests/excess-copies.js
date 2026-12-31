// Run in a disposable browser session with index.html loaded.
async()=>{
 const check=(x,msg)=>{if(!x)throw Error(msg)};
 D=SAVE.def();G=null;EDM='rogue';EDR=false;
 D.rogueDecks=[freshDeck('Teste','k1',{c3:4})];
 D.col={c3:14,k1:8,e_inc:10,c2:6};D.cardFinishCounts={c3:{shiny:7,full:2},c2:{golden:6}};
 const plan=excessPlan(D),next=dismantleExcess(D,plan);
 check(plan.total===6,'total');
 const counts=CardFinishes.copyCounts(next,'c3');
 check(counts.normal===4&&counts.shiny===4&&counts.full===2,'separate finishes');
 check(CardFinishes.copyCounts(next,'c2').golden===4,'gold');
 check(next.col.k1===8&&next.col.e_inc===10&&next.rogueDecks[0].cards.c3===4,'protected');
 check(!excessPlan(next).total&&D.col.c3===14&&next.craftEssence.inc===plan.gains.inc,'essence');
 showCol();
 const button=$('#bulkCraft'),r=button.getBoundingClientRect();
 button.click();
 const lines=$('#excessDialog .excessList').innerText;
 $('#excessDialog button').click();
 check(D.col.c3===14,'cancel');
 await new Promise(resolve=>setTimeout(resolve,50));
 const store=SAVE.store;
 try{
  SAVE.store=()=>true;button.click();document.querySelector('#excessDialog[open] [data-confirm]').click();
  check(D.col.c3===10&&!excessPlan(D).total,'confirm');
 }finally{SAVE.store=store}
 return [counts,lines,r.x,r.y,r.width,r.height];
}
