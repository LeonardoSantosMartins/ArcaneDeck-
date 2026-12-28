// Run with Node.js: node tests/card-finishes.js
const assert=require('node:assert/strict');
global.CARDS={wolf:{type:'creature'},e_inc:{type:'energy'}};
require('../card-finishes.js');
const f=global.CardFinishes,d={col:{wolf:1}};
assert.equal(f.roll(0),'golden');assert.equal(f.roll(.000009999),'golden');assert.equal(f.roll(.00001),'full');assert.equal(f.roll(.010009),'full');assert.equal(f.roll(.01001),'shiny');assert.equal(f.roll(.100009),'shiny');assert.equal(f.roll(.10001),'normal');assert.equal(f.roll(.999),'normal');
assert.equal(f.grant(d,'wolf','shiny'),true);assert.equal(f.grant(d,'wolf','shiny'),false);assert.equal(f.preferred(d,'wolf'),'shiny');
assert.equal(f.grant(d,'wolf','full'),true);assert.equal(f.preferred(d,'wolf'),'full');assert.equal(f.equip(d,'wolf','normal'),false);assert.equal(f.preferred(d,'wolf'),'full');
assert.equal(d.col.wolf,1);assert.equal(f.equip(d,'e_inc','full'),false);
const other={};assert.equal(f.merge(other,d.cardFinishes),true);assert.equal(f.merge(other,d.cardFinishes),false);assert.equal(f.preferred(other,'wolf'),'normal');
assert.deepEqual(f.safeMap({wolf:'full',unknown:'shiny',e_inc:'bad'}),{wolf:'full'});
assert.equal(f.decorate('<div class="card t-creature">','full'),'<div class="card finish-full t-creature">');
console.log('Card finishes: OK');

const locked=f.controls({},'wolf','full',true);
assert(locked.includes('data-finish="normal"')&&locked.includes('data-finish="shiny"')&&locked.includes('data-finish="full"'));
assert(!locked.includes('data-equip-finish'));
assert(!f.controls(d,'wolf','normal',true).includes('data-equip-finish'));
assert(!f.controls(d,'wolf','full',false).includes('data-equip-finish'));
assert.equal(f.preferred(d,'wolf'),'full');

const ids=Array.from({length:12},(_,i)=>'unit'+i);
for(const id of ids)global.CARDS[id]={type:'creature'};
global.CARDS.crown={type:'king'};
const enemy={id:'test-enemy',king:'crown',icon:'unit0',cards:{...Object.fromEntries(ids.map(id=>[id,2])),e_inc:20}};
const original=JSON.stringify(enemy.cards);
for(const [rank,shiny,full] of [[0,1,0],[1,2,0],[2,2,1],[3,3,2],[4,4,3],[5,5,4]]){
 const map=f.enemyFinishes(enemy,rank);
 assert.equal(ids.filter(id=>map[id]==='shiny').length,shiny);
 assert.equal(ids.filter(id=>map[id]==='full').length,full);
 assert.equal(map.crown,rank>=4?'full':rank===3?'shiny':undefined);
 assert.equal(map.e_inc,undefined);
 assert.deepEqual(map,f.enemyFinishes(enemy,rank));
 assert.equal(map.unit0,rank>=2?'full':'shiny');
}
assert.equal(JSON.stringify(enemy.cards),original);
assert.deepEqual(f.enemyFinishes(enemy,5,{unit2:1,e_inc:40}),{unit2:'full',crown:'full'});
console.log('Enemy finishes: OK');

assert.deepEqual(f.enemyFinishes({...enemy,allFullArt:true},5,{unit2:1,e_inc:40}),{unit2:'full',e_inc:'full',crown:'full'});

// Bahamut: dragons only Full Art, every other card including king and energy shiny.
global.CARDS.dragon={type:'creature',classifications:['Dragão']};
assert.deepEqual(f.enemyFinishes({...enemy,dragonShowcase:true},5,{dragon:3,unit2:1,e_inc:20}),{dragon:'full',unit2:'shiny',e_inc:'shiny',crown:'shiny'});

const gold={col:{wolf:1},cardFinishes:{wolf:3}};
assert.equal(f.grant(gold,'wolf','golden'),true);
assert.equal(gold.cardFinishes.wolf,7);
assert.equal(f.preferred(gold,'wolf'),'golden');
assert.equal(f.unlocked(gold,'wolf','shiny'),true);
assert.equal(f.unlocked(gold,'wolf','full'),true);
const restored={};assert.equal(f.merge(restored,gold.cardFinishes),true);
assert.equal(restored.cardFinishes.wolf,7);
assert.equal(f.snapshot(gold,{king:'wolf',cards:{}}).wolf,'golden');
assert.deepEqual(f.safeMap({wolf:'golden',unknown:'golden'}),{wolf:'golden'});
assert.equal(f.decorate('<div class="card t-creature">','golden'),'<div class="card finish-golden t-creature">');
assert(f.controls({},'wolf','golden',true).includes('0,001%'));
delete gold.col.wolf;assert.equal(f.unlocked(gold,'wolf','golden'),true);
assert.equal(f.equip(gold,'wolf','shiny'),false);
assert.equal(f.preferred(gold,'wolf'),'normal');
console.log('Golden finish: OK');

