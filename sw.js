// Kurulan uygulama için: internet varsa hep yeni sürüm gelir, yoksa son oynanan açılır. Sesli emir internet ister.
const AD='soz-komutanda-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k!=AD).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!='GET'||u.origin!=location.origin||q.headers.has('range'))return;
 e.respondWith((async()=>{const c=await caches.open(AD),sur=u.searchParams.has('v');if(sur){const h=await c.match(q);if(h)return h}
  try{const r=await fetch(q);if(r.ok){const k=r.clone();e.waitUntil((async()=>{if(sur)for(const x of await c.keys()){const y=new URL(x.url);if(y.pathname==u.pathname&&y.search!=u.search)await c.delete(x)}await c.put(q,k)})())}return r}
  catch(x){return(await c.match(q,{ignoreSearch:true}))||(q.mode=='navigate'&&await c.match('./'))||Response.error()}})())});
