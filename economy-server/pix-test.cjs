'use strict';
const {onCall,onRequest,HttpsError}=require('firebase-functions/v2/https');
const {defineSecret}=require('firebase-functions/params');
const {getFirestore,FieldValue}=require('firebase-admin/firestore');
const {PACKS,UUID,ID,reference,packFor,paymentMatches,validSignature}=require('./pix-core.cjs');
const token=defineSecret('MP_TEST_ACCESS_TOKEN');
const signature=defineSecret('MP_TEST_WEBHOOK_SECRET');
const opts={region:'southamerica-east1',maxInstances:2,timeoutSeconds:30,memory:'256MiB'};
const callOpts={...opts,enforceAppCheck:true,secrets:[token]};
const err=(code,message)=>{throw new HttpsError(code,message);};
const now=()=>FieldValue.serverTimestamp();
function sandbox(){
 const project=process.env.GCLOUD_PROJECT||process.env.GOOGLE_CLOUD_PROJECT;
 if(!project||!project.startsWith('arcane-pix-test-'))err('failed-precondition','Pix disponível exclusivamente em projeto de testes isolado.');
 return getFirestore();
}
async function config(db,uid){
 const cfg=(await db.doc('economyConfig/pixTest').get()).data();
 if(!cfg||cfg.enabled!==true||!/^\d+$/.test(String(cfg.collectorId))||
 typeof cfg.testPayerEmail!=='string'||!cfg.testPayerEmail.includes('@')||
 !Array.isArray(cfg.testerUids)||(uid&&!cfg.testerUids.includes(uid)))
  err('failed-precondition','Piloto Pix não habilitado para esta conta.');
 return cfg;
}
function auth(req){
 if(!req.auth||req.auth.token.email_verified!==true||req.auth.token.firebase?.sign_in_provider!=='google.com')err('unauthenticated','Entre com uma conta Google verificada.');
 return req.auth.uid;
}
async function mp(path,body,key){
 let res;
 try{res=await fetch('https://api.mercadopago.com'+path,{method:body?'POST':'GET',
 headers:{Authorization:'Bearer '+token.value(),'Content-Type':'application/json',...(key?{'X-Idempotency-Key':key}:{})},
 ...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(12000)});}
 catch{err('unavailable','Serviço Pix indisponível. Repita a mesma operação.');}
 if(!res.ok){console.warn('Pix test provider HTTP',res.status);err('unavailable','Mercado Pago recusou a operação de teste.');}
 return res.json();
}
function publicOrder(o,p){
 const data=p?.point_of_interaction?.transaction_data||{};
 return {requestId:o.requestId,packId:o.packId,cents:o.cents,coins:o.coins,status:o.reversed?'reversed':o.status,
 credited:o.credited===true&&!o.reversed,simulation:true,qrCode:typeof data.qr_code==='string'?data.qr_code:null,
 qrBase64:typeof data.qr_code_base64==='string'?data.qr_code_base64:null};
}
async function settle(db,ref,p,cfg){
 return db.runTransaction(async tx=>{
  const snap=await tx.get(ref),o=snap.data();
  if(!o||!paymentMatches(p,o,cfg.collectorId))err('failed-precondition','Pagamento não corresponde ao pedido de teste.');
  const wallet=db.doc('pixTestWallets/'+o.uid);
  const balanceSnap=await tx.get(wallet);
  const balance=balanceSnap.exists?balanceSnap.data().coins:0;
  if(!Number.isSafeInteger(balance)||balance<0)err('failed-precondition','Saldo simulado inválido.');
  const refunded=Number(p.transaction_amount_refunded||0)>0||['refunded','charged_back'].includes(p.status);
  const grant=p.status==='approved'&&!refunded&&!o.credited&&!o.reversed;
  const reverse=refunded&&o.credited&&!o.reversed;
  const next=balance+(grant?o.coins:0)-(reverse?o.coins:0);
  if(!Number.isSafeInteger(next)||next<0)err('failed-precondition','Saldo simulado fora do limite.');
  if(grant||reverse)tx.set(wallet,{coins:next,simulation:true,updatedAt:now()});
  const update={paymentId:String(p.id),status:String(p.status),credited:o.credited===true||grant,reversed:o.reversed===true||refunded,updatedAt:now()};
  tx.update(ref,update);
  return {...o,...update,simulatedBalance:next};
 });
}
exports.pixTestCatalog=onCall({...opts,enforceAppCheck:true},async req=>{
 const db=sandbox(),uid=auth(req);await config(db,uid);
 return {simulation:true,packs:PACKS};
});
exports.pixTestCreate=onCall(callOpts,async req=>{
 const db=sandbox(),uid=auth(req),cfg=await config(db,uid);
 const data=req.data||{},pack=packFor(data.packId);
 if(!pack||typeof data.requestId!=='string'||!UUID.test(data.requestId)||Object.keys(data).sort().join(',')!=='packId,requestId')err('invalid-argument','Pacote ou identificador inválido.');
 const requestId=data.requestId.toLowerCase(),id=reference(uid,requestId),ref=db.doc('pixTestOrders/'+id);
 const providerKey=id.slice(0,8)+'-'+id.slice(8,12)+'-4'+id.slice(13,16)+'-8'+id.slice(17,20)+'-'+id.slice(20,32);
 const order=await db.runTransaction(async tx=>{
  const old=await tx.get(ref);
  if(old.exists){const o=old.data();if(o.uid!==uid||o.packId!==data.packId)err('already-exists','Operação já associada a outro pacote.');return o;}
  const o={uid,reference:id,requestId,packId:data.packId,cents:pack.cents,coins:pack.coins,status:'creating',credited:false,reversed:false,paymentId:null,createdAt:now()};
  tx.create(ref,o);return o;
 });
 // Provider idempotency key is stable even if a response is lost.
 if(!order.paymentId){const seller=await mp('/users/me');if(String(seller.id)!==String(cfg.collectorId))err('failed-precondition','Credencial não corresponde ao vendedor de teste configurado.');}
 const p=order.paymentId?await mp('/v1/payments/'+order.paymentId):
  await mp('/v1/payments',{transaction_amount:order.cents/100,description:'Arcane Deck - teste '+order.packId,
   payment_method_id:'pix',external_reference:id,payer:{email:cfg.testPayerEmail}},providerKey);
 const saved=await settle(db,ref,p,cfg);
 return {...publicOrder(saved,p),simulatedBalance:saved.simulatedBalance};
});
exports.pixTestStatus=onCall(callOpts,async req=>{
 const db=sandbox(),uid=auth(req),cfg=await config(db,uid);
 if(typeof req.data?.requestId!=='string'||!UUID.test(req.data.requestId))err('invalid-argument','Operação inválida.');
 const ref=db.doc('pixTestOrders/'+reference(uid,req.data.requestId)),o=(await ref.get()).data();
 if(!o||o.uid!==uid)err('not-found','Pedido inexistente.');
 if(!o.paymentId)return publicOrder(o);
 const p=await mp('/v1/payments/'+o.paymentId),saved=await settle(db,ref,p,cfg);
 return {...publicOrder(saved,p),simulatedBalance:saved.simulatedBalance};
});
exports.pixTestWebhook=onRequest({...opts,secrets:[token,signature]},async(req,res)=>{
 if(req.method!=='POST')return res.status(405).end();
 try{
  const db=sandbox(),id=req.query['data.id'];
  if(typeof id!=='string'||!validSignature(id,req.get('x-request-id'),req.get('x-signature'),signature.value()))return res.status(401).end();
  const cfg=await config(db),p=await mp('/v1/payments/'+id);
  if(String(p.id)!==id||typeof p.external_reference!=='string'||! /^[a-f0-9]{64}$/.test(p.external_reference))return res.status(200).end();
  const ref=db.doc('pixTestOrders/'+p.external_reference),o=(await ref.get()).data();
  if(!o)return res.status(200).end();
  if(!paymentMatches(p,o,cfg.collectorId))return res.status(400).end();
  await settle(db,ref,p,cfg);return res.status(200).end();
 }catch(e){console.warn('Pix test webhook failed',e?.code||'unknown');return res.status(503).end();}
});