const inventory={col:{wolf:4},cardFinishCounts:{}};
function receive(data,finish){f.recordCopy(data,'wolf',finish);data.col.wolf=(data.col.wolf||0)+1;f.grant(data,'wolf',finish);}
receive(inventory,'shiny');receive(inventory,'full');
assert.deepEqual(f.copyCounts(inventory,'wolf'),{normal:4,shiny:1,full:1,golden:0});
receive(inventory,'shiny');
assert.deepEqual(f.copyCounts(inventory,'wolf'),{normal:4,shiny:2,full:1,golden:0});
assert.equal(f.removeCopy(inventory,'wolf','normal'),'normal');inventory.col.wolf--;
assert.deepEqual(f.copyCounts(inventory,'wolf'),{normal:3,shiny:2,full:1,golden:0});
const rare={col:{wolf:1},cardFinishCounts:{wolf:{full:1}}};
assert.equal(f.removeCopy(rare,'wolf'),null);
assert.equal(f.removeCopy(rare,'wolf','normal'),null);
assert.equal(f.removeCopy(rare,'wolf','full'),'full');delete rare.col.wolf;
assert.deepEqual(f.copyCounts(rare,'wolf'),{normal:0,shiny:0,full:0,golden:0});
const legacy={col:{wolf:6},cardFinishes:{wolf:3}};
f.initializeCounts(legacy);
assert.deepEqual(f.copyCounts(legacy,'wolf'),{normal:4,shiny:1,full:1,golden:0});
receive(legacy,'normal');
assert.deepEqual(f.copyCounts(legacy,'wolf'),{normal:5,shiny:1,full:1,golden:0});
const run={loot:[{id:'wolf',converted:false,finish:'shiny'},{id:'wolf',converted:false,finish:'full'},{id:'wolf',converted:true,finish:'golden'}]};
assert.deepEqual(f.collectionCounts(inventory,'wolf',run),{normal:3,shiny:3,full:2,golden:0});
assert.deepEqual(f.runEntries({cardFinishes:{wolf:3},loot:[{id:'wolf',converted:false},{id:'wolf',converted:false}]}).map(x=>x.finish),['full','shiny']);
console.log('Individual finish quantities: OK');

const detail=f.controls(inventory,'wolf','full',true);
for(const [v,n] of Object.entries({normal:3,shiny:2,full:1,golden:0})){
 const button=detail.match(new RegExp('data-finish="'+v+'"[^>]*>[\\s\\S]*?</button>'))[0];
 assert(button.includes('×'+n),'count for '+v);
}
assert(f.controls(inventory,'wolf','normal',true,run).includes('×3'));
assert(f.controls({},'e_inc','normal',true,null,true).includes('×∞'));
console.log('Inspector quantities: OK');

const onlyFull={col:{wolf:1},cardFinishCounts:{wolf:{full:1}},cardFinishSelected:{wolf:'normal'}};
assert.equal(f.preferred(onlyFull,'wolf'),'full');
assert.equal(f.equip(onlyFull,'wolf','normal'),false);
assert(!f.controls(onlyFull,'wolf','normal',true).includes('data-equip-finish'));
assert(f.controls(onlyFull,'wolf','normal',true).includes('Sem cópias'));
assert.deepEqual(f.allocation(onlyFull,'wolf',1),{full:1});
assert.equal(f.nextCopy(onlyFull,'wolf',{full:1}),null);
const mixed={col:{wolf:6},cardFinishCounts:{wolf:{shiny:1,full:1}}};
assert.equal(f.nextCopy(mixed,'wolf',{},null,false,'normal'),'normal');
assert.equal(f.nextCopy(mixed,'wolf',{},null,false,'shiny'),'shiny');
assert.equal(f.nextCopy(mixed,'wolf',{shiny:1},null,false,'shiny'),null);
assert.equal(f.nextCopy(mixed,'wolf',{normal:4},null,false,'normal'),null);
assert.equal(f.nextCopy(mixed,'wolf',{},null,false,'golden'),null);
assert.deepEqual(f.allocation(mixed,'wolf',4),{full:1,shiny:1,normal:2});
assert.equal(f.nextCopy(mixed,'wolf',{full:1,shiny:1}), 'normal');
assert.deepEqual(f.allocation(mixed,'wolf',3,{shiny:1,normal:2}),{shiny:1,normal:2});
assert.equal(f.nextCopy(mixed,'wolf',{shiny:1,normal:2}),'full');
assert.equal(f.representative(mixed,{cards:{wolf:3},finishCopies:{wolf:{shiny:1,normal:2}}},'wolf'),'shiny');
assert.deepEqual(f.allocation({},'wolf',4,null,null,true),{normal:4});
assert.deepEqual(f.allocation({},'e_inc',30),{normal:30});
assert.deepEqual(f.allocation(onlyFull,'wolf',4,{full:4,normal:4}),{full:1});
assert.equal(f.nextCopy(mixed,'wolf',{}, {loot:[{id:'wolf',converted:false,finish:'golden'}]}),'golden');
console.log('Physical finish allocation: OK');
