// Run: node tests/arena-browser.js
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const beta=read('beta.js'),arena=read('arena.js'),sw=read('sw.js');
const section=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const expected=['rubra','rosas','flora','nuvens','serpentes','howl','wild','elfos','dragoes'];
const keys=[...expected,'mares'];
const PACKS=Object.fromEntries(keys.map(key=>[key,{name:key,tiers:[[key+'_card'],[]]}]));
const CARDS=Object.fromEntries(keys.map(key=>[key+'_card',{name:key+' card'}]));
const window={},player={points:0,peak:0};
const {rankCrest,ladder}=new Function('window','PACKS','player',
 'const RANK_TROPHY_LIMIT=5000;'+section(beta,'const seasonRanks','const seasonKey')+
 'const readSeason=()=>({points:player.points}),rankIndex=points=>seasonRanks.findLastIndex(([,min])=>points>=min),arenaPeak=()=>player.peak,rankGoldBase=()=>25;'+
 section(beta,'const rankCrests','function seasonBar()')+'return {rankCrest,ladder:window.arcaneLadder};')(window,PACKS,player);
const {arenaBrowseHTML,currentArenaRail}=new Function('PACKS','CARDS','TIERS','packOdds','escDeck','cardHTML','trophyIcon','trophyCount','ico','progress',
 section(arena,'function arenaCatalog(','let arenaPreview=')+section(arena,'function currentArenaRail(','window.refreshArena=')+
 'return {arenaBrowseHTML,currentArenaRail};')(PACKS,CARDS,['Comum','Raro'],()=>[100,0],String,c=>'<div>'+c.name+'</div>','',String,()=>'',()=>'<progress></progress>');
let data=ladder();
assert.deepEqual(data.tiers.map(t=>t.packKeys),expected.map((key,i)=>i?[key]:[key,'mares']));
for(let i=0;i<9;i++){
 const art=rankCrest(i);
 assert.ok(art.includes('data-arena="'+i+'"'));
 assert.ok(art.includes('--arena-x:'+(-100*(i%3))+'%;--arena-y:'+(-100*Math.floor(i/3))+'%'));
 assert.ok(art.includes('ilustracoes/arena-reinos.webp'));
}
assert.ok(sw.includes('ilustracoes/arena-reinos.webp'));
const image=fs.readFileSync(path.join(__dirname,'../ilustracoes/arena-reinos.webp'));
assert.equal(image.subarray(0,4).toString(),'RIFF');
assert.equal(image.subarray(8,12).toString(),'WEBP');
let html=arenaBrowseHTML(data,0);
assert.ok(html.includes('data-arena-card="rubra_card"')&&html.includes('data-arena-card="mares_card"'));
assert.ok(!html.includes('data-arena-card="rosas_card"'));
html=arenaBrowseHTML(data,7);
assert.ok(html.includes('Arena bloqueada')&&html.includes('data-arena-card="elfos_card"'));
assert.ok(!html.includes('data-arena-card="rubra_card"'));
player.points=300;player.peak=550;data=ladder();
assert.equal(data.i,2);
assert.ok(arenaBrowseHTML(data,2).includes('Sua arena atual'));
assert.ok(arenaBrowseHTML(data,3).includes('Arena desbloqueada'));
assert.ok(arenaBrowseHTML(data,8).includes('Arena bloqueada'));
const rail=currentArenaRail(data);
assert.equal((rail.match(/data-arena="/g)||[]).length,1);
assert.ok(rail.includes('Arena 3 · Bosque')&&!rail.includes('Arena 4 · Nuvens'));
assert.equal(ladder().i,2,'preview navigation must not affect the active rank');
console.log('Arena browser: OK');
