const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const logic=html.slice(html.indexOf('/* Crafting: permanent materials'),html.indexOf('const mobileDeckEditor='));
global.CARDS={fire:{type:'creature',rar:'comum',el:'chama'},magic:{type:'spell',rar:'raro'},rare:{type:'creature',rar:'ultra raro',el:'terra'},king:{type:'king',rar:'ultra raro'},basic:{type:'energy',rar:'comum',e:'inc'},tool:{type:'tool',rar:'comum'},special:{type:'energy',special:true,rar:'super raro',e:'tripla'},scenario:{type:'scenario',rar:'raro'},trap:{type:'trap',rar:'raro'}};
require('../card-finishes.js');
const {craftKind,craftChange,panel}=new Function(`
const window={},EDR=false,EDM='rogue',G=null,SAVE={},EL=[],ENN={},escDeck=x=>x;
const $=()=>({classList:{contains:()=>true}}),isBasicEnergy=c=>c.type==='energy'&&!c.special;
let D;
`+logic+`
return {craftKind,craftChange,panel:(data,finish)=>{D=data;return craftingPanel('fire',finish)}};
`)();
const data={cardFinishCounts:{},col:{fire:5,magic:2,rare:1},craftEssence:{chama:20,spell:50},cardFinishes:{fire:3,rare:2},cardFinishSelected:{fire:'full'},rogueDecks:[{id:'a',cards:{fire:4}},{id:'b',cards:{fire:3}}],activeRogueDeck:'a',trainingDecks:[{cards:{fire:4}}],run:{deck:{fire:2},loot:[]}};
if(craftChange(data,'fire','dismantle',3,'normal').ok||craftChange(data,'fire','craft',2,'normal').ok)throw Error('bulk operations must fail');
const first=craftChange(data,'fire','dismantle',1,'normal');
const second=craftChange(first.next,'fire','dismantle',1,'normal');
const one=craftChange(second.next,'fire','dismantle',1,'normal');
if(!one.ok||one.next.col.fire!==2||one.next.craftEssence.chama!==23||one.next.rogueDecks[0].cards.fire!==2||one.next.rogueDecks[1].cards.fire!==2||one.next.cardFinishes.fire!==3||one.next.trainingDecks[0].cards.fire!==4||data.col.fire!==5)throw Error('dismantle');
if(craftChange(one.next,'fire','dismantle',1,'normal').ok)throw Error('run reserve');
const two=craftChange(one.next,'fire','craft',1,'normal');
if(!two.ok||two.next.col.fire!==3||two.next.craftEssence.chama!==3)throw Error('craft');
const three=craftChange(data,'magic','craft',1,'normal');
if(!three.ok||three.next.col.magic!==3||three.next.craftEssence.spell!==0)throw Error('spell');
if(craftChange(data,'rare','craft',1,'normal').ok||craftChange(data,'fire','dismantle',-1,'normal').ok||craftChange(data,'king','craft',1,'normal').ok||craftChange(data,'basic','dismantle',1,'normal').ok)throw Error('invalid');
const last=craftChange(data,'rare','dismantle',1,'normal');
if(!last.ok||Object.hasOwn(last.next.col,'rare')||last.next.craftEssence.terra!==10||last.next.cardFinishes.rare!==2)throw Error('last copy');
if(craftKind(CARDS.tool)!=='item'||craftKind(CARDS.special)!=='inc'||craftKind(CARDS.scenario)!=='scenario'||craftKind(CARDS.trap)!=='trap')throw Error('types');

const shiny={col:{fire:1},cardFinishCounts:{fire:{shiny:1}},craftEssence:{chama:200}};
assert.ok(!panel(shiny,'full').includes('data-craft-op="dismantle"'));
assert.equal(craftChange(shiny,'fire','dismantle',1,'full').ok,false);
assert.equal(craftChange(shiny,'fire','dismantle',1).ok,false);
const mixed={...shiny,col:{fire:4},cardFinishCounts:{fire:{shiny:1,full:1,golden:1}}};
for(const [v,cost] of Object.entries({normal:20,shiny:40,full:80,golden:160})){
 const view=panel(mixed,v);
 assert.deepEqual([...view.matchAll(/data-craft-finish="(\w+)"/g)].map(m=>m[1]),[v,v]);
 const before=CardFinishes.copyCounts(mixed,'fire');
 for(const op of ['craft','dismantle']){
  const result=craftChange(mixed,'fire',op,1,v);
  assert.equal(result.ok,true);
  assert.equal(result.next.craftEssence.chama,op==='craft'?200-cost:201);
  assert.deepEqual(CardFinishes.copyCounts(result.next,'fire'),{...before,[v]:op==='craft'?2:0});
 }
}
const reserved={...mixed,run:{deck:{fire:1},finishCopies:{fire:{full:1}},loot:[]}};
assert.equal(craftChange(reserved,'fire','dismantle',1,'full').ok,false);
assert.equal(craftChange(reserved,'fire','dismantle',1,'normal').ok,true);
console.log('Crafting tests passed');
