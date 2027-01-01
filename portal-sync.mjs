// Read-only portal adapter for Arcane Deck save v4. No writes or session takeover.
export function projectPlayer(doc){
 const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const int=x=>Number.isSafeInteger(x)&&x>=0?x:null;
 const str=x=>typeof x==='string'?x:'';
 const add=(a,b)=>{const n=a+b;if(!Number.isSafeInteger(n))throw Error('Quantidade inválida');return n};
 if(!obj(doc)||typeof doc.payload!=='string'||doc.payload.length>900000||int(doc.revision)===null||doc.revision<1)throw Error('Save indisponível ou inválido');
 const d=JSON.parse(doc.payload);
 if(!obj(d)||d.version!==4||!obj(d.col)||int(d.gold)===null)throw Error('Versão ou saldo do save inválido');
 const totals={normal:0,shiny:0,full:0,golden:0},cards=[];
 for(const [id,total] of Object.entries(d.col)){
  if(int(total)===null)throw Error('Quantidade de carta inválida');
  if(!total)continue;
  const counts={normal:total,shiny:0,full:0,golden:0};
  const bits=Number.isInteger(d.cardFinishes?.[id])?d.cardFinishes[id]&7:0;
  const order=['golden','full','shiny'],selected=d.cardFinishSelected?.[id];
  if(order.includes(selected)){order.splice(order.indexOf(selected),1);order.unshift(selected)}
  for(const kind of order){
   const raw=d.cardFinishCounts===undefined?((bits&({shiny:1,full:2,golden:4}[kind]))?1:0):d.cardFinishCounts?.[id]?.[kind];
   const n=Math.min(int(raw)??0,counts.normal);counts[kind]=n;counts.normal-=n;
  }
  for(const k of Object.keys(totals))totals[k]=add(totals[k],counts[k]);
  cards.push({id,total,...counts});
 }
 const tiers=[[0,'Maré Lunar'],[150,'Flores'],[300,'Bosque'],[550,'Nuvens'],[800,'Dunas'],[1500,'Lua Cheia'],[2400,'Selva'],[3500,'Silvavento'],[5000,'Dragões']];
 const trophies=Math.min(5000,int(d.rankedSeason?.points)??0),peak=Math.max(trophies,Math.min(5000,int(d.arenaBest)??0));
 const i=tiers.reduce((r,t,j)=>trophies>=t[0]?j:r,0);
 const deckList=raw=>Array.isArray(raw)?raw.filter(obj).map(x=>({id:str(x.id),name:str(x.name),king:str(x.king),icon:str(x.icon),cardBack:str(x.cardBack),cards:Object.entries(obj(x.cards)?x.cards:{}).filter(([,n])=>int(n)!==null&&n>0).map(([id,count])=>({id,count}))})):[];
 const decks=deckList(d.rogueDecks),trainingDecks=deckList(d.trainingDecks);
 const list=x=>Array.isArray(x)?[...new Set(x.filter(v=>typeof v==='string'))]:[];
 const ts=doc.updatedAt?.toMillis?.();
 return {revision:doc.revision,name:str(doc.permanentName)||str(doc.nickname)||str(doc.displayName)||str(d.onlineNickname),gold:d.gold,trophies,arena:{number:i+1,name:tiers[i][1],peak,unlocked:tiers.filter(t=>peak>=t[0]).length},collection:{unique:cards.length,total:cards.reduce((n,c)=>add(n,c.total),0),finishes:totals,cards},decks,trainingDecks,activeRogueDeck:str(d.activeRogueDeck),activeTrainingDeck:str(d.activeTrainingDeck),cardBacks:list(d.cardBackUnlocks),deckBoxes:list(d.deckBoxUnlocks),updatedAt:Number.isFinite(ts)?ts:null,economyAuthority:'legacy-unverified'};
}

// Pass the existing Firebase Auth instance and SDK functions from the portal.
// The only Firestore path subscribed to is players/{authenticated uid}.
export function watchPlayer({auth,db,onAuthStateChanged,onSnapshot,doc},emit){
 let closed=false,stopPlayer=()=>{},generation=0;
 const publish=v=>{if(!closed)emit(v)};
 const stopAuth=onAuthStateChanged(auth,user=>{
  stopPlayer();stopPlayer=()=>{};const current=++generation;
  publish({status:user?'loading':'signed-out',profile:null});
  if(!user)return;
  if(!user.providerData?.some(p=>p.providerId==='google.com')){publish({status:'unsupported-account',profile:null});return;}
  stopPlayer=onSnapshot(doc(db,'players',user.uid),{includeMetadataChanges:true},snap=>{
   if(closed||current!==generation||auth.currentUser?.uid!==user.uid)return;
   if(!snap.exists()){publish({status:snap.metadata.fromCache?'offline':'no-profile',profile:null});return;}
   try{
    const profile=projectPlayer(snap.data());
    publish({status:snap.metadata.fromCache?'cached':snap.metadata.hasPendingWrites?'pending':'synced',profile});
   }catch{publish({status:'invalid-save',profile:null})}
  },()=>{if(!closed&&current===generation)publish({status:'read-error',profile:null})});
 },()=>{stopPlayer();stopPlayer=()=>{};generation++;publish({status:'auth-error',profile:null})});
 return ()=>{closed=true;generation++;stopPlayer();stopAuth()};
}
