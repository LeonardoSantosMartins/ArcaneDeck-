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
   "c3": 4,
   "c8": 2,
   "curupira": 2,
   "c1": 1,
   "e_ar": 2,
   "e_chama": 7,
   "e_terra": 13,
   "novo_horizonte": 4,
   "m3": 2,
   "i2": 3,
   "redemoinho": 1,
   "nuvens_condutor": 1,
   "menino_selvagem": 2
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
   "e_mares": 16,
   "novo_horizonte": 2,
   "i2": 2,
   "redemoinho": 1,
   "menino_selvagem": 2,
   "curupira": 2,
   "e_chama": 4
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
   "novo_horizonte": 2,
   "m3": 2,
   "redemoinho": 1,
   "renascer_flora": 1,
   "oferta_floral": 1,
   "e_arcana": 18,
   "i2": 2,
   "elfo_jovem": 2,
   "elfo_construtor": 2
  }
 },
 {
  "key": "mares",
  "king": "vig_19",
  "name": "Corte das Marés",
  "price": 9000,
  "cards": {
   "vig_11": 3,
   "pescador_costa": 4,
   "lombre": 3,
   "devota_oceano": 3,
   "mares_feiticeira": 2,
   "ferreiro_caranguejo": 2,
   "historiadora_costeira": 1,
   "reino_mares": 2,
   "canhao_mar": 2,
   "coracao_mar": 3,
   "povo_costeiro": 2,
   "vig_6": 2,
   "novo_horizonte": 2,
   "caranguejo_praia": 1,
   "e_mares": 20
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
// Catalogue selection is UI-only. The fixed deck recipes and buyBox transaction are unchanged.
let boxSelection=0,boxFilter='all',boxSearch='';
const boxSearchKey=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const boxTypes=[['all','Todas'],['king','Rei'],['creature','Criaturas'],['energy','Energias'],['other','Suporte']];
function boxEntries(d,filter='all',search=''){
 const term=boxSearchKey(search);
 return [[d.king,1],...Object.entries(d.cards)].filter(([id])=>{
  const c=CARDS[id];if(!c)return false;
  return (filter==='all'||filter===c.type||filter==='other'&&!['king','creature','energy'].includes(c.type))&&(!term||boxSearchKey(c.name).includes(term));
 });
}
function boxTile(id,n){
 const c=CARDS[id],unlimited=isBasicEnergy(c);
 const count=unlimited?'∞':Math.max(0,Number(D.col[id])||0);
 const missing=unlimited?0:Math.max(0,n-count),owned=missing===0;
 const collectionText=unlimited?'Na coleção: ∞':'Na coleção: '+count+'/'+n;
 const missingText=missing?' · '+(missing===1?'Falta 1':'Faltam '+missing):'';
 const art=c.type==='energy'?deckIconArt(id):'<div class="boxTileArt" style="background-image:'+escDeck(artBackground(c))+'"></div>';
 return '<button type="button" class="boxTile '+(owned?'owned':'unowned')+'" data-box-card="'+escDeck(id)+'" aria-label="'+escDeck(c.name+' · '+n+' no deck · '+count+' na coleção'+missingText)+'">'+art+
 '<span class="boxTileBadges"><b>×'+n+'</b>'+(c.type==='king'?'<b>♛</b>':c.type==='creature'?'<b>'+c.hp+' HP</b>':'')+'</span>'+
 '<span class="boxTileCaption"><strong>'+escDeck(c.name)+'</strong><small>'+collectionText+'</small>'+(missing?'<small class="boxMissing">'+(missing===1?'Falta 1':'Faltam '+missing)+'</small>':'')+'</span></button>';
}
function boxGrid(d){
 const entries=boxEntries(d,boxFilter,boxSearch);
 return entries.length?entries.map(([id,n])=>boxTile(id,n)).join(''):'<p class="boxEmpty">Nenhuma carta corresponde à busca.</p>';
}
function boxDetails(d){
 const price=shopCost(d.price),ok=!SAVE.blocked&&!D.purchase&&D.gold>=price;
 return '<div class="boxDeckSummary" style="--royal-art:'+escDeck(artBackground(CARDS[d.king]))+'"><img src="./deck-boxes/'+d.key+'.webp" alt="Caixa do deck" draggable="false"><div><small>DECK PRÉ-MONTADO</small><h2>'+escDeck(d.name)+'</h2><p>'+escDeck(CARDS[d.king].name)+' · '+dsize(d.cards)+' cartas + Rei</p><small>'+(ownedDeckBoxes(D).some(b=>b.key===d.key)?'Arte da caixa já desbloqueada':'Desbloqueia a arte da caixa para seus decks')+'</small></div></div>'+
 '<div class="boxBrowse"><label class="boxSearch">Buscar carta <input type="search" data-box-search maxlength="80" placeholder="Nome da carta…" value="'+escDeck(boxSearch)+'"></label><div class="boxFilters" aria-label="Tipo de carta">'+boxTypes.map(([id,name])=>'<button type="button" data-box-filter="'+id+'" aria-pressed="'+(boxFilter===id)+'">'+name+'</button>').join('')+'</div></div>'+
 '<div class="boxGallery" data-box-gallery role="region" aria-label="Cartas incluídas no deck" tabindex="0">'+boxGrid(d)+'</div>'+
 '<footer class="boxCheckout"><div><small>Deck completo · cartas normais</small><strong>'+coin(d.price)+'</strong></div><button type="button" data-box-buy '+(ok?'':'disabled')+'>'+(SAVE.blocked?'Gravação indisponível':D.purchase?'Compra em andamento':ok?(price===0?'Comprar · DEV':'Comprar deck'):'Faltam '+coin(Math.max(0,price-D.gold)))+'</button></footer>';
}
function deckShelf(){
 const d=shopDecks[boxSelection]||shopDecks[0];
 return '<section class="deckCatalogue" aria-label="Loja de decks"><aside class="boxSidebar"><div class="boxSidebarHead"><small>ARCANE DECK</small><h2>Decks disponíveis</h2><span>'+shopDecks.length+' coleções</span></div><div class="boxNav" role="group" aria-label="Escolher deck">'+shopDecks.map((deck,i)=>'<button type="button" class="boxNavItem" data-box-index="'+i+'" aria-pressed="'+(deck===d)+'" style="--royal-art:'+escDeck(artBackground(CARDS[deck.king]))+'"><img src="./deck-boxes/'+deck.key+'.webp" alt="" loading="lazy" draggable="false"><span><strong>'+escDeck(deck.name)+'</strong><small>'+escDeck(CARDS[deck.king].name)+'</small></span><b>›</b></button>').join('')+'</div></aside><section class="boxMain" data-box-main>'+boxDetails(d)+'</section></section>';
}
function bindDeckShelf(){
 const root=$('#shop').querySelector('.deckCatalogue');if(!root)return;
 const main=root.querySelector('[data-box-main]');
 function paintGrid(){
  const gallery=main.querySelector('[data-box-gallery]');
  if(gallery){gallery.innerHTML=boxGrid(shopDecks[boxSelection]);gallery.scrollTop=0;}
 }
 root.addEventListener('click',e=>{
  const btn=e.target.closest('button');if(!btn||btn.disabled)return;
  if(btn.hasAttribute('data-box-index')){
   const i=Number(btn.dataset.boxIndex);if(!Number.isInteger(i)||!shopDecks[i])return;
   boxSelection=i;boxFilter='all';boxSearch='';
   root.querySelectorAll('[data-box-index]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.boxIndex)===i)));
   main.innerHTML=boxDetails(shopDecks[i]);
  }else if(btn.hasAttribute('data-box-filter')){
   if(!boxTypes.some(([id])=>id===btn.dataset.boxFilter))return;
   boxFilter=btn.dataset.boxFilter;
   main.querySelectorAll('[data-box-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.boxFilter===boxFilter)));paintGrid();
  }else if(btn.hasAttribute('data-box-card')){
   const id=btn.dataset.boxCard;if(boxEntries(shopDecks[boxSelection]).some(([key])=>key===id))inspectCard(id,undefined,'normal',true);
  }else if(btn.hasAttribute('data-box-buy'))previewBox(boxSelection);
 });
 main.addEventListener('input',e=>{if(e.target.hasAttribute('data-box-search')){boxSearch=e.target.value;paintGrid();}});
}
function previewBox(i){
 const d=shopDecks[i];
 if(!d||D.purchase||modal.classList.contains('on'))return;
 const price=shopCost(d.price),extra=D.col[d.king]?shopCost(PACKS[d.key].price):0;
 const ok=!SAVE.blocked&&D.gold>=price;
 openChoice('<h2>'+d.name+'</h2><p>'+CARDS[d.king].name+' · '+dsize(d.cards)+' cartas · versão normal</p>'+
 '<div class="boxList">'+Object.entries(d.cards).map(([id,n])=>'<div><span>'+escDeck(CARDS[id].name)+'</span><b>×'+n+'</b></div>').join('')+'</div>'+
 '<p>'+(extra?'Rei repetido · devolução de '+coin(extra)+'. ':'')+'Salvo em Meus decks após a compra. A arte da caixa também será desbloqueada para seus decks.</p>'+
 '<button type="button" id="boxConfirm" '+(ok?'':'disabled')+'>'+(SAVE.blocked?'Gravação indisponível':ok?(price===0?'Comprar · ∞ DEV':'Comprar por '+coin(price)):'Faltam '+coin(d.price-D.gold))+'</button>'+
 '<button type="button" onclick="closeChoice()">Voltar</button>',closeChoice);
 const btn=$('#boxConfirm');
 btn.onclick=()=>{
  if(!btn.isConnected||btn.disabled||!$('#shop').classList.contains('on'))return;
  btn.disabled=true;
  const result=buyBox(i);
  closeChoice();
  openShop(null,true,$('#shop').scrollTop);
  toast(result?d.name+' salvo no editor!':'Compra não realizada. Confira o saldo e a sincronização.');
 };
}
function buyBox(i){
 const d=shopDecks[i];
 if(!Number.isInteger(i)||!d||D.purchase||SAVE.blocked||!Number.isSafeInteger(D.gold)||shopAccessChanged()||D.gold<shopCost(d.price))return false;
 const before=structuredClone(D);
 try{
  const price=shopCost(d.price);
  D.gold-=price;
  acquire(d.king,null,d.key,'normal',price===0);
  const pending=D.run?.loot?.findLast(x=>x.id===d.king&&!x.converted);
  if(pending)convertDuplicateReward(pending,D.run);
  const deck=freshDeck(d.name,d.king,d.cards);
  if(!unlockDeckBox(D,d.key))throw Error('Caixa inválida');
  deck.icon='box:'+d.key;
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