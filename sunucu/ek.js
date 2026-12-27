// Sayaç (/say, /sayac), günün savaşı sıralaması (/skor) ve yapay zekâ bütçesi.
// Kişiyi tanıtan hiçbir şey saklanmaz: yalnız günlük toplamlar ve o günün puanları (ülke, lakap, o güne özel rastgele bir işaret).
const ULKELER=['turkiye','osmanli','roma','bizans','almanya','ingiltere','amerika','rusya','cin','japonya'];
const OLAY=/^(ac|yeni|ilk_mik|ilk_sessiz|mik_red|ses_dolu|sessiz|g(0|1|3|7|14|30)|gun_[bzy]|s([1-9]|1[0-2])_[bzy]|ulke_[a-z]{3,10})$/;
const KIM=/^[a-z0-9]{12,24}$/;
// Günde yapay zekâ sorusuna ayrılan nöron. Ücretsiz hak 10.000; kalanı ses çözmeye kalır (bir soru yaklaşık 40, bir ses çözme yaklaşık 3 nöron).
export const ANLA_BUTCE=6500;
const gunTR=(t=Date.now())=>new Date(t+3*36e5).toISOString().slice(0,10),gunUTC=()=>new Date().toISOString().slice(0,10);
const art=(db,gun,ad,n=1)=>db.prepare('INSERT INTO sayac(gun,ad,n)VALUES(?1,?2,?3) ON CONFLICT(gun,ad) DO UPDATE SET n=n+?3').bind(gun,ad,n);
let bt=0,bn=0,bg='';
// bütçe doldu mu: yirmi saniyede bir veritabanından okunur
export async function butce(env){if(!env.DB)return false;const g=gunUTC(),t=Date.now();if(g!=bg||t-bt>20000){try{bn=(await env.DB.prepare('SELECT n FROM sayac WHERE gun=?1 AND ad=?2').bind(g,'n_anla').first('n'))||0;bg=g;bt=t}catch(e){return false}}return bn>=ANLA_BUTCE}
// harcanan nöronu (tahmini) ve çağrı sayısını yazar; Cloudflare'in hakkı 00:00 UTC'de sıfırlandığı için gün UTC'dir
export function harca(env,ctx,tur,noron,say=1){if(!env.DB)return;const g=gunUTC(),n=Math.max(1,Math.round(noron));if(tur=='anla'&&g==bg)bn+=n;ctx.waitUntil(env.DB.batch([art(env.DB,g,'n_'+tur,n),art(env.DB,g,tur,say)]).catch(()=>{}))}
const gunCoz=g=>{const m=/^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(g||'');if(!m)return null;if(Math.abs(Date.UTC(+m[1],m[2]-1,+m[3])-Date.now())>2*864e5)return null;return`${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`};
async function liste(db,g,kim){const[il,tp,bn]=await db.batch([db.prepare('SELECT puan,ulke,lakap,kim FROM skor WHERE gun=?1 ORDER BY puan DESC,zaman ASC LIMIT 10').bind(g),db.prepare('SELECT COUNT(*) c FROM skor WHERE gun=?1').bind(g),db.prepare('SELECT puan,(SELECT COUNT(*) FROM skor s WHERE s.gun=?1 AND s.puan>skor.puan) o FROM skor WHERE gun=?1 AND kim=?2').bind(g,kim||'-')]),b=bn.results[0];
 return{gun:g,toplam:tp.results[0].c,sira:b?b.o+1:null,puan:b?b.puan:null,ilk:il.results.map(x=>({puan:x.puan,ulke:x.ulke||'',lakap:x.lakap||'',...(kim&&x.kim==kim?{ben:1}:{})}))}}
export async function ek(q,env,u,c){const p=u.pathname,db=env.DB;if(!db)return c({hata:'yok'},404);
 try{
  if(p=='/say'&&q.method=='POST'){const g=await q.text();if(g.length>600)return c({hata:'boyut'},413);const o=[...new Set([].concat(JSON.parse(g).o||[]).map(String))].filter(a=>OLAY.test(a)).slice(0,12);if(o.length)await db.batch(o.map(a=>art(db,gunTR(),a)));return c({tamam:o.length})}
  if(p=='/sayac'&&q.method=='GET'){const r=await db.prepare('SELECT gun,ad,n FROM sayac WHERE gun>=?1 ORDER BY gun DESC,ad').bind(gunTR(Date.now()-30*864e5)).all();return c({gun:gunTR(),butce:ANLA_BUTCE,s:r.results})}
  if(p=='/skor'&&q.method=='GET'){const g=gunCoz(u.searchParams.get('gun')),k=u.searchParams.get('kim')||'';if(!g)return c({hata:'gun'},400);return c(await liste(db,g,KIM.test(k)?k:''))}
  if(p=='/skor'&&q.method=='POST'){const t=await q.text();if(t.length>400)return c({hata:'boyut'},413);const j=JSON.parse(t),g=gunCoz(j.gun),puan=Math.round(+j.puan);if(!g||!KIM.test(j.kim||'')||!(puan>=0&&puan<=5000))return c({hata:'bicim'},400);
   const ulke=ULKELER.includes(j.ulke)?j.ulke:'',lakap=/^[\p{L}’' -]{2,30}$/u.test(j.lakap||'')?j.lakap:'';
   await db.prepare('INSERT INTO skor(gun,kim,puan,ulke,lakap,zaman)VALUES(?1,?2,?3,?4,?5,?6) ON CONFLICT(gun,kim) DO UPDATE SET puan=excluded.puan,ulke=excluded.ulke,lakap=excluded.lakap,zaman=excluded.zaman WHERE excluded.puan>skor.puan').bind(g,j.kim,puan,ulke,lakap,Date.now()).run();
   if(Math.random()<.03)await db.prepare('DELETE FROM skor WHERE gun<?1').bind(gunTR(Date.now()-10*864e5)).run();return c(await liste(db,g,j.kim))}
 }catch(e){return c({hata:'sayac'},500)}
 return c({hata:'yok'},404)}
