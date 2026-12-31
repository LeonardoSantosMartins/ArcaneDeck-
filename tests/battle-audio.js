// Disposable browser context. Render through the native Web Audio engine.
async()=>{
 const check=(v,label)=>{if(!v)throw Error(label)};
 const mood=(a,b)=>ArcaneScore.battleMood([{hp:a,bench:Array(5).fill({hp:10,c:{},en:[1,2,3]})},{hp:b,bench:[]}]);
 for(const [a,b,key] of [
  [30,9,'battle'],[9,30,'battle'],[9,8,'advance'],[8,9,'danger'],
  [8,7,'advance'],[7,8,'danger'],[8,8,'battle'],[7,7,'battle'],[30,30,'battle']
 ])check(mood(a,b)===key,'HP '+a+'/'+b);
 const rate=24000,ctx=new OfflineAudioContext(1,24*rate,rate);
 const clips=await ArcaneScore.loadClips(ctx);
 for(const [key,seconds] of Object.entries({battle:48,danger:40,advance:40,crowd:6.52}))
  check(Math.abs(clips[key]?.duration-seconds)<.1,'decode '+key);
 const sources=[];
 let now=0;
 const clock=new Proxy(ctx,{get(target,k){
  if(k==='currentTime')return now;
  if(k==='createBufferSource')return ()=>{
   const src=target.createBufferSource();sources.push([now,src]);return src;
  };
  const v=target[k];return typeof v==='function'?v.bind(target):v;
 }});
 const music=ArcaneScore.create(clock,ctx.destination,clips);
 for(let step=0;step<230;step++){
  now=step/10;
  music(now<5?'battle':now<16?'advance':now<20?'danger':'battle');
 }
 const loops=sources.filter(([,src])=>src.loop);
 check(loops.length===4&&loops.every(([,src],i)=>src.buffer===clips[['battle','advance','danger','battle'][i]]),'unexpected music restart');
 const cheers=sources.filter(([,src])=>src.buffer===clips.crowd);
 check(cheers.length===3&&!cheers.some(([time])=>time>=16&&time<20),'crowd timing');
 const data=(await ctx.startRendering()).getChannelData(0);
 const stats=(samples)=>{
  let peak=0,total=0;
  for(const x of samples){peak=Math.max(peak,Math.abs(x));total+=x*x;}
  return [peak,Math.sqrt(total/samples.length)].map(x=>+x.toFixed(4));
 };
 for(const time of [5,16,20]){
  const gap=data.subarray(Math.floor(rate*(time+.072)),Math.floor(rate*(time+.095)));
  check(stats(gap)[0]===0,'previous arrangement audible during change at '+time);
 }
 const result=[];
 for(let i=0;i<23;i++){
  const [peak,rms]=stats(data.subarray(i*rate,(i+1)*rate));
  check(peak<1&&rms>.002,'bad level at '+i);
  result.push(rms);
 }
 return result;
}
