// Askerlerin sesli cevapları: ses/konus.bin (araclar/ses/konusma.py üretir), listesi js/konusma-veri.js.
// Kaydı olmayan emir cevabı yerine asker kısa bir onay haykırır (genel); kaydı olmayan başka söz yalnız yazıyla kalır. Düşman konuşması da yalnız yazıyla.
const Konusma=(()=>{let buf=null,yuk=null,kuy=[],simdi=null,no=0,acik=true;const son=[];
 const YOL='ses/konus.bin'+(typeof KONUS_S=='undefined'?'':'?s='+KONUS_S);
 // sayılı ya da uzun haberin sesli hali kısadır
 const KISA=[[/^(.+) göründü, (sağdan|soldan|karşıdan) geliyor, .*$/,'$1 $2 geliyor komutanım!'],[/^(.+) göründü, .*$/,'$1 göründü komutanım!'],[/^(\S+) dağılmak üzere\. .*$/,'$1 dağılmak üzere.'],[/^.+ çabuk parlar\. (.*)$/,'Düşman komutanı çabuk parlar. $1'],[/^.+ düştü! Düşman başsız kaldı!$/,'Düşman komutanı düştü! Düşman başsız kaldı!'],[/^.+ mevzisine bombayı bıraktım!$/,'Bombayı bıraktım!'],[/^\S+ \S+ birliğimiz yok komutanım\..*$/,'Öyle bir birliğimiz yok komutanım.'],[/^\S+ \S+ birliği dağıldı komutanım\..*$/,'O birlik dağıldı komutanım.'],[/^Az kaldı, \d+ .*$/,'Az kaldı komutanım.'],[/^Bu havada kimseyi seçemiyorum\. .*$/,'Bu havada kimseyi seçemiyorum.']];
 // yalnız davranış anlatan "(...)" sözler ve zaten haykırılanlar okunmaz
 function soylenis(t){t=String(t);const f=/^\(Fısıltıyla\)/.test(t);t=t.replace(/\([^)]*\)/g,' ').replace(/[“”"]/g,'').replace(/\s+/g,' ').trim();if(!/[a-zçğıöşü]/i.test(t)||/hücu{2,}|he{3,}/i.test(t))return null;
  for(const[r,y]of KISA)if(r.test(t)){t=t.replace(r,y);break}
  if(t==t.toLocaleUpperCase('tr'))t=t.toLocaleLowerCase('tr').replace(/^./,c=>c.toLocaleUpperCase('tr'));return{t,f:f?1:0,k:(f?'~':'')+t.toLocaleLowerCase('tr').replace(/[^a-zçğıöşüâîû0-9 ]/g,'').replace(/\s+/g,' ').trim()}}
 // önce kendi sesi, yoksa benzer ses (hiz: sesi hafif inceltir ya da kalınlaştırır)
 const YEDEK={Askerler:[['Demir',1],['Boran',1]],Demir:[['Boran',.95]],Boran:[['Demir',1.05]],Elif:[],'Kâzım Usta':[['Yaver Can',.93],['Demir',.93]],'Yaver Can':[],'Çağrı':[['Boran',1.05],['Demir',1.06]],'Gözcü':[['Boran',1],['Yaver Can',1]],'Pilot Sare':[]};
 const ONAY_=['emredersin komutanım','anlaşıldı'];
 function bul(ad,k,genel){const V=typeof KONUS=='undefined'?{}:KONUS,S=[[ad,1],...(YEDEK[ad]||[])];for(const q of genel?[k,...(Math.random()<.7?ONAY_:ONAY_.slice().reverse())]:[k])for(const[a,h]of S)if(V[a]?.[q])return[V[a][q],h,q];return null}
 function yukle(){if(buf||yuk)return yuk;return yuk=(window.INDIR?INDIR(YOL,'ses').then(b=>b.arrayBuffer()):fetch(YOL).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()})).then(b=>{buf=b}).catch(()=>{}).finally(()=>{yuk=null})}
 function bitti(n){if(n!=no)return;if(simdi)simdi.t1=performance.now();simdi=null;Muzik.konusuyor(false);typeof SesTonu!='undefined'&&SesTonu.pay(1);sirala()}
 async function sirala(){if(simdi)return;let z;while((z=kuy.shift())&&performance.now()-z.an>4500);if(!z)return;const n=++no;simdi={k:z.y[2],t0:performance.now(),t1:Infinity};son.push(simdi);if(son.length>16)son.shift();
  const y=z.y[0];SesTonu.pay(2);
  try{if(buf){const c=Muzik.baglam,b=await new Promise((k,h)=>c.decodeAudioData(buf.slice(y[0],y[0]+y[1]),k,h));if(n!=no)return;const q=c.createBufferSource(),g=c.createGain();q.buffer=b;q.playbackRate.value=z.hiz*z.y[1];q.connect(g);g.connect(Muzik.cikis);Muzik.konusuyor(true);simdi.dur=()=>{g.gain.setTargetAtTime(0,c.currentTime,.03);q.stop(c.currentTime+.15)};q.onended=()=>bitti(n);q.start();return}}catch(e){}
  bitti(n)}
 return{genel:false,var(ad,t){const s=soylenis(t);return!!s&&!!bul(ad,s.k)},yukle,get tampon(){return buf},get acik(){return acik},set acik(v){acik=v;if(!v)this.sus()},
  // ad: konuşanın adı, no_: birlik (aynı subayın birlikleri hafif farklı duyulur)
  soyle(ad,t,no_=0){if(!acik||!Muzik.acik||Muzik.baglam?.state!='running')return;const s=soylenis(t);if(!s)return;const y=bul(ad,s.k,this.genel);if(!y)return;if(kuy.length>1)kuy.shift();kuy.push({y,an:performance.now(),hiz:1+((no_%3)-1)*.035});sirala()},
  // meydandaki askerin sözü de yankı sayılabilsin (tek kelimelik emir asla yutulmaz)
  duyuldu(soz,k){k.k=soz.toLocaleLowerCase('tr');k.m=1;son.push(k);if(son.length>16)son.shift()},
  sus(){kuy=[];if(!simdi)return;const d=simdi.dur;const n=no;simdi.dur=null;try{d?.()}catch(e){}bitti(n);no++},
  // hoparlörden mikrofona kaçan asker sözü: o sırada söylenene çok benziyorsa emir sayılmaz
  yanki(m,t0,t1){const h=s=>s.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü ]/g,'').split(/\s+/).filter(Boolean),a=h(m);return a.length>0&&son.some(s=>t0<s.t1+350&&t1>s.t0&&(!s.m||a.length>1)&&(b=>a.filter(x=>b.includes(x)).length/a.length>=.7)(h(s.k)))}}})();
