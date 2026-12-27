// Presentation consumes the same confirmed play records as the online referee.
window.Summons=(()=>{
 const select=document.querySelector('#cinemaMode'),key='arcane.cinema',styles=new Map();
 try{const mode=localStorage.getItem(key);if(['off','full','fast'].includes(mode))select.value=mode}catch{}
 select.onchange=()=>{try{localStorage.setItem(key,select.value)}catch{}clear()};
 const colors={chama:'#ff6429',mares:'#28ceff',floresta:'#80f48c',arcana:'#bc78ff',terra:'#f1ac64',ar:'#a6fcec',inc:'#ffe8aa'};
 const tau=2*Math.PI,clamp=x=>Math.min(1,Math.max(0,x)),queue=[];
 const pool=Array.from({length:108},(_,i)=>[i*2.39996,(i*.618)%1,1+(i%5)]);
 let current,frame,slow=false;
 const seen=new Set();
 function clear(){queue.length=0;seen.clear();finish()}
 function finish(){
   cancelAnimationFrame(frame);
   current?.remove();current=null;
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
   if(current){if(queue.length<4)queue.push(a)}else start(a);
 }
 function start(a){
   const c=CARDS[a.id],ritual=c.kind==='ritual',style=styles.get(a.id)||{};
   const rank=Math.max(0,TIERS.findIndex(t=>t.toLowerCase()===c.rar));
   const fast=select.value==='fast'||matchMedia('(prefers-reduced-motion: reduce)').matches;
   const ms=fast?480:ritual?2800+rank*200:[950,1400,2100,3150][rank];
   const el=colors[c.el]?c.el:'inc',color=style.tint||colors[el],peak=ritual?.52:.4;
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
     back.strokeStyle='#fff3cb';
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
       front.fillStyle='#fff';front.fillRect(-w/2,-h/2,w,h);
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
       ctx.fillStyle=i%4?color:'#fff7cc';ctx.beginPath();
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
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
 window.addEventListener('keydown',e=>{if(current){e.stopImmediatePropagation();if(e.key==='Tab')e.preventDefault();if(e.key==='Escape')finish()}},true);
 return {accept,clear,styles};
})();
