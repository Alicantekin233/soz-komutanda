// Kurulan uygulama için. İnternet varsa her dosya sunucudan doğrulanır, yoksa son açılan sürüm gelir. Sesli emir internet ister.
// Önce önbelleğe bakılmaz: yayın sırasında yarım gelen dosya kalıcı saklanıp oyunu açılmaz hale getirebilir.
const AD='soz-komutanda-2';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k!=AD).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!='GET'||u.origin!=location.origin||q.headers.has('range'))return;
 const anahtar=u.origin+u.pathname;
 e.respondWith((async()=>{try{const r=await fetch(q.mode=='navigate'?q.url:q,{cache:'no-cache'});if(r.ok&&!r.redirected){const k=r.clone();e.waitUntil(caches.open(AD).then(c=>c.put(anahtar,k)).catch(()=>{}))}return r}
  catch(x){const c=await caches.open(AD);return(await c.match(anahtar))||Response.error()}})())});
