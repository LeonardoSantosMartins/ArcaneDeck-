import {readFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const html=readFileSync(resolve(root,'index.html'),'utf8')
 .replace(/<script src="(?:assets-bundle-\d+|encantos-artes|\.\/(?:presence|account|events|summons|lore|arena))\.js"><\/script>/g,'')
 .replace('JSON.parse(ARCANE_IMAGE_CHUNKS.join(""))','{}');

// One isolated, offline context per match. No client code, storage, URLs or HTML enter this page.
export async function engine(browser,enemy,deck){
 const page=await browser.newPage({serviceWorkers:'block',reducedMotion:'reduce'});
 try{
  await page.route('**/*',route=>{
   const url=new URL(route.request().url()),name=url.pathname.slice(1);
   if(url.origin!=='http://engine.local')return route.abort();
   if(!name)return route.fulfill({contentType:'text/html',body:html});
   if(!/^[a-z0-9-]+\.(js|css)$/.test(name))return route.abort();
   return route.fulfill({path:resolve(root,name)});
  });
  await page.goto('http://engine.local/');
  const initial=await page.evaluate(({enemy,deck})=>{
   const d=shopDecks.find(x=>x.key===deck),profile=ENEMY_PROFILES.find(x=>x.id===enemy);
   if(!d||!profile||!validDeck(d.cards,true))throw Error('invalid deck');
   D=normalizeDecks(SAVE.def());$('#accountGate').hidden=true;
   const hp=CARDS[d.king].hp;
   RUN={free:true,freeEnemy:enemy,king:d.king,kingHp:hp,kingMax:hp,deck:{...d.cards},lvl:profile.rank};
   const events=[],effects=[],sounds=[];
   let result=null,revision=0,previous='';
   const originalRender=render;
   render=()=>{
    events.push(...ANIMQ.filter(a=>a.type!=='trap'&&a.t!=='draw'&&a.t!=='shuffle'&&a.t!=='returnDeck')
      .map(({t,pi,s,id,type,tg,materials,inherit})=>({t,pi,s,id,type,tg,materials,inherit})));
    effects.push(...FXQ);
    originalRender();
   };
   ARCANE_AUDIO.play=(...args)=>sounds.push(args);
   endGame=winner=>{if(!result){result=winner===0?'win':winner===1?'loss':'draw';G.over=true;RUN.turnClock?.stop()}};
   const read=()=>{
    const asking=modal.classList.contains('on');
    const players=G.p.map((p,i)=>{
     const {name,king,hp,max,disc,attached,normalSummons,turnsStarted,maxAtt,spell,alfa,sc,castCount,grimoire,lunarSummon,elfAttackChain}=p;
     const bench=p.bench.map(u=>{
      if(!u)return null;
      if(u.trap)return {trap:i?true:u.trap};
      if(u.support)return {support:u.support};
      return concealedUnitSnapshot(u,i,0)||{...u,c:u.c.id,copied:u.c.id==='dragao_renascido'?u.c.moves[0]:undefined};
     });
     return {name,king,hp,max,disc,attached,normalSummons,turnsStarted,maxAtt,spell,alfa,sc,castCount,grimoire,lunarSummon,elfAttackChain,bench,
      deck:p.deck.length,hand:i?p.hand.length-(p.support?1:0):p.hand,support:i?null:p.support};
    });
    const view={p:players,tn:G.tn,cur:G.cur,scen:G.scen,followUp:G.cur?null:G.followUp,resolving:!!G.resolving,
     ui:UI,allowed:!result&&(asking||(!G.cur&&!busy&&!G.resolving)),prompt:asking?promptData():null};
    const signature=JSON.stringify(view);
    if(signature!==previous){revision++;previous=signature}
    return {...view,revision,turnTime:RUN.turnClock?.view()};
   };
   window.stepEvent=action=>{
    if(action&&!result){
     const view=read(),{kind,index,rev}=action;
     if(!view.allowed||view.revision!==rev||!Number.isSafeInteger(index)||index<0)throw Error('stale');
     const selectors=view.prompt?{choice:'#modal :is(button,[onclick])',destination:'#destination option'}:
      {hand:'#hand > [data-h]',slot:'#table .slot',button:controls,pass:'#table .pass'};
     if(!Object.hasOwn(selectors,kind))throw Error('invalid');
     const el=document.querySelectorAll(selectors[kind])[index];
     if(!el||el.disabled||el.closest('.lock,[hidden]')||!el.getClientRects().length&&kind!=='destination')throw Error('illegal');
     revision++;
     if(view.prompt)markTurnActivity();
     if(kind==='destination')el.selected=true;
     else el.click();
    }
    return {result,view:{...read(),animations:events.splice(0),effects:effects.splice(0),sounds:sounds.splice(0)}};
   };
   battle();RUN.turnClock=startBotTurnClock(RUN);
   return JSON.parse(JSON.stringify({enemy,deck:d,rules:document.querySelector('#versionInfo').textContent,p:G.p,turn:G.cur,tn:G.tn,profile}));
  },{enemy,deck});
  return {initial,step:action=>page.evaluate(a=>window.stepEvent(a),action),dispose:()=>page.close()};
 }catch(e){await page.close();throw e}
}
