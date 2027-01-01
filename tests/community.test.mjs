import test from 'node:test';
import assert from 'node:assert/strict';
import {validDeck,tally} from '../community-core.mjs';
const catalog={k:{type:'king'},w:{type:'creature'},e:{type:'energy'},s:{type:'energy',special:true},t:{type:'creature',token:true}};
const deck={name:'Deck',description:'',king:'k',cards:{w:4,e:36}};
test('normal decks: 40–60, separate king, four copies except basic energy, no tokens',()=>{
 assert.equal(validDeck(catalog,deck),true);
 for(const cards of [{w:5,e:35},{w:4,e:35},{e:61},{k:1,e:39},{t:1,e:39},{s:5,e:35},{unknown:1,e:39},{e:40.5}])assert.equal(validDeck(catalog,{...deck,cards}),false);
});
test('new votes and changes replace the old vote, not stack',()=>{
 let state={doubleLikes:0,likes:0,dislikes:0,score:0};
 state=tally(state,0,2);assert.deepEqual(state,{doubleLikes:1,likes:0,dislikes:0,score:2});
 state=tally(state,2,-1);assert.deepEqual(state,{doubleLikes:0,likes:0,dislikes:1,score:-1});
 state=tally(state,-1,1);assert.deepEqual(state,{doubleLikes:0,likes:1,dislikes:0,score:1});
 state=tally(state,0,2);assert.equal(state.score,3);
 assert.throws(()=>tally(state,0,5));
});
