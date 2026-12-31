const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync(require('node:path').join(__dirname,'../beta.js'),'utf8');
const part=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const D={rankedSeason:{points:0,results:{}}},window={};
const {recordRank,rankGoldBase}=new Function('D','window',`
 const RANK_TROPHY_LIMIT=5000,profile='test',accountRank=x=>x,save=()=>true,uuidPattern=/^match/;
 ${part('const seasonRanks','const rankCrests')}
 ${part('const outcomeFor','function passResult')}
 ${part('function rankGoldBase','function rankGoldResult')}
 return {recordRank,rankGoldBase};
`)(D,window);
const packs=['rosas','flora','nuvens','serpentes','howl','wild','elfos','dragoes'];
for(const [i,min] of [0,150,300,550,800,1500,2400,3500,5000].entries()){
 D.rankedSeason.points=min;
 assert.equal(packs.filter(k=>!window.arenaLock(k)).length,i);
 assert.equal(rankGoldBase('win',true),25+5*i);
 assert.equal(rankGoldBase('win',false),50+10*i);
}
D.rankedSeason.points=295;
const play=(match,winner)=>recordRank({ranked:true,match,result:{winner},botRank:0,seat:0});
play('match1',0);play('match1',0);
assert.equal(D.rankedSeason.points,304);
play('match2',1);
assert.ok(D.rankedSeason.points<300);
assert.equal(window.arenaLock('flora'),'');
assert.ok(window.arenaLock('nuvens'));
console.log('Arena rewards: OK');
