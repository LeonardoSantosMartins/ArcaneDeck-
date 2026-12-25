/* Passe de Batalha: progresso permanente no save existente, separado do ranking. */
(()=>{
'use strict';
const levels=[
 {gold:50},{pack:'howl'},{card:'c9',finish:'shiny'},{gold:75},{pack:'flora'},
 {card:'cuca',finish:'shiny'},{pack:'dragoes'},{gold:125,boost:1},{card:'cuca',finish:'full'},{card:'dragao_prisma',finish:'full'},
 {pack:'mares'},{pack:'nuvens'},
 // Keep the original 12 reward IDs to preserve existing claims.
 {pack:'wild'},{card:'caveirinho',finish:'shiny'},{gold:150},{card:'coral',finish:'full'},{pack:'serpentes'},
 {card:'vig_23',finish:'shiny'},{gold:200,boost:1},{card:'nagara',finish:'full'},{pack:'rubra'},{card:'vig_10',finish:'shiny'},
 {card:'dragao_montanha',finish:'full'},{gold:250},{pack:'elfos'},{card:'vig_13',finish:'shiny'},{card:'vig_7',finish:'full'},
 {card:'mares_feiticeira',finish:'shiny'},{gold:350,boost:1},{card:'vig_19',finish:'full'},{pack:'rosas'},{card:'vig_12',finish:'full'},
 {card:'nuvens_protetora',finish:'shiny'},{card:'c6',finish:'full'},{gold:500,boost:1},{card:'mamba',finish:'full'},
 {card:'aureon',finish:'full'},{card:'vig_15',finish:'shiny'},{card:'vig_20',finish:'full'},{card:'elf_king',finish:'full'},
 // New chapters: retain levels 1–40 and all already claimed rewards.
 {pack:'howl',count:5},{gold:250,boost:1},{pack:'wild',count:5},{card:'c9',finish:'full'},{pack:'flora',count:5},
 {gold:300},{pack:'serpentes',count:5},{card:'nagara',finish:'shiny'},{pack:'dragoes',count:5},{gold:400,boost:1},
 {pack:'mares',count:5},{gold:300},{pack:'nuvens',count:5},{card:'nimbelia',finish:'full'},{pack:'rubra',count:5},
 {gold:400,boost:1},{pack:'rosas',count:5},{card:'vig_21',finish:'full'},{pack:'elfos',count:5},{gold:500,boost:1}
];
const step=200,max=step*levels.length;
const chapterSize=10,chapters=['Iniciação','Ascensão','Conquista','Lendas','Ascensão Arcana','Soberania'];
let chapter=0;
const empty=()=>({season:1,points:0,matches:{},claimed:{}});
function state(){
 const p=D.battlePass;
 if(!p||p.season!==1)return empty();
 return p;
}
function credit(id,outcome,bot){
 if(outcome!=='win'||typeof id!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))return 0;
 const p=state();
 if(Object.hasOwn(p.matches,id)||p.points>=max)return 0;
 const gain=Math.min(max-p.points,bot?100:200);
 // Caller persists this with the existing ranked-gold transaction.
 D.battlePass={...p,points:p.points+gain,matches:{...p.matches,[id]:gain}};
 return gain;
}
function pointsFor(id){return Object.hasOwn(state().matches,id)?state().matches[id]:0;}
function name(r){
 if(r.gold)return r.gold+' moedas'+(r.boost?' + Elixir da Fortuna (5h)':'');
 if(r.pack)return (r.count===5?'Lote de 5 · ':'')+PACKS[r.pack].name+' · '+(3*(r.count||1))+' cartas';
 return CARDS[r.card].name+' · '+CardFinishes.labels[r.finish];
}
function render(initial=false,reset=false){
 const p=state(),level=Math.min(levels.length,Math.floor(p.points/step));
 const within=level===levels.length?step:p.points%step;
 const claimedCount=levels.filter((r,i)=>p.claimed[i+1]).length;
 const available=levels.filter((r,i)=>!p.claimed[i+1]&&p.points>=(i+1)*step).length;
 if(initial){
  const first=levels.findIndex((r,i)=>!p.claimed[i+1]&&p.points>=(i+1)*step);
  chapter=Math.min(chapters.length-1,Math.floor((first>=0?first:level)/chapterSize));
 }
 const start=chapter*chapterSize,end=Math.min(start+chapterSize,levels.length);
 const panel=$('#battlePassPage'),previous=panel.querySelector('.bpRewards')?.scrollLeft||0;
 panel.innerHTML='<header class="bpHeader"><div class="bpTitle"><span class="bpEmblem" aria-hidden="true">✦</span><div><small class="sub">Temporada 1 · Trilha gratuita</small><h2>Passe de Batalha</h2></div></div><button type="button" class="bpBack" data-bp-back>‹ Voltar ao menu</button></header>'+
  '<section class="bpProgress"><div class="bpStats"><strong>Nível <b>'+level+'</b> / '+levels.length+'</strong><span>'+claimedCount+' / '+levels.length+' resgatadas</span><span class="bpReady">'+available+' disponíveis</span></div>'+
  '<progress max="'+max+'" value="'+Math.min(p.points,max)+'" aria-label="Progresso total do passe"></progress><div class="bpProgressDetail"><small>'+p.points.toLocaleString('pt-BR')+' / '+max.toLocaleString('pt-BR')+' pts · '+(level===levels.length?'Passe concluído':(step-within)+' para o próximo nível')+'</small><small class="bpHint">Vitórias: +200 PvP · +100 bot</small></div></section>'+
  coinBoostControls(false)+
  '<nav class="bpChapters" aria-label="Capítulos do passe">'+chapters.map((label,i)=>{
   const from=i*chapterSize,to=Math.min(from+chapterSize,levels.length),count=levels.slice(from,to).filter((r,j)=>p.claimed[from+j+1]).length;
   return '<button type="button" data-bp-chapter="'+i+'" aria-pressed="'+(chapter===i)+'"><span>'+label+'</span><small>'+(from+1)+'–'+to+' · '+count+'/'+(to-from)+'</small></button>';
  }).join('')+'</nav>'+
  '<div class="bpTrack"><button class="bpNav" data-bp-prev aria-label="Recompensas anteriores">‹</button><div class="bpRewards" role="region" aria-label="Trilha de recompensas" tabindex="0">'+levels.slice(start,end).map((r,i)=>{
    const n=start+i+1,claimed=!!p.claimed[n],locked=p.points<n*step,kind=r.boost?'boost':r.gold?'gold':r.pack?'pack':r.finish;
    const icon=r.card?'<button class="bpArt" aria-label="Visualizar '+escDeck(name(r))+'" onclick="inspectCard(\''+r.card+'\',undefined,\''+r.finish+'\')">'+cardHTML(CARDS[r.card],null,undefined,r.finish)+'</button>':r.pack?'<div class="bpPack'+(r.count===5?' bpPackBundle':'')+'">'+packWrapper(r.pack)+(r.count===5?'<b class="bundleCount">×5</b>':'')+'</div>':'<div class="bpSymbol" aria-hidden="true">'+(r.boost?'<span class="coinBoostIcon">×3</span><small>5 horas</small>':'')+coin('')+'<b>'+r.gold+'</b></div>';
    const kindLabel=r.boost?'Ouro + Elixir':r.gold?'Ouro':r.pack?(r.count===5?'Lote de pacotes':'Pacote'):r.finish==='full'?'Full Art':'Brilhante';
    return '<article class="bpReward bp-'+kind+' '+(n%chapterSize===0?'bpMilestone ':'')+(claimed?'claimed':locked?'locked':'available')+'"><div class="bpLevel"><small>Nível '+n+(n%chapterSize===0?' · ✦':'')+'</small><small>'+n*step+' pts</small></div><div class="bpShowcase">'+icon+'</div><div class="bpRewardName"><span>'+kindLabel+'</span><strong>'+escDeck(name(r))+'</strong></div><button type="button" class="bpClaim" '+(claimed||locked||SAVE.blocked?'disabled ':'')+'data-bp-claim="'+n+'">'+(claimed?'✓ Resgatado':locked?'Bloqueado':'Resgatar')+'</button></article>';
  }).join('')+'</div><button class="bpNav" data-bp-next aria-label="Próximas recompensas">›</button></div>';
 panel.querySelector('[data-bp-back]').onclick=()=>menuPage('home');
 const go=(i,edge=false)=>{chapter=Math.max(0,Math.min(chapters.length-1,i));render(false,true);const t=panel.querySelector('.bpRewards');t.scrollLeft=edge?t.scrollWidth:0;t.dispatchEvent(new Event('scroll'));};
 for(const button of panel.querySelectorAll('[data-bp-chapter]'))button.onclick=()=>go(Number(button.dataset.bpChapter));
 for(const b of panel.querySelectorAll('[data-bp-claim]'))b.onclick=()=>claim(Number(b.dataset.bpClaim));
 const track=panel.querySelector('.bpRewards'),prev=panel.querySelector('[data-bp-prev]'),next=panel.querySelector('[data-bp-next]');
 const atStart=()=>track.scrollLeft<=1,atEnd=()=>track.scrollLeft+track.clientWidth>=track.scrollWidth-1;
 const update=()=>{prev.disabled=chapter===0&&atStart();next.disabled=chapter===chapters.length-1&&atEnd();};
 prev.onclick=()=>atStart()?go(chapter-1,true):track.scrollBy({left:-Math.max(100,track.clientWidth*.8),behavior:'smooth'});
 next.onclick=()=>atEnd()?go(chapter+1):track.scrollBy({left:Math.max(100,track.clientWidth*.8),behavior:'smooth'});
 track.addEventListener('scroll',update,{passive:true});
 track.addEventListener('wheel',e=>{if(!e.ctrlKey&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){const before=track.scrollLeft;track.scrollLeft+=e.deltaY;if(before!==track.scrollLeft)e.preventDefault();}},{passive:false});
 if(initial){
  const target=track.querySelector('.available')||track.querySelector('.locked');
  if(target)track.scrollLeft+=target.getBoundingClientRect().left-track.getBoundingClientRect().left-2;
 }else track.scrollLeft=reset?0:previous;
 update();
}
function open(){menuPage('battlePassPage');render(true);}
function claim(n){
 const p=state(),r=levels[n-1];
 if(!Number.isInteger(n)||!r||p.claimed[n]||p.points<n*step||SAVE.blocked)return false;
 const before=structuredClone(D);
 let loot=[];
 if(r.gold)D.gold=Math.min(Number.MAX_SAFE_INTEGER,D.gold+r.gold);
 else if(r.card){
  const entry=acquire(r.card);
  CardFinishes.grant(D,r.card,r.finish);
  loot=[{...entry,finish:r.finish}];
 }else{
  // Free reward packs do not increment the shop's guaranteed-king counter.
  loot=Array.from({length:r.count||1},()=>rollPack(r.pack).map(id=>{
   const entry=acquire(id,null,r.pack),finish=CardFinishes.roll(Math.random());
   CardFinishes.grant(D,id,finish);
   return {...entry,finish};
  })).flat();
 }
 if(r.boost)grantCoinBoost(D,r.boost);
 D.battlePass={...p,claimed:{...p.claimed,[n]:true}};
 if(!save()){D=before;return false;}
 render();
 if(loot.length)openChoice('<h2>'+escDeck(name(r))+'</h2>'+(r.count===5?packBundleRewards(loot):'<div class="received">'+loot.map((x,i)=>rewardTile(x,i)).join('')+'</div>')+'<button onclick="closeChoice()">Continuar</button>',closeChoice);
 else toast('Recompensa recebida: '+name(r));
 return true;
}
window.BattlePass={open,credit,pointsFor,claim,refresh:()=>render()};
})();
