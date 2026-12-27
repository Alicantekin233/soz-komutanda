// Adıyla ya da numarasıyla çağrılan birlik emri kesin uygular: boğuşurken ayrılır, kaçarken döner, "dur" denince kıpırdamaz, bomba emrinde atar.
const fs=require('fs'),vm=require('vm');vm.runInThisContext(['sim','sozluk','emir','veri','tarih'].map(f=>fs.readFileSync(__dirname+'/../js/'+f+'.js','utf8')).join('\n')+';globalThis.X={dunya,step,uygula,coz,birlikBul,birlikBagla,TARIH,tarihOrdu,D}');
let kotu=0;const dene=(ad,ok)=>{if(!ok){kotu++;console.log('X',ad)}},kur=i=>{const L=X.TARIH[i],w=X.dunya(L,X.tarihOrdu(L),{},60);w.basla=true;return w},ver=(w,s)=>{const bl=w.u.filter(u=>!u.side),b=X.birlikBul(s,bl,[]),tem=new Set();for(const e of X.birlikBagla(X.coz(b.t,[]).emir,b,bl)){e.tem=tem;X.uygula(w,e,false)}},git=(w,s)=>{for(let i=0;i<s*10;i++)X.step(w,.1)},B=(w,ad)=>w.u.find(u=>u.badi==ad),yakin=(w,u)=>{const e=w.u.find(e=>e.side&&e.type=='piyade');e.x=u.x;e.y=u.y-5;e.o={k:'attack',id:u.id};return e};
{const w=kur(0),u=B(w,'Uzun Mızraklar'),v=B(w,'Dağ Taburu');yakin(w,u);git(w,2);dene('boğuşma başlamalı',u.mel);const y=u.y,vy=v.y;ver(w,'Uzun Mızraklar geri çekilsin');git(w,5);dene('adıyla çekilen birlik ayrılmalı',u.y>y+4);dene('öbür birlik kıpırdamamalı',Math.abs(v.y-vy)<6)}
{const w=kur(0),u=B(w,'Dağ Taburu');u.kac=true;u.mor=15;ver(w,'Dağ Taburu ileri');git(w,.2);dene('kaçan birlik adını duyunca dönmeli',!u.kac)}
{const w=kur(0),u=B(w,'Gümüş Kalkanlar');ver(w,'Gümüş Kalkanlar dursun');const e=yakin(w,u);e.y=u.y-12;e.o={k:'hold'};e.rol='x';const y=u.y;git(w,1.5);dene('dur denen birlik kıpırdamamalı',Math.abs(u.y-y)<1.5)}
{const w=kur(6),u=B(w,'Fas Alayı'),v=B(w,'Mangin Tümeni');u.y=46;v.y=46;const n=w.u.filter(e=>e.side).reduce((a,e)=>a+e.n,0);ver(w,'Fas Alayı bomba atsın');git(w,.5);dene('bomba atılmalı',u.bmb==4&&w.fx.some(f=>f.k=='bomba'&&f.id==u.id));git(w,3);dene('bomba can almalı',w.u.filter(e=>e.side).reduce((a,e)=>a+e.n,0)<n)}
// bütün orduyu düzenleyen emirler
{const O=(w,f=()=>1)=>w.u.filter(u=>!u.side&&u.n>0&&f(u));
 {const w=kur(0);ver(w,'dalga dalga saldırın');git(w,1);const a=O(w,u=>u.o.k=='attack').length;git(w,30);dene('dalga: birer birer',a>=1&&a<=2&&O(w,u=>u.o.k=='attack'||u.mel).length>a)}
 {const w=kur(0);ver(w,'ortayı yarın');git(w,1);const s=O(w,u=>u.o.k=='attack');dene('yar: aynı hedef, kama',s.length>1&&new Set(s.map(u=>u.o.id)).size==1&&s.every(u=>u.form=='kama'))}
 {const w=kur(0);ver(w,'sancağın etrafında toplanın');git(w,60);dene('sancak: toplandı',O(w,u=>X.D(u,w.kom)<45).length>=O(w).length*.6)}
 {const w=kur(0);ver(w,'okçular sırayla ateş etsin');git(w,.5);dene('nöbetleşe ateş',O(w,u=>u.type=='okcu').every(u=>u.atis=='nobet'))}
 {const w=kur(0);ver(w,'okçular baskı ateşi açsın');git(w,.5);dene('baskı',O(w,u=>u.type=='okcu').every(u=>u.atis=='baski'))}
 {const w=kur(0);ver(w,'piyadeler mızrak duvarı kursun');git(w,.5);dene('mızrak',O(w,u=>u.type=='piyade').every(u=>u.mizrak&&u.form=='sik'))}
 {const w=kur(0),u=O(w,u=>u.type=='okcu')[0],y=u.y;ver(w,'okçular geri çekilirken ateş etsin');git(w,4);dene('çekilirken ateş: geri gitti',u.y>y+3)}
 {const w=kur(0);ver(w,'omuz omuza ilerleyin');git(w,3);dene('omuz omuza: ilerledi',O(w,u=>u.o.k=='move').length>1)}
 {const w=kur(0);ver(w,'2. piyade yedekte beklesin');git(w,1);dene('yedek',O(w,u=>u.yedek).length==1)}
 {const w=kur(0);ver(w,'yorulanlar geri dinç olanlar öne');git(w,5);dene('değiş: hata yok',true)}}
console.log('itaat sınavı, sorun '+kotu);process.exit(kotu?1:0);
