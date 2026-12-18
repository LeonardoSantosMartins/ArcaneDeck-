// Isolated profile. The smoke runner reloads the page between suites.
async()=>{
 const wait=ms=>new Promise(done=>setTimeout(done,ms));
 const check=(value,label)=>{if(!value)throw Error(label)};
 const choices=JSON.stringify(D.kingPacks);
 startRun();
 RUN.phase='event';RUN.offer={t:'wild'};
 claim();
 check($('#tearPack')&&RUN.receipt.ids.length===3,'Run pack');
 $('#tearPack').click();
 await wait(430);
 check(document.querySelectorAll('.turnCard .back').length===3,'Three backs');
 await wait(630);
 check(document.querySelectorAll('.turnCard.revealed').length===1,'First reveal');
 await wait(2300);
 check($('#continueReward')&&JSON.stringify(D.kingPacks)===choices,'Run receipt');
 $('#continueReward').click();
 check($('.matchIntro')&&document.querySelectorAll('.duelist').length===2,'VS');
 $('.matchIntro').click();
 G={p:[mkP('Leo',30,Array(40).fill('c3'),30),mkP('IA',30,Array(40).fill('c3'),30)],cur:0,tn:2,pending:[],aiRank:2};
 UI={};busy=false;
 G.p[0].hand=['c3','chamas_selva'];
 G.p[1].act=mkCr(CARDS.c6,1);
 render();
 check(play(0,0,'a').ok,'Summon');
 render();
 $('.slot[data-p="1"][data-s="a"] .card').click();
 await wait(100);
 check($('.sideLook [data-cid="c6"]'),'Field preview');
 Stage.clearPreview();
 $('.slot[data-p="0"][data-s="a"] .card').click();
 check($('#pop').classList.contains('fieldInspect')&&$('#pop [data-mv]')&&$('#pop [data-stage-move]'),'Native field action panel');
 check($('#pop [data-mv]').disabled,'Unaffordable attack disabled');
 G.p[0].bench[1]={trap:'formacao'};G.p[1].bench[1]={trap:'formacao'};UI={};render();
 for(const pi of [0,1]){
  const target=$('.slot[data-p="'+pi+'"][data-s="b1"]');
  check(target.querySelector('.card.back')&&!target.querySelector('[data-cid]'),'Trap hidden '+pi);
  target.querySelector('.card').click();await wait(80);
  check(pi===0?$('.sideLook [data-cid="formacao"]'):$('.sideLook .card.back')&&!$('.sideLook [data-cid]'),'Trap ownership inspection '+pi);
 }
 Stage.clearPreview();UI={};render();
 playFromHand(0,'b0');
 check($('.supportBadge')&&G.p[0].support.id==='chamas_selva','Spell on bench');
 await wait(1100);
 check(!G.p[0].support&&G.p[0].disc.includes('chamas_selva'),'Spell resolved');
 G.cur=1;G.p[1].hand=['chamas_selva'];G.p[1].alfa=true;G.p[1].act=mkCr(CARDS.c3,1);G.p[0].act=mkCr(CARDS.c6,0);render();
 const turn=runAI();await wait(1580);
 check($('.resolution [data-cid="chamas_selva"]')&&$('.turnCaption'),'AI spell stage');
 await turn;check(!$('.resolution')&&G.cur===0,'AI finished');
 return 'VS, preview, support, Run pack';
}
