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
const selector='button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button],[onclick],[data-ed],[data-h],#table .slot,[data-ec-card],[data-ec-index],[data-ec-filter]';
function visible(e){
 if(!e?.isConnected||e.closest('[hidden],[inert],[aria-hidden=true]')||!e.getClientRects().length)return false;
 const r=e.getBoundingClientRect(),s=getComputedStyle(e);
 return r.width>1&&r.height>1&&s.visibility!=='hidden'&&s.display!=='none';
}
const enabled=e=>visible(e)&&!e.matches(':disabled,[aria-disabled=true]')&&!(e.matches('[onclick^="pkSel"]')&&e.classList.contains('lock'));
function dialog(){try{return qa('dialog[open]:modal').at(-1)||qa('dialog[open]').at(-1);}catch{return qa('dialog[open]').at(-1);}}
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
  if(!enabled(e))continue;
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
function mark(e,scroll=true){
 if(!e)return;
 if(focus!==e){focus?.classList.remove('gp-focus');focus=e;e.classList.add('gp-focus');}
 id=identity(e);point=center(e);
 if(scroll&&!e.closest('#table,#fortress .mapViewport,.matchIntro,#summoning')){
  try{e.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});}catch{e.scrollIntoView(false);}
  point=center(e);
 }
}
function sync(){
 const roots=scope(),list=candidates(roots),r=roots[0];
 if(root!==r){root=r;id='';point=null;edit=null;focus?.classList.remove('gp-focus');focus=null;}
 if(!list.length){focus?.classList.remove('gp-focus');focus=null;return list;}
 if(list.includes(focus)){point=center(focus);return list;}
 const same=list.find(e=>identity(e)===id);
 const near=point?list.reduce((best,e)=>{const p=center(e),d=Math.hypot(p.x-point.x,p.y-point.y);return !best||d<best.d?{e,d}:best;},null)?.e:null;
 const initial=r?.id==='game'?list.find(e=>e.matches('#hand > [data-h]'))||list.find(e=>e.matches('#table .slot[data-p="0"]')):null;
 mark(same||near||initial||list.find(e=>e===document.activeElement)||list[0],false);return list;
}
function enable(){
 if(!active){active=true;document.documentElement.classList.add('gamepad-mode');}
}
function disable(){
 active=false;edit=null;focus?.classList.remove('gp-focus');focus=null;root=null;id='';point=null;document.documentElement.classList.remove('gamepad-mode');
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
  }else{try{delta>0?focus.stepUp():focus.stepDown();}catch{}}
  change(focus);return;
 }
 const a=center(focus);let best=null,value=Infinity;
 for(const e of list){if(e===focus||e.contains(focus)||focus.contains(e))continue;const s=score(a,center(e),d);if(s<value){value=s;best=e;}}
 if(best)mark(best);
}
function activate(){
 sync();if(!enabled(focus))return;
 if(focus.matches('select,input[type=range]')){
  edit=edit===focus?null:focus;focus.focus({preventScroll:true});return;
 }
 if(focus.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]),textarea')){
  focus.focus({preventScroll:true});focus.click();return;
 }
 edit=null;focus.click();sync();
}
function cancel(){
 if(edit){edit=null;return;}
 const d=dialog();
 if(d){
  if(typeof escapeInterface==='function'&&escapeInterface())return;
  if(d.id==='rotateNotice')return;
  const ev=new Event('cancel',{cancelable:true});if(d.dispatchEvent(ev))d.close();return;
 }
 if(root?.id==='summoning'||root?.classList.contains('matchIntro')){const b=root.matches('button')?root:q('button',root);if(enabled(b))b.click();return;}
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
 if(root?.id==='game'){
  const zones=['#hand','#table','#pop','.sideLook','#game aside'].map(s=>list.filter(e=>e.closest(s))).filter(a=>a.length);
  const current=zones.findIndex(a=>a.includes(focus));if(zones.length){mark(zones[(Math.max(0,current)+step+zones.length)%zones.length][0]);return;}
 }
 mark(list[(Math.max(0,list.indexOf(focus))+step+list.length)%list.length]);
}
function scroll(dx,dy){
 if(!focus)return;
 let e=focus;
 while(e&&e!==document.body){
  if(e.closest('#fortress .mapViewport'))return;
  const s=getComputedStyle(e),x=/auto|scroll/.test(s.overflowX)&&e.scrollWidth>e.clientWidth,y=/auto|scroll/.test(s.overflowY)&&e.scrollHeight>e.clientHeight;
  if((x&&dx)||(y&&dy)){e.scrollBy(x?dx:0,y?dy:0);return;}e=e.parentElement;
 }
}
function shortcut(i){
 sync();
 if(i===0)return activate();
 if(i===1)return cancel();
 if(i===2)return inspect();
 if(i===3&&root?.id==='game'){
  const pass=q('#table .pass');if(enabled(pass))pass.click();return;
 }
 if(i===4||i===5)return cycle(i===4?-1:1);
 if(i===6||i===7)return scroll(0,i===6?-180:180);
 if(i===9){
  const b=root?.id==='game'?q('#game [data-audio-open]'):root?.id==='home'?q('[data-page=preferences]',root):null;
  if(enabled(b))b.click();
 }
}
function tick(now){
 requestAnimationFrame(tick);
 if(document.hidden||window.referee)return;
 let pads;try{pads=Array.from(navigator.getGamepads?.()||[]).filter(p=>p?.connected&&p.mapping==='standard');}catch{return;}
 const p=pads.find(p=>p.index===padIndex)||pads[0];
 if(!p){if(active)disable();padIndex=null;previous=[];lastDir='';return;}
 const next=p.buttons.map(b=>!!b.pressed);
 if(padIndex!==p.index){padIndex=p.index;previous=next.slice();lastDir='';repeatAt=0;}
 const d=direction(p),pressed=edges(previous,next);previous=next;
 const rsx=p.axes[2]||0,rsy=p.axes[3]||0;
 if(d||pressed.length||Math.abs(rsx)>.5||Math.abs(rsy)>.5){
  enable();
  if(now-lastAction>300){try{if(typeof ARCANE_AUDIO!=='undefined')ARCANE_AUDIO.unlock();}catch{}}
  if(d&&(d!==lastDir||now>=repeatAt)){move(d);repeatAt=now+(d!==lastDir?280:125);lastAction=now;}
  for(const i of pressed.filter(i=>i<10)){shortcut(i);lastAction=now;break;}
  if(Math.abs(rsx)>.5||Math.abs(rsy)>.5)scroll(Math.abs(rsx)>.5?rsx*12:0,Math.abs(rsy)>.5?rsy*12:0);
 }
 lastDir=d;
 if(active&&now-lastSync>220){lastSync=now;sync();}
}
document.addEventListener('pointerdown',e=>{if(e.isTrusted&&active)disable();},true);
document.addEventListener('visibilitychange',()=>{previous=[];lastDir='';padIndex=null;if(document.hidden)disable();});
const help=q('#gamepadHelp'),open=q('#openGamepadHelp');
if(help&&open){open.onclick=()=>help.showModal();q('[data-gp-close]',help).onclick=()=>help.close();}
if(typeof navigator.getGamepads==='function')requestAnimationFrame(tick);
})();
