import {createServer} from 'node:http';
import {initializeApp} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {chromium} from 'playwright';
import {Ledger} from './ledger.mjs';
import {calendar} from './calendar.mjs';
import {engine} from './engine.mjs';
import {service} from './service.mjs';

if(process.env.EVENTS_APPROVED!=='yes'||!process.env.EVENT_DB||process.env.FIREBASE_AUTH_EMULATOR_HOST)throw Error('Evento desativado');
initializeApp({projectId:'arcaedeck'});
const browser=await chromium.launch({chromiumSandbox:true});
const api=service(new Ledger(process.env.EVENT_DB),calendar,(enemy,deck)=>engine(browser,enemy,deck));
setInterval(api.sweep,5000);
createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Type','application/json');
 try{
  if(req.method!=='POST'||req.url!=='/events'||!req.headers.authorization?.startsWith('Bearer '))throw Error();
  let body='';
  for await(const chunk of req){body+=chunk;if(body.length>2048)throw Error()}
  const token=await getAuth().verifyIdToken(req.headers.authorization.slice(7),true);
  if(token.firebase.sign_in_provider!=='google.com')throw Error();
  res.end(JSON.stringify(await api.request(token.uid,JSON.parse(body))));
 }catch{res.writeHead(409);res.end('{}')}
}).listen(8787,'127.0.0.1');
