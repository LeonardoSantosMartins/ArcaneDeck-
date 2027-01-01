import {validDeck,tally,VOTES} from './community-core.mjs';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import {getAuth,GoogleAuthProvider,signInWithPopup,onAuthStateChanged,signOut} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import {getFirestore,doc,collection,query,orderBy,limit,onSnapshot,getDoc,runTransaction,setDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';
const root=document.getElementById('communityRoot');
const en=new URLSearchParams(location.search).get('lang')==='en';
const t=(pt,eng)=>en?eng:pt;
const labels={2:'Like Like',1:'Like','-1':'Dislike'};
// The website distribution contains static card faces; game source is used only at build time.
const cat=globalThis.PortalCardCatalog?.cards||Object.fromEntries(Object.entries(CARDS).filter(([,c])=>!c.token));
const renderNormal=c=>globalThis.PortalCardCatalog?globalThis.PortalCardCatalog.faces[c.id]:cardHTML(c,null,undefined,'normal');
if(!Object.keys(cat).length)throw Error('Catálogo indisponível.');
const cfg={apiKey:"AIzaSyAeovRg3xfs8qBvtHI7KMOzpRmZfc3iP1M",authDomain:"arcaedeck.firebaseapp.com",projectId:"arcaedeck",storageBucket:"arcaedeck.firebasestorage.app",messagingSenderId:"677123165759",appId:"1:677123165759:web:388e3fff75c1ce4016728a"};
const app=initializeApp(cfg,'community'),auth=getAuth(app),db=getFirestore(app);
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const btn=(text,fn,cls)=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b};
const field=(tag,label)=>{const n=el(tag);n.setAttribute('aria-label',label);return n};
const status=el('p','','coStatus');status.setAttribute('role','status');
const say=s=>status.textContent=s;
const fmt=n=>new Intl.NumberFormat(en?'en-US':'pt-BR').format(n);
const catalog=Object.values(cat).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
const fresh=()=>({name:'',description:'',king:'',cards:Object.create(null)});
let deck=fresh(),user=null,profileName='',busy=false,page=0,feed=[],unsub=()=>{},authRev=0;
const voteCache=new Map();
const header=el('header',undefined,'coHeader'),brand=el('div'),logo=el('img');logo.src=globalThis.PortalCardCatalog?.logo||'./ilustracoes/logo-arcane-deck.webp';logo.alt='Arcane Deck';brand.append(logo,el('h1',t('Comunidade','Community')));
const authLabel=el('small',t('Visitante','Guest')),authButton=btn(t('Entrar com Google','Sign in with Google'),async()=>{try{if(auth.currentUser)await signOut(auth);else await signInWithPopup(auth,new GoogleAuthProvider())}catch(e){say(t('Não foi possível concluir o login.','Sign-in could not be completed.'))}});
const home=el('a',t('Voltar ao site','Back to website'),'coButton');home.href='https://arcanedeck.com.br/';
const suggestions=el('a',t('Sugestões','Suggestions'),'coButton');suggestions.href=en?'./suggestions.html?lang=en':'./suggestions.html';
const language=el('a',en?'Português':'English','coButton');language.href=en?'./community.html':'./community.html?lang=en';
const headActions=el('div',undefined,'coActions');headActions.append(authLabel,authButton,language,suggestions,home);header.append(brand,headActions);
const tabs=el('nav',undefined,'coTabs'),editor=el('section'),ranking=el('section'),openEditor=btn(t('Criar deck','Build deck'),()=>show('editor')),openRanking=btn(t('Ranking de decks','Deck ranking'),()=>show('ranking'));
tabs.append(openRanking,openEditor);root.replaceChildren(header,tabs,status,ranking,editor);
function show(which){editor.hidden=which!=='editor';ranking.hidden=which!=='ranking';openEditor.setAttribute('aria-pressed',String(!editor.hidden));openRanking.setAttribute('aria-pressed',String(!ranking.hidden));if(which==='ranking')listen();else {unsub();unsub=()=>{};renderBuilder()}}
const intro=el('p',t('Monte um deck com todas as cartas jogáveis, independentemente da coleção. Apenas versões normais.','Build with all playable cards, regardless of your collection. Normal finishes only.'));
const cols=el('div',undefined,'coColumns'),left=el('div',undefined,'coPanel'),right=el('aside',undefined,'coPanel');cols.append(left,right);editor.append(intro,cols);
const search=field('input',t('Buscar carta','Search cards'));search.placeholder=t('Nome da carta…','Card name…');search.type='search';
const type=field('select',t('Tipo','Type')),rar=field('select',t('Raridade','Rarity'));
for(const [value,label] of [['',t('Todos os tipos','All types')],['king',t('Reis','Kings')],['creature',t('Criaturas','Creatures')],['energy',t('Energias','Energy')],['spell',t('Magias','Spells')],['item',t('Itens','Items')],['tool',t('Ferramentas','Tools')],['trap',t('Armadilhas','Traps')],['scenario',t('Locais','Locations')]]){const o=el('option',label);o.value=value;type.append(o)}
for(const value of ['',...new Set(catalog.map(c=>c.rar).filter(Boolean))]){const o=el('option',value||t('Todas as raridades','All rarities'));o.value=value;rar.append(o)}
const filters=el('div',undefined,'coFilters');filters.append(search,type,rar);
const grid=el('div',undefined,'coCards'),paging=el('div',undefined,'coActions');left.append(el('h2',t('Catálogo completo','Full catalog')),filters,grid,paging);
for(const f of [search,type,rar])f.oninput=()=>{page=0;renderCards()};
const name=field('input',t('Nome do deck','Deck name'));name.placeholder=t('Nome do deck','Deck name');name.maxLength=40;
const alias=field('input',t('Apelido público','Public nickname'));alias.placeholder=t('Seu apelido público (até 22 caracteres)','Your public nickname (up to 22 characters)');alias.maxLength=22;alias.autocomplete='nickname';alias.oninput=()=>renderSummary();
const desc=field('textarea',t('Estratégia','Strategy'));desc.placeholder=t('Explique a estratégia (opcional)','Describe the strategy (optional)');desc.maxLength=500;desc.rows=3;
name.oninput=()=>{deck.name=name.value;renderSummary()};desc.oninput=()=>{deck.description=desc.value};
const counts=el('p','','coMetric'),kingBox=el('div'),list=el('div',undefined,'coDeckList'),actions=el('div',undefined,'coActions');
const publish=btn(t('Publicar deck','Publish deck'),publishDeck,'coPrimary'),pdf=btn(t('Baixar PDF','Download PDF'),()=>exportPDF(deck)),reset=btn(t('Limpar','Clear'),()=>{if(!confirm(t('Limpar o deck em edição?','Clear this draft?')))return;deck=fresh();renderBuilder()});
actions.append(publish,pdf,reset);right.append(el('h2',t('Meu deck','My deck')),name,alias,desc,counts,kingBox,list,actions);
const dialog=el('dialog',undefined,'coPreview');root.append(dialog);
function face(c){const b=btn('',()=>preview(c));b.className='coFace';b.setAttribute('aria-label',c.name);b.innerHTML=renderNormal(c);return b}
const ro=new ResizeObserver(entries=>{for(const x of entries)x.target.style.setProperty('--coScale',String(x.contentRect.width/300))});
function observeFaces(parent){for(const b of parent.querySelectorAll('.coFace'))ro.observe(b)}
function cleanFaces(parent){for(const b of parent.querySelectorAll('.coFace'))ro.unobserve(b);parent.replaceChildren()}
function preview(c){cleanFaces(dialog);const art=el('div',undefined,'coFace');art.innerHTML=renderNormal(c);dialog.append(el('h3',c.name),art,btn(t('Fechar','Close'),()=>dialog.close()));if(!dialog.open)dialog.showModal();observeFaces(dialog)}
function size(){return Object.values(deck.cards).reduce((a,b)=>a+b,0)}
function add(c){if(c.type==='king'){deck.king=c.id}else{const n=deck.cards[c.id]||0;if(size()>=60||n>=(c.type==='energy'&&!c.special?60:4))return;deck.cards[c.id]=n+1}renderSummary();renderCards()}
function remove(id){if(deck.cards[id]>1)deck.cards[id]--;else delete deck.cards[id];renderSummary();renderCards()}
function renderCards(){cleanFaces(grid);paging.replaceChildren();const q=search.value.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{Diacritic}/gu,'');
 const filtered=catalog.filter(c=>(!type.value||c.type===type.value)&&(!rar.value||c.rar===rar.value)&&c.name.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{Diacritic}/gu,'').includes(q));
 const max=Math.max(0,Math.ceil(filtered.length/30)-1);page=Math.min(max,page);
 for(const c of filtered.slice(page*30,page*30+30)){
  const tile=el('article',undefined,'coTile'),n=deck.cards[c.id]||0,b=btn(c.type==='king'?(deck.king===c.id?t('Selecionado','Selected'):t('Escolher Rei','Select king')):t('Adicionar','Add')+' · '+n,()=>add(c));
  b.disabled=c.type==='king'?deck.king===c.id:size()>=60||n>=(c.type==='energy'&&!c.special?60:4);
  tile.append(face(c),el('b',c.name),el('small',c.rar||''),b);grid.append(tile);
 }observeFaces(grid);const prev=btn('←',()=>{page--;renderCards()}),next=btn('→',()=>{page++;renderCards()});prev.disabled=page===0;next.disabled=page===max;paging.append(prev,el('span',fmt(page+1)+' / '+fmt(max+1)+' · '+fmt(filtered.length)),next);
}
function renderSummary(){counts.textContent=fmt(size())+' / 60 '+t('cartas · mínimo 40','cards · minimum 40');kingBox.replaceChildren(el('b',deck.king?cat[deck.king]?.name:t('Escolha um Rei','Choose a king')));list.replaceChildren();
 for(const [id,n] of Object.entries(deck.cards).sort((a,b)=>cat[a[0]].name.localeCompare(cat[b[0]].name,'pt-BR'))){const line=el('div',undefined,'coDeckLine');line.append(el('span',n+' × '+cat[id].name),btn('−',()=>remove(id)),btn('+',()=>add(cat[id])));list.append(line)}
 publish.disabled=busy||!profileName||!validAlias(alias.value.trim())||!validDeck(cat,deck);pdf.disabled=busy||!deck.king||!size();
}
function renderBuilder(){name.value=deck.name;desc.value=deck.description;renderCards();renderSummary()}
function validAlias(v){return /^[A-Za-z0-9À-ÖØ-öø-ÿ._ -]{1,22}$/.test(v)&&/[A-Za-z0-9À-ÖØ-öø-ÿ]/.test(v)&&!/^ | $|  /.test(v)}
function isGoogle(u){return !!u&&u.emailVerified&&u.providerData.some(p=>p.providerId==='google.com')}
onAuthStateChanged(auth,u=>{++authRev;voteCache.clear();user=u;profileName=isGoogle(u)?'verified':'';alias.value='';authLabel.textContent=profileName?t('Conta Google verificada','Verified Google account'):t('Visitante','Guest');authButton.textContent=u?t('Sair','Sign out'):t('Entrar com Google','Sign in with Google');renderSummary();renderRanking();});
let pendingPublication=null;
async function publishDeck(){if(busy||!user||!profileName||!validAlias(alias.value.trim())||!validDeck(cat,deck))return;const uid=user.uid,authorName=alias.value.trim();
 const data={name:deck.name.trim(),description:deck.description,king:deck.king,cards:{...deck.cards}},key=JSON.stringify([uid,authorName,data]);if(pendingPublication?.key!==key)pendingPublication={key,id:crypto.randomUUID()};
 const ref=doc(db,'communityDecks',pendingPublication.id);busy=true;renderSummary();
 try{await runTransaction(db,async tx=>{const existing=await tx.get(ref);if(existing.exists()){if(existing.data().authorUid!==uid)throw Error('ID conflict');return}tx.set(ref,{...data,authorUid:uid,authorName,createdAt:serverTimestamp(),doubleLikes:0,likes:0,dislikes:0,score:0})});pendingPublication=null;say(t('Deck publicado!','Deck published!'));show('ranking')}catch{say(t('Falha ao publicar. Tente novamente com a mesma conta.','Could not publish. Retry with the same account.'))}finally{busy=false;renderSummary()}
}
const rankingIntro=el('p',t('Meta da comunidade · Like Like +2, Like +1, Dislike −1. Um voto por conta, alterável.','Community meta · Like Like +2, Like +1, Dislike −1. One editable vote per account.'));
const rankList=el('div',undefined,'coPanel');ranking.append(el('h2',t('Top 50 decks','Top 50 decks')),rankingIntro,rankList);
function listen(){unsub();rankList.replaceChildren(el('p',t('Carregando ranking…','Loading ranking…')));unsub=onSnapshot(query(collection(db,'communityDecks'),orderBy('score','desc'),limit(50)),s=>{feed=s.docs.map(x=>({id:x.id,...x.data()})).filter(d=>validDeck(cat,d)&&['score','likes','doubleLikes','dislikes'].every(k=>Number.isSafeInteger(d[k])));renderRanking()},()=>{rankList.replaceChildren(el('p',t('Ranking indisponível. As regras da comunidade precisam estar publicadas.','Ranking unavailable. Community rules need deployment.')))})}
function renderRanking(){rankList.replaceChildren();if(!feed.length){rankList.append(el('p',t('Nenhum deck disponível.','No decks available.')));return}
 feed.forEach((d,i)=>{const row=el('article',undefined,'coRankRow'),info=el('div'),controls=el('div',undefined,'coActions');
 info.append(el('h3','#'+(i+1)+' · '+d.name),el('p',d.authorName+' · '+cat[d.king].name),el('span',t('Pontuação: ','Score: ')+fmt(d.score)+' · Like Like '+fmt(d.doubleLikes)+' · Like '+fmt(d.likes)+' · Dislike '+fmt(d.dislikes),'coMetric'));
 controls.append(btn(t('Ver deck','View deck'),()=>details(d)),btn(t('PDF','PDF'),()=>exportPDF(d)));
 const buttons=VOTES.map(v=>{const b=btn(labels[v],()=>vote(d,v));b.disabled=!profileName||user?.uid===d.authorUid||busy;controls.append(b);return b});
 const uid=user?.uid;if(uid&&profileName){const key=uid+':'+d.id;if(!voteCache.has(key))voteCache.set(key,getDoc(doc(db,'communityDecks',d.id,'votes',uid)).then(s=>s.data()?.value||0).catch(()=>{voteCache.delete(key);return 0}));voteCache.get(key).then(v=>{if(user?.uid!==uid||!row.isConnected)return;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(v===VOTES[j])))})}
 row.append(info,controls);rankList.append(row)});
}
function details(d){cleanFaces(dialog);dialog.append(el('h2',d.name),el('p',d.authorName),el('p',d.description,'coDescription'),face(cat[d.king]));
 for(const [id,n] of Object.entries(d.cards)){const line=el('div',undefined,'coDeckLine');line.append(el('span',n+' × '+cat[id].name));dialog.append(line)}
 dialog.append(btn(t('Copiar para o editor','Copy to editor'),()=>{deck={name:d.name,description:d.description,king:d.king,cards:Object.assign(Object.create(null),d.cards)};dialog.close();show('editor')}),btn('PDF',()=>exportPDF(d)),btn(t('Fechar','Close'),()=>dialog.close()));if(!dialog.open)dialog.showModal();observeFaces(dialog)}
