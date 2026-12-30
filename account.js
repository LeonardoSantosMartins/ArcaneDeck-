// One account document, optimistic revision checks and a durable local outbox.
const ACCOUNT_MAX_BYTES=900000;
const accountUuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function cloudEnvelope(doc){
 if(!doc||!Number.isSafeInteger(doc.revision)||doc.revision<1||typeof doc.payload!=='string'||typeof doc.writer!=='string'||!Number.isSafeInteger(doc.seq)||doc.seq<0)throw Error('Save da nuvem inválido.');
 return doc;
}
function cloudDecision(current,entry){
 const revision=current?.revision||0;
 if(current&&current.writer===entry.writer&&current.seq===entry.seq){
   if(current.payload!==entry.payload)throw Error('Identificador de gravação inconsistente.');
   return 'already';
 }
 if(revision===entry.base||current&&current.writer===entry.writer&&current.seq<entry.seq)return 'write';
 return 'conflict';
}
function accountPayload(data){
 const text=JSON.stringify(data);
 if(new Blob([text]).size>ACCOUNT_MAX_BYTES)throw Error('O save chegou ao limite de tamanho da nuvem. Preserve uma cópia e contate o suporte.');
 return text;
}
const RANK_TROPHY_LIMIT=5000;
function accountRank(value){
 return value&&Number.isSafeInteger(value.points)&&value.points>=0&&value.results&&typeof value.results==='object'&&!Array.isArray(value.results)?{points:Math.min(RANK_TROPHY_LIMIT,value.points),results:value.results}:{points:0,results:{}};
}

