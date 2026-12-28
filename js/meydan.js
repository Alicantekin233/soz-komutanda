// Meydandaki askerlerin kendi aralarındaki sözleri: canı yanan bağırır, yanındaki yardım çağırır, yürürken laf atılır.
// Kayıtlar ses/meydan.bin (araclar/ses/meydan.py üretir), listesi js/meydan-veri.js. Yazıya dökülmez, birliğin olduğu yerden duyulur.
// Kurallar: komutan konuşunca hemen susar, subay cevabının altında kalır, aynı söz kolay tekrarlanmaz, düşmanın sözü duyulmaz.
const Meydan=(()=>{let buf=null,yuk=null,cok=2,argo=true,calan=[],son={},sonT=-9,sira={},sus_=false,zaferK=0;const rnd=Math.random,simdi=()=>performance.now()/1000;
 // subayların uygun kayıtları da meydanda duyulur (ses/konus.bin)
 const EK={kork:[['Demir','dayanamıyoruz dağılıyoruz'],['Elif','üstümüze geldiler kaçıyoruz'],['Boran','atlar durmuyor çekiliyoruz']],kavga:[['Demir','oradan geçemezler'],['Demir','göğüs göğüse']],kovala:[['Boran','arkalarındayız bozuluyorlar']],'kovala!':[['Boran','kaçıyor şerefsizler kaçıyor']],yuru:[['Demir','seninleyiz komutanım']],zafer:[['Demir','yaşa komutanım öl de ölelim']]};
 let liste=null;const V=()=>{if(liste)return liste;liste={};const M=typeof MEYDAN=='undefined'?{}:MEYDAN,Q=typeof KONUS=='undefined'?{}:KONUS;for(const k in M)liste[k]=M[k].slice();for(const k in EK)for(const[a,t]of EK[k]){const z=Q[a]?.[t];if(z)(liste[k]=liste[k]||[]).push([a,t,z[0],z[1],1])}return liste},YOL='ses/meydan.bin'+(typeof MEYDAN_S=='undefined'?'':'?s='+MEYDAN_S);
 // türler: [ses gücü, aynı türden iki söz arası en az saniye]
 const TUR={aci:[1.05,1.1],son:[.95,7],yardim:[1,5],kavga:[1,2.2],vurdu:[.95,4.5],ok:[1,4],patlama:[1.05,4],yuru:[.9,6],bekle:[.8,8],kork:[1.05,3],kovala:[1,3.5],zafer:[1.05,.6],yagmur:[.9,30],kar:[.9,30],gece:[.75,20],emir:[.9,16]};
 // ölmek üzere olan ve fısıldayan yalnız yakından duyulur
 const YAKIN={son:42,gece:50,bekle:60};
 function yukle(){if(buf||yuk||typeof MEYDAN=='undefined'||!Object.keys(MEYDAN).length)return yuk;return yuk=(window.INDIR?INDIR(YOL,'ses').then(b=>b.arrayBuffer()):fetch(YOL).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()})).then(b=>{buf=b}).catch(()=>{}).finally(()=>{yuk=null})}
 // en uzun süredir söylenmeyenlerden biri
 function sec_(tur,kadin){const l=[...(V()[tur]||[]),...(argo?V()[tur+'!']||[]:[])].filter(z=>(z[4]?Konusma.tampon:buf)&&(!kadin||z[0]=='kadin'||rnd()<.5));if(!l.length)return null;const t=simdi(),u=l.filter(z=>!calan.some(c=>c.ses==z[0])).sort((a,b)=>(son[a[1]]||0)-(son[b[1]]||0));const z=u[rnd()*Math.ceil(u.length*.45)|0];return z&&t-(son[z[1]]??-99)>25?z:null}
 // y: {d uzaklık, p sağ-sol}
 function soyle(tur,y,{gec=0,kadin=false}={}){if(!cok||sus_||!Muzik.acik||Muzik.baglam?.state!='running')return false;const T=TUR[tur],t=simdi(),ara=cok>1?1:2.2;
  if(!T||t-(sira[tur]??-99)<T[1]*ara||t-sonT<.38*ara||calan.length>=(cok>1?3:1)||Muzik.konusuyor_&&calan.length)return false;if(y&&YAKIN[tur]&&y.d>YAKIN[tur])return false;
  const z=sec_(tur,kadin);if(!z)return false;sira[tur]=sonT=t+gec;son[z[1]]=t;const k={ses:z[0],soz:z[1],t0:performance.now()+gec*1000,t1:Infinity};calan.push(k);
  Muzik.coz((z[4]?Konusma.tampon:buf).slice(z[2],z[2]+z[3])).then(b=>{if(k.bit||sus_)return bitti(k);const d=y?.d??45,n=Muzik.sozCal(b,{g:T[0]*Math.max(.45,1.5/(1+(d/52)**1.4)),pan:(y?.p??rnd()-.5)*.8,lp:Math.max(3900,11000-d*70),hiz:.95+rnd()*.1,t:gec,uzak:Math.min(1,d/90)});if(!n)return bitti(k);k.n=n;n.q.onended=()=>bitti(k);Konusma.duyuldu(k.soz,k)}).catch(()=>bitti(k));return true}
 function bitti(k){k.bit=true;k.t1=performance.now();calan=calan.filter(c=>c!=k)}
 function sus(){for(const k of calan.slice()){try{k.n?.kapat()}catch(e){}bitti(k)}}
 let tk=0,sonraki=2;
 return{yukle,soyle,sus,
  get cok(){return cok},ayar(c,a){cok=c;argo=a;if(!c)sus()},
  // komutan konuşurken kimse ağzını açmaz
  dinle(v){sus_=v;if(v)sus()},
  basla(){sira={};zaferK=0;sonraki=2;tk=0},
  // sahnedeki olay: k ses adı, y yeri (y.s: 0 bizim asker, 1 düşman)
  duy(k,y){if(!y)return;const r=rnd();
   if(k=='dusus'){if(y.s===0){if(r<.5)soyle('aci',y,{kadin:y.k});else if(r<.66)soyle('son',y,{gec:.9,kadin:y.k});if(rnd()<.22)soyle('yardim',y,{gec:1.6})}else if(y.s===1&&r<.16)soyle('vurdu',y,{gec:.5})}
   else if(k=='patla'){if(r<.55)soyle('patlama',y,{gec:.7})}
   else if(k=='okin'){if(r<.12)soyle('ok',y);else if(r<.2)soyle('aci',y)}},
  // savaş sürerken saniyede birkaç kez: ortalığın haline göre laf atılır
  tik(w,yer,dt){tk+=dt;if(tk<sonraki)return;tk=0;const B=w.u.filter(u=>!u.side&&u.n>0);if(!B.length)return;const s=a=>a[rnd()*a.length|0],mel=B.filter(u=>u.mel),kac=B.filter(u=>u.kac),yur=B.filter(u=>u.yuru&&!u.kac),dk=w.u.some(u=>u.side&&u.n>0&&u.kac),gizli=w.L.plan=='uyku'&&!w.alarm;let tur,u;
   if(gizli){sonraki=9+rnd()*8;u=s(B);tur=rnd()<.6?'gece':'bekle';if(rnd()<.5)return}
   else if(kac.length&&rnd()<.6){sonraki=1.6+rnd()*2;u=s(kac);tur='kork'}
   else if(mel.length){sonraki=(1.1+rnd()*1.7)/Math.min(1.6,.8+mel.length*.2);u=s(mel);const r=rnd();tur=r<.5?'kavga':r<.7?'aci':r<.84?'yardim':'vurdu'}
   else if(dk){sonraki=2.2+rnd()*2.4;u=s(B);tur='kovala'}
   else{const h={yagmur:'yagmur',kar:'kar',gece:'gece'}[w.hava];u=s(yur.length?yur:B);sonraki=yur.length?4.5+rnd()*4.5:7+rnd()*6;tur=h&&rnd()<.3?h:yur.length?'yuru':'bekle'}
   if(!soyle(tur,yer(u),{kadin:u.type=='okcu'}))sonraki=Math.min(sonraki,1.2)},
  emir(y){if(rnd()<.3)soyle('emir',y,{gec:1.9})},
  zafer(yer){const n=cok>1?6:3;for(let i=0;i<n;i++)setTimeout(()=>soyle('zafer',yer()),900+i*900)}}})();
