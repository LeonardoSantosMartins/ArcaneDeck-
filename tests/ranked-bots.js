// node tests/ranked-bots.js
const read=name=>require('node:fs').readFileSync(require('node:path').join(__dirname,'..',name),'utf8');
const beta=read('beta.js'),presence=read('presence.js');
const check=(v,msg)=>{if(!v)throw Error(msg)};
const section=(start,end)=>beta.slice(beta.indexOf(start),beta.indexOf(end,beta.indexOf(start)));
async function run(){
 let time=0,tick,server,total,paired=0,id=0;
 const window={};
 class Endpoint{
  constructor(){this.events={};server=this;}
  on(name,f){this.events[name]=f;}
 }
 new Function('window','Peer','crypto','Date','setInterval','clearInterval','setTimeout','clearTimeout',presence)(
  window,Endpoint,{randomUUID:()=>String(++id)},{now:()=>time},fn=>{tick=fn},()=>{},()=>{},()=>{});
 const dir=window.ArcanePresence.create({version:'test',profile:'me',state:()=>({status:'searching',rank:0}),
  counts:(available,n)=>{total=n},matched:()=>paired++});
 dir.start();server.events.open();time=5000;
 function join(peer,profile,status='busy'){
  const c={peer,events:{},on(k,f){this.events[k]=f},open:true,send(){},close(){}};
  server.events.connection(c);c.events.open();c.events.data({t:'presence',profile,status,rank:0});
  return c;
 }
 join('1','a');join('2','b');join('3','c');join('duplicate','a');
 let grant=dir.requestBot();tick();check(total===4&&await grant,'four unique including self');
 grant=dir.requestBot();const fifth=join('4','d');tick();
 check(total===5&&!(await grant),'fifth joined during request');
 fifth.events.close();grant=dir.requestBot();tick();check(await grant,'back to four');
 join('5','b','searching');grant=dir.requestBot();tick();check(paired===1&&!(await grant),'human priority');
 const profiles=[0,1,2,3,4,4,5].map((rank,i)=>({id:i,rank,role:i===5?'Boss':'Elite'}));
 const code=section('const seasonRanks','const rankOutcome')+section('function pickRankedBot','function launchRankedBot');
 const api=new Function('window','ENEMY_PROFILES',`
 const navigator={onLine:true},profile='me',RANK_TROPHY_LIMIT=5000,readSeason=()=>({points}),rankPending=s=>rankSearching&&s===queueSession;
 let points=0,rankSearching=true,rankDirectory=true,rankAssigned=null,conn=null,onlineCount=5,botCheck=null,queueSession=1,timeout,phase,peer,roster,secret;
 let launches=0,checks=0,answer=true;
 const presence={ready:()=>true,requestBot:async()=>{checks++;return answer}};
 const updateClocks=()=>{},rankStarted=0,rankSearchMs=30000,clearTimeout=()=>{},setTimeout=()=>{},finishRankSearch=()=>rankSearching=false,launchRankedBot=()=>launches++;
 `+code+`
 return {pick:n=>{points=n;return pickRankedBot(()=>0)},start:startRankedBot,set:(n,a=true)=>{onlineCount=n;answer=a},stats:()=>[checks,launches].join(',')};
 `)(window,profiles);
 [0,150,300,550,800,1500,2400,3500,5000].forEach((n,i)=>check(api.pick(n).id===[0,0,1,1,2,3,4,5,6][i],'tier '+i));
 for(const n of [null,0,5,6,100]){api.set(n);await api.start(1);}
 check(api.stats()==='0,0','blocked or unknown');
 api.set(4,false);await api.start(1);check(api.stats()==='1,0','directory denied');
 api.set(4);const start=api.start(1);api.set(5);await start;check(api.stats()==='2,0','stale approval');
 api.set(4);await Promise.all([api.start(1),api.start(1)]);check(api.stats()==='3,1','single launch');
 console.log('Ranked bots OK');
}
run().catch(e=>{console.error(e);process.exitCode=1});
