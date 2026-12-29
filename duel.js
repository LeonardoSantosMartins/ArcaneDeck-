function localPacket(packet){
  return typeof structuredClone==='function'
    ? structuredClone(packet)
    : JSON.parse(JSON.stringify(packet));
}

// Only the host's isolated game frame has a referee and complete decks.
// Keep seat zero in the engine as the active human so existing actions apply.
const onlineChoice = (i,ask) => window.referee ? referee.choice(i,ask) : ask();
const controls = '#pop button:not([data-mobile-inspect])';
const modalControls = 'button,[onclick]';

const TURN_IDLE_MS=60000;
const TURN_WARNING_MS=10000;
function showTurnClock(side,remaining){
  const el=$('#turnClock');
  const visible=(side===0||side===1)&&Number.isFinite(remaining)&&remaining<=TURN_WARNING_MS;
  el.hidden=!visible;
  if(!visible)return;
  const seconds=Math.ceil(Math.max(0,remaining)/1000);
  const label=side===0?'Seu tempo restante':'Tempo do adversário';
  el.querySelector('.turnClockLabel').textContent=label;
  el.querySelector('.turnClockSeconds').textContent='00:'+String(seconds).padStart(2,'0');
  el.setAttribute('aria-label',label+': '+seconds+' segundos');
  el.classList.toggle('urgent',side===0);
  el.classList.toggle('critical',seconds<=3);
}
function createTurnClock(read,expire,changed){
  let key=null,side=null,remaining=TURN_IDLE_MS,deadline=0,paused=false;
  function update(reset=false){
    const target=paused?null:read();
    const previous=deadline;
    const now=Date.now();
    if(!target){
      if(reset)remaining=TURN_IDLE_MS;
      else if(deadline)remaining=Math.max(0,deadline-now);
      side=null;deadline=0;
    }else{
      const next=target.turn+':'+target.side+':'+target.reaction;
      if(next!==key||reset){key=next;remaining=TURN_IDLE_MS;deadline=0;}
      side=target.side;
      if(!deadline)deadline=now+remaining;
      if(deadline<=now){
        side=null;deadline=0;remaining=0;
        expire(target);
        if(target.reaction){key=null;remaining=TURN_IDLE_MS;}
        changed();
        return;
      }
    }
    if(deadline!==previous)changed();
  }
  const interval=setInterval(update,150);
  return {
    reset:()=>update(true),
    pause(value){paused=value;update();},
    view:()=>side===null?null:{side,remaining:Math.max(0,deadline-Date.now())},
    stop(){clearInterval(interval);side=null;deadline=0;}
  };
}
function skipIdleTurn({turn,side,reaction}){
  const game=G;
  if(!game||game.over||game.tn!==turn)return;
  const cancelPrompt=()=>{
    if(!modal.classList.contains('on'))return;
    if(modal.escape)modal.escape();else closeChoice();
  };
  if(reaction){cancelPrompt();return;}
  if(game.inactivityTurn===turn)return;
  game.inactivityTurn=turn;
  const player=game.p[side];
  if(RUN?.rankedBot&&side===1)busy=false;
  const advance=()=>{
    if(G!==game||game.over||game.tn!==turn)return;
    cancelPrompt();
    if(busy){setTimeout(advance,25);return;}
    UI={sel:null,mv:null};
    if(!window.referee)log(player.name+' perdeu o turno por inatividade.');
    startTurn(1-side);
  };
  advance();
}
function startBotTurnClock(run){
  const state=()=>{
    if(RUN!==run||!G||G.over||G.inactivityTurn===G.tn)return null;
    const asking=modal.classList.contains('on');
    if(asking)return {turn:G.tn,side:0,reaction:G.resolving||G.cur!==0};
    if(!G.resolving&&(!busy||G.cur===1))return {turn:G.tn,side:G.cur,reaction:false};
    return null;
  };
  return createTurnClock(state,skipIdleTurn,()=>{});
}
function markTurnActivity(){
  window.referee?.activity();
  RUN?.turnClock?.reset();
  if(RUN?.turnClock){const t=RUN.turnClock.view();showTurnClock(t?.side,t?.remaining);}
}

