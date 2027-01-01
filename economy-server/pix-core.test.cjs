'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createHmac}=require('node:crypto');
const {PACKS,packFor,reference,paymentMatches,validSignature}=require('./pix-core.cjs');
test('catalog prices and server-calculated coin bonuses',()=>{
 assert.deepEqual(Object.values(PACKS).map(p=>[p.cents,p.coins]),[[500,750],[1000,1500],[2500,3825],[5000,7875],[10000,16050]]);
 for(const k of ['__proto__','constructor','pix999',null])assert.equal(packFor(k),null);
});
test('reference stable and scoped to user',()=>{
 const id='12345678-1234-4234-8234-123456789abc';
 assert.equal(reference('u',id),reference('u',id.toUpperCase()));
 assert.notEqual(reference('u',id),reference('v',id));
});
test('reject live, mismatched, wrong collector, wrong currency, wrong payment',()=>{
 const order={reference:'a',cents:500,paymentId:'42'};
 const p={live_mode:false,id:42,collector_id:7,external_reference:'a',payment_method_id:'pix',currency_id:'BRL',transaction_amount:5};
 assert.equal(paymentMatches(p,order,7),true);
 for(const changes of [{live_mode:true},{live_mode:undefined},{id:43},{collector_id:8},{external_reference:'b'},{payment_method_id:'visa'},{currency_id:'USD'},{transaction_amount:4.99}])assert.equal(paymentMatches({...p,...changes},order,7),false);
});
test('webhook accepts correct HMAC only',()=>{
 const id='42',rid='abc',ts='1234567890',key='fake-test-key';
 const sig=createHmac('sha256',key).update('id:42;request-id:abc;ts:'+ts+';').digest('hex');
 const hdr='ts='+ts+',v1='+sig;
 assert.equal(validSignature(id,rid,hdr,key),true);
 assert.equal(validSignature('43',rid,hdr,key),false);
 assert.equal(validSignature(id,rid,hdr,'wrong'),false);
 assert.equal(validSignature(id,rid,'ts='+ts+',v1=abc',key),false);
 assert.equal(validSignature(id,rid,hdr+',v1='+sig,key),false);
});
