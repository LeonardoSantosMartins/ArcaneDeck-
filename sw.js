const prefix='arcane-deck-pages-',cacheName=prefix+'beta-6.8.8-atlas';
const files=['impact.mp3','arena-duel.mp3','arena-alert.mp3','arena-rally.mp3','arena-crowd.mp3','deck-pdf.js','lesson.js','lesson.css','gamepad.js','gamepad.css','event-server/calendar.mjs','special.css','summons.js','events.js','score.js','arena.css','arena.js','ilustracoes/folhim.webp','ilustracoes/liria.webp','ilustracoes/bravio.webp','ilustracoes/yara_vale.webp','ilustracoes/gralha.webp','ilustracoes/dalia.webp',...'troca_estrategica troca_suprimentos reserva_energetica evolucao_guiada chamado_criatura bosque_energizado colheita_selva grimorio_vivo oferta_floral renascer_flora seiva_ritual antidoto serpente_venenosa presa_toxica serpente_alquimista transfusao_toxica farejar_ferramentas armadilha_gelida vento_gelido novo_horizonte chamado_matilha formacao manada conhecimento_selva cinzas fotossintese adubo flor_renascer nagara ovos mamba coral serpente_guarda gorgona_dunas frasco vampiricas escamas deserto dragao_montanha dragao_arcano ninho chamado_dragoes'.split(' ').map(id=>`ilustracoes/${id}.webp`),
 ...["ilustracoes/nuvens_vila.webp","ilustracoes/nuvens_orbes.webp","ilustracoes/nuvens_reprimenda.webp","ilustracoes/nuvens_correio.webp","ilustracoes/nimbelia.webp","ilustracoes/nuvens_condutor.webp","ilustracoes/nuvens_escorpiao.webp","ilustracoes/nuvens_batedora.webp","ilustracoes/nuvens_protetora.webp","ilustracoes/nuvens_rato.webp","ilustracoes/nuvens_raposa.webp","ilustracoes/elfo_aprendiz.webp","ilustracoes/mares_feiticeira.webp"],
 'ilustracoes/cerberos.webp','ilustracoes/caveira_guerreira.webp','ilustracoes/caveirinho.webp','ilustracoes/rei-dos-elfos.webp','index.html','deck-shop.js','deck-boxes/howl.webp','deck-boxes/wild.webp','deck-boxes/flora.webp','deck-boxes/serpentes.webp','deck-boxes/dragoes.webp','deck-boxes/rubra.webp','deck-boxes/elfos.webp','deck-boxes/mares.webp','deck-boxes/rosas.webp','deck-boxes/nuvens.webp','card-finishes.js','card-finishes.css','full-art-framing.js',...['spell','creature','king','trap','scenario','energy','tool','item'].map(t=>'frames-full/'+t+'.svg'),'studio.css','studio.js','stage.js','beta.js','battle-pass.js','battle-pass-v2.css','pass-icons.svg','account.js','presence.js','duel.js','mares.js','mares-ai.js','archetypes.js','beta.css','app.webmanifest','icon192.png','icon512.png',
 'peerjs.min.js','encantos-selva.js','encantos-artes.js','Toten.png',
 ...Array.from({length:22},(_,i)=>'assets-bundle-'+String(i).padStart(2,'0')+'.js')];
