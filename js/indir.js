// Dosya indirici: ilerleme durursa bırakıp yeniden dener. Eksik dosyayla oyun başlamaz, yoksa ev, kaya ve otlar siyah kalıyor.
const say={};
export async function indir(url,grup,{deneme=4,dur=8000}={}){const g=say[grup]=say[grup]||{var:0,top:0,bit:0,n:0};g.n++;let v=0,t=0;
 const yaz=()=>window.ACMA?.adim(grup,g.bit==g.n?'hazır':g.top?'%'+Math.min(99,Math.round(g.var/g.top*100)):g.bit+'/'+g.n);yaz();
 for(let i=0;i<deneme;i++){const k=new AbortController();let z=setTimeout(()=>k.abort(),dur);const ileri=()=>{clearTimeout(z);z=setTimeout(()=>k.abort(),dur)};g.var-=v;v=0;
  try{const r=await fetch(url+(i?(url.includes('?')?'&':'?')+'d='+Date.now():''),{signal:k.signal,cache:i?'reload':'default'});if(!r.ok)throw Error(url.split('/').pop().split('?')[0]+' '+r.status);if(!t){t=+r.headers.get('content-length')||0;g.top+=t}
   const o=r.body.getReader(),p=[];for(;;){const{done,value}=await o.read();if(done)break;ileri();p.push(value);v+=value.length;g.var+=value.length;yaz()}clearTimeout(z);g.bit++;yaz();return new Blob(p,{type:r.headers.get('content-type')||''})}
  catch(e){clearTimeout(z);if(i==deneme-1)throw Error(url.split('/').pop().split('?')[0]+' inmedi');await new Promise(r=>setTimeout(r,400*(i+1)))}}}
window.INDIR=indir; // klasik betikler (ses) de bunu kullanır
// görüntü: tarayıcı çözene kadar beklenir
export async function resim(url,grup,o){const b=await indir(url,grup,o),u=URL.createObjectURL(b),m=new Image();m.decoding='async';await new Promise((r,k)=>{m.onload=r;m.onerror=()=>k(Error('resim açılamadı'));m.src=u});try{await m.decode?.()}catch(e){}setTimeout(()=>URL.revokeObjectURL(u),60000);return m}