// Only recover a recent interactive login already authenticated by Firebase.
function freshGoogleLogin(intent,u,now=Date.now()){
 const at=intent?.at,signed=Date.parse(u?.metadata?.lastSignInTime||'');
 return ['popup','redirect'].includes(intent?.mode)&&Number.isFinite(at)&&at<=now&&now-at<=600000&&u?.providerData?.some(p=>p.providerId==='google.com')===true&&signed>=at-10000&&signed<=now+10000;
}
// Guest saves are isolated from cloud accounts and legacy migration.
const GUEST_SAVE_KEY='arcane.guest.save.v1',GUEST_MODE_KEY='arcane.guest.mode.v1';
function freshProfileAllowed(remote,requested,linking){return remote===null&&requested&&!linking;}
function guestTransferDecision(remote,guest){
 if(!guest)return 'none';
 if(!remote)return 'import';
 return JSON.parse(remote.payload).onlineProfile===guest.onlineProfile?'resume':'keep-cloud';
}
(()=>{
'use strict';
const gate=document.querySelector('#accountGate');
const isReferee=window!==top&&location.search==='?referee';
const screens=()=>document.querySelectorAll('.screen,#net');
function lock(locked){for(const s of screens())s.inert=locked;gate.hidden=!locked;window.dispatchEvent(new Event("arcane-access-change"));}
if(isReferee){lock(false);return;}
lock(true);
// A blocked cloud session must not block installation of the next login screen.
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
   const offer=()=>{
     if(!reg.waiting||gate.hidden||gate.querySelector('#entryUpdate'))return;
     const button=document.createElement('button');
     button.type='button';button.id='entryUpdate';button.textContent='Atualizar jogo';
     button.onclick=()=>location.assign('./entrar.html');
     gate.querySelector('article').prepend(button);
   };
   const watch=w=>w?.addEventListener('statechange',()=>{if(w.state==='installed')setTimeout(offer,100);});
   offer();watch(reg.installing);reg.addEventListener('updatefound',()=>watch(reg.installing));
 }).catch(()=>{});
}
let auth,db,api,user=null,ref=null,ready=false,starting=false,signingOut=false,revision=0,seq=0,writer=crypto.randomUUID(),pending=null,pendingRaw=null,lastPayload='',timer=null,inflight=null,conflict=false;
const status=()=>document.querySelector('#accountSync'),message=()=>gate.querySelector('#accountMessage'),login=()=>gate.querySelector('#googleLogin'),retry=()=>gate.querySelector('#accountRetry');
const outbox=uid=>'arcane.account.outbox.v1.'+uid;
const legacyClaim='arcane.account.legacy.owner.v1';
// Shared by tabs of the same browser, never reused for a new Google sign-in.
const sessionKey=uid=>'arcane.session.v1.'+uid;
const displacedNotice='arcane.session.displaced',intentKey='arcane.auth.intent.v1';
const alt=document.createElement('button');alt.type='button';alt.id='googleRedirectLogin';alt.textContent='Usar entrada sem pop-up';alt.disabled=true;
login().after(alt);
function buttons(disabled){login().disabled=alt.disabled=disabled;}
function readIntent(){try{const p=JSON.parse(sessionStorage.getItem(intentKey)||'null');return p&&['popup','redirect'].includes(p.mode)&&Date.now()-p.at>=0&&Date.now()-p.at<=600000?p:null;}catch{return null;}}
function clearIntent(){try{sessionStorage.removeItem(intentKey);}catch{}}
function writeIntent(mode){try{sessionStorage.setItem(intentKey,JSON.stringify({mode,at:Date.now()}));}catch{}}
let sessionId='',watch=null,displaced=false,popup=false,watchFailed=false;
let guestMode=false,guestRaw=null,guestStarting=false,betaLoad=null;
let authStage='Autenticação';
const freshButton=gate.querySelector('#createCloudAccount');
const guestButton=gate.querySelector('#guestLogin'),guestForm=gate.querySelector('#guestCreate'),linkButton=document.querySelector('#accountLink');
const guestName=guestForm.querySelector('input'),guestPreview=guestForm.querySelector('[data-guest-preview]'),guestLetter=guestForm.querySelector('[data-guest-letter]');
function mode(){try{return localStorage.getItem(GUEST_MODE_KEY)||'';}catch{return '';}}
function guestExists(){try{return localStorage.getItem(GUEST_SAVE_KEY)!==null;}catch{return false;}}
function guestButtonLabel(){guestButton.textContent=guestExists()?'Continuar como convidado':'Entrar como convidado';}
function loadBeta(){
 if(!betaLoad)betaLoad=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='./beta.js?v=6.7.32';s.onload=resolve;s.onerror=()=>{s.remove();reject(Error('Não foi possível carregar o jogo.'));};document.body.append(s);}).catch(e=>{betaLoad=null;throw e;});
 return betaLoad;
}
function guestSettings(){
 document.querySelector('#accountName').textContent=D.onlineNickname;
 document.querySelector('#accountEmail').textContent='Progresso apenas neste dispositivo';
 document.querySelector('#accountType').textContent='Convidado';
 document.querySelector('#accountAvatar').textContent='C';
 document.querySelector('#accountLogout').textContent='Sair do convidado';
 linkButton.hidden=false;
 syncLabel('Progresso salvo neste dispositivo ✓');
}
function guestStore(data){
 if(!guestMode||!ready)return false;
 try{
  if(localStorage.getItem(GUEST_SAVE_KEY)!==guestRaw)throw Error('O convidado foi alterado em outra aba. Reabra o jogo.');
  const raw=accountPayload(data);if(raw!==guestRaw)localStorage.setItem(GUEST_SAVE_KEY,raw);
  guestRaw=raw;syncLabel('Progresso salvo neste dispositivo ✓');return true;
 }catch(e){SAVE.blocked=true;syncLabel(describe(e),true);toast('Não foi possível salvar o convidado. Preserve este dispositivo e reabra o jogo.');return false;}
}
async function enterGuest(name,resume=false){
 if(starting||popup||guestStarting||ready)return;
 guestStarting=true;guestButton.disabled=true;buttons(true);
 try{
  const old=localStorage.getItem(GUEST_SAVE_KEY);
  let data;
  if(old===null){
   const n=cleanName(name);if(!n)throw Error('Escolha um nome válido de até 22 caracteres.');
   data=prepare({...SAVE.def(),battleIntro:'pending'});data.onlineNickname=n;
  }else{data=prepare(JSON.parse(old));if(!cleanName(data.onlineNickname))throw Error('Nome do convidado inválido.');}
  const raw=accountPayload(data);
  if(localStorage.getItem(GUEST_SAVE_KEY)!==old)throw Error('O convidado foi alterado em outra aba.');
  localStorage.setItem(GUEST_SAVE_KEY,raw);localStorage.setItem(GUEST_MODE_KEY,'guest');guestRaw=raw;
  // A new page starts guest mode without starting Firebase or retaining cloud listeners.
  if(!resume){clearIntent();location.replace(location.pathname);return;}
  clearIntent();guestMode=true;D=data;ready=true;SAVE.blocked=false;
  guestForm.hidden=true;message().textContent='Carregando seu duelista…';
  await loadBeta();guestSettings();toMenu();lock(false);window.ArcaneLesson?.offer();
 }catch(e){ready=false;guestMode=false;lock(true);fail(e);}
 finally{guestStarting=false;guestButton.disabled=false;guestButtonLabel();}
}
function showGuestForm(){
 if(ready||guestStarting)return;
 if(starting||popup||displaced||signingOut){location.replace('?local=1');return;}
 if(guestExists()){enterGuest();return;}
 guestForm.hidden=false;guestButton.hidden=freshButton.hidden=true;login().hidden=alt.hidden=true;retry().hidden=true;
 message().textContent='Crie seu duelista convidado';guestName.focus();
}
guestName.addEventListener('input',()=>{const n=guestName.value.trim();guestPreview.textContent=n||'Seu duelista';guestLetter.textContent=n.charAt(0).toUpperCase()||'?';});
guestForm.querySelector('[data-quick]').onclick=()=>enterGuest('Duelista'+crypto.getRandomValues(new Uint32Array(1))[0]%1000000);
guestForm.addEventListener('submit',e=>{e.preventDefault();enterGuest(guestName.value);});
guestForm.querySelector('[data-guest-back]').onclick=()=>{if(new URLSearchParams(location.search).get('local')==='1'){location.replace(location.pathname);return;}guestForm.hidden=true;guestButton.hidden=freshButton.hidden=false;login().hidden=alt.hidden=false;message().textContent='Escolha como deseja entrar.';};
guestButton.onclick=showGuestForm;guestButtonLabel();
freshButton.onclick=()=>{
 if(starting||popup||guestStarting||ready)return;
 try{localStorage.setItem(GUEST_MODE_KEY,'fresh');clearIntent();if(login().onclick&&!displaced&&!signingOut){buttons(false);message().textContent='Escolha outro e-mail Google. Use o botão do Google para criar o perfil.';alt.focus();}else location.reload();}catch(e){fail(e);}
};
function linkGuest(){
 if(!guestMode||!ready||G&&!G.over||!document.querySelector('#net').hidden||D.purchase)return toast('Volte ao menu e conclua as ações pendentes.');
 if(!guestStore(D))return;
 if(!confirm('Vincular este convidado a uma conta Google? Seu progresso local será preservado até confirmar a transferência.'))return;
 try{localStorage.setItem(GUEST_MODE_KEY,'link');clearIntent();location.reload();}catch(e){toast(describe(e));}
}
linkButton.onclick=linkGuest;
function loseSession(){
 if(displaced)return;
 displaced=true;ready=false;signingOut=true;SAVE.blocked=true;
 clearTimeout(timer);watch?.();lock(true);
 const notice='Sua conta foi aberta em outro dispositivo. Entre novamente para jogar aqui.';
 message().textContent=notice+' Reabra pelo botão abaixo.';buttons(true);retry().hidden=false;clearIntent();
 try{sessionStorage.setItem(displacedNotice,notice)}catch{}
 // Keep the outbox and stop here instead of repeatedly reloading.
 try{if(auth.currentUser?.uid===user?.uid&&localStorage.getItem(sessionKey(user.uid))===sessionId){
   retry().disabled=true;
   api.signOut(auth).catch(e=>console.warn(e)).finally(()=>{retry().disabled=false;});
 }}catch(e){retry().disabled=false;console.warn(e);}
}
function verifySession(doc){
 if(displaced||doc&&doc.activeSession!==sessionId){
  const err=Error('Sessão encerrada em outro dispositivo.');
  err.displaced=true;throw err;
 }
}
async function enterSession(u,interactive){
 const key=sessionKey(u.uid),saved=localStorage.getItem(key);
 sessionId=interactive?crypto.randomUUID():(saved||crypto.randomUUID());
 localStorage.setItem(key,sessionId);
 const remote=await api.runTransaction(db,async tx=>{
  const snap=await tx.get(ref);
  if(auth.currentUser?.uid!==u.uid||displaced)throw Error('Sessão alterada.');
  if(!snap.exists())return null;
  const current=cloudEnvelope(snap.data());
  if(!interactive&&current.activeSession)verifySession(current);
  if(current.activeSession!==sessionId)tx.update(ref,{activeSession:sessionId});
  return {...current,activeSession:sessionId};
 });
 return remote;
}
let artOwner=false,artEnabled=false;
async function isArtOwner(u){
 if(!u.emailVerified||!u.providerData.some(p=>p.providerId==='google.com'))return false;
 try{
  const digest=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),x=>x.toString(16).padStart(2,'0')).join('');
  // Retain the original UID restriction. Additional developer requires the
  // verified Google email and the independently protected Firestore flag.
  if(await digest(u.uid)==='acf20178ce8acf6cd1fbb6a21b45c2c6086d758c7e98f8da27ef6ceb9434bec3')return true;
  const email=String(u.email||'').trim().toLowerCase();
  if(!email||!u.providerData.some(p=>p.providerId==='google.com'&&String(p.email||'').trim().toLowerCase()===email))return false;
  return await digest(email)==='f35a8ab39e54d7ec13dd5d800e1d6edf310362d049eb7c2797df00bd06c75bb9';
 }catch{return false;}
}
function canOpenLore(){
 return gate.hidden&&canFrameArt();
}
function canFrameArt(){
 return ready&&!guestMode&&!conflict&&!signingOut&&!displaced&&artOwner&&artEnabled&&auth?.currentUser?.uid===user?.uid;
}
function setArtAccess(profile){
 const enabled=artOwner&&profile?.artDeveloper===true;
 if(artEnabled===enabled)return;
 artEnabled=enabled;
 window.dispatchEvent(new Event("arcane-access-change"));
 if(ready)syncEnemyCatalogAccess();
 if(!enabled){
  inspector.querySelector('[data-framing-open]')?.remove();
  if(inspector.querySelector('.framing-workspace')){inspector.close();inspector.replaceChildren();}
 }
 if(ready&&document.querySelector('#col').classList.contains('on'))edRender();
}
function watchSession(){
 watch?.();
 watch=api.onSnapshot(ref,{includeMetadataChanges:true},snap=>{
  if(displaced||signingOut||snap.metadata.fromCache||snap.metadata.hasPendingWrites)return;
  if(!snap.exists()||snap.data().activeSession!==sessionId)return loseSession();
  setArtAccess(snap.data());
 },e=>{
  if(displaced||signingOut)return;
  watchFailed=true;ready=false;SAVE.blocked=true;lock(true);fail(e);
 });
}
function describe(e){
 const code=e?.code||'';
 if(code==='auth/unauthorized-domain')return 'Domínio não autorizado no Firebase.';
 if(code==='auth/operation-not-allowed')return 'O provedor Google ainda não está habilitado.';
 if(code==='auth/popup-blocked')return 'O navegador bloqueou a janela Google. Tente Entrar sem pop-up.';
 if(code==='auth/web-storage-unsupported'||code==='auth/unsupported-persistence-type')return 'O navegador não disponibilizou o armazenamento do login. Use uma aba normal e confira os cookies.';
 if(code==='auth/missing-initial-state'||code==='auth/redirect-cancelled-by-user')return 'O retorno do Google não foi concluído. Tente o outro método de entrada.';
 if(code==='auth/popup-closed-by-user'||code==='auth/cancelled-popup-request')return 'Login cancelado. Tente novamente.';
 if(code==='permission-denied')return 'O Firestore recusou o acesso à conta.';
 if(code==='unavailable'||code==='auth/network-request-failed')return 'Conexão indisponível. Confira sua internet.';
 return e?.message||'Não foi possível conectar à conta.';
}
function syncLabel(text,error=false){
 const n=status();if(n){n.textContent=text;n.classList.toggle('accountError',error);}
 const s=document.querySelector('#accountNotice');if(s){s.hidden=!error;s.querySelector('span').textContent=text;}
}
function fail(e){
 console.error('Arcane account:',authStage,e);if((guestMode&&ready)||(!guestForm.hidden&&!guestStarting))return;
 message().textContent=describe(e)+(e?.code?' ('+e.code+')':'')+(e?.code==='permission-denied'?' · Etapa: '+authStage+'. Você pode entrar como convidado ou escolher outra conta.':'');
 buttons(!login().onclick||displaced||signingOut);retry().hidden=false;
 guestButton.disabled=freshButton.disabled=false;
}
function getPending(uid){
 const raw=localStorage.getItem(outbox(uid));if(raw===null)return null;
 const e=JSON.parse(raw);
 if(!e||typeof e.payload!=='string'||!Number.isSafeInteger(e.base)||e.base<0||typeof e.writer!=='string'||!Number.isSafeInteger(e.seq)||e.seq<1)throw Error('Cópia local de recuperação inválida.');
 return {raw,entry:e};
}
function persistPending(entry){
 const key=outbox(user.uid);
 if(localStorage.getItem(key)!==pendingRaw)throw Error('Outra aba alterou este progresso. Reabra o jogo.');
 const raw=JSON.stringify(entry);localStorage.setItem(key,raw);
 pendingRaw=raw;pending=entry;
}
function clearPending(entry){
 if(pending!==entry)return;
 const key=outbox(user.uid);
 if(localStorage.getItem(key)!==pendingRaw)throw Error('Outra aba alterou este progresso.');
 localStorage.removeItem(key);pending=null;pendingRaw=null;
}
async function readRemote(){const snap=await api.getDocFromServer(ref);return snap.exists()?cloudEnvelope(snap.data()):null;}
function accountIdentity(data,u){
 const raw=typeof data.onlineNickname==='string'?data.onlineNickname.trim():'';
 const nickname=/^[\p{L}\p{N} ._-]{1,22}$/u.test(raw)?raw:'';
 const googleName=u.providerData.find(p=>p.providerId==='google.com')?.displayName||'';
 return {email:u.email||'',nickname,displayName:nickname||googleName||u.displayName||''};
}
// Firebase Auth supplies the account creation and actual sign-in timestamps.
function loginDatePatch(current,u){
 const first=Date.parse(u.metadata?.creationTime||'');
 const last=Date.parse(u.metadata?.lastSignInTime||'');
 const patch={};
 const storedFirst=current?.firstLoginAt?.toMillis?.();
 const storedLast=current?.lastLoginAt?.toMillis?.();
 if(Number.isFinite(first)&&(!Number.isFinite(storedFirst)||storedFirst!==first))
   patch.firstLoginAt=api.Timestamp.fromMillis(first);
 if(Number.isFinite(last)&&(!Number.isFinite(storedLast)||last>storedLast))
   patch.lastLoginAt=api.Timestamp.fromMillis(last);
 return patch;
}
async function syncLoginDates(u){
 const destination=ref;
 await api.runTransaction(db,async tx=>{
   if(auth.currentUser?.uid!==u.uid)throw Error('Sessão alterada.');
   const snap=await tx.get(destination);
   if(!snap.exists())throw Error('Perfil da conta não encontrado.');
   verifySession(snap.data());
   const patch=loginDatePatch(snap.data(),u);
   if(Object.keys(patch).length)tx.update(destination,patch);
 });
}
let profileJob=Promise.resolve();
function syncAuthNickname(identity,u){
 if(auth.currentUser?.uid!==u.uid)return;
 const label=document.querySelector('#accountName');
 if(label)label.textContent=identity.displayName||u.email||'Conta Google';
 if(!identity.nickname)return;
 profileJob=profileJob.then(async()=>{
   if(auth.currentUser?.uid!==u.uid||auth.currentUser.displayName===identity.nickname)return;
   await api.updateProfile(auth.currentUser,{displayName:identity.nickname});
 }).catch(e=>console.warn('Arcane: apelido salvo no Firestore; perfil Auth será sincronizado no próximo login.',e));
}
async function commit(entry){
 const destination=ref,uid=user.uid,identity=accountIdentity(JSON.parse(entry.payload),user);
 return api.runTransaction(db,async tx=>{
   if(displaced||auth.currentUser?.uid!==uid)throw Error('Sessão alterada.');
   const snap=await tx.get(destination),current=snap.exists()?cloudEnvelope(snap.data()):null;
   verifySession(current);
   if(current?.permanentName){delete identity.nickname;delete identity.displayName;}
   const decision=cloudDecision(current,entry);
   if(decision==='already')return current.revision;
   if(decision==='conflict'){const error=Error('Existe um progresso mais recente em outro dispositivo. Sua cópia local foi preservada.');error.conflict=true;throw error;}
   const next=(current?.revision||0)+1;
   tx.set(destination,{activeSession:sessionId,revision:next,writer:entry.writer,seq:entry.seq,payload:entry.payload,...identity,...loginDatePatch(current,user),updatedAt:api.serverTimestamp()},{merge:true});
   return next;
 });
}
function conflictStop(e){
 conflict=true;SAVE.blocked=true;lock(true);
 message().textContent=describe(e)+' Reabra para escolher o progresso da nuvem.';
 login().disabled=true;retry().hidden=false;syncLabel('Conflito de progresso · cópia local preservada',true);
}
function schedule(){
 if(!ready||conflict)return;
 clearTimeout(timer);timer=setTimeout(()=>{flush().catch(()=>{});},600);
}
async function flush(){
 if(guestMode){if(!guestStore(D))throw Error('Não foi possível salvar o convidado.');return;}
 clearTimeout(timer);
 if(displaced)throw Error('Sessão encerrada.');
 if(conflict)throw Error('Resolva o conflito antes de sair.');
 if(inflight)return inflight;
 if(!pending)return;
 const job=(async()=>{
   while(pending){
     const entry=pending;revision=await commit(entry);
     if(pending===entry)clearPending(entry);
     // Newer snapshots from this same writer are safe even if their base predates this commit.
   }
   syncLabel('Progresso salvo na nuvem ✓');
   syncAuthNickname(accountIdentity(JSON.parse(lastPayload),user),user);
 })();
 inflight=job;
 try{await job;}
 catch(e){if(e.displaced)loseSession();else if(e.conflict||/Outra aba/.test(e.message))conflictStop(e);else syncLabel('Progresso local pendente · reconecte para sincronizar',true);throw e;}
 finally{inflight=null;}
}
function store(data){
 if(guestMode)return guestStore(data);
 if(!ready||conflict||auth.currentUser?.uid!==user?.uid)return false;
 try{
   const text=accountPayload(data);
   if(text===lastPayload)return true;
   const entry={base:revision,writer,seq:++seq,payload:text};
   persistPending(entry);lastPayload=text;syncLabel('Sincronizando progresso…');schedule();return true;
 }catch(e){SAVE.blocked=true;syncLabel(describe(e),true);if(/Outra aba/.test(e.message))conflictStop(e);return false;}
}
function migrateLegacy(uid){
 const owner=localStorage.getItem(legacyClaim);
 const raw=localStorage.getItem(SAVE.k)??localStorage.getItem(SAVE.previous)??localStorage.getItem(SAVE.legacy);
 if(!raw||owner&&owner!==uid)return {...SAVE.def(),battleIntro:'pending'};
 if(owner!==uid&&!confirm('Encontramos progresso antigo neste navegador. Vincular este progresso à conta '+(user.email||'Google')+'? Se cancelar, sua conta começará do zero e o save antigo permanecerá no navegador.'))return {...SAVE.def(),battleIntro:'pending'};
 const data=SAVE.migrate(JSON.parse(raw));
 const profile=localStorage.getItem('arcane.beta.profile');
 if(accountUuid.test(profile||'')){
   data.onlineProfile=profile;
   try{data.rankedSeason=accountRank(JSON.parse(localStorage.getItem('arcane.beta.season.1.'+profile)||'null'));}catch{}
 }
 try{const history=JSON.parse(localStorage.getItem('arcane.beta.opponents')||'null');if(history&&typeof history==='object'&&!Array.isArray(history))data.rankedHistory=history;}catch{}
 data.onlineNickname=(localStorage.getItem('arcane.beta.nickname')||'').slice(0,40);
 // Reserve the legacy import for this UID; keep original keys untouched.
 localStorage.setItem(legacyClaim,uid);
 return data;
}
function prepare(data){
 data=normalizeDecks(SAVE.migrate(data));
 if(!accountUuid.test(data.onlineProfile||''))data.onlineProfile=crypto.randomUUID();
 data.rankedSeason=accountRank(data.rankedSeason);
 if(!data.rankedHistory||typeof data.rankedHistory!=='object'||Array.isArray(data.rankedHistory))data.rankedHistory={};
 return data;
}
function freshResetDuelist(oldProfile){
 // Construct a new save, never merge the previous one.
 const data=prepare(SAVE.def());
 if(!accountUuid.test(data.onlineProfile)||data.onlineProfile===oldProfile)throw Error('Não foi possível criar um novo perfil.');
 return data;
}
function cleanName(value){
 const n=String(value||'').normalize('NFC').trim().replace(/\s+/gu,' ');
 return /^[A-Za-z0-9À-ÖØ-öø-ÿ._ -]{1,22}$/.test(n)&&/[A-Za-z0-9À-ÖØ-öø-ÿ]/.test(n)?n:'';
}
async function reserveName(u,n){
 if(!n||cleanName(n)!==n)throw Error('Nome inválido.');
 const slot=api.doc(db,'usernames','n-'+n.toLowerCase());
 return api.runTransaction(db,async tx=>{
  const snapshot=await tx.get(ref),profile=snapshot.data();
  if(auth.currentUser?.uid!==u.uid||!profile||displaced)throw Error('Sessão alterada.');
  verifySession(profile);
  if(profile.permanentName)return profile.permanentName;
  // Creation and profile binding must succeed together. No reads of other players.
  tx.set(slot,{uid:u.uid});
  tx.update(ref,{permanentName:n,nickname:n,displayName:n});
  return n;
 });
}
async function chooseName(u,existing){
 const initial=cleanName(existing);
 if(initial){
  try{return await reserveName(u,initial)}
  catch(e){if(e.code!=='permission-denied')throw e;}
 }
 const form=gate.querySelector('#chooseName'),input=form.querySelector('input'),submit=form.querySelector('button');
 const notice=form.querySelector('[role=status]');
 message().textContent='Escolha seu nome de jogador';
 login().hidden=alt.hidden=guestButton.hidden=freshButton.hidden=true;form.hidden=false;
 notice.textContent=initial?'Esse nome já está em uso. Escolha outro.':'';
 input.focus();
 try{
  return await new Promise((resolve,reject)=>{
   form.querySelector('[data-cancel-name]').onclick=()=>{
     if(submit.disabled)return;
     localStorage.setItem(GUEST_MODE_KEY,'choose');clearIntent();location.replace(location.pathname);
   };
   form.onsubmit=async e=>{
    e.preventDefault();
    if(submit.disabled)return;
    const n=cleanName(input.value);
    if(!n){notice.textContent='Use de 1 a 22 caracteres, com pelo menos uma letra ou número.';return;}
    input.value=n;
    if(!confirm('Usar “'+n+'” como nome público? Você poderá alterá-lo nas configurações.'))return;
    submit.disabled=true;input.disabled=true;notice.textContent='Reservando nome…';
    try{resolve(await reserveName(u,n))}
    catch(error){
     if(error.displaced||auth.currentUser?.uid!==u.uid){reject(error);return;}
     notice.textContent=error.code==='permission-denied'?'Nome indisponível. Escolha outro.':describe(error);
     submit.disabled=false;input.disabled=false;input.focus();
    }
   };
  });
 }finally{form.hidden=true;form.onsubmit=null;login().hidden=alt.hidden=guestButton.hidden=freshButton.hidden=false;}
}
async function bootstrap(u,interactive=false){
 if(starting||guestMode||guestStarting)return;starting=true;buttons(true);freshButton.disabled=true;retry().hidden=true;
 message().textContent='Carregando seu progresso…';
 try{
   user=u;ref=api.doc(db,'players',u.uid);
   const selectedMode=mode(),linking=selectedMode==='link',freshRequested=selectedMode==='fresh';
   const hadSession=localStorage.getItem(sessionKey(u.uid))!==null;
   const transferRaw=linking?localStorage.getItem(GUEST_SAVE_KEY):null;
   const transfer=transferRaw!==null?prepare(JSON.parse(transferRaw)):null;
   authStage='Acesso ao perfil';let remote=await enterSession(u,interactive);clearIntent();
   const freshStart=freshProfileAllowed(remote,freshRequested||hadSession,linking);
   if(freshRequested&&remote&&!confirm('Este e-mail já possui uma conta. Abrir o progresso existente? Cancele para escolher outro e-mail.')){
    await api.signOut(auth);location.reload();return;
   }
   if(freshStart&&!freshRequested&&!confirm('Seu perfil não foi encontrado no servidor. Criar outro do zero? Cópias locais pendentes serão preservadas.')){
    await api.signOut(auth);localStorage.setItem(GUEST_MODE_KEY,'fresh');location.reload();return;
   }
   authStage='Recuperação de progresso';const cached=getPending(u.uid);
   if(cached){
     pendingRaw=cached.raw;pending=cached.entry;
     if(freshStart){
       localStorage.setItem('arcane.account.recovery.'+u.uid+'.'+Date.now(),pendingRaw);clearPending(pending);
     }else if(cloudDecision(remote,pending)==='conflict'){
       const backupKey='arcane.account.conflict.'+u.uid+'.'+Date.now();
       localStorage.setItem(backupKey,pendingRaw);
       if(!confirm('Há progresso diferente em outro dispositivo. Uma cópia local foi preservada. Carregar a versão da nuvem? Cancele para não alterar nenhum save.'))throw Error('Conflito preservado. Você pode tentar novamente.');
       clearPending(pending);
     }else{
       prepare(JSON.parse(pending.payload));await commit(pending);clearPending(pending);remote=await readRemote();verifySession(remote);
     }
   }
   const decision=guestTransferDecision(remote,transfer);
   if(decision==='keep-cloud'&&!confirm('Este e-mail já possui progresso na nuvem. Abrir a conta existente? O convidado continuará salvo neste dispositivo, sem mesclar ou sobrescrever cartas.')){
    await api.signOut(auth);localStorage.setItem(GUEST_MODE_KEY,'guest');location.reload();return;
   }
   if(decision==='import'&&!confirm('Transferir o progresso do convidado '+transfer.onlineNickname+' para '+(u.email||'esta conta Google')+'?')){
    await api.signOut(auth);localStorage.setItem(GUEST_MODE_KEY,'guest');location.reload();return;
   }
   authStage='Criação ou gravação do perfil';let data=prepare(remote?JSON.parse(remote.payload):decision==='import'?transfer:freshStart?{...SAVE.def(),battleIntro:'pending'}:migrateLegacy(u.uid));
   if(remote?.permanentName)data.onlineNickname=remote.permanentName;
   revision=remote?.revision||0;
   const payload=accountPayload(data);
   const identity=accountIdentity(data,u);
   if(!remote||payload!==remote.payload||remote.email!==identity.email||(!remote.permanentName&&(remote.nickname!==identity.nickname||remote.displayName!==identity.displayName))){
     const entry={base:revision,writer,seq:++seq,payload};
     persistPending(entry);revision=await commit(entry);clearPending(entry);
   }
   if(auth.currentUser?.uid!==u.uid)throw Error('Sessão alterada.');
   // Metadata-only updates must not increment the save revision or overwrite progress.
   authStage='Datas de login';if(Object.keys(loginDatePatch(remote,u)).length)await syncLoginDates(u);
   if(auth.currentUser?.uid!==u.uid)throw Error('Sessão alterada.');
   if(displaced)return;
   authStage='Reserva do nome';const permanent=remote?.permanentName||await chooseName(u,remote?(data.onlineNickname||remote.nickname):decision==='import'?data.onlineNickname:'');
   if(auth.currentUser?.uid!==u.uid||displaced)return;
   data.onlineNickname=permanent;
   identity.nickname=identity.displayName=permanent;
   authStage='Permissões opcionais';artOwner=await isArtOwner(u);
   setArtAccess(remote);
   authStage='Sessão e carregamento do jogo';watchSession();D=data;lastPayload=accountPayload(data);SAVE.blocked=false;ready=true;
   syncEnemyCatalogAccess();
   // Network/presence is initialized only after the authenticated save is available.
   await loadBeta();
   if(auth.currentUser?.uid!==u.uid)throw Error('Sessão alterada.');
   if(displaced||watchFailed)return;
   syncAuthNickname(identity,u);
   if(auth.currentUser?.uid!==u.uid)throw Error('Sessão alterada.');
   document.querySelector('#accountEmail').textContent=u.email||'';
   if(linking&&decision==='import'){
    // Archive before removing the active local profile. Never delete an unrelated or newer snapshot.
    try{if(localStorage.getItem(GUEST_SAVE_KEY)===transferRaw){localStorage.setItem('arcane.guest.linked.'+transfer.onlineProfile,transferRaw);localStorage.removeItem(GUEST_SAVE_KEY);}}catch(e){console.warn('Guest save retained',e);}
   }
   try{localStorage.removeItem(GUEST_MODE_KEY);}catch{}
   linkButton.hidden=true;
   toMenu();syncLabel('Progresso salvo na nuvem ✓');lock(false);window.ArcaneLesson?.offer();
   setTimeout(()=>window.ArcaneFriendInvite?.show(),0);
 }catch(e){if(e.displaced||displaced){loseSession();return;}ready=false;lock(true);fail(e);}
 finally{starting=false;guestButton.disabled=freshButton.disabled=false;guestButtonLabel();}
}
// Delete only data belonging to this duelist. Keep other accounts on the browser.
function clearDuelistLocal(uid,profile){
 const exact=new Set([
  outbox(uid),'arcane.beta.nickname.'+uid,'arcane.beta.opponents.'+uid,
  'arcane.qa.fortress.'+uid,'arcane.beta.pending.'+profile,'arcane.beta.bot.'+profile,
  'arcane.guest.linked.'+profile,
  'arcane.qa.fortress.guest:'+profile,'arcane.beta.nickname.guest:'+profile,'arcane.beta.opponents.guest:'+profile,
  outbox('guest:'+profile)
 ]);
 const prefixes=['arcane.account.recovery.'+uid+'.','arcane.account.conflict.'+uid+'.',
  'arcane.account.recovery.guest:'+profile+'.','arcane.account.conflict.guest:'+profile+'.'];
 // Remove a leftover linked-guest copy only if it belongs to this exact duelist.
 const guest=localStorage.getItem(GUEST_SAVE_KEY);
 if(guest!==null){let same=false;try{same=JSON.parse(guest)?.onlineProfile===profile;}catch{}if(same)localStorage.removeItem(GUEST_SAVE_KEY);}
 for(let i=localStorage.length-1;i>=0;i--){
  const key=localStorage.key(i);
  if(exact.has(key)||prefixes.some(p=>key.startsWith(p))||(key.startsWith('arcane.beta.season.')&&key.endsWith('.'+profile)))localStorage.removeItem(key);
 }
 if(localStorage.getItem(legacyClaim)===uid){
  for(const key of [SAVE.k,SAVE.previous,SAVE.legacy,'arcane_adventure_v1','arcane_adventure_v2','arcane.beta.profile','arcane.beta.nickname','arcane.beta.opponents'])localStorage.removeItem(key);
  localStorage.removeItem(legacyClaim);
 }
}
// Replace all game fields, retaining only an administrative permission and
// synchronization metadata. The Google identity is not deleted.
// Rename without resetting the collection, rank, UID or event progress.
async function renameDuelist(){
 if(!ready||signingOut||starting||guestStarting||conflict||displaced||SAVE.blocked)return;
 if(G||!document.querySelector('#net').hidden||D.purchase)return toast('Conclua as ações pendentes antes de alterar o nome.');
 const old=D.onlineNickname||'',raw=prompt('Novo nome de jogador (até 22 caracteres):',old);
 if(raw===null)return;
 const name=cleanName(raw);
 if(!name)return toast('Use um nome válido de até 22 caracteres.');
 if(name===old)return;
 if(!confirm('Alterar o nome para “'+name+'”? Seu progresso será mantido.'))return;
 if(guestMode){
   const next={...D,onlineNickname:name};
   if(!guestStore(next))return;
   D=next;location.reload();return;
 }
 const uid=user.uid,destination=ref,nextWriter=crypto.randomUUID(),nextSession=crypto.randomUUID();
 signingOut=true;lock(true);message().textContent='Alterando nome do duelista…';
 let committed=false;
 try{
   await flush();await profileJob;
   if(displaced||auth.currentUser?.uid!==uid)throw Error('Sessão alterada.');
   ready=false;clearTimeout(timer);
   await api.runTransaction(db,async tx=>{
     const snap=await tx.get(destination),current=snap.exists()?cloudEnvelope(snap.data()):null;
     if(!current||auth.currentUser?.uid!==uid||displaced)throw Error('Perfil ou sessão alterados.');
     verifySession(current);
     if(current.revision!==revision||current.permanentName!==old||!cleanName(old))throw Error('O perfil mudou em outro dispositivo. Reabra o jogo.');
     const data=JSON.parse(current.payload);data.onlineNickname=name;
     if(old.toLowerCase()!==name.toLowerCase()){
       tx.set(api.doc(db,'usernames','n-'+name.toLowerCase()),{uid});
       tx.delete(api.doc(db,'usernames','n-'+old.toLowerCase()));
     }
     tx.update(destination,{permanentName:name,nickname:name,displayName:name,payload:accountPayload(data),
       revision:current.revision+1,writer:nextWriter,seq:1,activeSession:nextSession,updatedAt:api.serverTimestamp()});
   });
   committed=true;watch?.();SAVE.blocked=true;
   localStorage.setItem(sessionKey(uid),nextSession);
   try{await api.updateProfile(auth.currentUser,{displayName:name});}catch(e){console.warn('Nome Auth será sincronizado no próximo login.',e);}
   location.reload();
 }catch(e){
   if(committed){location.reload();return;}
   if(displaced||e.displaced){loseSession();return;}
   signingOut=false;
   if(!conflict&&!watchFailed){ready=true;lock(false);toast(e.code==='permission-denied'?'Nome indisponível ou regras do Firebase desatualizadas. Seu nome e progresso continuam intactos.':describe(e));}
 }
}
async function resetProgress(){
 if(!ready||signingOut||starting||guestStarting||conflict||displaced)return;
 if(G&&!G.over||!document.querySelector('#net').hidden||D.purchase)return toast('Volte ao menu e conclua a abertura de pacotes antes de apagar o progresso.');
 if(guestMode){
  try{
   if(localStorage.getItem(GUEST_SAVE_KEY)!==guestRaw)throw Error('O convidado foi alterado em outra aba. Reabra o jogo.');
   ready=false;signingOut=true;lock(true);
   localStorage.setItem(GUEST_MODE_KEY,'choose');
   localStorage.removeItem(GUEST_SAVE_KEY);
   clearDuelistLocal('guest:'+D.onlineProfile,D.onlineProfile);
   clearIntent();location.replace(location.pathname+'?local=1');
  }catch(e){ready=true;signingOut=false;lock(false);toast(describe(e));}
  return;
 }
 const uid=user.uid,destination=ref,oldProfile=D.onlineProfile;
 const fresh=freshResetDuelist(oldProfile),payload=accountPayload(fresh);
 const nextWriter=crypto.randomUUID(),nextSession=crypto.randomUUID();
 signingOut=true;lock(true);message().textContent='Reiniciando seu duelista…';
 let committed=false;
 try{
   await flush();await profileJob;
   if(displaced||auth.currentUser?.uid!==uid)throw Error('Sessão alterada.');
   ready=false;clearTimeout(timer);
   await api.runTransaction(db,async tx=>{
     const snap=await tx.get(destination),current=snap.exists()?cloudEnvelope(snap.data()):null;
     if(!current||auth.currentUser?.uid!==uid||displaced)throw Error('Perfil ou sessão alterados.');
     verifySession(current);
     if(current.revision!==revision)throw Error('O progresso mudou em outro dispositivo. Reabra o jogo.');
     const name=current.permanentName;
     if(!name||cleanName(name)!==name)throw Error('Não foi possível identificar o nome reservado.');
     tx.delete(api.doc(db,'usernames','n-'+name.toLowerCase()));
     // A full replacement removes old game fields, including server-side
     // event fields from the player document, without permitting new grants.
     tx.set(destination,{nickname:'',displayName:'',
       payload,revision:current.revision+1,writer:nextWriter,seq:1,activeSession:nextSession,
       updatedAt:api.serverTimestamp(),
       ...(Object.hasOwn(current,'artDeveloper')?{artDeveloper:current.artDeveloper}:{})});
   });
   committed=true;watch?.();SAVE.blocked=true;
   localStorage.setItem(sessionKey(uid),nextSession);
   try{clearDuelistLocal(uid,oldProfile);}catch(e){console.warn('Limpeza local incompleta',e);}
   localStorage.removeItem(GUEST_MODE_KEY);clearIntent();
   try{await api.updateProfile(auth.currentUser,{displayName:null});}catch(e){console.warn('Nome Auth será atualizado na próxima escolha.',e);}
   location.replace(location.pathname);
 }catch(e){
   if(committed){location.replace(location.pathname);return;}
   if(displaced||e.displaced){loseSession();return;}
   signingOut=false;
   if(!conflict&&!watchFailed){ready=true;lock(false);toast(e.code==='permission-denied'?'Exclusão recusada pelo Firebase. Publique as novas regras do Firestore. Seu progresso e nome não foram alterados.':describe(e));}
 }
}
async function logout(){
 if(!ready||signingOut)return;
 if(guestMode){
  if(G&&!G.over||!document.querySelector('#net').hidden||D.purchase)return toast('Volte ao menu antes de sair.');
  if(!guestStore(D))return;
  try{localStorage.setItem(GUEST_MODE_KEY,'choose');location.reload();}catch(e){toast(describe(e));}return;
 }
 if(G&&!G.over||!document.querySelector('#net').hidden){toast('Volte ao menu antes de sair da conta.');return;}
 signingOut=true;lock(true);message().textContent='Salvando antes de sair…';
 try{await flush();if(displaced)return;await api.signOut(auth);location.reload();}
 catch(e){if(displaced)return;signingOut=false;if(!conflict){lock(false);toast('Ainda há progresso pendente. Reconecte e tente novamente.');}}
}
window.ArcaneAccount={store,flush,logout,resetProgress,canFrameArt,canOpenLore,ready:()=>ready&&!guestMode,guest:()=>guestMode,linkGuest,uid:()=>guestMode?'guest:'+D.onlineProfile:user?.uid||'',retry:()=>flush().catch(()=>{})};
window.addEventListener('online',()=>{if(ready&&pending)flush().catch(()=>{});});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ready&&pending)flush().catch(()=>{});});
document.querySelector('#accountLogout').onclick=logout;
document.querySelector('#renameDuelist').onclick=renameDuelist;
document.querySelector('#accountRetrySync').onclick=()=>flush().catch(()=>{});
retry().onclick=()=>location.reload();
async function start(){
 try{
   const sdk='https://www.gstatic.com/firebasejs/13.5.1/';
   const [appSDK,authSDK,firestoreSDK]=await Promise.all([import(sdk+'firebase-app.js'),import(sdk+'firebase-auth.js'),import(sdk+'firebase-firestore.js')]);
   api={...authSDK,...firestoreSDK};
   const app=appSDK.initializeApp({apiKey:"AIzaSyAeovRg3xfs8qBvtHI7KMOzpRmZfc3iP1M",authDomain:"arcaedeck.firebaseapp.com",projectId:"arcaedeck",storageBucket:"arcaedeck.firebasestorage.app",messagingSenderId:"677123165759",appId:"1:677123165759:web:388e3fff75c1ce4016728a"});
   auth=api.getAuth(app);db=api.getFirestore(app);
   try{await api.setPersistence(auth,api.browserLocalPersistence);}
   catch(e){if(!['auth/web-storage-unsupported','auth/unsupported-persistence-type'].includes(e?.code))throw e;await api.setPersistence(auth,api.browserSessionPersistence);}
   const provider=()=>{const p=new api.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});return p;};
   async function signIn(mode){
     if(starting||popup||displaced||signingOut||guestMode||guestStarting)return;
     buttons(true);retry().hidden=true;message().textContent='Escolha sua conta Google…';
     writeIntent(mode);popup=true;
     try{
       if(mode==='redirect'){await api.signInWithRedirect(auth,provider());return;}
       const result=await api.signInWithPopup(auth,provider());await bootstrap(result.user,true);
     }catch(e){
       if(freshGoogleLogin(readIntent(),auth.currentUser)){await bootstrap(auth.currentUser,true);}
       else{clearIntent();fail(e);if(!auth.currentUser)buttons(false);}
     }finally{popup=false;}
   }
   login().onclick=()=>signIn('popup');alt.onclick=()=>signIn('redirect');
   const intent=readIntent();let redirectResult=null,redirectError=null;
   if(intent?.mode==='redirect'){
     message().textContent='Confirmando retorno do Google…';
     try{redirectResult=await api.getRedirectResult(auth);}catch(e){redirectError=e;}
   }
   let first=true;
   api.onAuthStateChanged(auth,u=>{
     if(popup||displaced||signingOut||guestMode||guestStarting||!guestForm.hidden)return;
     if(ready){if(u?.uid!==user?.uid){ready=false;SAVE.blocked=true;lock(true);buttons(true);retry().hidden=false;message().textContent='A conta mudou. Reabra pelo botão abaixo.';}return;}
     const initial=first;first=false;
     if(!u){
       clearIntent();buttons(false);
       let notice='';try{notice=sessionStorage.getItem(displacedNotice)||'';sessionStorage.removeItem(displacedNotice);}catch{}
       message().textContent=notice||(initial&&redirectError?describe(redirectError):initial&&intent?'O Google não confirmou a sessão. Use Entrar com Google ou jogue como convidado.':'Entre para sincronizar seu progresso ou jogue como convidado.');return;
     }
     if(!u.providerData.some(p=>p.providerId==='google.com')){clearIntent();message().textContent='Entre usando uma conta Google.';api.signOut(auth).catch(fail);return;}
     const interactive=initial&&(redirectResult?.user?.uid===u.uid||freshGoogleLogin(intent,u));
     if(!interactive)clearIntent();
     if(initial&&intent?.mode==='redirect'&&!interactive){
       buttons(false);retry().hidden=false;
       message().textContent='O Google não confirmou a troca de conta. Use Entrar com Google ou jogue como convidado.';
       return;
     }
     if(['link','fresh','choose'].includes(mode())&&!interactive){buttons(false);message().textContent=mode()==='link'?'Escolha o e-mail Google para vincular seu convidado.':mode()==='fresh'?'Escolha uma conta Google para criar outro duelista.':'Escolha como deseja entrar.';return;}
     bootstrap(u,!!interactive);
   },fail);
 }catch(e){fail(e);}
}
if(new URLSearchParams(location.search).has('conta')){try{localStorage.setItem(GUEST_MODE_KEY,'choose');history.replaceState(null,'',location.pathname);}catch{}}
if(mode()==='guest'&&guestExists())enterGuest(undefined,true);
else if(new URLSearchParams(location.search).get('local')==='1')showGuestForm();
else start();
})();
