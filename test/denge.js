const fs=require('fs'),vm=require('vm');vm.runInThisContext(['sim','emir','veri'].map(f=>fs.readFileSync(__dirname+'/../js/'+f+'.js','utf8')).join('\n')+';globalThis.X={dunya,step,uygula,coz,LV,guc,canli,genel,gununSavasi,GUN_ORDU,HATA}');
const N=+process.argv[2]||30,tek=process.argv[3];
// her savaşta oynanabilecek dolu ordu: [piyade, okçu, süvari, topçu] birlik sayısı
const ORD=[[3,2,2,1],[3,2,2,1],[4,2,2,1],[4,2,2,1],[4,3,2,1],[4,3,2,1],[5,3,2,1],[5,3,2,1],[5,3,3,1],[5,3,3,1],[5,4,3,1],[6,4,3,1]],TAL=l=>1+l*.025;
const ordu=l=>ORD[l].flatMap((k,i)=>Array.from({length:k},(_,q)=>({id:i*10+q,tip:['piyade','okcu','suvari','topcu'][i],n:[95,90,72,20][i],tal:TAL(l),ad:'x'})));
const P={hic:[],cephe:[[0,'herkes saldırsın']],
 klasik:[[0,'okçular ateş etsin. topçular ateş etsin. piyadeler düşman yaklaşınca saldırsın. süvariler 12 saniye sonra sağdan düşmanın arkasına dolansın']],
 kademe:[[0,'topçular ileri gitsin. okçular 30 saniye sonra ileri gitsin. piyadeler 60 saniye sonra saldırsın. süvariler 70 saniye sonra soldan düşmanın arkasına dolansın'],[20,'uçak bomba bıraksın']],
 kiskirt:[[0,'piyadeler kazık çakın. okçular ateş etsin'],[3,'düşmana meydan okuyun'],[13,'düşmanla alay edin'],[23,'düşmanı kışkırtın'],[33,'düşmana meydan okuyun'],[43,'düşmana meydan okuyun'],[50,'süvariler çarpışma başlayınca sağdan arkaya dolansın'],[53,'düşmana meydan okuyun'],[80,'piyadeler saldırsın']],
 gizli:[[0,'herkes sessizce ileri git. meşaleleri söndürün'],[0.5,'herkes çömelerek sessizce ileri git'],[24,'piyadeler sessizce çömelerek ileri git. süvariler sessizce ileri git. okçular çömelerek ileri git'],[44,'herkes saldırsın'],[60,'herkes saldırsın']],
 ates:[[0,'okçular ateşli ok atsın. topçular ateş etsin'],[1,'piyadeler düşman yaklaşınca saldırsın'],[12,'hücum marşı çalın'],[25,'süvariler okçulara saldırsın. bağırın']],
 surun:[[0,'topçular ateş etsin. uçak bomba bıraksın'],[8,'piyadeler çömelerek ileri git. okçular çömelerek ileri git'],[35,'piyadeler çömelerek ileri git. okçular ateş etsin'],[62,'piyadeler saldırsın. süvariler soldan arkaya dolansın']],
 tepe:[[0,'piyadeler siper kazın. okçular tepeye çıksın. süvariler piyadeleri korusun'],[20,'okçular ateş etsin'],[60,'hücum marşı çalın']]};
const SC=+process.env.SC||1;for(const L of X.LV)for(const k of['piyade','okcu','suvari'])L.e[k]=Math.round(L.e[k]*SC);
const t0=Date.now();
for(let l=0;l<X.LV.length;l++){if(tek!=null&&l!=tek)continue;let r=(l+' '+X.LV[l].ad+': ').padEnd(26);for(const k in P){let g=0,t=0,kl=0;for(let i=0;i<N;i++){const o=ordu(l),w=X.dunya(X.LV[l],o,{},58);const ver=(s,p)=>{const tem=new Set();let son=[];X.coz(s).emir.forEach(e=>{e.tem=tem;if(e.diger){const a=son;delete e.part;e.ids=X.canli(w,0).filter(u=>!a.includes(u.id)&&u.type=='suvari').map(u=>u.id)}const z=X.uygula(w,e,p);if(z.ids?.length)son=z.ids})};
  const em=P[k].slice();while(em.length&&em[0][0]==0)ver(em.shift()[1],true);w.basla=true;while(!w.bitti){while(em.length&&w.t>=em[0][0])ver(em.shift()[1],false);X.step(w,.1)}g+=w.bitti=='zafer';t+=w.t;kl+=X.canli(w,0).reduce((a,u)=>a+u.n,0)/o.reduce((a,b)=>a+b.n,0)}r+=`${k} ${Math.round(g/N*100)}(${Math.round(t/N)}s) `}console.log(r)}
console.log((Date.now()-t0)/1000,'sn')
