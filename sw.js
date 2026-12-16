const prefix='arcane-deck-pages-',cacheName=prefix+'beta-1.0.1';
const files=['index.html','beta.js','duel.js','beta.css','app.webmanifest','icon192.png','icon512.png',
 'peerjs.min.js','encantos-selva.js','encantos-artes.js','Toten.png',
 ...Array.from({length:22},(_,i)=>'assets-bundle-'+String(i).padStart(2,'0')+'.js')];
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
 if(!files.includes(path))return;
 e.respondWith(caches.open(cacheName).then(async c=>await c.match(new URL(path,root))||fetch(r)));
};
