// ek.js denemesi: node --experimental-sqlite sunucu/dene.mjs  (Cloudflare D1 yerine bellekte SQLite)
import{DatabaseSync}from'node:sqlite';import{readFileSync}from'node:fs';import{ek,butce,harca,ANLA_BUTCE}from'./ek.js';
const sq=new DatabaseSync(':memory:');sq.exec(readFileSync(new URL('./sema.sql',import.meta.url),'utf8'));
const hazir=(s,a=[])=>({bind:(...b)=>hazir(s,b),run:async()=>{sq.prepare(s).run(...a);return{}},all:async()=>({results:sq.prepare(s).all(...a)}),first:async k=>{const r=sq.prepare(s).get(...a);return r?k?r[k]:r:null}});
const DB={prepare:s=>hazir(s.replace(/\?(\d)/g,'?$1')),batch:async l=>{const o=[];for(const x of l)o.push(/^\s*SELECT/i.test(x.s)?await x.all():await x.run());return o}};
// batch için ifadeyi sakla
const _p=DB.prepare;DB.prepare=s=>{const sar=h=>Object.assign(h,{s,bind:(...b)=>sar(hazir(s,b))});return sar(_p(s))};
const env={DB},bek=[],ctx={waitUntil:p=>bek.push(p)},c=(d,s=200)=>({d,s});let sorun=0;
const iste=(yol,m='GET',g)=>ek(new Request('https://x'+yol,{method:m,body:g==null?undefined:typeof g=='string'?g:JSON.stringify(g)}),env,new URL('https://x'+yol),c);
const esit=(ad,a,b)=>{const ok=JSON.stringify(a)==JSON.stringify(b);if(!ok)sorun++;console.log(ok?'tamam ':'SORUN ',ad,ok?'':JSON.stringify(a)+' != '+JSON.stringify(b))};
const bugun=new Date(Date.now()+3*36e5).toISOString().slice(0,10),[y,m,d]=bugun.split('-').map(Number),gk=[y,m,d].join('-');
esit('sayaç: geçerli olaylar',(await iste('/say','POST',{o:['ac','yeni','s1_b','s12_z','ulke_turkiye','g7','<script>','s13_b','x'.repeat(40),'ac']})).d,{tamam:6});
await iste('/say','POST',{o:['ac','s1_b']});const sy=(await iste('/sayac')).d;esit('sayaç: toplam',sy.s.filter(r=>r.gun==bugun).map(r=>r.ad+r.n).join(),'ac2,g71,s12_z1,s1_b2,ulke_turkiye1,yeni1');
esit('sayaç: büyük gövde',(await iste('/say','POST','x'.repeat(700))).s,413);esit('sayaç: bozuk gövde',(await iste('/say','POST','{')).s,500);
const K=i=>'abcdefghijkl'+i;
esit('skor: ilk',(await iste('/skor','POST',{gun:gk,kim:K(1),puan:2000,ulke:'turkiye',lakap:'Sancaktar'})).d,{gun:bugun,toplam:1,sira:1,puan:2000,ilk:[{puan:2000,ulke:'turkiye',lakap:'Sancaktar',ben:1}]});
await iste('/skor','POST',{gun:gk,kim:K(2),puan:2600,ulke:'japonya',lakap:'Kurnaz Tilki'});await iste('/skor','POST',{gun:gk,kim:K(3),puan:900,ulke:'nazi',lakap:'<b>x</b>'});
let r=(await iste('/skor','POST',{gun:gk,kim:K(1),puan:1500,ulke:'turkiye',lakap:'Sancaktar'})).d;esit('skor: düşük puan eskisini ezmez',[r.sira,r.puan,r.toplam],[2,2000,3]);
r=(await iste('/skor','POST',{gun:gk,kim:K(1),puan:3000,ulke:'turkiye',lakap:'Sancaktar'})).d;esit('skor: yüksek puan geçer',[r.sira,r.puan,r.ilk.map(x=>x.puan)],[1,3000,[3000,2600,900]]);
esit('skor: geçersiz ülke ve lakap boşalır',r.ilk[2],{puan:900,ulke:'',lakap:''});esit('skor: başkasının işareti dönmez',JSON.stringify(r).includes('abcdefghijkl2'),false);
r=(await iste('/skor?gun='+gk+'&kim='+K(2))).d;esit('skor: okuma',[r.sira,r.toplam,r.ilk[1].ben],[2,3,1]);esit('skor: işaretsiz okuma',(await iste('/skor?gun='+gk)).d.sira,null);
esit('skor: eski gün',(await iste('/skor','POST',{gun:'2020-1-1',kim:K(1),puan:10})).s,400);esit('skor: puan sınırı',(await iste('/skor','POST',{gun:gk,kim:K(1),puan:99999})).s,400);esit('skor: işaret biçimi',(await iste('/skor','POST',{gun:gk,kim:'a b',puan:10})).s,400);
esit('yol yok',(await iste('/baska')).s,404);
esit('bütçe: başta açık',await butce(env),false);harca(env,ctx,'anla',ANLA_BUTCE-100);harca(env,ctx,'duy',2.6);await Promise.all(bek);esit('bütçe: sınırın altında',await butce(env),false);harca(env,ctx,'anla',150,0);await Promise.all(bek);esit('bütçe: doldu',await butce(env),true);
const u=new Date().toISOString().slice(0,10);esit('bütçe: kayıt',sq.prepare("SELECT ad,n FROM sayac WHERE gun=? AND ad IN('anla','n_anla','duy','n_duy') ORDER BY ad").all(u).map(x=>x.ad+x.n).join(),`anla1,duy1,n_anla${ANLA_BUTCE+50},n_duy3`);
console.log(sorun?sorun+' SORUN':'hepsi tamam');process.exit(sorun?1:0)
