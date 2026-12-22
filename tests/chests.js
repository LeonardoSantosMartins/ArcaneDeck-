// Execute with Node: node tests/chests.js
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'..','adventure.js'),'utf8');
const helpers=code.slice(code.indexOf('const CHEST_CHANCE='),code.indexOf('function extendTrail(s){'))+code.slice(code.indexOf('function chestLoot(s){'),code.indexOf('function trailStock(s,i,old){'));
const cards={a:{expansionKey:'one',type:'creature'},b:{expansionKey:'one',type:'item'},c:{expansionKey:'one',type:'spell'},king:{expansionKey:'one',type:'king'},energy:{expansionKey:'one',type:'energy'},d:{expansionKey:'two',type:'creature'},e:{expansionKey:'two',type:'trap'},f:{expansionKey:'two',type:'item'}};
const rng=s=>s.roll,pick=(s,a)=>a[Math.floor(rng(s)*a.length)],isBasicEnergy=id=>id==='energy';
const reward=(s,id)=>{s.received.push(id);s.lastGiftFinish='shiny';return id;};
const h=Function('CARDS','royalExpansions','rng','pick','isBasicEnergy','selectRarityReward','reward',helpers+';return {addRareChest,chestLoot,claimChest}')(cards,{one:{},two:{}},rng,pick,isBasicEnergy,(a,r)=>a[Math.floor(r()*a.length)],reward);
assert.deepEqual(h.addRareChest({roll:.049},['fight','camp'],2),['chest','camp']);
assert.deepEqual(h.addRareChest({roll:.05},['fight','camp'],2),['fight','camp']);
assert.deepEqual(h.addRareChest({roll:0},['fight'],1),['fight']);
assert.deepEqual(h.addRareChest({roll:0},['inn'],3),['inn']);
for(const roll of [0,.99]){
 const s={roll,received:[]},loot=h.chestLoot(s);
 assert.equal(loot.cards.length,3);assert.equal(new Set(loot.cards).size,3);
 assert(loot.cards.every(id=>cards[id].expansionKey===loot.key&&id!=='king'&&id!=='energy'));
 const result=h.claimChest(s,loot);assert.equal(result.length,3);assert(result.every(x=>x.finish==='shiny'));assert.deepEqual(s.received,loot.cards);
 assert.equal(h.claimChest(s,{key:loot.key,cards:[...loot.cards.slice(0,2),'king']}),null);
 assert.equal(s.received.length,3);
}
console.log('Rare chest tests: OK');
