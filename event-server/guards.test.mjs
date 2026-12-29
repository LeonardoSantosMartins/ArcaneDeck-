import test from 'node:test';
import assert from 'node:assert/strict';
import {calendar,rules} from './calendar.mjs';
import {Ledger} from './ledger.mjs';
import {service} from './service.mjs';
test('clock, concurrent tabs, replay, cooldown, disconnect, award and expiry',async()=>{
 let time=1000000,outcome=null;
 const event={...calendar[0],start:time,end:time+604800000,state:'active',reward:{name:'Test',id:'fixture',note:0,classification:'fixture',description:'fixture',ruleId:'fixture'}};
 rules.set('fixture',{});
 const ledger=new Ledger(':memory:');
 const api=service(ledger,[event],async enemy=>({initial:{enemy},step:async()=>({view:{},result:outcome}),dispose:async()=>{}}),()=>time);
 const send=body=>api.request('one',{event:event.id,...body});
 const status=()=>send({op:'status'});
 const start=async()=>send({op:'start',deck:'howl',rev:(await status()).revision});
 const args={op:'start',rev:0,deck:'howl',step:7};
 const [a,b]=await Promise.allSettled([send(args),send(args)]);
 assert.equal(a.status,'fulfilled');assert.equal(b.status,'rejected');
 const match=a.value.match,nonce=a.value.nonce;
 assert.equal((await status()).step,0);
 await assert.rejects(send({op:'win',match,nonce}));
 await assert.rejects(send({op:'act',kind:'setResult',match,nonce}));
 await send({op:'act',kind:'hand',index:0,rev:1,match,nonce});
 await assert.rejects(send({op:'forfeit',match,nonce}));
 time+=59000;
 await send({op:'poll',match});
 time+=60001;await api.sweep();
 assert.equal((await status()).ready,time+21600000);
 await assert.rejects(send({...args,rev:2,now:time+86400000}));
 time+=21600000;
 await assert.rejects(send(args));
 const again=await start();
 await send({...again,op:'forfeit'});
 time+=21600000;
 outcome='win';
 for(let i=0;i<8;i++){
  const visible=(await status()).event;
  assert.equal(visible.reward?.id,i===7?'fixture':undefined);
  assert.equal(visible.stageRewards.length,i+1);
  assert.ok(visible.stageRewards[i].gold>0);
  if(i===3){
   outcome='loss';await start();await assert.rejects(start());
   assert.equal((await status()).step,3);time+=21600000;outcome='win';
  }
  const r=await start();assert.equal(r.earned,i===7);
 }
 await assert.rejects(start());
 const last=ledger.db.prepare('SELECT id FROM matches ORDER BY rowid DESC LIMIT 1').get();
 assert.equal(ledger.close(last.id,event,'win',time),false);
 assert.equal(ledger.db.prepare('SELECT count(*) n FROM inventory').get().n,1);
 time=event.end;
 assert.equal((await send(args)).event,undefined);
 assert.equal(ledger.status('one',event).step,8);
});

test('authenticated event purge removes only that player, even outside the event',async()=>{
 const ledger=new Ledger(':memory:');
 const event={...calendar[0],start:0,end:10000,state:'active'};
 for(const uid of ['one','two']){
  const id=ledger.start(uid,event,0,{enemy:event.stages[0][1]},1);
  ledger.db.prepare('INSERT INTO audit VALUES(?,?,?)').run(id,1,'test');
  ledger.db.prepare('INSERT INTO inventory VALUES(?,?,?,?)').run(uid,event.id,'{}',1);
 }
 const api=service(ledger,[event],async()=>{throw Error('unused')},()=>20000);
 assert.deepEqual(await api.request('one',{op:'resetProgress',uid:'two'}),{reset:true});
 for(const table of ['runs','matches','inventory']){
  assert.equal(ledger.db.prepare('SELECT count(*) n FROM '+table+' WHERE uid=?').get('one').n,0);
  assert.equal(ledger.db.prepare('SELECT count(*) n FROM '+table+' WHERE uid=?').get('two').n,1);
 }
 assert.equal(ledger.db.prepare('SELECT count(*) n FROM audit').get().n,1);
});
