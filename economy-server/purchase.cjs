'use strict';
// Pilot: never trust or import balances from the legacy client save.
const cosmetics=Object.freeze(['moon','tides','petals','shadow','solar']);
const MAX_GOLD=1000000000;
class EconomyError extends Error {
 constructor(code,message){super(message);this.code=code;}
}
const fail=(code,msg)=>{throw new EconomyError(code,msg);};
function requestInput(input){
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).sort().join(',')!=='productId,requestId')
  fail('invalid-argument','Informe somente o produto e o identificador da operação.');
 if(typeof input.productId!=='string'||!/^back_(moon|tides|petals|shadow|solar)$/.test(input.productId))
  fail('invalid-argument','Produto inválido.');
 if(typeof input.requestId!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.requestId))
  fail('invalid-argument','Identificador de operação inválido.');
 return {productId:input.productId,requestId:input.requestId.toLowerCase()};
}
function validWallet(w){
 return w&&w.schema===1&&w.status==='pilot'&&Number.isSafeInteger(w.gold)&&w.gold>=0&&w.gold<=MAX_GOLD&&
 Number.isSafeInteger(w.revision)&&w.revision>=0&&w.revision<Number.MAX_SAFE_INTEGER&&Array.isArray(w.cardBacks)&&
 w.cardBacks.includes('arcane')&&new Set(w.cardBacks).size===w.cardBacks.length&&w.cardBacks.every(id=>id==='arcane'||cosmetics.includes(id));
}
async function purchaseCosmetic(db,uid,input,serverTimestamp){
 if(typeof uid!=='string'||!uid||uid.includes('/')||uid.length>128)fail('unauthenticated','Autenticação necessária.');
 const {productId,requestId}=requestInput(input);
 const wallet=db.doc('secureEconomy/'+uid),receipt=db.doc('secureEconomy/'+uid+'/receipts/'+requestId);
 const config=db.doc('economyConfig/v1'),product=db.doc('shopCatalog/'+productId);
 return db.runTransaction(async tx=>{
  const previous=await tx.get(receipt);
  if(previous.exists){
   const r=previous.data();
   if(r.productId!==productId)fail('already-exists','Identificador já utilizado em outra compra.');
   return {receiptId:requestId,productId:r.productId,itemId:r.itemId,charged:r.charged,balanceAfter:r.balanceAfter,revision:r.revision,replayed:true};
  }
  const [settings,account,item]=await Promise.all([tx.get(config),tx.get(wallet),tx.get(product)]);
  if(!settings.exists||settings.data().purchasePilotEnabled!==true)fail('failed-precondition','Loja segura ainda não liberada.');
  const w=account.data(),p=item.data();
  if(!validWallet(w))fail('failed-precondition','Carteira segura ainda não habilitada.');
  if(!item.exists||p.active!==true||p.kind!=='cardBack'||p.currency!=='gold'||p.itemId!==productId.slice(5)||!cosmetics.includes(p.itemId))
   fail('not-found','Produto indisponível.');
  if(!Number.isSafeInteger(p.price)||p.price<=0||p.price>MAX_GOLD)fail('failed-precondition','Preço inválido no catálogo.');
  if(w.cardBacks.includes(p.itemId))fail('already-exists','Cosmético já adquirido.');
  if(w.gold<p.price)fail('failed-precondition','Moedas insuficientes.');
  const next={gold:w.gold-p.price,cardBacks:[...w.cardBacks,p.itemId],revision:w.revision+1,updatedAt:serverTimestamp()};
  const r={productId,itemId:p.itemId,charged:p.price,balanceAfter:next.gold,revision:next.revision};
  tx.update(wallet,next);
  tx.create(receipt,{...r,currency:'gold',createdAt:serverTimestamp()});
  return {receiptId:requestId,...r,replayed:false};
 });
}
module.exports={purchaseCosmetic,requestInput,EconomyError};
