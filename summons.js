// Presentation consumes the same confirmed play records as the online referee.
window.Summons=(()=>{
 const select=document.querySelector('#cinemaMode'),key='arcane.cinema',styles=new Map();
 try{const mode=localStorage.getItem(key);if(['off','full','fast'].includes(mode))select.value=mode}catch{}
 select.onchange=()=>{try{localStorage.setItem(key,select.value)}catch{}clear()};
 const colors={chama:'#ff6429',mares:'#28ceff',floresta:'#80f48c',arcana:'#bc78ff',terra:'#f1ac64',ar:'#a6fcec',inc:'#ffe8aa'};
 const rarityLights=['#e2d6ee','#8fd6ff','#d4a1ff','#ffd178'];
 function summonProfile(c,fast=false){
   const rank=Math.max(0,TIERS.findIndex(t=>t.toLowerCase()===c.rar)),ritual=c.kind==='ritual';
   return {rank,ritual,local:!ritual&&(fast||rank<3),ms:fast?1000:(ritual?[2800,3000,3250,3500]:[2000,2500,3000,3500])[rank],color:rarityLights[rank]};
 }
 const tau=2*Math.PI,clamp=x=>Math.min(1,Math.max(0,x)),queue=[];
 const pool=Array.from({length:108},(_,i)=>[i*2.39996,(i*.618)%1,1+(i%5)]);
 let pendingLanding,current,frame,cleanupLocal,slow=false;
 const seen=new Set();
 function clear(){pendingLanding=null;queue.length=0;seen.clear();finish()}
 function finish(){
   cancelAnimationFrame(frame);
   cleanupLocal?.();cleanupLocal=null;
   current?.remove();current=null;
   const action=pendingLanding;pendingLanding=null;
   if(action)window.Stage?.landing(action);
   if(queue.length)start(queue.shift());
 }
 function accept(a){
   if(a.t!=='play'||a.type!=='creature'||!SIDE.includes(a.s)||![0,1].includes(a.pi))return;
   const c=CARDS[a.id];
   if(!c||(!c.prev&&c.kind!=='ritual'&&!(a.inherit&&c.id==='dragao_renascido'))||select.value==='off'||document.hidden)return;
   const unit=get(G.p[a.pi],a.s);
   if(unit?.c.id!==a.id)return;
   const stamp=a.pi+':'+unit.uid+':'+a.id;
   if(seen.has(stamp))return;
   seen.add(stamp);
   if(seen.size>64)seen.delete(seen.values().next().value);
   if(current){
    if(queue.length>=4)return false;
    queue.push(a);return true;
   }
   start(a);return !!current;
 }
 function start(a){
   if(select.value==='off'||document.hidden||!document.querySelector('#game.on'))return clear();
   if(get(G.p[a.pi],a.s)?.c.id!==a.id){if(queue.length)start(queue.shift());return;}
   try{pendingLanding=a;present(a)}catch{clear()}
 }
 function present(a){
   const c=CARDS[a.id],style=styles.get(a.id)||{};
   const fast=select.value==='fast'||matchMedia('(prefers-reduced-motion: reduce)').matches;
   const {rank,ritual,local,ms,color}=summonProfile(c,fast);
   const el=colors[c.el]?c.el:'inc',peak=ritual?.52:.4;
   if(local&&fieldEvolution(a,c,{rank,ms,color,el,fast}))return;
   const low=fast||slow||navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4;
   const count=Math.floor((28+rank*18+(ritual?24:0))*(low?.38:1));
   const slot=document.querySelector('#game [data-p="'+a.pi+'"][data-s="'+a.s+'"]');
   const rect=slot?.getBoundingClientRect(),w=innerWidth,h=innerHeight,r=Math.min(w,h)*.27;
   const dx=rect?rect.left+rect.width/2-w/2:0,dy=rect?rect.top+rect.height/2-h/2:0;
   const root=current=document.createElement('div');
   root.id='summoning';root.setAttribute('role','dialog');root.setAttribute('aria-label',c.name);root.style.setProperty('--light',color);
   root.innerHTML='<div class="veil"></div><canvas></canvas><div class="vision"></div><canvas></canvas><header><small></small><strong></strong><span></span></header><button type="button">Pular »</button>';
   const find=s=>root.querySelector(s),hero=find('.vision'),skip=find('button');
   hero.style.backgroundImage=style.cutout||c.cutout? 'url("'+(style.cutout||c.cutout)+'")':artBackground(c);
   if(style.cutout||c.cutout)hero.style.backgroundSize='contain';
   find('strong').textContent=c.name;
   find('small').textContent=(ritual?'RITUAL':'EVOLUÇÃO')+'  ✦  '+ENN[el].toUpperCase();
   find('span').textContent='★'.repeat(rank+1)+'  '+TIERS[rank]+'   ·   ♥ '+c.hp+' HP';
   document.body.append(root);skip.onclick=finish;skip.focus({preventScroll:true});
   const animate=(node,keys)=>node.animate(keys,{duration:ms,fill:'both'});
   animate(find('.veil'),[{opacity:0},{opacity:1,offset:.22},{opacity:1,offset:.85},{opacity:0}]);
   const pos=(x,y,s)=>'translate3d('+x+'px,'+y+'px,0) scale('+s+')';
   const materials=ritual?(Array.isArray(a.materials)?a.materials.slice(0,6):[]):[a.inherit?'dragao_prisma':c.prev];
   materials.forEach((id,i)=>{
     if(!Object.hasOwn(CARDS,id))return;
     const card=document.createElement('div');card.className='offering';
     card.style.backgroundImage=artBackground(CARDS[id]);root.insertBefore(card,hero);
     const x=ritual?(i-(materials.length-1)/2)*r*.88:dx,y=ritual?r*.4:dy;
     animate(card,[{transform:pos(x,y,.75)},{transform:pos(x*.88,y*.88,1.15),offset:peak*.53,opacity:1},{transform:pos(0,0,.03),opacity:0,offset:peak},{opacity:0}]);
   });
   animate(hero,[{opacity:0},{offset:peak-.025,transform:pos(0,0,.62),opacity:0},{offset:peak+.07,transform:pos(fast?0:-5,2,1),opacity:1},{offset:peak+.09,transform:pos(fast?0:4,-2,1.02)},{offset:.86,transform:pos(-w*.015,0,1.105),opacity:1},{transform:pos(dx,dy,.09),opacity:0}]);
   animate(find('header'),[{opacity:0},{opacity:0,offset:peak,transform:pos(0,22,1)},{opacity:1,offset:peak+.09,transform:pos(0,0,1)},{opacity:1,offset:.86},{opacity:0}]);
   const [back,front]=[...root.querySelectorAll('canvas')].map(canvas=>{
     const d=Math.min(low?.64:1,1400/Math.max(w,h));
     canvas.width=w*d;canvas.height=h*d;
     const ctx=canvas.getContext('2d');ctx.scale(d,d);ctx.translate(w/2,h/2);
     return ctx;
   });
   let hit=false,rise=false,last=0,late=0;
   // Element-specific silhouettes around the portal, independent of the portrait.
   function aura(t,u,v){
     const ctx=back;
     ctx.save();ctx.globalAlpha=.85*(1-v);ctx.strokeStyle=color;
     ctx.lineWidth=low?1:2;ctx.rotate(el==='ar'?t*5:t*.5);
     const span=r*(.4+u+v);
     for(let k=0;k<8;k++){
       ctx.rotate(tau/8);ctx.beginPath();
       if(el==='arcana'){
         ctx.fillStyle='#fff5c7';ctx.font=Math.round(r*.16)+'px serif';
         ctx.fillText('ᚱᛟᚨᛞᚦᛗᚷᚠ'[k],span,0);
       }else if(el==='floresta'){
         ctx.moveTo(0,0);ctx.bezierCurveTo(span*.8,span*.9,span,-span*.6,span*1.42,span*.15);
         ctx.moveTo(span,0);ctx.quadraticCurveTo(span*1.3,-span*.08,span*1.3,-span*.35);
       }else if(el==='terra'){
         ctx.moveTo(0,0);
         for(let j=1;j<8;j++)ctx.lineTo(span*j*.23,Math.sin(j*7+k*3)*r*.19);
       }else if(el==='chama'){
         ctx.moveTo(span*.5,0);
         ctx.bezierCurveTo(span,-r*.45,span*1.1,r*.48,span*(1.4+.22*Math.sin(k+t*32)),0);
         ctx.fillStyle=k%2?'#ffb542':'#ff5025';ctx.fill();
       }else{
         ctx.arc(0,0,span*(1+.15*Math.sin(k+12*t)),0,el==='ar'?2:.65);
         if(el==='mares')ctx.quadraticCurveTo(span*.35,span,span*.5,span*.56);
       }
       ctx.stroke();
     }
     ctx.restore();
   }
   const begin=performance.now();
   function safeTick(now){try{tick(now)}catch{clear()}}
   function tick(now){
     if(!document.querySelector('#game.on')||document.hidden)return clear();
     const t=clamp((now-begin)/ms);
     if(t>=1)return finish();
     if(last&&now-last>38&&++late>4)slow=true;
     last=now;
     const u=clamp(t/peak),v=clamp((t-peak)/(1-peak));
     if(!rise&&t>=peak-390/ms){rise=true;ARCANE_AUDIO.play('arcRise')}
     if(!hit&&t>=peak){hit=true;ARCANE_AUDIO.play('arcBurst')}
     for(const ctx of [back,front]){
       ctx.clearRect(-w/2,-h/2,w,h);ctx.fillStyle=color;ctx.strokeStyle=color;
       ctx.globalAlpha=clamp((1-t)*7);ctx.lineWidth=2;
     }
     back.save();back.translate(dx*(1-u),dy*(1-u));
     const radius=r*(.38+.72*u+v*.6);
     const glow=back.createRadialGradient(0,0,0,0,0,radius*1.8);
     glow.addColorStop(0,'white');glow.addColorStop(.4,color);glow.addColorStop(1,color+'00');
     back.fillStyle=glow;back.fillRect(-2*radius,-2*radius,4*radius,4*radius);
     aura(t,u,v);
     back.scale(1,ritual?.55+.45*u:.46);back.rotate(t*3);
     back.strokeStyle=color;
     for(let j=0;j<(ritual?4:2);j++){
       back.beginPath();back.arc(0,0,radius*(1-j*.084),0,tau);back.stroke();
     }
     for(let i=0;i<12;i++){
       back.rotate(tau/12);back.beginPath();back.moveTo(radius,0);back.lineTo(-radius*.5,radius*.866);back.stroke();
     }
     back.restore();
     if(!hit&&ritual){
       front.save();front.fillStyle=color;
       for(let i=0;i<count;i++){
         const [theta,f,size]=pool[i],q=clamp((u-.18-f*.29)*1.9);
         const x=(i%3-1)*r*.88*(1-q),y=r*.4*(1-q);
         front.beginPath();front.arc(x+Math.sin(theta+t*10)*r*.24*(1-q),y+Math.cos(theta)*r*.35*(1-q),size*u,0,tau);front.fill();
       }
       front.restore();
     }
     if(hit){
       front.save();front.globalAlpha=(fast?.16:.64)*clamp(1-v*5);
       front.fillStyle=color;front.fillRect(-w/2,-h/2,w,h);
       front.restore();
       for(let j=0;j<2;j++){
         front.beginPath();front.arc(0,0,r*(.3+v*(6+j)),0,tau);front.stroke();
       }
     }
     const n=slow?Math.min(count,24):count;
     for(let i=0;i<n;i++){
       const [angle,f,size]=pool[i],ctx=i%3?back:front;
       const theta=angle+t*(el==='ar'?5:1.4),dist=r*(hit?.28+v*(2+3*f):(.25+f*2)*(1-u));
       const x=Math.cos(theta)*dist+(hit?0:dx*(1-u)),y=Math.sin(theta)*dist+(hit?0:dy*(1-u));
       ctx.save();ctx.translate(x,y);ctx.rotate(theta);
       ctx.fillStyle=i%4?color:colors[el];ctx.beginPath();
       if(i%7===0){ctx.moveTo(0,0);ctx.lineTo(r*.7,1);ctx.lineTo(0,3)}
       else switch(el){
         case 'mares':ctx.arc(0,0,size*1.6,0,tau);ctx.stroke();ctx.restore();continue;
         case 'floresta':ctx.ellipse(0,0,size*2.4,size,t,0,tau);break;
         case 'arcana':ctx.moveTo(-3*size,0);ctx.lineTo(0,-size);ctx.lineTo(3*size,0);ctx.lineTo(0,size);break;
         case 'terra':ctx.rect(0,0,size*2,size*1.6);break;
         case 'ar':ctx.arc(-dist,0,dist,0,.38);ctx.stroke();ctx.restore();continue;
         case 'chama':ctx.moveTo(0,0);ctx.quadraticCurveTo(size*4,-size*3,size*6,0);ctx.lineTo(0,size);break;
         default:ctx.arc(0,0,size,0,tau);
       }
       ctx.fill();ctx.restore();
     }
     frame=requestAnimationFrame(safeTick);
   }
   frame=requestAnimationFrame(safeTick);
 }
 function fieldEvolution(a,c,{rank,ms,color,el,fast}){
   const selector='#game [data-p="'+a.pi+'"][data-s="'+a.s+'"]';
   const uid=get(G.p[a.pi],a.s)?.uid,live=document.querySelector(selector)?.querySelector('.card[data-cid="'+a.id+'"]');
   const rect=live?.getBoundingClientRect(),previous=CARDS[a.inherit?'dragao_prisma':c.prev];
   if(!rect?.width||!rect.height||!previous)return false;
   const root=document.createElement('div');root.id='summoning';root.className='fieldEvolution';root.setAttribute('role','dialog');root.setAttribute('aria-label','Evolução: '+c.name);
   root.style.setProperty('--light',color);root.style.setProperty('--element',colors[el]);
   root.innerHTML='<div class="fieldFocus"></div><div class="evoStage"><div class="evoGround"></div><div class="evoOrbit"></div><div class="evoOld"></div><div class="evoNew"></div><div class="evoBeam"></div><div class="evoWave"></div><div class="evoName"><small></small><strong></strong></div></div><button type="button">Pular »</button>';
   const q=s=>root.querySelector(s),stage=q('.evoStage'),old=q('.evoOld'),fresh=q('.evoNew');
   stage.style.cssText='left:'+rect.left+'px;top:'+rect.top+'px;--ew:'+rect.width+'px;--eh:'+rect.height+'px;--cw:'+rect.width+'px;--ch:'+rect.height+'px';
   old.innerHTML=cardHTML(previous,null,undefined);
   fresh.append(live.cloneNode(true));
   for(const node of [old.firstElementChild,fresh.firstElementChild]){node.style.visibility='visible';node.style.animation='none';node.style.transform='none';node.style.scale='none';}
   q('small').textContent='EVOLUÇÃO · '+TIERS[rank];q('strong').textContent=c.name;
   const hidden=new Map();
   const hide=node=>{if(node&&!hidden.has(node)){hidden.set(node,node.style.visibility);node.style.visibility='hidden';}};
   cleanupLocal=()=>{for(const [node,value] of hidden)node.style.visibility=value;hidden.clear();};
   current=root;document.body.append(root);hide(live);
   q('button').onclick=finish;q('button').focus({preventScroll:true});
   const run=(node,keys)=>node.animate(keys,{duration:ms,fill:'both'});
   const lift=fast?6:Math.min(24,rect.height*.21),pose=(y,s)=>'translateY('+y+'px) scale('+s+')';
   run(q('.fieldFocus'),[{opacity:0},{opacity:.35,offset:.2},{opacity:.35,offset:.8},{opacity:0}]);
   run(old,[{transform:pose(0,1),opacity:1},{transform:pose(-lift,1.12),opacity:1,offset:.26},{transform:pose(-lift,1.19),filter:'brightness(1.8)',opacity:1,offset:.43},{transform:pose(-lift,1.19),filter:'brightness(3)',opacity:0,offset:.49},{opacity:0}]);
   run(fresh,[{transform:pose(-lift,1.19),opacity:0},{transform:pose(-lift,1.19),opacity:0,offset:.46},{transform:pose(-lift,1.19),filter:'brightness(1.8)',opacity:1,offset:.53},{transform:pose(-lift,1.16),filter:'brightness(1)',opacity:1,offset:.66},{transform:pose(0,1),opacity:1,offset:.88},{transform:pose(0,1),opacity:1}]);
   run(q('.evoGround'),[{opacity:0,transform:'scale(.6,.4)'},{opacity:1,transform:'scale(1.35,.58)',offset:.28},{opacity:.9,transform:'scale(1.8,.7)',offset:.57},{opacity:0,transform:'scale(2.1,.8)'}]);
   run(q('.evoOrbit'),[{opacity:0,transform:'scale(.65) rotate(0deg)'},{opacity:.9,transform:'scale(1.22) rotate(135deg)',offset:.4},{opacity:.6,transform:'scale(1.55) rotate(220deg)',offset:.56},{opacity:0,transform:'scale(1.7) rotate(310deg)'}]);
   run(q('.evoBeam'),[{opacity:0,transform:'scaleX(.04)'},{opacity:0,transform:'scaleX(.15)',offset:.3},{opacity:.8,transform:'scaleX(.9)',offset:.46},{opacity:fast?.28:.65,transform:'scaleX(1.45)',offset:.51},{opacity:0,transform:'scaleX(.3)',offset:.7},{opacity:0}]);
   run(q('.evoWave'),[{opacity:0,transform:'scale(.65)'},{opacity:0,transform:'scale(.65)',offset:.48},{opacity:1,transform:'scale(.9)',offset:.52},{opacity:0,transform:'scale(2.6)',offset:.72},{opacity:0}]);
   const label=q('.evoName');
   if(rect.top<64){label.classList.add('below');}
   run(label,[{opacity:0},{opacity:0,offset:.53},{opacity:1,offset:.62},{opacity:1,offset:.87},{opacity:0}]);
   const amount=fast||slow||navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4?10:18+rank*9;
   for(let i=0;i<amount;i++){
     const [angle,f,size]=pool[i],spark=document.createElement('i');spark.className='evoSpark spark-'+el;
     spark.style.setProperty('--spark',i%4?color:colors[el]);spark.style.setProperty('--size',(2+size)+'px');stage.append(spark);
     const point=(r,ang)=>'translate('+Math.cos(ang)*rect.width*r+'px,'+(Math.sin(ang)*rect.height*r-lift)+'px)';
     run(spark,[{opacity:0,transform:point(1.25+f,angle)},{opacity:.9,transform:point(.75,angle+1.2),offset:.18},{opacity:1,transform:point(.15,angle+2.4),offset:.46},{opacity:1,transform:point(.25,angle+2.4),offset:.51},{opacity:0,transform:point(1.8+f,angle+3),offset:.83},{opacity:0}]);
   }
   const begin=performance.now();let rise=false,burst=false;
   function tick(now){
     if(!document.querySelector('#game.on')||document.hidden||get(G.p[a.pi],a.s)?.uid!==uid||get(G.p[a.pi],a.s)?.c.id!==a.id)return finish();
     const node=document.querySelector(selector)?.querySelector('.card[data-cid="'+a.id+'"]'),r=node?.getBoundingClientRect();
     if(!r?.width||Math.abs(r.left-rect.left)>5||Math.abs(r.top-rect.top)>5||Math.abs(r.width-rect.width)>5)return finish();
     hide(node);
     const t=(now-begin)/ms;
     if(!rise&&t>=.23){rise=true;ARCANE_AUDIO.play('arcRise')}
     if(!burst&&t>=.48){burst=true;ARCANE_AUDIO.play('arcBurst')}
     if(t>=1)return finish();
     frame=requestAnimationFrame(safeTick);
   }
   function safeTick(now){try{tick(now)}catch{clear()}}
   frame=requestAnimationFrame(safeTick);return true;
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
 window.addEventListener('keydown',e=>{if(current){e.stopImmediatePropagation();if(e.key==='Tab')e.preventDefault();if(e.key==='Escape')finish()}},true);
 return {accept,clear,styles};
})();
