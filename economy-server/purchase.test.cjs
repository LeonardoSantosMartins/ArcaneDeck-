'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {purchaseCosmetic}=require('./purchase.cjs');
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const order=(n,productId='back_moon')=>({productId,requestId:id(n)});
function fixture(gold=1000){
 const path='secureEconomy/player',data=new Map([
  ['economyConfig/v1',{purchasePilotEnabled:true}],
  [path,{schema:1,status:'pilot',gold,revision:0,cardBacks:['arcane']}],
  ['shopCatalog/back_moon',{active:true,kind:'cardBack',itemId:'moon',price:600,currency:'gold'}],
  ['shopCatalog/back_tides',{active:true,kind:'cardBack',itemId:'tides',price:750,currency:'gold'}],
 ]);
 // Serialized transaction double tests business logic, not Firestore itself.
 let tail=Promise.resolve();
 const db={doc:p=>p,runTransaction(fn){
  const work=tail.then(async()=>{
   const writes=[];
   const value=await fn({
    get:async p=>({exists:data.has(p),data:()=>structuredClone(data.get(p))}),
    update:(p,v)=>writes.push(['update',p,v]),
    create:(p,v)=>writes.push(['create',p,v]),
   });
   const next=new Map(data);
   for(const [op,p,v] of writes){if(op==='create'&&next.has(p))throw Error('duplicate');next.set(p,{...(op==='update'?next.get(p):{}),...structuredClone(v)});}
   for(const [p,v] of next)data.set(p,v);
   return value;
  });
  tail=work.catch(()=>{});return work;
 }};
 return {data,path,buy:(input,uid='player')=>purchaseCosmetic(db,uid,input,()=>0)};
}
test('server price, exact debit, ownership and receipt',async()=>{
 const {data,path,buy}=fixture();
 const r=await buy(order(1));
 assert.equal(r.charged,600);assert.equal(data.get(path).gold,400);
 assert.deepEqual(data.get(path).cardBacks,['arcane','moon']);assert.equal(data.get(path).revision,1);
 assert.equal(data.get(path+'/receipts/'+id(1)).charged,600);
 const replay=await buy(order(1));assert.equal(replay.replayed,true);assert.equal(data.get(path).gold,400);
 await assert.rejects(buy(order(1,'back_tides')),{code:'already-exists'});
 await assert.rejects(buy(order(2)),{code:'already-exists'});
});
test('insufficient funds, inactive and missing products, disabled pilot',async()=>{
 const {data,path,buy}=fixture(599);
 await assert.rejects(buy(order(1)),{code:'failed-precondition'});
 data.get('shopCatalog/back_moon').active=false;
 await assert.rejects(buy(order(2)),{code:'not-found'});
 data.delete('shopCatalog/back_moon');
 await assert.rejects(buy(order(3)),{code:'not-found'});
 data.get('economyConfig/v1').purchasePilotEnabled=false;
 await assert.rejects(buy(order(4,'back_tides')),{code:'failed-precondition'});
 assert.equal(data.get(path).gold,599);assert.equal(data.get(path).revision,0);
});
test('input injection, no wallet, invalid price, corrupted wallet',async()=>{
 const {data,path,buy}=fixture();
 await assert.rejects(buy({...order(1),price:1}),{code:'invalid-argument'});
 await assert.rejects(buy({...order(1),uid:'victim'}),{code:'invalid-argument'});
 await assert.rejects(buy(order(1),'other'),{code:'failed-precondition'});
 await assert.rejects(buy(order(1),''),{code:'unauthenticated'});
 data.get('shopCatalog/back_moon').price=-10;
 await assert.rejects(buy(order(2)),{code:'failed-precondition'});
 data.get('shopCatalog/back_moon').price=600;
 data.get(path).gold=NaN;
 await assert.rejects(buy(order(3)),{code:'failed-precondition'});
 assert.equal(data.get(path).revision,0);
});
test('two purchases with insufficient combined balance and duplicate requests',async()=>{
 const {data,path,buy}=fixture(1000);
 const results=await Promise.allSettled([buy(order(1)),buy(order(2,'back_tides'))]);
 assert.equal(results.filter(x=>x.status==='fulfilled').length,1);
 assert.equal(data.get(path).gold,400);
 const again=fixture();
 const both=await Promise.all([again.buy(order(1)),again.buy(order(1))]);
 assert.equal(both.filter(r=>r.replayed).length,1);assert.equal(again.data.get(again.path).gold,400);
});
