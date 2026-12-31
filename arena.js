// Arcane Deck • arena and battle glyphs
(()=>{
'use strict';
const paths={
 shop:'M4 10v11h16V10M2 10l3-7h14l3 7a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0M9 21v-6h6v6',
 deck:'M8 5h13v17H8zM5 19 2 4l12-2M14.5 9l3 4-3 4-3-4z',
 book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15M6 8l2 .5M6 12l2 .5M16 9l2-.5M16 13l2-.5',
 pass:'M12 2 22 5l-2 10-8 7-8-7L2 5zM12 6l1.6 3.5 3.9.5-3 2.6.9 3.9-3.4-2-3.4 2 .9-3.9-3-2.6 3.9-.5z',
 gear:'M10 2h4l.7 2.5 2.3 1.3 2.5-.5 2 3.5-1.8 2v2.4l1.8 2-2 3.5-2.5-.5-2.3 1.3L14 22h-4l-.7-2.5L7 18.2l-2.5.5-2-3.5 1.8-2v-2.4l-1.8-2 2-3.5 2.5.5 2.3-1.3zM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 used:'M3 2l4 1 12 13-3 3L3 6zM14 21l7-7m-4 4 4 4M14 6l3-3 4-1-1 4-3 3M3 14l7 7m-7 1 6-7',
 life:'M12 21 3 12C-2 5 7 0 12 6c5-6 14-1 9 6zM12 9v7m-3.5-3.5h7',
 tool:'M14 3a6 6 0 0 0-4 8L3 18a2.1 2.1 0 0 0 3 3l7-7a6 6 0 0 0 8-7l-4 4-4-4 4-4z',
 poison:'M8 21v-4a8 8 0 1 1 8 0v4zM8 10l2 2m6-2-2 2m-2 6v3',
 ice:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M4 11l3-2-1-3m14 7-3 2 1 3',
 dive:'M2 14q3-4 6 0t7 0 7 0M2 19q3-4 6 0t7 0 7 0M12 2v8M8 6l4 4 4-4',
 cloudFlight:'M3 5q15 0 18 15-7-1-10-4l4-1Q7 14 6 11l5-1Q4 9 3 5z',
 next:'M8 4l8 8-8 8',prev:'M16 4l-8 8 8 8',sound:'M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8m3-11q7 7 0 14'
};
const ico=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
window.arenaMark=m=>'<span aria-hidden="true" class="sigil sigil-'+m.key+'">'+(paths[m.key]?ico(m.key):'<b>'+escDeck(m.icon)+'</b>')+'</span>';
if(window.referee||location.search.includes('referee'))return;
// Draw on a small, transient pixel grid at the target. No persistent game loop.
const elements={
 chama:['#ff5321','#ffbd30','#fff7ba'],mares:['#008edf','#43ebff','#e0fcff'],
 floresta:['#308545','#9bef48','#f2ff9d'],terra:['#9b5025','#ed9c44','#ffe3a5'],
 ar:['#409cae','#9efaff','#fff'],arcana:['#7534dc','#e685ff','#fff2ff'],inc:['#a99ec1','#ffdd92','#fff']
};
window.arenaImpact=(node,element)=>{
 if(!node||document.hidden||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const rect=node.getBoundingClientRect(),size=Math.min(300,Math.max(rect.width*1.36,rect.height*1.06));
 if(!size||document.querySelectorAll('.arenaHit').length>=8)return;
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d');if(!g)return;
 const colors=elements[element]||elements.inc,[dark,mid,light]=colors;
 canvas.width=canvas.height=88;canvas.className='arenaHit';canvas.setAttribute('aria-hidden','true');
 canvas.style.cssText='position:fixed;pointer-events:none;image-rendering:pixelated;z-index:480;left:'+(rect.left+(rect.width-size)/2)+'px;top:'+(rect.top+(rect.height-size)/2)+'px;width:'+size+'px;height:'+size+'px';
 document.body.append(canvas);
 const start=performance.now()+165,tau=2*Math.PI;
 const sparks=Array.from({length:window.arcaneMobile?.enabled?13:23},(_,i)=>({a:tau*(i+.35*Math.random())/(window.arcaneMobile?.enabled?13:23),r:18+Math.random()*24,w:1+Math.random()*2}));
 function poly(fill,...pts){g.fillStyle=fill;g.beginPath();for(let j=0;j<pts.length;j+=2)g.lineTo(pts[j],pts[j+1]);g.closePath();g.fill()}
 function circle(x,y,r,fill){g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 function ring(r,thick,color,angle=0,len=tau){g.lineWidth=thick;g.strokeStyle=color;g.beginPath();g.arc(0,0,r,angle,angle+len);g.stroke()}
 function frame(now){
  const t=(now-start)/730;
  if(t>=1||document.hidden||!$('#game.on')){canvas.remove();return}
  requestAnimationFrame(frame);if(t<0)return;
  const out=1-(1-t)**3,fade=Math.min(1,(1-t)*2),scale=Math.min(1,.22+t*5);
  g.setTransform(1,0,0,1,44,44);g.clearRect(-44,-44,88,88);
  g.globalAlpha=fade;
  if(t<.32){g.globalAlpha=(1-t/.32)*.85;circle(0,0,5+out*19,light);ring(7+out*34,2,mid);g.globalAlpha=fade}
  g.save();g.scale(scale,scale);
  if(element==='chama'){
   for(let i=-2;i<=2;i++){
    const x=i*8,y=10-t*14,h=44-Math.abs(i)*8+Math.sin(t*20+i)*4;
    poly(dark,x-10,y,x-4,y-h*.6,x-5,y-h,x+9,y-h*.46,x+11,y,x,y+9);
    poly(mid,x-8,y,x+1,y-h*.72,x+7,y,x,y+7);
    poly(light,x-5,y,x,y-h*.36,x+5,y,x,y+4);
   }
  }else if(element==='mares'){
   g.save();g.scale(1,.55);ring(9+out*28,4,mid);ring(5+out*27,1,light);g.restore();
   for(let i=0;i<6;i++){g.rotate(tau/6);const a=2*t;ring(17,8,dark,a,.99);ring(21,3,mid,a,.94);circle(21*Math.cos(a),21*Math.sin(a),3,light)}
  }else if(element==='terra'){
   for(let i=-2;i<=2;i++){const x=i*9,y=18,h=46-Math.abs(i)*11;
    poly(dark,x-6,y,x-5,y-h+9,x+i*4,y-h,x+6,y-h+11,x+6,y);
    poly(mid,x-5,y-2,x-5,y-h+9,x+i*4,y-h,x+1,y-h+13);
    poly(light,x-5,y-h+9,x+i*4,y-h,x+5,y-h+10,x,y-h+6)}
  }else if(element==='floresta'){
   g.rotate(out*1.45);
   for(let i=0;i<7;i++){g.rotate(tau/7);let r=22+out*11;
    poly(dark,0,-4,-9,-17,1,-r,9,-20,8,-10);poly(mid,0,-4,1,-r,8,-19,6,-12);poly(light,0,-4,-1,-18,1,-r+2,2,-15)}
   circle(0,0,5,light)
  }else if(element==='ar'){
   g.rotate(-.38);
   for(let i=0;i<4;i++){g.save();g.translate(0,-22+13*i);g.scale(1,.36);ring(30-i*2,7,mid,-out*6+i,4.7);ring(34-i*2,3,light,-out*6+i,4.3);g.restore()}
  }else if(element==='arcana'){
   g.rotate(out*2);ring(29,3,dark);ring(26,1,light);
   for(let i=0;i<6;i++){g.rotate(tau/6);poly(mid,0,-37,6,-21,0,-3,-6,-21);poly(light,0,-34,0,-9,-4,-21)}
   circle(0,0,6,light)
  }else{
   g.rotate(.78);for(let i=-1;i<=1;i++){let x=10*i;poly(mid,x-4,12,x+2,-34,x+4,1,x-3,33);poly(light,x-2,9,x+2,-32,x+2,1,x-3,33)}
  }
  g.restore();
  for(const p of sparks){const a=p.a+(element==='ar'?t*3:0),x=Math.cos(a)*p.r*out,y=Math.sin(a)*p.r*out+(element==='chama'?-t*12:t*t*8),w=Math.ceil(p.w*fade);
    g.fillStyle=colors[Math.floor(p.w+t*4)%3];g.fillRect(Math.round(x),Math.round(y),w,w)}
 }
 requestAnimationFrame(frame);
};
const home=$('#home'),modes=$('#modePage'),make=(tag,cls,html='')=>{const el=document.createElement(tag);el.className=cls;el.innerHTML=html;return el};
const bar=make('header','arenaBar'),nav=make('nav','arenaNav'),hero=make('section','arenaHero'),rank=make('button','arenaProfile'),coins=make('span','arenaCoins'),rail=make('button','arenaRail'),settings=home.querySelector('[data-page="preferences"]'),sound=make('button','arenaSquare',ico('sound'));
rank.setAttribute('aria-label','Ver arenas da temporada');rail.setAttribute('aria-label','Ver progresso na temporada');
settings.className='arenaSquare';settings.innerHTML=ico('gear');settings.title='Configurações';settings.setAttribute('aria-label',settings.title);
sound.title='Som';sound.setAttribute('aria-label','Som');sound.onclick=()=>ARCANE_AUDIO.open();
bar.append(rank,coins,sound,settings);
const play=$('#online'),status=home.querySelector('[data-online-count]'),deck=make('div','arenaActive');
play.innerHTML=ico('used')+'<span>Duelar</span>'+ico('next');
const heading=home.querySelector('h1');heading.innerHTML='Arcane <span>Deck</span>';
hero.append(home.querySelector('.sub'),heading,home.querySelector('.divider'),deck,play,status);
const book=make('button','');book.onclick=()=>window.ArcaneLore?.open(book);
for(const [el,k,name] of [[$('#collection'),'deck','Meus decks'],[home.querySelector('[onclick*="Shop"]'),'shop','Loja'],[home.querySelector('[onclick*="BattlePass"]'),'pass','Passe de batalha']]){
 el.innerHTML=ico(k)+'<span>'+name+'</span>';nav.append(el);
}
book.innerHTML=ico('book')+'<span>Crônicas</span>';
function syncLoreButton(){
 if(window.ArcaneAccount?.canOpenLore?.()===true)nav.append(book);
 else book.remove();
}
window.addEventListener('arcane-access-change',syncLoreButton);
syncLoreButton();
const pager=make('div','arenaPager');
for(const [k,label,dir] of [['prev','Arte anterior',-1],['next','Próxima arte',1]]){
 const el=make('button','arenaSquare',ico(k));el.setAttribute('aria-label',label);el.title=label;
 el.onclick=()=>{const s=menuSlideState;if(!s.items?.length)return;s.index=(s.index+dir+s.items.length)%s.items.length;startMenuSlideshow()};pager.append(el);
}
home.append(bar,hero,pager,nav);
const dust=make('div','arenaDust');dust.setAttribute('aria-hidden','true');
for(let i=0;i<17;i++){const x=make('i','');x.style.cssText='left:'+((i*47)%100)+'%;animation-delay:-'+i*1.7+'s;animation-duration:'+(6+i%6)+'s';dust.append(x)}
home.prepend(dust);
modes.querySelector('.modeHeader').after(rail);
const ranks=make('dialog','arenaRanks');ranks.setAttribute('aria-labelledby','arenaRankHeading');document.body.append(ranks);
const progress=p=>'<progress max="100" value="'+p+'" aria-label="Progresso da arena"></progress>';
const trophyIcon='<svg class="trophyIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3h8v7a4 4 0 0 1-8 0V3ZM8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4M12 14v5m-4 2h8m-7-2h6"/></svg>';
const trophyCount=n=>n.toLocaleString('pt-BR');
// Browse arenas without changing the player's ranked tier or unlock state.
const arenaVisuals=[
 ['#8cb9df','reino_mares.jpg'],['#f7a5c8','vig_20.jpg'],['#a4ca76','bosque_energizado.webp'],
 ['#a9dce4','nuvens_vila.webp'],['#e8ba6b','deserto.webp'],['#a1b8ef','chamado_matilha.webp'],
 ['#8bd1a3','conhecimento_selva.webp'],['#75c3f4','Reino%20Silvavento.png'],['#e9b477','ninho.webp']
];
function arenaCatalog(tier){
 return tier.packKeys.map((key,packIndex)=>{
  const pack=PACKS[key];if(!pack)return '';
  const odds=packOdds(pack),count=new Set(pack.tiers.flat().filter(id=>CARDS[id]&&!CARDS[id].token)).size;
  return '<section class="arenaPackCatalog"><header><div class="arenaPackSeal" aria-hidden="true">'+ico('deck')+'</div><div class="arenaPackTitle"><small>COLEÇÃO '+String(packIndex+1).padStart(2,'0')+'</small><h3>'+escDeck(pack.name)+'</h3></div><span class="arenaPackCount">'+count+' <small>cartas</small></span></header>'+
   pack.tiers.map((ids,i)=>{
    const cards=[...new Set(ids)].filter(id=>CARDS[id]&&!CARDS[id].token);
    if(!cards.length)return '';
    return '<section class="arenaRarity rarity-'+i+'"><h4><span><i aria-hidden="true"></i>'+escDeck(TIERS[i])+'</span><small>'+odds[i].toLocaleString('pt-BR',{maximumFractionDigits:1})+'% de chance por sorteio</small></h4><div class="arenaCardGrid">'+cards.map(id=>'<button type="button" class="arenaCatalogCard" data-arena-card="'+escDeck(id)+'" aria-label="Ampliar '+escDeck(CARDS[id].name)+'">'+cardHTML(CARDS[id],null,undefined,'normal')+'<span>'+escDeck(CARDS[id].name)+'</span></button>').join('')+'</div></section>';
   }).join('')+'</section>';
 }).join('');
}
function arenaBrowseHTML(data,selected){
 const tier=data.tiers[selected],next=data.tiers[data.i+1],current=selected===data.i;
 const status=current?'Sua arena atual':tier.unlocked?'Arena desbloqueada':'Arena bloqueada';
 const remaining=Math.max(0,tier.min-data.points),visual=arenaVisuals[selected]||arenaVisuals[0];
 const realm=tier.name.split(' · ').slice(1).join(' · ')||tier.name;
 const percent=current?data.percent:tier.unlocked?100:Math.min(100,Math.floor(data.points/Math.max(1,tier.min)*100));
 const goal=current&&next?next.min:tier.min;
 const milestone=current&&next?'Próxima arena: '+next.name:tier.unlocked?'Pacotes liberados permanentemente.':'Faltam '+trophyCount(remaining)+' troféus para desbloquear';
 return '<div class="arenaBrowserHead"><div><small>ARCANE DECK <i></i> TEMPORADA 1</small><h2 id="arenaRankHeading">Caminho das Arenas</h2></div><div class="arenaPlayerSummary">'+trophyIcon+'<div><small>Seus troféus</small><strong>'+trophyCount(data.points)+'</strong></div></div><form method="dialog"><button type="submit" aria-label="Fechar">×</button></form></div>'+
  '<section class="arenaBrowserHero '+(current?'is-current':tier.unlocked?'is-unlocked':'is-locked')+'" style="--arena-accent:'+visual[0]+';--arena-scene:url(\'./ilustracoes/'+visual[1]+'\')">'+
   '<div class="arenaHeroStage"><button type="button" class="arenaBrowseArrow" data-arena-step="-1" aria-label="Arena anterior" '+(selected===0?'disabled':'')+'>'+ico('prev')+'</button>'+
    '<div class="arenaHeroArtwork"><div class="arenaHeroHalo" aria-hidden="true"></div>'+tier.crest+'<span class="arenaHeroOrdinal">ARENA '+String(selected+1).padStart(2,'0')+'</span></div>'+
   '<button type="button" class="arenaBrowseArrow" data-arena-step="1" aria-label="Próxima arena" '+(selected===data.tiers.length-1?'disabled':'')+'>'+ico('next')+'</button></div>'+
   '<div class="arenaBrowserSelected"><div class="arenaBrowserStatus"><i></i>'+status+'</div><h3 aria-live="polite">'+escDeck(realm)+'</h3>'+
    '<div class="arenaHeroMetrics"><div><small>Entrada</small><strong>'+trophyIcon+trophyCount(tier.min)+'</strong><span>troféus</span></div><div><small>Vitória</small><strong>'+tier.gold+' / '+(2*tier.gold)+'</strong><span>moedas · Bot / PvP</span></div></div>'+
    '<div class="arenaHeroProgress"><div><span>'+escDeck(milestone)+'</span><b>'+trophyCount(Math.min(data.points,goal))+' / '+trophyCount(goal)+'</b></div>'+progress(percent)+'</div>'+
   '</div>'+
  '</section>'+
  '<nav class="arenaBrowseNav" aria-label="Consultar arena"><span class="arenaNavCaption">Jornada</span><div class="arenaNavSteps">'+data.tiers.map((t,i)=>'<button type="button" data-arena-index="'+i+'" class="'+(i===selected?'selected ':'')+(i===data.i?'actual ':t.unlocked?'earned ':'future ')+'" '+(i===selected?'aria-current="true"':'')+' aria-label="'+escDeck(t.name)+'" title="'+escDeck(t.name)+'">'+(i+1)+'</button>').join('')+'</div><span class="arenaNavCount">'+(selected+1)+' / '+data.tiers.length+'</span></nav>'+
  '<section class="arenaCatalog"><div class="arenaCatalogIntro"><div><small>RECOMPENSAS DA ARENA</small><h3>Cartas desta arena</h3></div><span>'+tier.packKeys.length+' '+(tier.packKeys.length===1?'pacote':'pacotes')+'</span></div><p class="arenaCatalogHint">Consulte as cartas disponíveis nos pacotes. Toque em uma carta para ampliar.</p>'+arenaCatalog(tier)+'</section>';
}
let arenaPreview=0;
function showArenaPreview(index,focusStep=null){
 const data=window.arcaneLadder?.();if(!data)return;
 arenaPreview=Math.max(0,Math.min(data.tiers.length-1,index));
 ranks.innerHTML=arenaBrowseHTML(data,arenaPreview);
 if(focusStep!==null){
  const target=ranks.querySelector('[data-arena-step="'+focusStep+'"]');
  (target?.disabled?ranks.querySelector('[data-arena-index="'+arenaPreview+'"]'):target)?.focus({preventScroll:true});
 }
}
rank.onclick=rail.onclick=()=>{
 const data=window.arcaneLadder?.();if(!data)return;
 showArenaPreview(data.i);ranks.scrollTop=0;
 if(!ranks.open)ranks.showModal();
};
ranks.addEventListener('click',e=>{
 const arrow=e.target.closest?.('[data-arena-step]');
 if(arrow&&!arrow.disabled){const step=Number(arrow.dataset.arenaStep);showArenaPreview(arenaPreview+step,step);return;}
 const jump=e.target.closest?.('[data-arena-index]');
 if(jump){showArenaPreview(Number(jump.dataset.arenaIndex));ranks.querySelector('[data-arena-index="'+arenaPreview+'"]')?.focus({preventScroll:true});return;}
 const tile=e.target.closest?.('[data-arena-card]');
 if(tile&&CARDS[tile.dataset.arenaCard])inspectCard(tile.dataset.arenaCard,undefined,'normal','catalog');
});
ranks.addEventListener('keydown',e=>{
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
 if(!e.target.closest?.('.arenaBrowseNav,.arenaHeroStage'))return;
 e.preventDefault();showArenaPreview(arenaPreview+(e.key==='ArrowLeft'?-1:1));ranks.querySelector('[data-arena-index="'+arenaPreview+'"]')?.focus({preventScroll:true});
});
function currentArenaRail(data){
 const tier=data.tiers[data.i];
 return tier.crest+'<span class="arenaRailInfo"><small>ARENA ATUAL · TEMPORADA 1</small><b>'+escDeck(tier.name)+'</b></span><span class="arenaRailTrophies">'+trophyIcon+'<span><b>'+trophyCount(data.points)+'</b><small>troféus</small></span></span><span class="arenaRailBrowse">Ver arenas '+ico('next')+'</span>';
}
window.refreshArena=()=>{
 if(!D?.deck||!window.arcaneLadder)return;
 const data=arcaneLadder(),tier=data.tiers[data.i];
 rank.innerHTML=tier.crest+'<span><b>'+escDeck(D.onlineNickname||'Duelista')+'</b><small>'+tier.name+' · '+trophyCount(data.points)+' troféus</small>'+progress(data.percent)+'</span>'+ico('next');
 coins.innerHTML=coin(D.gold);
 deck.textContent='Deck ativo · '+(activeDeck('rogue')?.name||CARDS[D.deck.king].name);
 rail.setAttribute('aria-label',tier.name+' · '+trophyCount(data.points)+' troféus. Consultar arenas e cartas.');
 rail.innerHTML=currentArenaRail(data);
};
if(typeof D!=='undefined')window.refreshArena();
})();
