// node tests/narrative.js
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','adventure.js'),'utf8');
const code=source.slice(source.indexOf('const narrativeScenes='),source.indexOf('function openTrailNode(s,k){'));
const CARDS={wolf:{type:'creature',rar:'comum',expansionKey:'howl'},fang:{type:'creature',rar:'super raro',expansionKey:'howl'},bones:{type:'creature',rar:'comum',expansionKey:'rubra'},guard:{type:'creature',rar:'raro',expansionKey:'rubra'},king:{type:'king',rar:'ultra raro',expansionKey:'howl'},energy:{type:'energy',rar:'comum',expansionKey:'howl'}};
const profiles={patrulha:{id:'patrulha',rank:0,role:'Buxinha',cards:{wolf:4,fang:2,energy:20}},submundo_capanga:{id:'submundo_capanga',rank:0,role:'Buxinha',cards:{bones:4,guard:2,energy:20}}};
const rng=s=>{s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/4294967296;};
const pick=(s,a)=>a[Math.floor(rng(s)*a.length)];
const reward=(s,id)=>{s.rewards.push(id);s.lastGiftFinish='normal';return id;};
const trailFinish=(s,line,gift)=>{s.report={line,gift};s.phase='result';s.trail.event=null;};
const trailDuel=(s,e,boss,grave,id)=>{assert(!boss&&!grave);s.phase='battle';s.pending={id};e.line='Duelo';};
const f=Function('CARDS','enemyById','isBasicEnergy','pick','rng','selectRarityReward','reward','name','trailFinish','trailDuel',code+';return {startNarrative,chooseNarrative}')(CARDS,id=>profiles[id],id=>id==='energy',pick,rng,(ids,r)=>ids[Math.floor(r()*ids.length)],reward,id=>id,trailFinish,trailDuel);
function state(){return {rng:123,trail:{depth:1,event:{}},rewards:[],phase:'map'};}
const a=state(),e=a.trail.event;f.startNarrative(a,e);assert(e.narrative&&e.line);const n=e.narrative;
assert.equal(CARDS[n.gift].expansionKey,n.key);assert(profiles[n.enemy].cards[n.prize]);assert(!['king','energy'].includes(n.prize));
assert(!f.chooseNarrative(a,e,'invalid'));assert.equal(a.rewards.length,0);
assert(f.chooseNarrative(a,e,'help'));assert.deepEqual(a.rewards,[n.gift]);assert.equal(a.phase,'result');assert(!f.chooseNarrative(a,e,'help'));
const b=state();f.startNarrative(b,b.trail.event);assert.deepEqual(b.trail.event.narrative,n);
assert(f.chooseNarrative(b,b.trail.event,'challenge'));assert.equal(b.pending.id,n.enemy);assert.equal(b.phase,'battle');assert.equal(b.rewards.length,0);assert(!f.chooseNarrative(b,b.trail.event,'help'));
const c=state();f.startNarrative(c,c.trail.event);assert(f.chooseNarrative(c,c.trail.event,'leave'));assert.equal(c.rewards.length,0);
const d=state();f.startNarrative(d,d.trail.event);const first=d.trail.lastNarrative;d.trail.event={};f.startNarrative(d,d.trail.event);assert(first!==d.trail.lastNarrative);
console.log('Narrative generation and choice tests: OK');