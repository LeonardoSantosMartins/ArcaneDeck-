import {available} from './calendar.mjs';
import {randomUUID} from 'node:crypto';

export function service(ledger,calendar,create,now=Date.now){
 const games=new Map(),locks=new Set(),limits=new Map();
 // Single server process. Interrupted sessions are void, never charged.
 ledger.db.prepare("UPDATE matches SET result='server_fault',ended=? WHERE result IS NULL").run(now());
 function finish(uid,g,result){
  const earned=ledger.close(g.id,g.event,result,now());
  games.delete(uid);
  g.engine.dispose().catch(()=>{});
  return earned;
 }
 async function request(uid,input){
  const time=now(),e=calendar.find(x=>available(x,time)),g=games.get(uid);
  const rate=limits.get(uid)||[];
  while(rate.length&&time-rate[0]>=10000)rate.shift();
  if(rate.length>=60||locks.has(uid))throw Error('busy');
  rate.push(time);limits.set(uid,rate);
  locks.add(uid);
  try{
   if(input.op==='resetProgress'){
    // Delete even outside an active event; invalidate any running engine first.
    if(g){await g.engine.dispose();games.delete(uid);}
    ledger.purge(uid);limits.delete(uid);
    return {reset:true};
   }
   if(g&&g.event!==e)finish(uid,g,'expired');
   if(!e)return {now:time};
   const status=()=>{
    const progress=ledger.status(uid,e),limit=progress.step+1;
    return {now:now(),event:{id:e.id,name:e.name,map:e.map,end:e.end,stages:e.stages,
     stageRewards:e.stageRewards?.slice(0,limit),reward:limit>=e.stages.length?e.reward:null},...progress};
   };
   if(g?.event===e&&time-g.last>=60000){
    let result;
    try{result=(await g.engine.step()).result}catch{result='server_fault'}
    finish(uid,g,result||'disconnect');return status()
   }
   if(input.op==='status')return {...status(),match:g?.event===e?g.id:null};
   if(input.event!==e.id)throw Error('event');
   let live=games.get(uid);
   if(input.op==='start'){
    const s=status();
    if(live||s.step>=e.stages.length||s.ready>time||s.revision!==input.rev||typeof input.deck!=='string'||games.size+locks.size>12)throw Error('unavailable');
    const engine=await create(e.stages[s.step][1],input.deck);
    try{
     const id=ledger.start(uid,e,input.rev,engine.initial,now());
     live={id,engine,event:e,last:now(),nonce:randomUUID()};
     games.set(uid,live);
    }catch(error){await engine.dispose();throw error}
   }else{
    if(!live||live.id!==input.match||!['poll','act','forfeit'].includes(input.op))throw Error('match');
    if(input.op!=='poll'&&input.nonce!==live.nonce)throw Error('replay');
    if(input.op==='forfeit'){finish(uid,live,'forfeit');return status()}
   }
   let action;
   if(input.op==='act'){
    const {kind,index,rev}=input;
    if(!['choice','destination','hand','slot','button','pass'].includes(kind)||!Number.isSafeInteger(index)||index<0||!Number.isSafeInteger(rev))throw Error('action');
    action={kind,index,rev};
    live.nonce=randomUUID();
   }
   const {view,result}=await live.engine.step(action);
   live.last=now();
   if(result||!available(e,live.last)){
    const earned=finish(uid,live,result||'expired');
    return {...status(),earned,result};
   }
   if(action)ledger.db.prepare('INSERT INTO audit VALUES(?,?,?)').run(live.id,time,JSON.stringify(action));
   return {now:now(),match:live.id,nonce:live.nonce,view};
  }finally{locks.delete(uid)}
 }
 async function sweep(){
  for(const [uid,g] of games){
   if(locks.has(uid))continue;
   locks.add(uid);
   try{
    if(!available(g.event,now()))finish(uid,g,'expired');
    else if(now()-g.last>=60000){
     const {result}=await g.engine.step();
     finish(uid,g,result||'disconnect');
    }
   }catch{finish(uid,g,'server_fault')}
   finally{locks.delete(uid)}
  }
  for(const [uid,list] of limits)if(now()-list.at(-1)>10000)limits.delete(uid);
 }
 return {request,sweep};
}
