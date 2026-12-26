// Askerlerin sesli cevapları. Hazır replikler ses/konus.bin içinde (araclar/ses/konusma.py üretir), listesi js/konusma-veri.js.
// Kaydı olmayan söz (rapor, yapay zekâ cevabı) telefonun kendi Türkçe sesiyle okunur. Düşman konuşması yalnız yazıyla kalır.
const Konusma=(()=>{let buf=null,yuk=null,kuy=[],simdi=null,no=0,acik=true;const son=[];
 const YOL='ses/konus.bin'+(typeof document=='undefined'?'':new URL(document.currentScript.src).search);
 // sayılı ya da uzun haberin sesli hali kısadır
 const KISA=[[/^(.+) göründü, .*$/,'$1 göründü komutanım!'],[/^(\S+) dağılmak üzere\. .*$/,'$1 dağılmak üzere.'],[/^.+ çabuk parlar\. (.*)$/,'Düşman komutanı çabuk parlar. $1'],[/^.+ düştü! Düşman başsız kaldı!$/,'Düşman komutanı düştü! Düşman başsız kaldı!'],[/^.+ mevzisine bombayı bıraktım!$/,'Bombayı bıraktım!'],[/^\S+ \S+ birliğimiz yok komutanım\..*$/,'Öyle bir birliğimiz yok komutanım.'],[/^\S+ \S+ birliği dağıldı komutanım\..*$/,'O birlik dağıldı komutanım.'],[/^Az kaldı, \d+ .*$/,'Az kaldı komutanım.'],[/^Bu havada kimseyi seçemiyorum\. .*$/,'Bu havada kimseyi seçemiyorum.']];
 // yalnız davranış anlatan "(...)" sözler ve zaten haykırılanlar okunmaz
 function soylenis(t){t=String(t);const f=/^\(Fısıltıyla\)/.test(t);t=t.replace(/\([^)]*\)/g,' ').replace(/[“”"]/g,'').replace(/\s+/g,' ').trim();if(!/[a-zçğıöşü]/i.test(t)||/hücu{2,}|he{3,}/i.test(t))return null;
  for(const[r,y]of KISA)if(r.test(t)){t=t.replace(r,y);break}
  if(t==t.toLocaleUpperCase('tr'))t=t.toLocaleLowerCase('tr').replace(/^./,c=>c.toLocaleUpperCase('tr'));return{t,f:f?1:0,k:(f?'~':'')+t.toLocaleLowerCase('tr').replace(/[^a-zçğıöşüâîû0-9 ]/g,'').replace(/\s+/g,' ').trim()}}
 const bul=(ad,k)=>{const V=typeof KONUS=='undefined'?{}:KONUS;return V[ad]?.[k]||Object.values(V).find(z=>z[k])?.[k]};
 function yukle(){if(buf||yuk)return yuk;return yuk=fetch(YOL).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{buf=b}).catch(()=>{}).finally(()=>{yuk=null})}
 const tts=()=>typeof speechSynthesis=='undefined'?null:speechSynthesis.getVoices().find(v=>/^tr/i.test(v.lang));
 const TON={Elif:1.35,'Pilot Sare':1.35,'Çağrı':1.25,'Kâzım Usta':.7,Demir:.8};
 function bitti(n){if(n!=no)return;if(simdi)simdi.t1=performance.now();simdi=null;Muzik.konusuyor(false);typeof SesTonu!='undefined'&&SesTonu.pay(1);sirala()}
 async function sirala(){if(simdi)return;let z;while((z=kuy.shift())&&performance.now()-z.an>4500);if(!z)return;const n=++no;simdi={k:z.s.k.replace('~',''),t0:performance.now(),t1:Infinity};son.push(simdi);if(son.length>6)son.shift();
  const y=buf&&bul(z.ad,z.s.k);SesTonu.pay(2);
  try{if(y){const c=Muzik.baglam,b=await new Promise((k,h)=>c.decodeAudioData(buf.slice(y[0],y[0]+y[1]),k,h));if(n!=no)return;const q=c.createBufferSource(),g=c.createGain();q.buffer=b;q.playbackRate.value=z.hiz;q.connect(g);g.connect(Muzik.cikis);Muzik.konusuyor(true);simdi.dur=()=>{g.gain.setTargetAtTime(0,c.currentTime,.03);q.stop(c.currentTime+.15)};q.onended=()=>bitti(n);q.start();return}
   const v=tts();if(v){const u=new SpeechSynthesisUtterance(z.s.t);u.voice=v;u.lang='tr-TR';u.rate=1.12;u.pitch=TON[z.ad]||1;u.onend=u.onerror=()=>bitti(n);Muzik.konusuyor(true);simdi.dur=()=>speechSynthesis.cancel();speechSynthesis.speak(u);setTimeout(()=>bitti(n),2500+z.s.t.length*110);return}}catch(e){}
  bitti(n)}
 return{soylenis,yukle,get acik(){return acik},set acik(v){acik=v;if(!v)this.sus()},
  // ad: konuşanın adı, no_: birlik (aynı subayın birlikleri hafif farklı duyulur)
  soyle(ad,t,no_=0){if(!acik||!Muzik.acik||Muzik.baglam?.state!='running')return;const s=soylenis(t);if(!s)return;if(kuy.length>1)kuy.shift();kuy.push({ad,s,an:performance.now(),hiz:1+((no_%3)-1)*.035});sirala()},
  sus(){kuy=[];if(!simdi)return;const d=simdi.dur;const n=no;simdi.dur=null;try{d?.()}catch(e){}bitti(n);no++},
  // hoparlörden mikrofona kaçan asker sözü: o sırada söylenene çok benziyorsa emir sayılmaz
  yanki(m,t0,t1){const h=s=>s.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü ]/g,'').split(/\s+/).filter(Boolean),a=h(m);return a.length>0&&son.some(s=>t0<s.t1+350&&t1>s.t0&&(b=>a.filter(x=>b.includes(x)).length/a.length>=.7)(h(s.k)))}}})();
