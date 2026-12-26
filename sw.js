/* Offline support. Pages and data: network first. Images, fonts, libraries: cache first. */
const V='ic-v5';
const CORE=['./','index.html','manifest.webmanifest','icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
const same=u.origin===location.origin,lib=/(^|\.)(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname);
if(!same&&!lib)return; /* never touch cloud sync */
const save=res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res};
if(lib||/\.(png|jpg)$/.test(u.pathname))e.respondWith(caches.match(r).then(h=>h||fetch(r).then(save)));
else e.respondWith(fetch(r).then(save).catch(()=>caches.match(r,{ignoreSearch:true})))});
