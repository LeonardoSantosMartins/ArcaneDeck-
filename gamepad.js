/* Standard Xbox controller input, using existing UI actions and battle validation. */
(()=>{
'use strict';
const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>Array.from(r.querySelectorAll(s));
function direction(p){
 const b=i=>!!p.buttons[i]?.pressed;
 if(b(12))return 'up';if(b(13))return 'down';if(b(14))return 'left';if(b(15))return 'right';
 const x=p.axes[0]||0,y=p.axes[1]||0;
 return Math.max(Math.abs(x),Math.abs(y))<.55?'':Math.abs(x)>Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down');
}
function score(a,b,d){
 const x=b.x-a.x,y=b.y-a.y,v=d==='up'||d==='down',along=(v?y:x)*(d==='up'||d==='left'?-1:1),cross=Math.abs(v?x:y);
 return along<=3?Infinity:along+2.3*cross+(cross>along*1.8?cross:0);
}
function edges(old,next){return next.map((v,i)=>v&&!old[i]?i:-1).filter(i=>i>=0);}
const selector='button,a[href],input:not([type=hidden]):not([readonly]),select,textarea,summary,[role=button],[data-equipment],[onclick],[data-ed],[data-h],#table .slot,[data-ec-card],[data-ec-index],[data-ec-filter]';
function visible(e){
 if(!e?.isConnected||e.closest('[hidden],[inert],[aria-hidden=true]')||!e.getClientRects().length)return false;
 const r=e.getBoundingClientRect(),s=getComputedStyle(e);
 return r.width>1&&r.height>1&&s.visibility!=='hidden'&&s.display!=='none';
}
const enabled=e=>visible(e)&&!e.matches(':disabled,[aria-disabled=true]')&&!(e.matches('[onclick^="pkSel"]')&&e.classList.contains('lock'));
function dialog(){try{return qa('dialog[open]:modal').pop()||qa('dialog[open]').pop();}catch{return qa('dialog[open]').pop();}}
function scope(){
 const d=dialog();if(visible(d))return [d];
 for(const s of ['#accountGate:not([hidden])','#summoning','.matchIntro','#net:not([hidden])','#modal.on']){
  const e=q(s);if(visible(e))return [e];
 }
 const s=q('.screen.on');if(!visible(s))return [];
 if(s.id==='game')return [s,...[q('#pop'),q('.sideLook')].filter(visible)];
 if(s.id==='menu')return [q('.menuPanel:not([hidden])',s)||s];
 return [s];
}
function candidates(roots){
 const set=new Set();
 for(const r of roots)for(const e of [...(r.matches(selector)?[r]:[]),...qa(selector,r)]){
  if(e.matches('.dmOptions,[data-ed] .finish-editor-button')||!enabled(e))continue;
   if(e.closest('#table .slot')&&!e.matches('.slot'))continue;
   if(e.matches('#table .slot')&&!e.matches('.ok,.tgt,[data-s="disc"]')&&
      (e.dataset.s==='deck'||!q('.card,.cr',e)))continue;
   if(e.matches('#hand .handUnavailable'))continue;
  const map=e.closest('#fortress .mapViewport');
  if(map){const a=e.getBoundingClientRect(),b=map.getBoundingClientRect();if(a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom)continue;}
  set.add(e);
 }
 return [...set];
}
const center=e=>{const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};};
function identity(e){
 if(e.id)return '#'+e.id;
 const a=Array.from(e.attributes).filter(a=>a.name.startsWith('data-')&&!['data-field-unit','data-drag-old-ok'].includes(a.name)).map(a=>a.name+'='+a.value).sort();
 const parent=e.closest('[data-ed],[data-h],.slot');
 const context=parent&&parent!==e?identity(parent):'';
 return e.tagName+'|'+context+'|'+(a.length?a.join('|'):e.getAttribute('onclick')||e.getAttribute('aria-label')||e.textContent.trim().slice(0,90));
}
let active=false,focus=null,id='',point=null,root=null,edit=null,previous=[],lastDir='',repeatAt=0,lastSync=0,padIndex=null,lastAction=-Infinity;
const memory=new WeakMap();
const hand='#hand > [data-h]',targets='#table .slot.ok,#table .slot.tgt';
const actions='#pop button,.sideLook button';
const battle=()=>root?.id==='game';
const choose=(list,sel)=>list.find(e=>e.matches(sel));
const state=()=>typeof UI==='object'&&UI?UI:{};
function mark(e,scroll=true){
 if(!e)return;
 if(focus!==e){edit?.classList.remove("gp-edit");focus?.classList.remove('gp-focus');focus=e;e.classList.add('gp-focus');edit=null;}
 id=identity(e);point=center(e);
 if(root)memory.set(root,{id,point});
 if(scroll&&!e.closest('#table,#fortress .mapViewport,.matchIntro,#summoning')){
  try{e.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});}catch{e.scrollIntoView(false);}
  point=center(e);
 }
}
function nearest(list,p){
 if(!p)return null;
 let best=null,min=Infinity;
 for(const e of list){const c=center(e),d=Math.hypot(c.x-p.x,c.y-p.y);if(d<min){best=e;min=d;}}
 return best;
}
function selectionKey(){
 const u=state(),s=u.sel;
 return [s?.t,s?.i,s?.s,!!u.moving,!!u.alfa,!!u.sc].join('/');
}
let lastSelection='',lastTurn='',lastContent=null;
function sync(){
 const roots=scope(),list=candidates(roots),r=roots[0],changed=root!==r;
 if(changed){
  root=r;const saved=memory.get(r);
  id=saved?.id||'';point=saved?.point||null;edit?.classList.remove("gp-edit");edit=null;focus?.classList.remove('gp-focus');focus=null;
 }
 if(!list.length){edit?.classList.remove('gp-edit');edit=null;focus?.classList.remove('gp-focus');focus=null;return list;}
 const same=list.includes(focus)?focus:list.find(e=>identity(e)===id);
 if(battle()){
  const u=state(),key=selectionKey(),turn=typeof G!=='undefined'&&G?G.tn+'-'+G.cur:'';
  const newTurn=turn!==lastTurn,updated=key!==lastSelection;
  lastSelection=key;lastTurn=turn;
  let dest;
  if(updated||newTurn){
   if(u.alfa||u.sc)dest=choose(list,'#hand .handEligible');
   else if(u.sel?.t==='h'||u.moving){
    const legal=list.filter(e=>e.matches(targets));
    dest=nearest(legal,point)||legal[0];
   }else if(u.sel)dest=choose(list,actions);
   else dest=choose(list,hand);
   if(dest){mark(dest);return list;}
  }
 }
 const content=r?.id==='modal'||r?.id==='net'?q('h2,h3',r)?.textContent:'';
 const replaced=content!==lastContent;lastContent=content;
 if(list.includes(focus)&&!replaced){point=center(focus);return list;}
 let initial=choose(list,'#online,[data-game-mode][aria-pressed=true],.dmCover[aria-pressed=true],.nd:not(:disabled),[data-energy-slot],#guestLogin');
 if(battle())initial=choose(list,hand)||choose(list,'#table .slot[data-p="0"]');
 if(r?.id==='modal'&&q('.dmManageButtons',r))initial=choose(list,'[data-dm-option="edit"],[data-activate-ed]');
 if(r?.id==='modal'&&q('.crestPicker',r))initial=choose(list,'[data-dm-icon][aria-pressed=true]')||choose(list,'[data-dm-icon]');
 if(r?.id==='col')initial=choose(list,'[data-ed="col"]');
 if(r?.id==='preferences')initial=choose(list,'[data-settings-tab][aria-selected=true]');
 if(r?.id==='accountGate'&&!q('#guestCreate',r)?.hidden)initial=choose(list,'[data-quick]');
 const restored=(r?.id!=='modal'&&r?.id!=='net'||!replaced)&&same;
 mark(restored||(!changed&&!replaced&&nearest(list,point))||initial||list.find(e=>e===document.activeElement)||list[0]);
 return list;
}
function enable(){
 if(!active){active=true;document.documentElement.classList.add('gamepad-mode');}
}
function disable(){
 active=false;if(hud)hud.hidden=true;edit?.classList.remove('gp-edit');edit=null;focus?.classList.remove('gp-focus');focus=null;root=null;id='';point=null;document.documentElement.classList.remove('gamepad-mode');
}
function change(e){e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}
function move(d){
 const list=sync();if(!focus)return;
 if(edit===focus&&focus.matches('select,input[type=range]')){
  const delta=d==='up'||d==='right'?1:-1;
  if(focus.tagName==='SELECT'){
   const step=d==='up'||d==='left'?-1:1;let n=focus.selectedIndex+step;
   while(n>=0&&n<focus.options.length&&focus.options[n].disabled)n+=step;
   if(n>=0&&n<focus.options.length)focus.selectedIndex=n;
  }else{try{const n=focus.matches('[data-vol]')?5:1;delta>0?focus.stepUp(n):focus.stepDown(n);}catch{}}
  change(focus);return;
 }
 const horizontal=d==='left'||d==='right',step=d==='left'||d==='up'?-1:1;
 if(battle()){
  const lane=focus.matches(hand)?hand:focus.matches(targets)?targets:focus.matches(actions)?actions:null;
  if(lane&&(horizontal||lane===actions)){
   const row=list.filter(e=>e.matches(lane)).sort((a,b)=>lane===actions?center(a).y-center(b).y:center(a).x-center(b).x);
   const next=row[row.indexOf(focus)+step];
   if(next){mark(next);return;}
   if(horizontal&&lane!==actions)return;
  }
  if(focus.matches(hand)&&d==='up'){
   const options=list.filter(e=>e.matches(targets));
   const slot=nearest(options.length?options:list.filter(e=>e.matches('#table .slot[data-p="0"]')),center(focus));
   if(slot){mark(slot);return;}
  }
  if(focus.matches('#table .slot[data-p="0"]')&&d==='down'){
   const card=nearest(list.filter(e=>e.matches(hand)),center(focus));
   if(card){mark(card);return;}
  }
 }
 const a=center(focus);let best=null,value=Infinity;
 for(const e of list){if(e===focus||e.contains(focus)||focus.contains(e))continue;const s=score(a,center(e),d);if(s<value){value=s;best=e;}}
 if(best)mark(best);
 else if(!battle()&&list.length>1){const next=list[list.indexOf(focus)+step];if(next)mark(next);}
}
function activate(){
 sync();if(!enabled(focus))return;
 if(focus.matches('[data-ed="king"]')&&typeof EDR!=='undefined'&&!EDR){activateEditorDeck();return;}
 if(focus.matches('select,input[type=range]')){
  edit=edit===focus?null:focus;focus.classList.toggle('gp-edit',!!edit);return;
 }
 if(focus.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]),textarea')){
  focus.focus({preventScroll:true});focus.click();return;
 }
 const mode=focus.hasAttribute('data-game-mode');
 if(root?.id==='deckManager'&&focus.matches('[data-dm="menu"]')&&fromModes){fromModes=false;toMenu();menuPage('modePage');sync();return;}
 if(focus.id==='modePlay')fromModes=!!q('[data-game-mode="training"][aria-pressed="true"]');
 if(focus.matches('#collection,#preferences button'))fromModes=false;
 edit=null;focus.click();
 const list=sync();
 if(mode)mark(choose(list,'#modePlay'));
}
function cancel(){
 if(edit){edit.classList.remove('gp-edit');edit=null;return;}
 const d=dialog();
 if(d){
  if(d===help||d===sound){d.close();return;}
  if(typeof escapeInterface==='function'&&escapeInterface())return;
  if(d.id==='rotateNotice')return;
  const ev=new Event('cancel',{cancelable:true});if(d.dispatchEvent(ev))d.close();return;
 }
 if(root?.id==='modal'&&root.dataset?.v&&!root.escape)return;
 if(root?.id==='modePage'&&focus?.id==='modePlay'){mark(choose(sync(),'[data-game-mode][aria-pressed="true"]'));return;}
 if(root?.id==='deckManager'&&fromModes){fromModes=false;toMenu();menuPage('modePage');return;}
 if(root?.id==='accountGate'){
  const back=qa('[data-guest-back],[data-cancel-name]',root).find(enabled);
  back?.click();return;
 }
 if(battle()){
  window.Stage?.clearPreview?.();
  const u=state(),s=u.sel;
  if(u.alfa||u.sc){escapeInterface();return;}
  if(s){
   const origin=s.t==='h'?q('#hand [data-h="'+s.i+'"]'):q('#table .slot[data-p="0"][data-s="'+s.s+'"]');
   if(typeof RUN!=='undefined'&&RUN?.online){
    if((s.t==='h'||s.t==='c')&&enabled(origin))origin.click();
    else if(q('#pop'))q('#pop').style.display='none';
   }else if(typeof busy==='undefined'||!busy){
    u.sel=null;u.mv=null;u.moving=false;render();
   }
   const list=sync();mark(list.find(e=>identity(e)===(origin&&identity(origin)))||choose(list,hand));return;
  }
  mark(choose(sync(),hand));return;
 }
 if(root?.id==='summoning'||root?.classList.contains('matchIntro')){const b=root.matches('button')?root:q('button',root);if(enabled(b))b.click();return;}
 if(root?.id==='fortress'&&q('details[open]',root)){q('details[open]',root).open=false;return;}
 if(typeof escapeInterface==='function'&&escapeInterface())return;
 const back=root?.id==='fortress'?q('[data-back]',root):null;if(enabled(back))back.click();
}
function inspect(){
 sync();if(!focus)return;
 const card=focus.matches('[data-cid]')?focus:q('[data-cid]',focus);
 const e=card||focus;
 if(focus.closest('#game,#col')||focus.matches('[data-ed]')){
  e.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,button:2}));
 }else if(focus.matches('[data-box-card],[data-ec-card]'))focus.click();
}
function cycle(step){
 const list=sync();if(!list.length)return;
 if(root?.id==='battlePassPage'){const b=q(step>0?'[data-bp-next]':'[data-bp-prev]',root);if(enabled(b))b.click();return;}
 if(root?.id==='col'){
  const zones=['.bar','[data-ed="deck"],[data-ed="king"]','[data-ed="col"]'].map(s=>list.filter(e=>e.closest(s))).filter(a=>a.length);
  const n=zones.findIndex(a=>a.includes(focus));if(zones.length){mark(zones[(Math.max(0,n)+step+zones.length)%zones.length][0]);return;}
 }
 if(root?.id==='game'){
  const zones=['#hand','#table .slot[data-p="0"]','#pop','.sideLook','#table .slot[data-p="1"]','#game aside,.battleRail,#table .pass'].map(s=>list.filter(e=>e.closest(s))).filter(a=>a.length);
  const current=zones.findIndex(a=>a.includes(focus));if(zones.length){const zone=zones[(Math.max(0,current)+step+zones.length)%zones.length];mark(choose(zone,targets)||choose(zone,'[data-field-unit]')||zone[0]);return;}
 }
 mark(list[(Math.max(0,list.indexOf(focus))+step+list.length)%list.length]);
}
function scroll(dx,dy){
 if(!focus)return;
 let e=root?.id==='battlePassPage'?q('.bp2Track',root):focus;
 if(root?.id==='battlePassPage'&&e){e.scrollBy(dx||dy,0);return;}
 while(e&&e!==document.body){
  if(e.closest('#fortress .mapViewport'))return;
  const s=getComputedStyle(e),x=/auto|scroll/.test(s.overflowX)&&e.scrollWidth>e.clientWidth,y=/auto|scroll/.test(s.overflowY)&&e.scrollHeight>e.clientHeight;
  if((x&&dx)||(y&&dy)){e.scrollBy(x?dx:0,y?dy:0);return;}e=e.parentElement;
 }
}
let fromModes=false;
function deckOptions(){
 if(root?.id==='deckManager'){
  const cover=focus?.closest('.dmTile')||q('.dmTile.active',root);
  const button=cover&&q('[data-dm="options"]',cover);
  if(enabled(button)){button.click();sync();return true;}
 }
 if(root?.id==='col'&&typeof EDR!=='undefined'&&!EDR){
  openEditorDeckOptions();sync();return true;
 }
 return false;
}
function settings(){
 if(root?.id==='home'){menuPage('preferences');return;}
 if(root?.id==='preferences'){cancel();return;}
 if(root?.id==='audioSettings'||root?.id==='gamepadHelp'){root.close();return;}
 if(root?.matches('dialog,#summoning,.matchIntro,#accountGate'))return;
 ARCANE_AUDIO.open();
}
function editCopy(tile,add){
 const {id,ed,copyFinish}=tile.dataset;
 const deck=deckObj(),count=()=>deck.cards[id]||0,before=count();
 if(add)edAdd(id,copyFinish);
 else {
  if(!before){toast('Esta carta não está no deck.');return;}
  const copies=editorAllocation(id,deck);
  const explicit=ed==='deck'||editorFinishPreviews.has(id)||document.querySelector('#finishView').value!=='equipped';
  if(explicit&&copyFinish!=='missing'&&!copies[copyFinish]){toast('Esta variante não está no deck.');return;}
  const allocated=Object.values(copies).reduce((sum,n)=>sum+n,0);
  edRem(id,explicit?copyFinish:allocated<before?'missing':undefined);
 }
 if(count()!==before)toast(CARDS[id].name+' · '+count()+' no deck');
 sync();
}
function shortcut(i){
 sync();
 if(root?.id==='col'&&focus?.matches('[data-ed]')){
  if(i===11)return inspect();
  if(i===10){const button=q('.finish-editor-button',focus);if(enabled(button))button.click();return;}
  if((i===0||i===2)&&focus.dataset.ed!=='king')return editCopy(focus,i===0);
 }
 if((i===3||i===9)&&deckOptions())return;
 if(i===0)return activate();
 if(i===1)return cancel();
 if(i===2)return inspect();
 if(i===3&&root?.id==='game'){
  const pass=q('#table .pass');if(enabled(pass)){mark(pass);toast('A para passar o turno · B para voltar');}return;
 }
 if(i===4||i===5)return cycle(i===4?-1:1);
 
 if(i===8&&!dialog()&&root?.id!=='summoning'&&root?.id!=='accountGate')help?.showModal();
 if(i===9)settings();
 if(i===10&&battle())mark(choose(sync(),hand));
 if(i===11&&battle()){const b=q('#battleSidebarToggle');if(enabled(b))b.click();}
}
let triggerAt=0;
function tick(now){
 requestAnimationFrame(tick);
 if(document.hidden||window.referee)return;
 let pads;try{pads=Array.from(navigator.getGamepads?.()||[]).filter(p=>p?.connected&&p.mapping==='standard');}catch{return;}
 const p=pads.find(p=>p.index===padIndex)||pads[0];
 if(!p){if(active)disable();padIndex=null;previous=[];lastDir='';return;}
 const next=Array.from(p.buttons,b=>!!b.pressed);
 if(padIndex!==p.index){padIndex=p.index;previous=next.slice();lastDir='';repeatAt=0;}
 const d=direction(p),pressed=edges(previous,next);previous=next;
 const rsx=p.axes[2]||0,rsy=p.axes[3]||0;
 const trigger=next[6]!==next[7]?(next[6]?-1:1):0;
  if(d||trigger||pressed.length||Math.abs(rsx)>.5||Math.abs(rsy)>.5){
  enable();
  if(now-lastAction>300){try{if(typeof ARCANE_AUDIO!=='undefined')ARCANE_AUDIO.unlock();}catch{}}
  if(d&&(d!==lastDir||now>=repeatAt)){move(d);repeatAt=now+(d!==lastDir?280:125);lastAction=now;}
  if(trigger&&(pressed.includes(trigger<0?6:7)||now>=triggerAt)){
    sync();scroll(0,trigger*160);triggerAt=now+220;
   }
   for(const i of pressed.filter(i=>i<12&&i!==6&&i!==7)){shortcut(i);lastAction=now;break;}
  if(Math.abs(rsx)>.5||Math.abs(rsy)>.5)scroll(Math.abs(rsx)>.5?rsx*12:0,Math.abs(rsy)>.5?rsy*12:0);
 }
 lastDir=d;
 if(active&&now-lastSync>135){
  lastSync=now;
  if(root?.id!=='col'||!enabled(focus)||scope()[0]!==root)sync();
  guide();
 }
}
document.addEventListener('pointerdown',e=>{if(e.isTrusted&&active)disable();},true);
document.addEventListener('visibilitychange',()=>{previous=[];lastDir='';padIndex=null;if(document.hidden)disable();});
const help=q('#gamepadHelp'),open=q('#openGamepadHelp');
if(help&&open){open.onclick=()=>help.showModal();q('[data-gp-close]',help).onclick=()=>help.close();}
const sound=q('#audioSettings'),hints=q('#gpHints'),hud=q('#gpGuide');
if(sound&&help){
 q('#gpControls').onclick=()=>help.showModal();
 // Don't let an audio slider or help text change a battle selection.
 for(const d of [sound,help])d.addEventListener('click',e=>e.stopPropagation());
}
if(hints){
 const menuHints=q('#settingsGpHints');
 try{hints.checked=localStorage.getItem('arcane.gp.hints')!=='off';}catch{}
 if(menuHints)menuHints.checked=hints.checked;
 hints.onchange=()=>{if(menuHints)menuHints.checked=hints.checked;try{localStorage.setItem('arcane.gp.hints',hints.checked?'on':'off');}catch{}};
 if(menuHints)menuHints.onchange=()=>{hints.checked=menuHints.checked;hints.onchange();};
}
function guide(){
 if(!hud)return;
 hud.hidden=!active||!battle()||!hints?.checked||!!dialog();
 if(hud.hidden)return;
 const text=focus?.matches('.pass')?'A  Passar turno    B  Voltar':focus?.matches(targets)?'A  Confirmar alvo    B  Cancelar    X  Ver carta':
  focus?.matches(actions)?'A  Usar    B  Voltar    LB / RB  Áreas':
  'A  Selecionar    X  Ver carta    LB / RB  Áreas    Y  Passar…    ☰  Ajustes';
 if(hud.textContent!==text)hud.textContent=text;
}
if(typeof navigator.getGamepads==='function')requestAnimationFrame(tick);
})();
