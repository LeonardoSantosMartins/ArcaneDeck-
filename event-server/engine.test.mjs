import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {engine} from './engine.mjs';
import {calendar} from './calendar.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');

test('server engine uses real opponents, redacts draws and rejects illegal input',async()=>{
 const browser=await chromium.launch({executablePath:process.env.TEST_CHROME||undefined});
 try{
  await assert.rejects(engine(browser,'elite_rosas','nonexistent'));
  for(const [i,[,enemy]] of calendar[0].stages.entries()){
   const game=await engine(browser,enemy,'howl');
   try{
    assert.equal(game.initial.profile.rank,[3,3,3,4,4,4,5,5][i]);
    const {view}=await game.step();
    assert.equal(typeof view.p[1].hand,'number');
    assert.equal(typeof view.p[0].deck,'number');
    assert.equal(typeof view.p[1].deck,'number');
    for(const action of [{kind:'win',index:0},{kind:'hand',index:999},{kind:'slot',index:-1}]){
     await assert.rejects(game.step({...action,rev:view.revision}));
    }
    if(view.allowed&&!view.prompt){
     const a={kind:'hand',index:0,rev:view.revision};
     await game.step(a);
     await assert.rejects(game.step(a));
    }
   }finally{await game.dispose()}
  }
 }finally{await browser.close()}
});
