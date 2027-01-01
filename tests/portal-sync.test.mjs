import test from 'node:test';
import assert from 'node:assert/strict';
import {projectPlayer,watchPlayer} from '../portal-sync.mjs';
const base={version:4,col:{wolf:5},gold:750,rankedSeason:{points:550},arenaBest:800,cardFinishCounts:{wolf:{full:2,shiny:1}},rogueDecks:[{id:'x',name:'Deck',king:'k1',cards:{wolf:4}}],cardBackUnlocks:['arcane','moon','moon']};
const fixture=d=>({revision:2,permanentName:'Teste',payload:JSON.stringify(d)});
test('same wallet, arena, peak, counts, deck and cosmetics as save',()=>{
 const p=projectPlayer(fixture(base));
 assert.equal(p.gold,750);assert.equal(p.arena.number,4);assert.equal(p.arena.unlocked,5);
 assert.equal(p.collection.total,5);assert.deepEqual(p.collection.finishes,{normal:2,shiny:1,full:2,golden:0});
 assert.equal(p.decks[0].cards[0].count,4);assert.deepEqual(p.cardBacks,['arcane','moon']);
 assert.equal(p.economyAuthority,'legacy-unverified');
});
test('legacy variants, oversubscribed counts, malformed saves',()=>{
 assert.equal(projectPlayer(fixture({...base,cardFinishCounts:undefined,cardFinishes:{wolf:7}})).collection.finishes.golden,1);
 assert.deepEqual(projectPlayer(fixture({...base,cardFinishCounts:{wolf:{golden:99,full:99}}})).collection.finishes,{normal:0,shiny:0,full:0,golden:5});
 for(const bad of [{...base,gold:-1},{...base,version:5},{...base,col:{wolf:-1}}])assert.throws(()=>projectPlayer(fixture(bad)));
});
test('listen only to current UID, clear data on logout, ignore stale callbacks',()=>{
 const states=[],listeners=[];let authCallback,stops=0;
 const auth={currentUser:null};const sdk={auth,db:{},doc:(_,path,id)=>path+'/'+id,onAuthStateChanged:(_,fn)=>{authCallback=fn;return()=>stops++},onSnapshot:(path,opts,fn)=>{listeners.push({path,fn});return()=>stops++}};
 const stop=watchPlayer(sdk,s=>states.push(s));
 const login=uid=>{auth.currentUser={uid,providerData:[{providerId:'google.com'}]};authCallback(auth.currentUser)};
 const snap=(cache=false)=>({exists:()=>true,data:()=>fixture(base),metadata:{fromCache:cache,hasPendingWrites:false}});
 login('a');assert.equal(listeners[0].path,'players/a');listeners[0].fn(snap(true));assert.equal(states.at(-1).status,'cached');
 listeners[0].fn(snap());assert.equal(states.at(-1).status,'synced');
 login('b');assert.equal(states.at(-1).profile,null);listeners[0].fn(snap());assert.equal(states.at(-1).status,'loading');
 listeners[1].fn(snap());assert.equal(states.at(-1).profile.gold,750);
 auth.currentUser=null;authCallback(null);assert.equal(states.at(-1).status,'signed-out');assert.equal(states.at(-1).profile,null);
 stop();assert.equal(stops,4);
});