function concealedUnitSnapshot(u,owner,viewer){
 if(owner===viewer||!isSubmerged(owner,u))return null;
 return {hiddenCreature:true,uid:u.uid,poison:!!u.poison,ice:!!u.ice};
}

  function promptData(){
    const root=$('#modal');
    const buttons=[...root.querySelectorAll(modalControls)];
    return {
      trapSlot:root.querySelector(':scope > .trapDecision')?.dataset.trapSlot,
      horizontalCards:!!root.querySelector('.choiceRail'),
      summon:root.dataset.targetKind==='summon',
      fieldPrompt:root.dataset.fieldPrompt?JSON.parse(root.dataset.fieldPrompt):undefined,
      handPrompt:root.dataset.handPrompt?JSON.parse(root.dataset.handPrompt):undefined,
      energySlots:!root.dataset.fieldPrompt&&!root.dataset.handPrompt&&root.classList.contains("targetingEnergy")?buttons.slice(0,-1).map(b=>b.dataset.energySlot):undefined,
      destinations:[...root.querySelectorAll('#destination option')].map(o=>({label:o.textContent,selected:o.selected})),
      title:[...root.querySelectorAll('small,h2,h3,p')].filter(x=>!x.closest('.card')).map(x=>x.textContent).join(' · '),
      options:buttons.map(b=>{
        const copy=b.cloneNode(true);
        copy.querySelectorAll('.card').forEach(c=>c.remove());
        const card=b.querySelector('[data-cid]'),hidden=!!b.querySelector('.card.back');
        return {id:hidden?undefined:card?.dataset.cid,finish:!hidden&&card?displayedFinish(card):undefined,hidden,
          label:copy.textContent.trim()||b.querySelector('.chip')?.title||'Selecionar',
          selected:b.getAttribute('aria-pressed')==='true'||!!b.style.outline,
          handEligible:b.classList.contains('handEligible'),
          disabled:b.disabled||b.classList.contains('lock')};
      })
    };
  }

