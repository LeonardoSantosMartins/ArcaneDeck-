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
  function promptData(){
    const root=$('#modal');
    const buttons=[...root.querySelectorAll(modalControls)];
    return {
      summon:root.dataset.targetKind==='summon',
      energySlots:root.classList.contains("targetingEnergy")?buttons.slice(0,-1).map(b=>b.dataset.energySlot):undefined,
      destinations:[...root.querySelectorAll('#destination option')].map(o=>({label:o.textContent,selected:o.selected})),
      title:[...root.querySelectorAll('small,h2,h3,p')].filter(x=>!x.closest('.card')).map(x=>x.textContent).join(' · '),
      options:buttons.map(b=>{
        const copy=b.cloneNode(true);
        copy.querySelectorAll('.card').forEach(c=>c.remove());
        return {id:b.querySelector('[data-cid]')?.dataset.cid,
          label:copy.textContent.trim()||b.querySelector('.chip')?.title||'Selecionar',
          selected:b.getAttribute('aria-pressed')==='true'||!!b.style.outline,
          handEligible:b.classList.contains('handEligible'),
          disabled:b.disabled||b.classList.contains('lock')};
      })
    };
  }
  function view(seat){
    const other=seat^active;
    const p=[G.p[other],G.p[1-other]].map((src,k)=>{
      const unit=u=>{
        if(!u)return null;
        if(u.trap)return {trap:k?true:u.trap};
        if(u.support)return {support:u.support};
        const v={...u,owner:u.owner^other,c:u.c.id};
        if(u.summoner!=null)v.summoner=u.summoner^other;
        if(u.c.id==='dragao_renascido')v.copied=u.c.moves[0];
        return v;
      };
      return {...src,bench:src.bench.map(unit),deck:src.deck.length,
        hand:k?src.hand.length-(src.support?1:0):src.hand,support:k?null:src.support,trap:null};
    });
    const asking=$('#modal').classList.contains('on');
    const allowed=asking?deciding===other:!other&&!busy;
    const mirror=a=>({...a,pi:a.pi^seat});
    return JSON.parse(JSON.stringify({revision,p,tn:G.tn,cur:other,resolving:!!G.resolving,
      scen:G.scen&&{...G.scen,o:G.scen.o^other},followUp:other?null:G.followUp,
      ui:other?{}:UI,allowed,prompt:asking&&allowed?promptData():null,
      effects:effects.map(mirror),animations:animations.map(mirror).filter(a=>a.type!=='trap'||!a.pi),
      sounds, hint:hints[seat]}));
  }
  function flush(){
    if(!G||G.over)return;
    revision++;
    publish(view(0),view(1));
    effects.length=animations.length=sounds.length=hints.length=0;
  }
  function schedule(){clearTimeout(timer);timer=setTimeout(flush,10);}
  function act(seat,a){
    if(G.over||typeof a.kind!=='string'||a.rev!==revision||!Number.isSafeInteger(a.index)||a.index<0)return false;
    const asking=$('#modal').classList.contains('on');
    if(seat!==(active^(asking?deciding:0))||(!asking&&busy))return false;
    if(asking&&a.kind==='destination'){
      const select=$('#destination');
      if(!select?.options[a.index])return false;
      select.selectedIndex=a.index;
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
    revision++;
    el.click();
    schedule();
    return true;
  }
  window.referee={flip,act,schedule,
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
      clearTimeout(timer);
      finishMatch({winner:w===-1?-1:w^active,why,seconds:Math.round((Date.now()-started)/1000)});
    }
  };
  new MutationObserver(schedule).observe($('#modal'),{attributes:true,childList:true,subtree:true});
  RUN={free:true,online:true,lvl:0};
  G={level:0,tn:0,cur:0,over:false,pending:[],scen:null,p:players.map(d=>{
    const hp=CARDS[d.king].hp;
    const cards=Object.entries(d.cards).flatMap(([id,n])=>Array(n).fill(id));
    return mkP(d.name,hp,cards,hp,d.king);
  })};
  stopMenuSlideshow();
  show('game');
  startTurn(Math.random()<.5?0:1);
  return window.referee;
}
