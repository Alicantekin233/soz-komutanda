// Birlik tanıma: numarayla, adla ya da "ile" anılan birlik yalnız kendi emrini alır.
const fs=require('fs'),vm=require('vm');vm.runInThisContext(fs.readFileSync(__dirname+'/../js/emir.js','utf8')+';globalThis.X={coz,birlikBul,birlikBagla,kameraSoz}');
let id=1;const AD=['Boz Kurtlar','Demir Duvar','Kara Kartallar','Sarı Yeleler','Taş Ustaları','Kızıl Pençe','Gece Kuşları','Yedi Bıçak'],bl=[['piyade',3],['okcu',2],['suvari',2],['topcu',1]].flatMap(([t,n])=>Array.from({length:n},(_,i)=>({id:id++,type:t,no:i+1,n:50,badi:AD[id-2]})));
const kis=i=>{const u=bl.find(u=>u.id==i);return u.no+u.type.slice(0,2)};
const B=`1. okçu sağa git|1ok git sag
1 okçu sağa gitsin|1ok git sag
Birinci okçu birliği ileri|1ok git ileri
okçu iki ateş et|2ok ates
10 süvari 2. okçu birliğiyle hareket et|suvari*10 eslik >2ok
10 sübari 2. Okçu birliğiyle hareket et|suvari*10 eslik >2ok
10 süvari 2. okçu birliğiyle sağa gitsin|2ok git sag;suvari*10 eslik >2ok
1 süvari koşarak saldır|1su saldir
1. ve 2. süvari saldırsın|1su,2su saldir
1. süvari sağdan 2. süvari soldan saldırsın|1su saldir sag;2su saldir sol
1. okçu 2. piyadenin arkasına geçsin|1ok git >2pi
3. piyade 1. topçuyu korusun|3pi koru >1to
2. okçuya söyle geri çekilsin|2ok cekil geri
5 atlı sağa gitsin|suvari*5 git sag
1. süvari hariç herkes saldırsın|1pi,2pi,3pi,1ok,2ok,2su,1to saldir
1. okçu sağa gitsin 2. okçu burada kalsın|1ok git sag;2ok bekle
Boz Kurtlar sağa git|1pi git sag
hilal şeklini al|hepsi dizhilal
1. piyade hilal şeklini alsın|1pi dizhilal
Birinci okçu, ikinci okçu, ateş!|1ok,2ok ates
2. süvari 1. süvarinin peşinden gitsin|2su eslik >1su
2. süvari kaçanları kovalasın|2su kovala
işaretimle 2. süvari saldırsın|2su saldir
köprüyü geçin|hepsi git karsi
süvariler geçsin sağa|suvari git sag
4. okçu ileri|YOK
boş kurtlar geri çekilsin|1pi cekil geri
Kartallar ileri|3pi git ileri
Demir Duvar bomba atsın|2pi bomba
Boz Kurtlar el bombası atın|1pi bomba
Kızıl pençeler saldırın|1su saldir
2. piyade süvarilere bomba at|2pi bomba`.split('\n');
let k=0;for(const l of B){const[s,b]=l.split('|'),bb=X.birlikBul(s,bl,[]),c=bb.hata&&!bb.ozne.length?'YOK':X.birlikBagla(X.coz(bb.t,[]).emir,bb,bl).map(e=>(e.ids?e.ids.map(kis).join():(e.u||[]).join())+(e.adet?'*'+e.adet:'')+' '+e.act+(e.yer?.trim()?' '+e.yer.trim():'')+(e.dostId?' >'+kis(e.dostId):'')).join(';');if(c!=b){k++;console.log('X',s,'\n  beklenen:',b,'\n  çıkan   :',c)}}
for(const[s,ids]of[['askerlerin yüzünü göster',''],['1. okçunun yüzünü göster','1ok']]){const c=X.kameraSoz(s,bl,[]),y=(c?.ids||[]).map(kis).join();if(c?.tip!='yuz'||y!=ids){k++;console.log('KAMERA',s,JSON.stringify(c))}}
console.log(B.length+' birlik emri, sorun '+k);process.exit(k?1:0);
