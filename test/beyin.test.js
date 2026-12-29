// Söz beyni sınavı: eğitimde kullanılmayan halk ağzı sözler. En az %85 doğru anlaşılmalı.
const fs=require('fs'),vm=require('vm'),z=require('zlib'),D=__dirname+'/../js/';vm.runInThisContext(['sozluk','emir','beyin'].map(f=>fs.readFileSync(D+f+'.js','utf8')).join('\n')+';globalThis.X={coz,birlikBul,Beyin}');
const b=z.gunzipSync(fs.readFileSync(D+'../model/beyin.bin'));X.Beyin.kur(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));
let id=1;const bl=[['piyade',3],['okcu',2],['suvari',2],['topcu',1]].flatMap(([t,n])=>Array.from({length:n},(_,i)=>({id:id++,type:t,no:i+1,n:50,badi:''})));
const ES={kiskac:['kusat'],gizlen:['git','gizlen'],nisan:['don'],ateskes:['bekle'],cekil:['git']};let ok=0,n=0;const k=[];
for(const l of fs.readFileSync(__dirname+'/beyin.txt','utf8').trim().split('\n')){const[s,h]=l.split('|'),q=X.birlikBul(s,bl,[]),y=X.coz(q.t,[]),c=X.Beyin.sec(y,X.Beyin.anla(q.t,[]));n++;const A=c.tur&&c.tur!='emir'?[c.tur]:c.soru?['soru']:c.emir.map(e=>e.act),A2=[...A];
 if(h.split(' ')[0].split('+').every(x=>{const i=A2.findIndex(a=>a==x||(ES[x]||[]).includes(a));if(i<0)return false;A2.splice(i,1);return true}))ok++;else k.push(`${s} | ${h} => ${A} ${c.guven.toFixed(2)}`)}
console.log(`söz beyni ${ok}/${n} (%${Math.round(ok/n*100)})`);if(process.argv[2])console.log(k.join('\n'));if(ok/n<.85){console.log('sorun: söz beyni zayıf');process.exit(1)}
