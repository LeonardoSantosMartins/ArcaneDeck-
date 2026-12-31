// Disposable browser context. Render through the native Web Audio engine.
async()=>{
 const check=(v,label)=>{if(!v)throw Error(label)};
 const players=[30,30].map(hp=>({hp,max:30,bench:[]}));
 const mood=prev=>ArcaneScore.battleMood(players,prev);
 check(mood()==='battle','even');
 players[1].hp=22;check(mood()==='advance','ahead');
 players[1].hp=27;check(mood('advance')==='advance'&&mood()==='battle','hysteresis');
 players[0].hp=12;check(mood('advance')==='danger','behind');
 const rate=24000,ctx=new OfflineAudioContext(1,24*rate,rate);
 let now=0;
 const clock=new Proxy(ctx,{get(target,k){
  if(k==='currentTime')return now;
  const v=target[k];return typeof v==='function'?v.bind(target):v;
 }});
 const music=ArcaneScore.create(clock,ctx.destination);
 for(;now<23;now+=.15)music(now<4?'battle':now<13?'advance':'danger');
 const data=(await ctx.startRendering()).getChannelData(0);
 const stats=(samples)=>{
  let peak=0,total=0;
  for(const x of samples){peak=Math.max(peak,Math.abs(x));total+=x*x;}
  return [peak,Math.sqrt(total/samples.length)].map(x=>+x.toFixed(4));
 };
 const result=[];
 for(let i=0;i<23;i++){
  const [peak,rms]=stats(data.subarray(i*rate,(i+1)*rate));
  check(peak<1&&rms>.002,'bad level at '+i);
  result.push(rms);
 }
 return result;
}
