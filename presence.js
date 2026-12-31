// Best-effort presence and ranked directory over the existing PeerJS service.
// One connected browser temporarily coordinates the directory; no permanent server.
(()=>{
const botCutoff=5;
const onlineTotal=rows=>new Set(rows.map(r=>r.profile)).size;
const validStatus=s=>['idle','busy','searching'].includes(s);
function pickPair(rows,now){
 const waiting=rows.filter(r=>r.status==='searching'&&!r.reserved).sort((a,b)=>a.since-b.since||a.id.localeCompare(b.id));
 for(const a of waiting){
  const candidates=waiting.filter(b=>b.id!==a.id&&b.profile!==a.profile&&
   Math.abs(a.rank-b.rank)<=Math.min(8,Math.floor(Math.min(now-a.since,now-b.since)/5000)))
   .sort((b,c)=>Math.abs(a.rank-b.rank)-Math.abs(a.rank-c.rank)||
    Number(b.rank>a.rank)-Number(c.rank>a.rank)||b.since-c.since||b.id.localeCompare(c.id));
  if(candidates.length)return [a,candidates[0]];
 }
 return null;
}
function create({version,profile,state,counts,matched}){
 const directoryId='arcane-presence-'+version.replace(/\./g,'-');
 const id='arcane-presence-client-'+crypto.randomUUID();
 let peer=null,link=null,leader=false,ready=false,started=false,retry,interval,rows=new Map(),links=new Map(),lastSeen=0,attempt=0;
 let pending=null,leaderSince=0;
 const report=()=>({t:'presence',profile,...state(),botRequest:pending?.id});
 function publish(n,total=null){counts(n,total);}
 function settle(ok){
  if(!pending)return;
  const request=pending;pending=null;clearTimeout(request.timer);request.resolve(ok);
 }
 function requestBot(){
  if(!ready||pending)return Promise.resolve(false);
  return new Promise(resolve=>{
   pending={id:crypto.randomUUID(),resolve,timer:setTimeout(()=>settle(false),5000)};
   if(leader)accept(directoryId,report());
   else if(link?.open)link.send(report());
   else settle(false);
  });
 }
 function remove(id,c){if(links.get(id)!==c)return;links.delete(id);rows.delete(id);}
 function accept(id,m){
  if(!m||m.t!=='presence'||typeof m.profile!=='string'||m.profile.length>64||!validStatus(m.status)||!Number.isInteger(m.rank)||m.rank<0||m.rank>8)return;
  const now=Date.now(),old=rows.get(id);
  rows.set(id,{id,botRequest:typeof m.botRequest==='string'&&m.botRequest.length<=40?m.botRequest:null,profile:m.profile,status:m.status,rank:m.rank,last:now,since:old?.status==='searching'&&m.status==='searching'?old.since:now,reserved:m.status==='searching'?(old?.reserved||0):0});
 }
 function deliver(id,m){if(id===directoryId){if(m.t==='counts')publish(m.n,m.total);if(m.t==='bot'&&pending?.id===m.request)settle(m.ok===true);if(m.t==='pair')matched(m);}else if(links.get(id)?.open)links.get(id).send(m);}
 function tick(){
  if(!leader)return;
  accept(directoryId,report());
  const now=Date.now();
  for(const [id,r] of rows){if(now-r.last>18000){rows.delete(id);links.get(id)?.close();links.delete(id);}else if(r.reserved&&r.reserved<=now)r.reserved=0;}
  const present=[...rows.values()],total=onlineTotal(present);
  for(const r of present){
   const other=new Set(present.filter(x=>x.profile!==r.profile&&x.status!=='busy'&&!x.reserved).map(x=>x.profile));
   deliver(r.id,{t:'counts',n:other.size,total});
  }
  // Prefer closest ranks; widen the permitted distance by one tier per five seconds.
  let pair;
  while((pair=pickPair(present,now))){
   const [a,b]=pair,room='arcane-ranked-'+crypto.randomUUID();
   a.reserved=b.reserved=now+16000;
   deliver(a.id,{t:'pair',room,host:true});
   deliver(b.id,{t:'pair',room,host:false});
  }
  // Pair humans first and only approve bots against this tick's complete directory.
  for(const r of present)if(r.botRequest){
   const ok=total<botCutoff&&now-leaderSince>=4000&&!r.reserved&&r.status==='searching';
   deliver(r.id,{t:'bot',request:r.botRequest,ok});
   r.botRequest=null;
  }
 }
 function clear(){
  settle(false);
  clearInterval(interval);clearTimeout(retry);
  const p=peer,c=link;peer=link=null;leader=ready=false;rows.clear();links.clear();
  c?.close();p?.destroy();publish(null);
 }
 function reconnect(){
  if(!started)return;
  clear();retry=setTimeout(elect,1500+Math.random()*1000);
 }
 function elect(){
  if(!started)return;
  const run=++attempt;
  try{
   const p=peer=new Peer(directoryId,{secure:true});
   const current=()=>peer===p&&attempt===run&&started;
   retry=setTimeout(()=>{if(current())reconnect();},8000);
   p.on('open',()=>{
    if(!current())return;clearTimeout(retry);leader=ready=true;leaderSince=Date.now();
    tick();interval=setInterval(tick,2000);
   });
   p.on('connection',c=>{
    if(!current()||!leader)return c.close();
    c.on('open',()=>{if(!current())return c.close();links.get(c.peer)?.close();links.set(c.peer,c);});
    c.on('data',m=>{if(current()&&links.get(c.peer)===c)accept(c.peer,m);});
    c.on('close',()=>remove(c.peer,c));c.on('error',()=>remove(c.peer,c));
   });
   p.on('error',e=>{
    if(!current())return;
    if(e.type==='unavailable-id'&&!leader){clearTimeout(retry);peer=null;p.destroy();join(run);}
    else reconnect();
   });
   p.on('disconnected',()=>{if(current())reconnect();});
  }catch{reconnect();}
 }
 function join(run){
  try{
   const p=peer=new Peer(id,{secure:true});
   const current=()=>peer===p&&attempt===run&&started;
   retry=setTimeout(()=>{if(current())reconnect();},10000);
   p.on('open',()=>{
    if(!current())return;
    const c=link=p.connect(directoryId,{reliable:true});
    c.on('open',()=>{if(!current())return c.close();lastSeen=Date.now();c.send(report());interval=setInterval(()=>{
     if(!current())return;
     if(Date.now()-lastSeen>18000)return reconnect();
     if(c.open)c.send(report());
    },2000);});
    c.on('data',m=>{
     if(!current()||link!==c)return;
     if(m?.t==='counts'&&Number.isSafeInteger(m.n)&&m.n>=0){lastSeen=Date.now();clearTimeout(retry);ready=true;publish(m.n,Number.isSafeInteger(m.total)&&m.total>0?m.total:null);}
     if(m?.t==='bot'&&pending&&m.request===pending.id)settle(m.ok===true);
     if(m?.t==='pair'&&typeof m.host==='boolean'&&/^arcane-ranked-[0-9a-f-]{36}$/i.test(m.room)){matched(m);}
    });
    c.on('close',()=>{if(current())reconnect();});c.on('error',()=>{if(current())reconnect();});
   });
   p.on('error',()=>{if(current())reconnect();});p.on('disconnected',()=>{if(current())reconnect();});
  }catch{reconnect();}
 }
 return {
  start(){if(started)return;started=true;elect();},
  stop(){started=false;attempt++;clear();},
  ready:()=>ready&&(leader?Date.now()-leaderSince>=4000:Date.now()-lastSeen<6000),requestBot,
  refresh(){if(leader)accept(directoryId,report());else if(link?.open)link.send(report());}
 };
}
window.ArcanePresence={create,pickPair,botCutoff};
})();
