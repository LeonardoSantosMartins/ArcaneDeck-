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
 // A shared 80 BPM pulse. Each arrangement uses the same harmony and clock.
 const battleKeys=new Set(['battle','advance','danger']);
 function battleMood(players,previous='battle'){
  const value=p=>{
   const life=p.hp/Math.max(1,p.max||30);
   const field=p.bench.reduce((n,u)=>n+(!u?.c||u.ice||u.hp<=0?0:1+Math.min(3,u.en?.length||0)*.2),0);
   return life+Math.min(.23,field*.042);
  };
  const delta=value(players[0])-value(players[1]);
  if(delta>=(previous==='advance'?.07:.16))return 'advance';
  if(delta<=-(previous==='danger'?.07:.16))return 'danger';
  return 'battle';
 }
 function battleSong(key){
  const rush=key==='advance',heavy=key==='danger',dt=.375;
  // D minor, open fifths with a rising sixth at the turnaround.
  const chords=[[0,3],[-4,4],[-9,4],[-2,4],[0,3],[-4,4],[-5,3],[-5,4]];
  const motif=[[12,19,17,15],[15,17,20,19],[19,22,24,19],[17,14,12,10],
               [12,15,19,24],[20,19,17,15],[14,12,10,7],[11,14,19,11]];
  const steps=Array.from({length:256},(_,i)=>{
   const bar=i>>3,k=i%8,[base,third]=chords[bar%8],events=[];
   const note=(n,len,vol,voice='sine',offset=0,end=1)=>
    events.push([146.8324*2**(n/12),len*dt,vol,voice,offset*dt,end]);
   if(!k){
    note(base-12,9,heavy?.19:.115,'bow',0,heavy?.977:1);
    note(base+7,8.8,.071,'bow',.09,1.003);
    note(base+third,8.4,.056,'bow',.04,.997);
    if(rush&&[2,3,10,11,20,21,22,23,30,31].includes(bar)){
     for(const n of [base-5,base,base+third+12]){
      note(n,7.6,.115,'choir');
      note(n+.09,7.3,.069,'choir',.12,.994);
     }
    }
   }
   if(heavy){
    if(k===0||k===5)note(-5,1.8,k?.11:.21,'sine',0,.35);
    if(k===0||k===4)note(base+(k?3:7),5.3,.108,'bow',0,k?.94:.998);
    if(k===6&&bar%2)note(base+13,3,.055,'bow',0,.944);
   }else{
    if(k===0||k===3||k===6||rush&&k===4){
     const n=motif[bar%8][k===0?0:k===3?1:k===4?2:3];
     note(n,3.8,rush?.104:.077,'triangle');
     note(n+12,2,.031,'sine',.015);
     if(bar%4===3||bar%4===1)note(n,3,.026,'sine',1.5);
    }
    if(rush){
     const pattern=[0,7,12,third+12,7,12,19,12];
     note(base+pattern[k],1.4,.078,'triangle');
     note(base+pattern[(k+3)%8],.95,.044,'triangle',.5);
     if([0,3,4,6].includes(k))note(-4,1.05,k?.11:.185,'sine',0,.34);
    }else if(k%2===1)note(base+[12,19,third+12,24][k>>1],3,.052);
   }
   return events;
  });
  return {steps,dt,once:false};
 }
 // Sustained strings and a vowel-shaped baritone section. Share wavetables
 // across notes, so each voice needs just one oscillator and one gain.
 function sectionWave(ctx,type,hz){
  const imag=new Float32Array(65),real=new Float32Array(65);
  for(let h=1;h<imag.length;h++){
   const gaussian=(center,width)=>Math.exp(-.5*((h*hz-center)/width)**2);
   imag[h]=type==='bow'?Math.pow(h,-1.48):
    (.48+3.6*gaussian(620,100)+2.7*gaussian(1090,115)+1.7*gaussian(2480,175))/h;
  }
  return ctx.createPeriodicWave(real,imag);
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
 function create(ctx,bus){
  const cache=new Map(),positions=new Map(),waves=new Map();
  let active;
  function retire(){
   if(!active)return;
   const old=active,now=ctx.currentTime;
   // Resume at the next measure so the bass and harmony enter together.
   if(!old.song.once&&!battleKeys.has(old.key))positions.set(old.key,Math.max(0,Math.ceil((now-old.origin)/(8*old.song.dt))*8)%old.song.steps.length);
   old.out.gain.cancelScheduledValues(now);old.out.gain.setTargetAtTime(0,now,.046);
   for(const src of old.sources)src.stop(now+.25);
   setTimeout(()=>{old.out.disconnect();},600);
   active=null;
  }
  function start(key){
   if(!cache.has(key))cache.set(key,build(key));
   const song=cache.get(key),out=ctx.createGain();
   const next=ctx.currentTime+.04,index=positions.get(key)||0;
   out.connect(bus);
   out.gain.setValueAtTime(index?0:1,next);out.gain.linearRampToValueAtTime(1,next+.065);
   active={key,song,out,sources:new Set(),index,origin:next-index*song.dt};
  }
  function play(track,time,[hz,dur,amp,type,delay,ratio]){
   const t=time+delay,osc=ctx.createOscillator(),a=ctx.createGain();
   const sustained=type==='bow'||type==='choir';
   if(sustained){
    const band=type==='bow'?0:Math.round(hz/10)*10,waveKey=type+band;
    if(!waves.has(waveKey))waves.set(waveKey,sectionWave(ctx,type,band));
    osc.setPeriodicWave(waves.get(waveKey));
   }else osc.type=type;
   osc.frequency.setValueAtTime(hz,t);
   if(ratio!==1)osc.frequency.exponentialRampToValueAtTime(hz*ratio,t+dur);
   a.gain.setValueAtTime(.0001,t);
   if(sustained){
    a.gain.linearRampToValueAtTime(amp,t+dur*(type==='choir'?.12:.23));
    a.gain.linearRampToValueAtTime(amp*.77,t+dur*.76);
   }else a.gain.exponentialRampToValueAtTime(amp,t+.015);
   a.gain.exponentialRampToValueAtTime(.0001,t+dur);
   osc.connect(a);a.connect(track.out);
   track.sources.add(osc);
   osc.onended=()=>{track.sources.delete(osc);osc.disconnect();a.disconnect()};
   osc.start(t);osc.stop(t+dur+.01);
  }
  return key=>{
   const switching=battleKeys.has(key)&&battleKeys.has(active?.key);
   if(!switching&&key!==active?.key){retire();if(key)start(key)}
   if(!active)return;
   const track=active,{song}=track,now=ctx.currentTime;
   // A long interruption skips stale events instead of replaying them together.
   if(track.origin+track.index*song.dt<now)track.index=Math.ceil((now+.015-track.origin)/song.dt);
   while(track.origin+track.index*song.dt<now+1.15){
    if(song.once&&track.index>=song.steps.length)break;
    const t=track.origin+track.index*song.dt;
    if(switching&&track.key!==key&&track.index%8===0){
     if(!cache.has(key))cache.set(key,build(key));
     track.key=key;track.song=cache.get(key);
    }
    for(const event of track.song.steps[track.index%track.song.steps.length])play(track,t,event);
    track.index++;
   }
  };
 }
 return {create,battleMood};
})();
