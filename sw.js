const CACHE="habitudes-v1",FILES=["./","index.html","style.css","app.js","manifest.json","icon-180.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
// Réseau d'abord (mises à jour), cache si hors ligne
self.addEventListener("fetch",e=>{if(e.request.method!="GET")return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request)))});
