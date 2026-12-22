// Run with Node.js: node tests/card-finishes.js
const assert=require('node:assert/strict');
global.CARDS={wolf:{type:'creature'},e_inc:{type:'energy'}};
require('../card-finishes.js');
const f=global.CardFinishes,d={col:{wolf:1}};
assert.equal(f.roll(0),'full');assert.equal(f.roll(.00999),'full');assert.equal(f.roll(.01),'shiny');assert.equal(f.roll(.09999),'shiny');assert.equal(f.roll(.1),'normal');assert.equal(f.roll(.999),'normal');
assert.equal(f.grant(d,'wolf','shiny'),true);assert.equal(f.grant(d,'wolf','shiny'),false);assert.equal(f.preferred(d,'wolf'),'shiny');
assert.equal(f.grant(d,'wolf','full'),true);assert.equal(f.preferred(d,'wolf'),'full');assert.equal(f.equip(d,'wolf','normal'),true);assert.equal(f.preferred(d,'wolf'),'normal');
assert.equal(d.col.wolf,1);assert.equal(f.equip(d,'e_inc','full'),false);
const other={};assert.equal(f.merge(other,d.cardFinishes),true);assert.equal(f.merge(other,d.cardFinishes),false);assert.equal(f.preferred(other,'wolf'),'full');
assert.deepEqual(f.safeMap({wolf:'full',unknown:'shiny',e_inc:'bad'}),{wolf:'full'});
assert.equal(f.decorate('<div class="card t-creature">','full'),'<div class="card finish-full t-creature">');
console.log('Card finishes: OK');

const locked=f.controls({},'wolf','full',true);
assert(locked.includes('data-finish="normal"')&&locked.includes('data-finish="shiny"')&&locked.includes('data-finish="full"'));
assert(!locked.includes('data-equip-finish'));
assert(f.controls(d,'wolf','full',true).includes('data-equip-finish'));
assert(!f.controls(d,'wolf','full',false).includes('data-equip-finish'));
assert.equal(f.preferred(d,'wolf'),'normal');
