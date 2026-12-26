const prefix='arcane-deck-pages-',cacheName=prefix+'beta-5.2.0-shop-rewards';
const files=[...'troca_estrategica troca_suprimentos reserva_energetica evolucao_guiada chamado_criatura bosque_energizado colheita_selva grimorio_vivo oferta_floral renascer_flora seiva_ritual antidoto serpente_venenosa presa_toxica serpente_alquimista transfusao_toxica farejar_ferramentas armadilha_gelida vento_gelido novo_horizonte chamado_matilha formacao manada conhecimento_selva cinzas fotossintese adubo flor_renascer nagara ovos mamba coral serpente_guarda gorgona_dunas frasco vampiricas escamas deserto dragao_montanha dragao_arcano ninho chamado_dragoes'.split(' ').map(id=>`ilustracoes/${id}.webp`),
 ...["ilustracoes/nuvens_vila.webp","ilustracoes/nuvens_orbes.webp","ilustracoes/nuvens_reprimenda.webp","ilustracoes/nuvens_correio.webp","ilustracoes/nimbelia.webp","ilustracoes/nuvens_condutor.webp","ilustracoes/nuvens_escorpiao.webp","ilustracoes/nuvens_batedora.webp","ilustracoes/nuvens_protetora.webp","ilustracoes/nuvens_rato.webp","ilustracoes/nuvens_raposa.webp","ilustracoes/elfo_aprendiz.webp","ilustracoes/mares_feiticeira.webp"],
 'ilustracoes/cerberos.webp','ilustracoes/caveira_guerreira.webp','ilustracoes/caveirinho.webp','ilustracoes/rei-dos-elfos.webp','index.html','deck-shop.js','deck-boxes/howl.webp','deck-boxes/wild.webp','deck-boxes/flora.webp','deck-boxes/serpentes.webp','deck-boxes/dragoes.webp','deck-boxes/rubra.webp','deck-boxes/elfos.webp','deck-boxes/mares.webp','deck-boxes/rosas.webp','deck-boxes/nuvens.webp','card-finishes.js','card-finishes.css','full-art-framing.js',...['spell','creature','king','trap','scenario','energy','tool','item'].map(t=>'frames-full/'+t+'.svg'),'studio.css','studio.js','stage.js','beta.js','battle-pass.js','battle-pass-v2.css','pass-icons.svg','account.js','presence.js','duel.js','archetypes.js','beta.css','app.webmanifest','icon192.png','icon512.png',
 'peerjs.min.js','encantos-selva.js','encantos-artes.js','Toten.png',
 ...Array.from({length:22},(_,i)=>'assets-bundle-'+String(i).padStart(2,'0')+'.js')];
const art=new Set(["Aureon, Rei dos Dragões.png", "Broto Guardião.png", "Colosso Primordial.png", "Dragão Bebê.png", "Dragão Guardião Celeste.png", "Dragão Prismático.png", "Dragão Renascido.png", "Dragão de Brasa.png", "Dragão dos Ventos.png", "Ent Ancestral.png", "Muda Protetora.png", "Raiz Aprisionadora.png", "Sylvara, Rainha da Floresta.png", "Árvore Sentinela.png"].map(encodeURIComponent));
const root=self.registration.scope;
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files.map(x=>new Request(new URL(x,root),{cache:'reload'})))));
self.onmessage=e=>{if(e.data==='activate')self.skipWaiting()};
self.onactivate=e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);
 await clients.claim();
})());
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