function createReferee(players, publish, finishMatch) {
  let active=0, deciding=0, revision=0, timer, started=Date.now();
  const effects=[], animations=[], sounds=[], hints=[];
  function flip(){
    active ^= 1;
    G.cur ^= 1;
    G.p.reverse();
    if(G.scen) G.scen.o ^= 1;
    G.p.forEach(p=>crs(p).forEach(s=>{
      const u=get(p,s);
      u.owner ^= 1;
      if(u.summoner!=null) u.summoner ^= 1;
    }));
    for(const key of ['plantPending','dragonPending','selvaPending','lilyPending','pending'])
      for(const e of G[key]||[]) e[key==='pending'?'owner':'i'] ^= 1;
  }
  // Represent choices as data. No remote markup, selectors or callbacks.
  const clock=createTurnClock(()=>{
    if(!G||G.over||G.inactivityTurn===G.tn)return null;
    const asking=modal.classList.contains('on');
    if(!asking&&busy)return null;
    return {turn:G.tn,side:active^(asking?deciding:0),reaction:asking&&(G.resolving||deciding!==0)};
  },target=>skipIdleTurn({...target,side:target.side^active}),schedule);
  function view(seat){
    const other=seat^active;
    const p=[G.p[other],G.p[1-other]].map((src,k)=>{
      const unit=u=>{
        if(!u)return null;
        if(u.trap)return k?{trap:true}:{trap:u.trap,finish:u.finish};
        if(u.support)return {support:u.support,finish:u.finish};
        const hidden=concealedUnitSnapshot(u,other^k,other);if(hidden)return hidden;
        const v={...u,owner:u.owner^other,c:u.c.id};
        if(u.summoner!=null)v.summoner=u.summoner^other;
        if(u.c.id==='dragao_renascido')v.copied=u.c.moves[0];
        return v;
      };
      return {...src,bench:src.bench.map(unit),deck:src.deck.length,
        hand:k?src.hand.length-(src.support?1:0):src.hand,support:k?null:src.support,trap:null,
         visibleFinishes:{disc:src.disc.map((_,n)=>zoneFinish(src,'disc',n)),...(k?{}:{hand:src.hand.map((_,n)=>zoneFinish(src,'hand',n))})}};
    });
    const asking=$('#modal').classList.contains('on');
    const allowed=G.inactivityTurn!==G.tn&&(asking?deciding===other:!other&&!busy);
    const clockView=clock.view();
    const mirror=a=>({...a,pi:a.pi^seat});
    return JSON.parse(JSON.stringify({revision,p,tn:G.tn,cur:other,resolving:!!G.resolving,
      scen:G.scen&&{...G.scen,o:G.scen.o^other},followUp:other?null:G.followUp,
      ui:other?{}:UI,allowed,actionHints:allowed&&!asking&&!other?actionHints():null,prompt:asking&&allowed?promptData():null,
      effects:effects.map(mirror),animations:animations.map(mirror).filter(a=>a.type!=='trap'||!a.pi),
      sounds, hint:hints[seat], skippedTurn:G.inactivityTurn||0,
      turnTime:clockView&&{side:clockView.side^seat,remaining:clockView.remaining}}));
  }
  function flush(){
    if(!G||G.over)return;
    revision++;
    publish(view(0),view(1));
    effects.length=animations.length=sounds.length=hints.length=0;
  }
  function schedule(){clearTimeout(timer);timer=setTimeout(flush,10);}
  function act(seat,a){
    if(G.over||G.inactivityTurn===G.tn||typeof a.kind!=='string'||a.rev!==revision||!Number.isSafeInteger(a.index)||a.index<0)return false;
    const asking=$('#modal').classList.contains('on');
    if(seat!==(active^(asking?deciding:0))||(!asking&&busy))return false;
    if(asking&&a.kind==='destination'){
      const select=$('#destination');
      if(!select?.options[a.index])return false;
      select.selectedIndex=a.index;
      clock.reset();
      revision++;schedule();return true;
    }
    if(!asking&&a.kind==='drop'){
      const id=G.p[0].hand[a.index],card=CARDS[id];
      if(G.followUp||UI.alfa||UI.sc||!card||a.cardId!==id||(!fieldSlots.includes(a.dest)&&!(a.dest==='sc'&&card.type==='scenario')))return false;
      revision++;
      playFromHand(a.index,a.dest);
      schedule();return true;
    }
    const lists={hand:'#hand > [data-h]',slot:'#table .slot',button:controls,pass:'#table .pass'};
    if(asking?a.kind!=='choice':!Object.hasOwn(lists,a.kind))return false;
    const nodes=asking?$('#modal').querySelectorAll(modalControls):document.querySelectorAll(lists[a.kind]);
    const el=nodes[a.index];
    if(!el||el.disabled||el.classList.contains('lock')||
       (a.kind==='button'&&$('#pop').style.display==='none'))return false;
    if(asking)clock.reset();
    revision++;
    el.click();
    schedule();
    return true;
  }
  window.referee={flip,act,schedule,activity:clock.reset,pauseClock:clock.pause,choiceViewer:()=>deciding,
    async choice(i,ask){
      deciding=i;
      try{return await ask();}finally{deciding=0;schedule();}
    },
    toast(m){hints[active^deciding]=m;schedule();},
    capture(){
      for(const [source,target] of [[FXQ,effects],[ANIMQ,animations]])
        source.forEach(a=>target.push({...a,pi:a.pi^active}));
      schedule();
    },
    sound(...sound){sounds.push(sound);},
    finish(w,why){
      if(G.over)return;
      G.over=true;
      clock.stop();clearTimeout(timer);
      finishMatch({winner:w===-1?-1:w^active,why,seconds:Math.round((Date.now()-started)/1000)});
    }
  };
  new MutationObserver(schedule).observe($('#modal'),{attributes:true,childList:true,subtree:true});
  RUN={free:true,online:true,lvl:0};
  G={level:0,tn:0,cur:0,over:false,pending:[],scen:null,p:players.map(d=>{
    const hp=CARDS[d.king].hp;
    const cards=Object.entries(d.cards).flatMap(([id,n])=>Array(n).fill(id));
    const p=mkP(d.name,hp,cards,hp,d.king,d.finishCopies,CardFinishes.safeMap(d.finishes),CardFinishes.safeMap(d.finishes)[d.king]);p.cardBack=cardBackId(d.cardBack);return p;
  })};
  stopMenuSlideshow();
  show('game');
  startTurn(Math.random()<.5?0:1);
  return window.referee;
}
