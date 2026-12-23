// Evaluate in the loaded game context, without save writes.
()=>{

const failures=[],stats=[];
for(const p of ENEMY_PROFILES){
 const entries=Object.entries(p.cards),total=entries.reduce((n,[id,q])=>n+q,0),energy=entries.filter(([id])=>isBasicEnergy(id)).reduce((n,[id,q])=>n+q,0);
 const basics=entries.filter(([id])=>basicCreature(id)&&!CARDS[id].reactionOnly&&CARDS[id].moves.length).reduce((n,[id,q])=>n+q,0);
 if(total!==[40,44,48,52,56,60][p.rank]||energy<16||basics<12||CARDS[p.king]?.type!=='king')failures.push([p.id,total,energy,basics]);
 for(const [id,n] of entries){const c=CARDS[id];if(!c||c.pendingEffect||c.type==='king'||n<=0||(!isBasicEnergy(id)&&n>4))failures.push([p.id,id,'invalid']);if(c.prev&&!p.cards[c.prev])failures.push([p.id,id,'missing evolution base']);if(c.type==='creature')for(const m of c.moves)for(const e of m.cost)if(e!=='inc'&&!p.cards['e_'+e])failures.push([p.id,id,'missing energy '+e]);}
 if(p.cards.boitata&&(!p.cards.chamado||p.cards.javali<3))failures.push([p.id,'ritual']);
 if(p.cards.dragao_renascido&&!p.cards.dragao_prisma)failures.push([p.id,'dragon']);
 if(p.rank===5&&p.cards.e_inc)failures.push([p.id,'master incolor']);
 stats.push([p.id,total,energy,basics]);
}
const top=enemyById('deus_uivar'),finish=CardFinishes.enemyFinishes(top);
if(!Object.keys(top.cards).concat(top.king).every(id=>finish[id]==='full'))failures.push('top finish');
if(failures.length)throw Error(JSON.stringify(failures));return {profiles:stats.length,stats,top:top.cards,topFinishes:finish};
};
