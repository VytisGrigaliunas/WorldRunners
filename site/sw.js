// Keeps the app working without internet. Map pictures you have already seen are kept too.
const C='trote-10',T='trote-tiles',F=['./','index.html','config.js','leaflet.js','leaflet.css','manifest.webmanifest','icon-192.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C&&x!=T).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=e.request.url;if(e.request.method!='GET'||!u.startsWith('http'))return;
 if(/tile\.openstreetmap|fonts\.g/.test(u))return e.respondWith(caches.open(T).then(async c=>{const h=await c.match(u);if(h)return h;const r=await fetch(e.request);if(r.ok||r.type=='opaque')c.put(u,r.clone());return r}));
 if(u.startsWith(self.location.origin))e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
