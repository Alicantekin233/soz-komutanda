// Taktikleri savaş savaş kıyaslar: node araclar/deneme/taktik.js 10 0,1,2 cephe gizli (sayı: tekrar, '-': bütün savaşlar). Çıkan: kazanma yüzdesi (süre)
const fs=require('fs'),vm=require('vm'),J=__dirname+'/../../js/';vm.runInThisContext(['sim','emir','veri'].map(f=>fs.readFileSync(J+f+'.js','utf8')).join('\n')+';globalThis.X={dunya,step,uygula,coz,LV,guc,canli}');
const ORD=[[3,2,2,1],[3,2,2,1],[4,2,2,1],[4,2,2,1],[4,3,2,1],[4,3,2,1],[5,3,2,1],[5,3,2,1],[5,3,3,1],[5,3,3,1],[5,4,3,1],[6,4,3,1]];
const ordu=l=>ORD[l].flatMap((k,i)=>i==3&&X.LV[l].topsuz?[]:Array.from({length:k},(_,q)=>({id:i*10+q,tip:['piyade','okcu','suvari','topcu'][i],n:[95,90,72,20][i],tal:1+l*.025,ad:'x'})));
const P={hic:[],cephe:[[0,'herkes saldırsın']],
klasik:[[0,'okçular ateş etsin. topçular ateş etsin. piyadeler düşman yaklaşınca saldırsın. süvariler 12 saniye sonra sağdan düşmanın arkasına dolansın']],
kademe:[[0,'topçular ileri gitsin. okçular 30 saniye sonra ileri gitsin. piyadeler 60 saniye sonra saldırsın. süvariler 70 saniye sonra soldan düşmanın arkasına dolansın'],[20,'uçak bomba bıraksın']],
kiskirt:[[0,'piyadeler kazık çakın. okçular ateş etsin'],[3,'düşmana meydan okuyun'],[13,'düşmanla alay edin'],[23,'düşmanı kışkırtın'],[33,'düşmana meydan okuyun'],[43,'düşmana meydan okuyun'],[50,'süvariler çarpışma başlayınca sağdan arkaya dolansın'],[53,'düşmana meydan okuyun'],[80,'piyadeler saldırsın']],
alaysiz:[[0,'piyadeler kazık çakın. okçular ateş etsin'],[50,'süvariler çarpışma başlayınca sağdan arkaya dolansın'],[80,'piyadeler saldırsın']],
yalnizalay:[[3,'düşmana meydan okuyun'],[13,'düşmanla alay edin'],[23,'düşmanı kışkırtın'],[33,'düşmana meydan okuyun'],[43,'düşmana meydan okuyun'],[53,'düşmana meydan okuyun']],
gizli:[[0,'herkes sessizce ileri git. meşaleleri söndürün'],[0.5,'herkes çömelerek sessizce ileri git'],[24,'piyadeler sessizce çömelerek ileri git. süvariler sessizce ileri git. okçular çömelerek ileri git'],[44,'herkes saldırsın'],[60,'herkes saldırsın']],
pusu:[[0,'süvariler ormana saklansın. piyadeler yerinde dursun. okçular ateş etsin'],[70,'süvariler arkadan saldırsın. piyadeler saldırsın']],
tepe:[[0,'piyadeler siper kazın. okçular tepeye çıksın. süvariler piyadeleri korusun'],[20,'okçular ateş etsin'],[60,'hücum marşı çalın']],
tepevur:[[0,'piyadeler siper kazın. okçular tepeye çıksın. süvariler piyadeleri korusun'],[20,'okçular ateş etsin'],[70,'süvariler sağdan arkaya dolansın'],[90,'piyadeler saldırsın']],
surun:[[0,'topçular ateş etsin. uçak bomba bıraksın'],[8,'piyadeler çömelerek ileri git. okçular çömelerek ileri git'],[35,'piyadeler çömelerek ileri git. okçular ateş etsin'],[62,'piyadeler saldırsın. süvariler soldan arkaya dolansın']]};
const [N,LS,...A]=process.argv.slice(2);const ls=LS=='-'?X.LV.map((_,i)=>i):LS.split(',').map(Number),ks=A.length?A:Object.keys(P);
for(const l of ls){let r=(l+' '+X.LV[l].plan).padEnd(11);for(const k of ks){let g=0,t=0,ka=0;for(let i=0;i<N;i++){const o=ordu(l),w=X.dunya(X.LV[l],o,{},58);const ver=(s,p)=>{const tem=new Set();let son=[];X.coz(s).emir.forEach(e=>{e.tem=tem;const z=X.uygula(w,e,p);if(z.ids?.length)son=z.ids})};
const em=P[k].slice();while(em.length&&em[0][0]==0)ver(em.shift()[1],true);w.basla=true;while(!w.bitti){while(em.length&&w.t>=em[0][0])ver(em.shift()[1],false);X.step(w,.1);w.ev.length=0}g+=w.bitti=='zafer';t+=w.t;ka+=X.guc(w,0)/w.guc0[0];if(process.env.D)console.log(w.bitti,w.t|0,'biz',(X.guc(w,0)/w.guc0[0]).toFixed(2),'onlar',(X.guc(w,1)/w.guc0[1]).toFixed(2),w.u.filter(u=>u.n>0).map(u=>`${u.side?'D':'B'}${u.type[0]}${u.n|0}@${u.x|0},${u.y|0}${u.o.k[0]}${u.kac?'!':''}`).join(' '))}
r+=` ${k} ${String(Math.round(g/N*100)).padStart(3)}(${Math.round(t/N)})`}console.log(r)}