files.push(...["lore.js","lore.css","ilustracoes/vig_0.jpg","ilustracoes/conhecimento_selva.webp","ilustracoes/vig_11.jpg","ilustracoes/rei-dos-elfos.webp","ilustracoes/vig_10.jpg","ilustracoes/vig_15.jpg","ilustracoes/vig_20.jpg","ilustracoes/vig_5.jpg","ilustracoes/vig_21.jpg","ilustracoes/nuvens_rato.webp","ilustracoes/nagara.webp","ilustracoes/deserto.webp","ilustracoes/nuvens_correio.webp","ilustracoes/nimbelia.webp","ilustracoes/nuvens_vila.webp","ilustracoes/nuvens_condutor.webp","ilustracoes/nuvens_protetora.webp","ilustracoes/nuvens_raposa.webp","ilustracoes/vig_9.jpg","ilustracoes/cerberos.webp","ilustracoes/caveirinho.webp","ilustracoes/vig_19.jpg","ilustracoes/chamado_matilha.webp","Aureon%2C%20Rei%20dos%20Drag%C3%B5es.png","Drag%C3%A3o%20Prism%C3%A1tico.png","lore/01-a-grande-queda.md","lore/02-a-noiva-dos-mortos.md","lore/03-o-ano-das-lendas.md","lore/04-o-cristal-dos-mares.md","lore/05-silvavento.md","lore/06-o-reino-das-flores.md","lore/07-os-povos-sem-terra.md","lore/08-as-filhas-do-veneno.md","lore/09-um-lar-sob-as-nuvens.md","lore/10-a-cacada-noturna.md","lore/11-a-despedida-da-rainha.md","lore/12-os-reinos-em-470.md","lore/13-contos-alem-das-fronteiras.md","lore/14-a-moca-do-outro-lado.md","lore/README.md"].filter(x=>!files.includes(x)));
files.push(...["ilustracoes/rei-dos-elfos.webp","ilustracoes/vig_0.jpg","ilustracoes/vig_20.jpg","ilustracoes/vig_19.jpg","ilustracoes/nimbelia.webp"].filter(x=>!files.includes(x)));
files.push(...["sereia_profundezas","pescador_costa","marinheira_real","lombre","hrim","jovem_hrim","historiadora_costeira","ferreiro_caranguejo","devota_oceano","coracao_mar","arauto_diluvio","reino_mares","canhao_mar","povo_costeiro","tartaruga_peregrina"].map(id=>'ilustracoes/'+id+'.jpg'));
files.push('ilustracoes/caranguejo_praia.webp','ilustracoes/tempestade_mar.webp','ilustracoes/arena-reinos.webp');
files.push(...["ilustracoes/Lior%2C%20Jovem%20Elfo.png","ilustracoes/Thalen%2C%20Elfo%20Construtor.png","ilustracoes/Menino%20Selvagem.png","ilustracoes/Tempestade.png","ilustracoes/Reino%20Silvavento.png"]);
const art=new Set(["atlas.jpg","Aureon, Rei dos Dragões.png", "Broto Guardião.png", "Colosso Primordial.png", "Dragão Bebê.png", "Dragão Guardião Celeste.png", "Dragão Prismático.png", "Dragão Renascido.png", "Dragão de Brasa.png", "Dragão dos Ventos.png", "Ent Ancestral.png", "Muda Protetora.png", "Raiz Aprisionadora.png", "Sylvara, Rainha da Floresta.png", "Árvore Sentinela.png"].map(encodeURIComponent));
const root=self.registration.scope;
// Keep login usable even if optional artwork is missing or storage is tight.
files.push('ilustracoes/logo-arcane-deck.webp','ilustracoes/versos-colecionaveis.webp');
files.push("ilustracoes/versos-noite-premium.webp","ilustracoes/versos-reinos-tematicos.webp","ilustracoes/versos-herois.webp");
const core=files.filter(x=>x==='ilustracoes/logo-arcane-deck.webp'||x.endsWith('.mp3')||/\.(html|css|m?js)$/.test(x));
const requestFor=x=>new Request(new URL(x,root),{cache:'reload'});
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(core.map(requestFor))));
self.onmessage=e=>{if(e.data==='activate')self.skipWaiting();if(e.data==='media')e.waitUntil(cacheMedia())};
self.onactivate=e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);
 await clients.claim();
})());
async function cacheMedia(){
 const cache=await caches.open(cacheName);
 if(await cache.match(new URL('media-ready',root)))return;
 const media=files.filter(x=>!core.includes(x));
 for(let i=0;i<media.length;i+=8)
   await Promise.allSettled(media.slice(i,i+8).map(x=>cache.add(requestFor(x))));
 await cache.put(new URL('media-ready',root),new Response('1'));
}
self.onfetch=e=>{
 const r=e.request;
 if(r.method!=='GET'||!r.url.startsWith(root))return;
 const path=r.url.slice(root.length).split('?')[0]||'index.html';
 if(art.has(path)){
   e.respondWith((async()=>{
     const cache=await caches.open(cacheName);
     const hit=await cache.match(r);
     if(hit)return hit;
     const response=await fetch(r);
     if(response.ok)await cache.put(r,response.clone()).catch(()=>{});
     return response;
   })());
   return;
 }
 if(!files.includes(path))return;
 e.respondWith(caches.open(cacheName).then(async c=>await c.match(new URL(path,root))||fetch(r)));
};
