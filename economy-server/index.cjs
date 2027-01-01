'use strict';
const {onCall,HttpsError}=require('firebase-functions/v2/https');
const {initializeApp}=require('firebase-admin/app');
const {getFirestore,FieldValue}=require('firebase-admin/firestore');
const {purchaseCosmetic,EconomyError}=require('./purchase.cjs');
initializeApp();
const db=getFirestore();
// App Check is mandatory. No production client calls the pilot yet.
exports.purchaseCosmetic=onCall({region:'southamerica-east1',enforceAppCheck:true,maxInstances:3,timeoutSeconds:20,memory:'256MiB'},async req=>{
 if(!req.auth)throw new HttpsError('unauthenticated','Entre com sua conta.');
 if(req.auth.token.email_verified!==true||req.auth.token.firebase?.sign_in_provider!=='google.com')
  throw new HttpsError('permission-denied','É necessário um login Google verificado.');
 try{return await purchaseCosmetic(db,req.auth.uid,req.data,()=>FieldValue.serverTimestamp());}
 catch(e){
  if(e instanceof EconomyError)throw new HttpsError(e.code,e.message);
  console.error('Economy transaction failed',e?.code||'unknown');
  throw new HttpsError('internal','Não foi possível concluir a compra. Tente novamente com o mesmo identificador.');
 }
});

// Test endpoints refuse all projects except the explicitly named sandbox.
Object.assign(exports,require('./pix-test.cjs'));
