'use strict';
// Isolated test ledger only. Never credits the legacy save or secureEconomy.
const {createHash,createHmac,timingSafeEqual}=require('node:crypto');
const PACKS=Object.freeze({
 pix5:Object.freeze({cents:500,coins:750}),
 pix10:Object.freeze({cents:1000,coins:1500}),
 pix25:Object.freeze({cents:2500,coins:3825}),
 pix50:Object.freeze({cents:5000,coins:7875}),
 pix100:Object.freeze({cents:10000,coins:16050})
});
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ID=/^\d{1,30}$/;
const reference=(uid,requestId)=>createHash('sha256').update(JSON.stringify([uid,requestId.toLowerCase()])).digest('hex');
const packFor=id=>typeof id==='string'&&Object.hasOwn(PACKS,id)?PACKS[id]:null;
function paymentMatches(p,o,collectorId){
 return p&&p.live_mode===false&&ID.test(String(p.id))&&String(p.collector_id)===String(collectorId)&&
 p.external_reference===o.reference&&p.payment_method_id==='pix'&&p.currency_id==='BRL'&&
 typeof p.transaction_amount==='number'&&p.transaction_amount===o.cents/100&&
 (!o.paymentId||o.paymentId===String(p.id));
}
function validSignature(id,requestId,header,key){
 if(!ID.test(id)||typeof requestId!=='string'||!requestId||typeof header!=='string'||!key)return false;
 const parts=header.split(',').map(v=>v.trim().split('='));
 const ts=parts.filter(v=>v[0]==='ts'),v1=parts.filter(v=>v[0]==='v1');
 if(ts.length!==1||v1.length!==1||!/^\d{1,16}$/.test(ts[0][1]||'')||! /^[a-f0-9]{64}$/i.test(v1[0][1]||''))return false;
 const expected=createHmac('sha256',key).update('id:'+id+';request-id:'+requestId+';ts:'+ts[0][1]+';').digest();
 return timingSafeEqual(expected,Buffer.from(v1[0][1],'hex'));
}
module.exports={PACKS,UUID,ID,reference,packFor,paymentMatches,validSignature};
