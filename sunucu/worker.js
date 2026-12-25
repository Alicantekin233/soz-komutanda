// Cloudflare Worker: kısa ses kaydını Türkçe yazıya çevirir. Kayıt saklanmaz.
const IZIN=['https://alicantekin233.github.io'];
const UYDURMA=/(altyaz[ıi]|abone ol|izledi[ğg]iniz i[çc]in|te[şs]ekk[üu]rler\.?$|sesli betimleme)/i;
export default{async fetch(q,env){const k=q.headers.get('origin')||'',u=new URL(q.url),h={'access-control-allow-origin':IZIN.includes(k)?k:IZIN[0],'access-control-allow-headers':'content-type','access-control-allow-methods':'POST','vary':'origin','content-type':'application/json'},c=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:h});
 if(!IZIN.includes(k))return c({hata:'izin yok'},403);if(q.method=='OPTIONS')return new Response(null,{headers:h});if(q.method!='POST'||u.pathname!='/duy')return c({hata:'yok'},404);
 if(env.SINIR){const{success}=await env.SINIR.limit({key:q.headers.get('cf-connecting-ip')||'x'});if(!success)return c({hata:'yavaş'},429)}
 const b=new Uint8Array(await q.arrayBuffer());if(b.length<5000||b.length>700000)return c({hata:'boyut'},413);let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));
 try{const r=await env.AI.run('@cf/openai/whisper-large-v3-turbo',{audio:btoa(s),language:'tr',task:'transcribe',condition_on_previous_text:false,initial_prompt:'Komutan emir veriyor: Piyadeler sağa git. Okçular ateş edin. Süvariler arkaya dolansın. Topçular geri dön. Hücum! Dur. Kare düzeni al.'});let m=(r.text||'').trim();if(UYDURMA.test(m)&&m.length<60)m='';return c({metin:m})}catch(e){return c({hata:'ses'},/limit|neuron|allocation/i.test(e.message)?429:502)}}}
