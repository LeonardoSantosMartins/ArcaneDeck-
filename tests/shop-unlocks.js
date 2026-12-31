// Run with Node: node tests/shop-unlocks.js
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const beta=read('beta.js'),html=read('index.html');
const slice=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const D={rankedSeason:{points:0}},window={};
const expected=['rubra','mares','rosas','flora','nuvens','serpentes','howl','wild','elfos','dragoes'];
const PACKS=Object.fromEntries(['howl','wild','flora','serpentes','dragoes','rubra','elfos','mares','rosas','nuvens'].map(k=>[k,{}]));
const list=new Function('D','window','PACKS','const RANK_TROPHY_LIMIT=5000,profile="test";'+slice(beta,'const seasonRanks=','const rankCrests=')+slice(html,'function unlockedShopPacks()','function openShop(')+'return unlockedShopPacks;')(D,window,PACKS);
for(const [i,points] of [0,150,300,550,800,1500,2400,3500,5000].entries()){
 D.rankedSeason.points=points;
 assert.deepEqual(list().map(([key])=>key),expected.slice(0,i+2));
}
D.arenaBest=3500;D.rankedSeason.points=0;
assert.deepEqual(list().map(([key])=>key),expected.slice(0,9));
assert.ok(slice(html,'function openShop(','function contents(key)').includes('${unlockedShopPacks()'));
assert.ok(slice(html,'function buyPack(key,','function packBundleRewards(').includes("if(!freeDaily&&lock)return"));
console.log('Shop arena unlocks: OK');
