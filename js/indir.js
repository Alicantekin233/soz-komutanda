// Dosya indirici: zayıf internette de çalışır. İlerleme durursa bırakır, kaldığı yerden sürdürür; bir kez tam inen dosya cihazda saklanır.
// Eksik dosyayla oyun başlamaz, yoksa ev, kaya ve otlar siyah kalıyor.
const say={},DEPO='soz-dosya',sinirli=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
let depo=null;try{depo=self.caches?sinirli(caches.open(DEPO),1500).catch(()=>null):null}catch(e){}
const tam=u=>new URL(u,location.href).href;
async function sakla(url,b){try{const c=await depo;if(!c)return;const y=new URL(tam(url)).pathname;for(const k of await c.keys())if(new URL(k.url).pathname==y&&k.url!=tam(url))await c.delete(k);await c.put(tam(url),new Response(b,{headers:{'content-type':b.type||'application/octet-stream','x-boy':String(b.size)}}))}catch(e){}}
async function saklanan(url){try{const c=await depo;if(!c)return null;const r=await sinirli(c.match(tam(url)),1500);if(!r)return null;const b=await sinirli(r.blob(),4000);return b&&b.size>0&&b.size==+r.headers.get('x-boy')?b:null}catch(e){return null}}
export async function indir(url,grup,{deneme=8,dur=7000}={}){const g=say[grup]=say[grup]||{var:0,top:0,bit:0,n:0};g.n++;
 const yaz=()=>window.ACMA?.adim(grup,g.bit==g.n?'hazır':g.top?'%'+Math.min(99,Math.round(g.var/g.top*100)):g.bit+'/'+g.n);yaz();
 const s=await saklanan(url);if(s){g.bit++;yaz();return s}
 let p=[],v=0,t=0,tip='';
 for(let i=0;i<deneme;i++){const k=new AbortController(),v0=v;let z=setTimeout(()=>k.abort(),dur);const ileri=()=>{clearTimeout(z);z=setTimeout(()=>k.abort(),dur)};
  try{const r=await fetch(url,{signal:k.signal,cache:i?'no-store':'default',headers:v?{range:'bytes='+v+'-'}:{}});if(!r.ok)throw Error(r.status);
   if(v&&r.status!=206){g.var-=v;v=0;p=[]}tip=r.headers.get('content-type')||tip;const sik=r.headers.get('content-encoding'),l=+r.headers.get('content-length')||0;if(!t&&l&&!sik){t=l;g.top+=t}
   const o=r.body.getReader();for(;;){const{done,value}=await o.read();if(done)break;ileri();p.push(value);v+=value.length;g.var+=value.length;yaz()}clearTimeout(z);
   if(t&&v!=t)throw Error('eksik');g.bit++;yaz();const b=new Blob(p,{type:tip});sakla(url,b);return b}
  catch(e){clearTimeout(z);if(v>v0)i=Math.max(-1,i-1);if(i>=deneme-1)throw Error(url.split('/').pop().split('?')[0]+' inmedi');await new Promise(r=>setTimeout(r,Math.min(3000,300*(i+2))))}}}
window.INDIR=indir; // klasik betikler (ses) de bunu kullanır
// görüntü: tarayıcı çözene kadar beklenir
export async function resim(url,grup,o){const b=await indir(url,grup,o),u=URL.createObjectURL(b),m=new Image();m.decoding='async';await new Promise((r,k)=>{m.onload=r;m.onerror=()=>k(Error('resim açılamadı'));m.src=u});try{await m.decode?.()}catch(e){}setTimeout(()=>URL.revokeObjectURL(u),60000);return m}
