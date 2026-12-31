// Arcane Deck • variations on the original title theme.
// Each line is four bars in semitones above A3. A dash is a rest.
window.ArcaneScore=(()=>{
 const themes=[
  '7 - 12 10 7 3 2 - | 0 3 7 - 10 12 - 7 | 12 15 14 10 - 7 5 3 | 5 - 2 7 - 2 3 -',
  '7 10 12 - 15 14 12 7 | 8 - 7 5 - 3 0 - | 3 7 10 12 - 10 7 3 | 2 5 - 7 5 2 0 -',
  '12 - - 7 10 12 14 - | 15 12 10 - 7 5 3 - | 5 7 8 - 12 - 10 8 | 7 - 3 5 2 - 0 -',
  '0 - 3 7 5 3 - 2 | 0 5 8 7 - 5 3 - | 7 - 10 14 12 - 10 7 | 5 2 - 3 5 7 - -',
  '7 12 - 7 15 12 - 10 | 8 12 7 5 8 - 7 3 | 3 7 12 15 14 12 10 - | 7 10 5 7 2 5 3 2',
  '3 - 7 10 12 - 7 3 | 5 8 - 12 10 8 - 5 | 2 - 5 7 10 - 14 12 | 10 7 5 - 3 2 - 0',
  '12 7 3 - 7 12 15 19 | 17 - 15 12 8 - 7 5 | 7 10 14 - 15 14 10 7 | 5 - 7 10 12 - - -',
  '7 - 12 10 - 3 2 0 | - 3 5 8 7 - 5 - | 3 - 0 3 7 10 7 - | 2 3 5 - 7 - 0 -',
  '0 7 12 7 - 3 7 10 | 8 5 0 5 - 7 8 12 | 10 - 14 10 7 5 3 7 | 2 - 5 7 10 7 5 2',
  '15 - 12 10 7 - 3 0 | 5 - 8 12 10 8 7 - | 7 3 - 7 12 10 7 3 | 2 - 0 - - 7 3 2',
  '3 2 0 - - 7 10 12 | 8 - 5 3 0 - 3 5 | 7 10 - 14 12 7 - 5 | 3 2 - 5 - 3 2 -',
  '7 - 10 12 14 - 15 12 | 12 8 - 5 0 5 7 8 | 10 - 7 3 5 - 7 12 | 14 10 7 - 2 - 0 -',
  '0 3 - 7 12 15 12 10 | 8 7 5 - 0 - 3 5 | 7 - 14 12 10 7 5 3 | 5 7 10 - 12 - 7 -',
  '12 10 7 3 0 - 3 7 | 5 - 0 - 8 7 5 3 | 10 7 3 7 - 10 12 14 | 12 - 7 5 3 2 0 -',
  '7 3 7 12 10 7 12 - | 5 0 5 8 7 5 8 - | 10 3 7 10 12 10 14 - | 7 2 5 7 10 7 3 2',
  '12 - 7 - 3 2 0 - | 5 - 8 7 - 5 3 - | 3 7 - 10 7 - 3 2 | 0 - - 7 3 2 0 -'
 ].map(s=>s.replaceAll(' |','').split(' ').map(n=>n==='-'?null:Number(n)));
 // Step length, interval from the title key, phrase order and accompaniment.
 const tracks={
  menu:[.540,0,'0123456789abcdef',0],
  duels:[.372,-2,'4821b0e59a6c37df',2],
  map:[.455,3,'375029ac1db846ef',1],
  editor:[.51,0,'a32719d50b68e4cf',1],
 };
 const harmony=[[0,3],[-4,4],[3,4],[-2,4],[0,3],[-9,4],[-5,3],[-5,4]];
 const cadences={win:[.29,5,[0,4,7,14,12,16,19,24]],loss:[.42,0,[12,10,7,3,5,2,0,-12]]};
 const battleKeys=new Set(['battle','advance','danger']);
 function battleMood([mine,rival]){
  if(rival.hp<=8&&rival.hp<mine.hp)return 'advance';
  if(mine.hp<=8&&mine.hp<rival.hp)return 'danger';
  return 'battle';
 }
 // Original handheld sports RPG score. Each line is two bars, in eighth notes.
 // One lead, one bass and occasional drum hits, with rests between phrases.
 function battleSong(key){
  const rush=key==='advance',heavy=key==='danger';
  const dt=30/(rush?138:heavy?76:102);
  const phrases=[
   [ 0, 7, 9, 4,  5, 4, 2, 0],
   [-3, 4, 7, 9,  7, 4, 2,-1],
   [ 5, 9,12, 7,  4, 7, 9,11],
   [12, 9, 7, 4,  2, 5, 4, 2],
   [ 9,12, 7, 9,  5, 2, 0,-3],
   [ 4, 7, 5, 0,  2, 4, 7,11],
   [ 9, 7, 4, 0,  5, 9,12,14],
   [11, 7, 2, 5,  4, 2, 0, 0]
  ];
  const roots=[0,5,-3,-5,5,0,-3,-5,5,-3,0,-5,-3,5,-5,0];
  const darkRoots=[-3,5,2,4,-3,0,5,4];
  const steps=Array.from({length:128},()=>[]);
  const add=(i,n,len,vol,voice,end=1)=>steps[i].push([293.665*2**(n/12),len*dt,vol,voice,0,end]);
  for(let bar=0;bar<16;bar++){
   const i=bar*8,root=heavy?darkRoots[bar%8]:roots[bar];
   const line=phrases[bar>>1].slice(bar%2*4,bar%2*4+4);
   if(heavy){
    add(i,root-24,7.65,.096,'strings');
    add(i,root-5,4.75,.076,'horn');
    if(bar%2===0)add(i+5,root-7,2.5,.058,'strings');
    add(i+6,-14,1.25,.083,'sine',.39);
    continue;
   }
   if(rush){
    // The low choral response replaces the lead for two bars per cycle.
    const response=bar===7||bar===13;
    if(response){
     add(i,root-12,3.7,.135,'choir');
     add(i+4,root-5,3.65,.115,'choir');
    }else{
     const offsets=bar%2?[0,2,3,6]:[0,1,4,6];
     offsets.forEach((k,j)=>add(i+k,line[j],(offsets[j+1]??8)-k-.18,.092,bar%4<2?'horn':'strings'));
    }
    for(const k of [0,3,4,6])add(i+k,root-24+(k===3?7:0),k===0?2.2:.82,.104,'triangle');
    for(const k of [0,4,7])add(i+k,-13,.82,k===7?.05:.104,'sine',.36);
   }else{
    add(i,root-24,5.8,.087,'strings');
    add(i+6,root-17,1.7,.057,'triangle');
    const rhythm=bar%2?[[0,0,3.4],[4,2,1.45],[6,3,1.6]]:[[0,0,1.65],[2,1,2.65],[5,2,2.35]];
    for(const [k,j,d] of rhythm)if(bar%4!==3||k<4)add(i+k,line[j],d,.078,bar%8<4?'flute':'horn');
    if(bar%2===0)add(i,-12,1.05,.065,'sine',.42);
   }
  }
  return {steps,dt,once:false};
 }
 function sectionWave(ctx,type,hz){
  const spectra={flute:[1,.16,.044],strings:[1,.32,.17,.06,.035],horn:[1,.46,.24,.105,.044,.016]};
  const imag=new Float32Array(40);
  if(type==='choir'){
   for(let h=1;h<imag.length;h++){
    const peak=(center,width)=>Math.exp(-.5*((h*hz-center)/width)**2);
    imag[h]=(.64+3.2*peak(570,95)+2.4*peak(1080,122))/h;
   }
  }else imag.set(spectra[type],1);
  return ctx.createPeriodicWave(new Float32Array(imag.length),imag);
 }
 function build(key){
  if(battleKeys.has(key))return battleSong(key);
  const once=!!cadences[key];
  const [dt,shift,order,style]=once?cadences[key]:tracks[key];
  const root=110*2**(shift/12);
  const steps=Array.from({length:once?8:512},(_,i)=>{
   const section=i>>5,bar=i>>3,k=i%8,notes=once?order:themes[parseInt(order[section],16)];
   const pitch=notes[i%32],events=[];
   const add=(n,length,amp,type='sine',delay=0,ratio=1,end=1)=>events.push([root*2**(n/12)*ratio,length*dt,amp,type,delay*dt,end]);
   const [bass,third]=once?[0,key==='win'?4:3]:harmony[bar%8];
   const intro=key==='menu'&&section===0;
   const calm=!once&&!intro&&[3,7,12,15].includes(section);
   const lift=!once&&[2,5,9,11,14].includes(section);
   const dynamics=calm?.8:lift?1.08:1;
   if(k===0||k===4&&!calm){
    add(bass,calm?9:6,.105*dynamics,'triangle');
    for(const n of [bass+7,bass+12+third])add(n,calm?10:7,.063*dynamics,'sine',0,1,1.001);
   }
   if(pitch!==null){
    add(pitch+12,3.8,.099*dynamics,'triangle');
    add(pitch+12,1.4,.035*dynamics,'sine',0,2.003,2/2.003);
    if(i%4===2)add(pitch+12,3,.032,'sine',.7);
    if(lift&&k===0)add(pitch,4,.044);
   }
   if(k===6)add(bass+31,4,.023);
   if(!once&&!intro){
    // Quiet phrases leave room for the melody. Higher tiers use a double pulse.
    if(!calm&&(style===1||lift)&&k%2===1)
     add(bass+[12,19,24,12+third][k>>1],2.4,.032,'sine',.08);
    if(style>=2&&!calm){
     if(k===0||k===3||k===6||style===3&&k===4)add(bass,1.12,k===0?.084:.054,'sine',0,1.35,.5);
     if(k===2||k===5||k===7)add(bass+(k===5?7:12),1.6,.045,'triangle');
    }
    if(calm&&pitch===null&&k>0&&notes[(i%32)-1]!==null)
     add(notes[(i%32)-1]+19,3.5,.037,'sine',.18);
   }
   return events;
  });
  return {steps,dt,once};
 }
 const files={battle:'duel',advance:'rally',danger:'alert',crowd:'crowd'};
 const buffers={};
 let loading;
 function loadClips(ctx){
  if(loading)return loading;
  // Keep the mono masters at their native rate on mobile.
  let decoder=ctx;
  try{decoder=new OfflineAudioContext(1,1,32000)}catch{}
  loading=Promise.all(Object.entries(files).map(async([key,name])=>{
   try{
    const res=await fetch('arena-'+name+'.mp3');
    if(!res.ok)throw Error(res.status);
    buffers[key]=await decoder.decodeAudioData(await res.arrayBuffer());
   }catch(e){console.warn('Áudio indisponível',name,e)}
  })).then(()=>buffers);
  return loading;
 }
 function create(ctx,bus,clips=buffers){
  let waiting=clips===buffers;
  if(waiting)loadClips(ctx).then(()=>{waiting=false});
  const deadline=ctx.currentTime+2;
  const cache=new Map(),positions=new Map(),waves=new Map();
  let active,silentUntil=0;
  function retire(){
   if(!active)return;
   const old=active,now=ctx.currentTime;
   // Resume at the next measure so the bass and harmony enter together.
   if(old.recorded){
    const bar=old.key==='battle'?2:5/3;
    positions.set(old.key,Math.max(0,Math.ceil((now-old.origin)/bar)*bar)%clips[old.key].duration);
   }else if(!old.song.once&&!battleKeys.has(old.key))positions.set(old.key,Math.max(0,Math.ceil((now-old.origin)/(8*old.song.dt))*8)%old.song.steps.length);
   // Cancel queued notes too. The next arrangement starts only after silence.
   const gain=old.out.gain;
   silentUntil=now+.065;
   const level=Math.max(0,Math.min(1,(now-old.startAt)/.08));
   gain.cancelScheduledValues(now);
   gain.setValueAtTime(level,now);
   gain.linearRampToValueAtTime(0,silentUntil);
   for(const src of old.sources)src.stop(silentUntil);
   setTimeout(()=>{old.out.disconnect();},600);
   active=null;
  }
  function start(key){
   if(!battleKeys.has(key))for(const k of battleKeys)positions.delete(k);
   if(!clips[key]&&!cache.has(key))cache.set(key,build(key));
   const song=cache.get(key),out=ctx.createGain();
   const next=Math.max(ctx.currentTime+.025,silentUntil+.035),index=positions.get(key)||0;
   out.connect(bus);
   out.gain.value=0;out.gain.setValueAtTime(0,next);out.gain.linearRampToValueAtTime(1,next+.08);
   if(clips[key]){
    const src=ctx.createBufferSource();
    src.buffer=clips[key];src.loop=true;src.connect(out);
    const cheerAt=key==='advance'?.5:key==='battle'?(index?2:1):Infinity;
    active={key,recorded:true,out,sources:new Set([src]),startAt:next,origin:next-index,nextCheer:next+cheerAt};
    src.start(next,index);
   }else active={key,song,out,sources:new Set(),index,startAt:next,origin:next-index*song.dt};
  }
  function crowd(track,now){
   if(!clips.crowd||now+.25<track.nextCheer)return;
   const time=Math.max(now,track.nextCheer),rally=track.key==='advance';
   const src=ctx.createBufferSource(),level=ctx.createGain();
   src.buffer=clips.crowd;
   level.gain.value=rally?.85:.48;
   src.connect(level);level.connect(track.out);
   track.sources.add(src);
   src.onended=()=>{track.sources.delete(src);src.disconnect();level.disconnect()};
   src.start(time);
   // Rally every twelve bars, otherwise welcome the violin back after the break.
   if(rally)track.nextCheer=time+20;
   else{
    track.nextCheer=track.origin+32;
    while(track.nextCheer<time+12)track.nextCheer+=clips.battle.duration;
   }
  }
  function play(track,time,[hz,dur,amp,type,delay,ratio]){
   const t=time+delay,osc=ctx.createOscillator(),a=ctx.createGain();
   const sustained=['flute','strings','horn','choir'].includes(type);
   if(sustained){
    const band=type==='choir'?Math.round(hz/10)*10:0,waveKey=type+band;
    if(!waves.has(waveKey))waves.set(waveKey,sectionWave(ctx,type,band));
    osc.setPeriodicWave(waves.get(waveKey));
   }else osc.type=type;
   osc.frequency.setValueAtTime(hz,t);
   if(ratio!==1)osc.frequency.exponentialRampToValueAtTime(hz*ratio,t+dur);
   a.gain.setValueAtTime(.0001,t);
   if(sustained){
    a.gain.linearRampToValueAtTime(amp,t+Math.min(dur*.25,type==='choir'?.18:type==='horn'?.038:.085));
    a.gain.linearRampToValueAtTime(amp*.77,t+dur*.76);
   }else a.gain.exponentialRampToValueAtTime(amp,t+.015);
   a.gain.exponentialRampToValueAtTime(.0001,t+dur);
   osc.connect(a);a.connect(track.out);
   track.sources.add(osc);
   osc.onended=()=>{track.sources.delete(osc);osc.disconnect();a.disconnect()};
   osc.start(t);osc.stop(t+dur+.01);
  }
  return key=>{
   if(key!==active?.key||(clips[key]&&!active.recorded)){
    retire();
    if(waiting&&battleKeys.has(key)&&!clips[key]&&ctx.currentTime<deadline)return;
    if(key)start(key);
   }
   if(!active)return;
   const track=active,{song}=track,now=ctx.currentTime;
   if(track.recorded){crowd(track,now);return}
   // A long interruption skips stale events instead of replaying them together.
   if(track.origin+track.index*song.dt<now)track.index=Math.ceil((now+.015-track.origin)/song.dt);
   while(track.origin+track.index*song.dt<now+1.15){
    if(song.once&&track.index>=song.steps.length)break;
    const t=track.origin+track.index*song.dt;
    for(const event of track.song.steps[track.index%track.song.steps.length])play(track,t,event);
    track.index++;
   }
  };
 }
 return {create,battleMood,loadClips};
})();
