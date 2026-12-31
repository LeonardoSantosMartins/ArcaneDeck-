// Run on a disposable browser profile with autoplay enabled, after index.html loads.
async()=>{
 const check=(ok,label)=>{if(!ok)throw Error(label)};
 const wait=ms=>new Promise(done=>setTimeout(done,ms));
 const start=AudioBufferSourceNode.prototype.start,hits=[];
 AudioBufferSourceNode.prototype.start=function(...args){
  if(this.buffer?.duration>.72&&this.buffer.duration<.94)hits.push(this.buffer.duration);
  return start.apply(this,args);
 };
 try{
  ARCANE_AUDIO.unlock();
  D=SAVE.def();RUN={free:true,lvl:0,phase:'battle'};
  G={p:[0,1].map(i=>mkP('Test '+i,30,Array(40).fill('c3'),30)),cur:0,tn:2,pending:[],aiRank:2};
  UI={};busy=false;show('game');G.p[0].hand=['c3','s2','c6'];
  render();await wait(350);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const verify=async n=>{
   for(let i=0;i<60&&hits.length<n;i++)await wait(16);
   check(hits.length===n,'sample count '+n);
   const node=$('.stoneLanding');
   check(!!node!==reduced,'particles');
   if(node){
    check(getComputedStyle(node).pointerEvents==='none','touch');
    check($('#table').getAnimations().some(a=>a.effect.getKeyframes().some(k=>k.translate)),'shake');
   }
   await wait(900);
   check(hits.length===n&&!$('.stoneLanding,.fallShadow'),'cleanup');
   check(getComputedStyle($('#table')).translate==='none','table restored');
  };
  check(play(0,0,'b2').ok,'summon');render();await verify(1);
  check(play(0,0,'sc').ok,'field');render();await verify(2);
  G.p[0].normalSummons=0;G.tn=4;$('#cinemaMode').value='full';
  check(play(0,0,'b2').ok,'evolution');render();
  $('#summoning button')?.click();await verify(3);
  return {hits:hits.length,reduced};
 }finally{AudioBufferSourceNode.prototype.start=start}
}
