// Run in a disposable browser session with index.html loaded.
async()=>{
 const check=(v,label)=>{if(!v)throw Error(label)};
 const energy=Object.keys(CARDS).find(id=>isBasicEnergy(id));
 const deck=freshDeck('Limite','k1',{[energy]:59});
 D=SAVE.def();
 D.trainingDecks=[deck];EDR=false;EDM='training';EDID=deck.id;
 $('#onlyAvailable').checked=true;
 showCol();
 const card=()=>$('#grid').querySelector('[data-id="'+energy+'"]');
 const size=()=>$('#grid').querySelectorAll('[data-ed="col"]').length;
 const count=size();
 card().click();
 check(dsize(deck.cards)===60&&count>1&&size()===count,'collection disappeared at 60');
 $('#fq').value=CARDS[energy].name;edRender();
 check(card()&&size()<count,'search at 60');
 card().click();
 const notice=$('#toast');
 check(dsize(deck.cards)===60&&notice.classList.contains('on')&&notice.textContent.includes('60'),'limit warning');
 await new Promise(r=>setTimeout(r,2600));
 check(!notice.classList.contains('on'),'notice did not expire');
 $('#dgrid [data-ed="deck"]').click();
 check(dsize(deck.cards)===59,'remove');
 card().click();
 check(dsize(deck.cards)===60,'refill');
 $('#fq').value='';edRender();
 const king=[...$('#grid').querySelectorAll('[data-ed="col"]')].find(el=>CARDS[el.dataset.id].type==='king');
 king.click();
 check(deck.king===king.dataset.id&&dsize(deck.cards)===60,'king swap');
 return {count,limit:60,king:deck.king};
}
