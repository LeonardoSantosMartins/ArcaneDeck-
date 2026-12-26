// Fixed deck lists, independent from subsequent AI balancing.
const shopDecks=[
 {
  "key": "howl",
  "king": "k1",
  "name": "Alcateia da Lua",
  "price": 10000,
  "cards": {
   "c6": 4,
   "c7": 2,
   "c9": 4,
   "c5": 2,
   "c3": 2,
   "c8": 2,
   "javali": 2,
   "curupira": 2,
   "c1": 1,
   "e_ar": 2,
   "e_chama": 9,
   "e_terra": 13,
   "novo_horizonte": 4,
   "m3": 2,
   "i2": 3,
   "redemoinho": 1,
   "nuvens_condutor": 1
  }
 },
 {
  "key": "wild",
  "king": "caipora",
  "name": "Guardiões Selvagens",
  "price": 9000,
  "cards": {
   "peixes": 4,
   "iara": 2,
   "boto_cardume": 3,
   "javali": 4,
   "cuca": 2,
   "boto": 1,
   "c9": 1,
   "m3": 2,
   "conhecimento_selva": 2,
   "manada": 2,
   "e_mares": 20,
   "e_terra": 2,
   "novo_horizonte": 4,
   "i2": 2,
   "redemoinho": 1
  }
 },
 {
  "key": "flora",
  "king": "sylvara",
  "name": "Bosque Primordial",
  "price": 10000,
  "cards": {
   "planta_broto": 4,
   "planta_muda": 2,
   "planta_arvore": 1,
   "planta_ancia": 1,
   "planta_colosso": 1,
   "raiz_prisao": 4,
   "flor_renascer": 4,
   "evolucao_guiada": 2,
   "fotossintese": 2,
   "adubo": 1,
   "renascer_flora": 2,
   "e_floresta": 22,
   "novo_horizonte": 4,
   "grimorio_vivo": 1,
   "m3": 1
  }
 },
 {
  "key": "serpentes",
  "king": "nagara",
  "name": "Presas Venenosas",
  "price": 15000,
  "cards": {
   "ovos": 4,
   "mamba": 2,
   "coral": 1,
   "serpente_venenosa": 4,
   "serpente_alquimista": 3,
   "frasco": 2,
   "escamas": 2,
   "serpente_guarda": 1,
   "gorgona_dunas": 1,
   "e_arcana": 21,
   "novo_horizonte": 4,
   "evolucao_guiada": 2,
   "m3": 2,
   "i2": 2,
   "transfusao_toxica": 1
  }
 },
 {
  "key": "dragoes",
  "king": "aureon",
  "name": "Ascensão Dracônica",
  "price": 15000,
  "cards": {
   "dragao_bebe": 1,
   "dragao_brasa": 2,
   "dragao_ventos": 3,
   "dragao_guardiao": 2,
   "dragao_montanha": 2,
   "dragao_arcano": 2,
   "dragao_prisma": 2,
   "dragao_renascido": 1,
   "chamado_dragoes": 2,
   "e_ar": 4,
   "e_arcana": 5,
   "e_chama": 5,
   "e_mares": 4,
   "e_terra": 4,
   "novo_horizonte": 4,
   "nuvens_orbes": 2,
   "m3": 2,
   "i2": 2,
   "redemoinho": 1,
   "ninho": 1,
   "reserva_energetica": 1
  }
 },
 {
  "key": "rubra",
  "king": "vig_0",
  "name": "Vigília Lunar",
  "price": 10000,
  "cards": {
   "caveirinho": 4,
   "caveira_guerreira": 4,
   "vig_9": 4,
   "c4": 1,
   "javali": 1,
   "rasga": 1,
   "serpente_venenosa": 2,
   "i2": 2,
   "e_arcana": 22,
   "novo_horizonte": 4,
   "m3": 3,
   "evolucao_guiada": 1,
   "renascer_flora": 1,
   "grimorio_vivo": 1,
   "redemoinho": 1
  }
 },
 {
  "key": "elfos",
  "king": "elf_king",
  "name": "Silvavento",
  "price": 7000,
  "cards": {
   "elfo_aprendiz": 4,
   "vig_14": 2,
   "vig_4": 2,
   "vig_10": 4,
   "vig_23": 4,
   "vig_15": 4,
   "evolucao_guiada": 1,
   "novo_horizonte": 4,
   "m3": 2,
   "redemoinho": 1,
   "renascer_flora": 1,
   "oferta_floral": 3,
   "e_arcana": 18,
   "i2": 2
  }
 },
 {
  "key": "mares",
  "king": "vig_19",
  "name": "Corte das Marés",
  "price": 9000,
  "cards": {
   "vig_7": 3,
   "vig_11": 1,
   "peixes": 2,
   "boto_cardume": 2,
   "iara": 2,
   "boto": 1,
   "vig_6": 3,
   "mares_feiticeira": 4,
   "e_mares": 22,
   "novo_horizonte": 4,
   "m3": 2,
   "i2": 2,
   "evolucao_guiada": 1,
   "redemoinho": 1,
   "renascer_flora": 1,
   "grande_riacho": 1
  }
 },
 {
  "key": "rosas",
  "king": "vig_20",
  "name": "Reino das Flores",
  "price": 7000,
  "cards": {
   "vig_12": 2,
   "vig_3": 2,
   "vig_5": 4,
   "vig_16": 1,
   "vig_21": 2,
   "vig_2": 2,
   "fotossintese": 2,
   "vig_13": 4,
   "vig_18": 1,
   "e_chama": 6,
   "e_floresta": 16,
   "novo_horizonte": 4,
   "adubo": 1,
   "m3": 2,
   "renascer_flora": 1,
   "grimorio_vivo": 1,
   "evolucao_guiada": 1
  }
 },
 {
  "key": "nuvens",
  "king": "nimbelia",
  "name": "Reino das Nuvens",
  "price": 12000,
  "cards": {
   "nuvens_correio": 4,
   "nuvens_rato": 4,
   "nuvens_protetora": 3,
   "nuvens_escorpiao": 3,
   "nuvens_raposa": 1,
   "c2": 1,
   "e_terra": 22,
   "nuvens_vila": 1,
   "nuvens_reprimenda": 1,
   "novo_horizonte": 4,
   "i2": 2,
   "m3": 2,
   "nuvens_batedora": 1,
   "nuvens_condutor": 1,
   "evolucao_guiada": 1,
   "nuvens_orbes": 1
  }
 }
];
function deckShelf(){
 return '<p>Inclui o Rei e as cartas normais. O deck fica salvo em <b>Meus decks</b>.</p><div class="boxNav"><button type="button" aria-label="Decks anteriores" id="boxPrev">‹</button><span id="boxRange" aria-live="polite"></span><button type="button" aria-label="Próximos decks" id="boxNext">›</button></div><div class="boxShelf" role="region" aria-label="Decks pré-montados" tabindex="0">'+shopDecks.map((d,i)=>
 '<article><button type="button" onclick="previewBox('+i+')"><img class="boxCover" draggable="false" loading="lazy" width="760" height="1040" src="./deck-boxes/'+d.key+'.webp" alt="'+d.name+'"><strong>'+d.name+'</strong><small>'+dsize(d.cards)+' cartas + Rei</small><span>'+coin(d.price)+'</span><b>Ver deck ›</b></button></article>'
 ).join('')+'</div>';
}
function bindBoxShelf(page=0){
 const shelf=$('.boxShelf'),prev=$('#boxPrev'),next=$('#boxNext'),range=$('#boxRange');
 const size=shopDecks.length,last=Math.ceil(size/2)-1;
 const stride=()=>shelf.children[2].offsetLeft-shelf.children[0].offsetLeft;
 const current=()=>Math.min(last,Math.max(0,Math.round(shelf.scrollLeft/(stride()||1))));
 const update=()=>{
  if(!shelf.isConnected)return;
  const i=current();
  prev.disabled=i===0;next.disabled=i===last;
  range.textContent='Decks '+(i*2+1)+'–'+Math.min(i*2+2,size)+' de '+size;
 };
 const move=step=>shelf.scrollTo({left:stride()*Math.max(0,Math.min(last,current()+step)),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 prev.onclick=()=>move(-1);next.onclick=()=>move(1);
 shelf.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}};
 shelf.onscroll=update;
 shelf.scrollLeft=page*stride();update();
}
function previewBox(i){
 const d=shopDecks[i];
 if(!d||D.purchase||modal.classList.contains('on'))return;
 const extra=D.col[d.king]?PACKS[d.key].price:0;
 const ok=!SAVE.blocked&&D.gold>=d.price;
 openChoice('<h2>'+d.name+'</h2><p>'+CARDS[d.king].name+' · '+dsize(d.cards)+' cartas · versão normal</p>'+
 '<div class="boxList">'+Object.entries(d.cards).map(([id,n])=>'<div><span>'+escDeck(CARDS[id].name)+'</span><b>×'+n+'</b></div>').join('')+'</div>'+
 '<p>'+(extra?'Rei repetido · devolução de '+coin(extra)+'. ':'')+'Salvo em Meus decks após a compra.</p>'+
 '<button type="button" id="boxConfirm" '+(ok?'':'disabled')+'>'+(SAVE.blocked?'Gravação indisponível':ok?'Comprar por '+coin(d.price):'Faltam '+coin(d.price-D.gold))+'</button>'+
 '<button type="button" onclick="closeChoice()">Voltar</button>',closeChoice);
 const btn=$('#boxConfirm');
 btn.onclick=()=>{
  if(!btn.isConnected||btn.disabled||!$('#shop').classList.contains('on'))return;
  btn.disabled=true;
  const result=buyBox(i);
  closeChoice();
  openShop(null,true,Math.floor(i/2));
  toast(result?d.name+' salvo no editor!':'Compra não realizada. Confira o saldo e a sincronização.');
 };
}
function buyBox(i){
 const d=shopDecks[i];
 if(!Number.isInteger(i)||!d||D.purchase||SAVE.blocked||!Number.isSafeInteger(D.gold)||D.gold<d.price)return false;
 const before=structuredClone(D);
 try{
  D.gold-=d.price;
  acquire(d.king,null,d.key,'normal');
  const pending=D.run?.loot?.findLast(x=>x.id===d.king&&!x.converted);
  if(pending)convertDuplicateReward(pending,D.run);
  const deck=freshDeck(d.name,d.king,d.cards);
  for(const [id,n] of Object.entries(d.cards)){
   if(isBasicEnergy(CARDS[id]))continue;
   for(let j=0;j<n;j++)acquire(id,null,null,'normal');
   deck.finishCopies[id]={normal:n};
  }
  if(deckIssues(deck.cards).length)throw Error('Deck inválido');
  D.rogueDecks.push(deck);
  if(save())return true;
 }catch(error){console.error('Compra de deck',error)}
 D=before;
 return false;
}