async function vote(d,value){if(busy||!profileName||!user||user.uid===d.authorUid)return;const uid=user.uid,ref=doc(db,'communityDecks',d.id),vr=doc(ref,'votes',uid);busy=true;renderRanking();
 try{await runTransaction(db,async tx=>{const ds=await tx.get(ref),vs=await tx.get(vr);if(!ds.exists())throw Error('Missing deck');const previous=vs.exists()?vs.data().value:0;if(previous===value)return;tx.update(ref,tally(ds.data(),previous,value));tx.set(vr,{value,updatedAt:serverTimestamp()})});voteCache.set(uid+':'+d.id,Promise.resolve(value));say(t('Voto registrado.','Vote recorded.'))}catch{say(t('Não foi possível registrar o voto.','Could not record vote.'))}finally{busy=false;renderRanking()}
}
async function exportPDF(d){if(busy||!d.king||!Object.hasOwn(cat,d.king))return;const rows=[{id:d.king,finish:'normal'}];for(const [id,n] of Object.entries(d.cards)){if(!Object.hasOwn(cat,id)||!Number.isSafeInteger(n)||n<1||n>60)return;for(let i=0;i<n;i++)rows.push({id,finish:'normal'})}
 if(rows.length>61)return;busy=true;renderSummary();try{const blob=await DeckPDF.generate(root,rows,({id})=>renderNormal(cat[id]),(n,total)=>say(t('Gerando PDF: ','Generating PDF: ')+n+'/'+total));const a=el('a',t('Salvar PDF','Save PDF'),'coButton');a.href=URL.createObjectURL(blob);a.download=(d.name||'Arcane Deck').replace(/[^\p{L}\p{N} _-]/gu,'')+'.pdf';status.replaceChildren(a);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),120000)}catch(e){say(t('Falha na geração do PDF: ','PDF export failed: ')+e.message)}finally{busy=false;renderSummary()}
}
show('ranking');
