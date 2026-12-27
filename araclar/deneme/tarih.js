// Tarihî savaşların dengesi: node araclar/deneme/tarih.js 20
const fs=require('fs'),vm=require('vm');vm.runInThisContext(['sim','sozluk','emir','veri','tarih'].map(f=>fs.readFileSync(__dirname+'/../../js/'+f+'.js','utf8')).join('\n')+';globalThis.X={dunya,step,uygula,coz,canli,TARIH,tarihOrdu}');
const N=+process.argv[2]||20,tek=process.argv[3],H='herkes saldırsın',P=[
 [[0,'okçular ateş etsin'],[4,'piyadeler düşman yaklaşınca saldırsın'],[9,'süvariler sağdan arkaya dolansın']],
 [[0,'okçular ateş etsin'],[5,'piyadeler geri çekilsin'],[14,'süvariler sağdan arkaya dolansın'],[24,'piyadeler saldırsın']],
 [[0,'süvariler vur kaç yapsın. okçular ateş etsin'],[25,'süvariler sağdan arkaya dolansın'],[30,'piyadeler saldırsın']],
 [[0,'okçular kazık çaksın'],[3,'piyadeler okçuları korusun'],[14,'okçular ateş etsin']],
 [[0,'topçular ateş etsin. okçular ateş etsin'],[40,'piyadeler tepeye gitsin'],[60,'süvariler sağdan arkaya dolansın'],[62,'bomba atın'],[70,'piyadeler saldırsın']],
 [[0,'piyadeler yerinde beklesin. topçular saçma atsın. okçular ateş etsin'],[45,'bomba atın'],[70,'piyadeler saldırsın']],
 [[0,'topçular ateş etsin. piyadeler çömelerek ileri git. okçular çömelerek ileri git'],[30,'piyadeler çömelerek ileri git. okçular ateş etsin'],[52,'siperlere bomba atın'],[60,'siperlere bomba atın'],[66,'piyadeler saldırsın']]];
const PL=[0,1,2,3,4,5,6,0,4,1,2,0,1,0,1,1,1,4,0,3,0,6,1,1,1,0,4,4,3,4,3,4,6,6,4,3,2,0,0,0,1,4,3,6,3,0,1];
const SC=+process.env.SC||1;X.TARIH.forEach((L,l)=>{if(tek!=null&&l!=tek)return;for(const k in L.e)L.e[k]=Math.round(L.e[k]*SC);let r=L.ad.padEnd(12);for(const[k,pl]of Object.entries({hic:[],cephe:[[0,H]],plan:P[PL[l]]})){let g=0,t=0,ky=0;for(let i=0;i<N;i++){const o=X.tarihOrdu(L),w=X.dunya(L,o,{},60),em=pl.slice(),ver=s=>{const tem=new Set();X.coz(s).emir.forEach(e=>{e.tem=tem;X.uygula(w,e,false)})};w.basla=true;while(!w.bitti){while(em.length&&w.t>=em[0][0])ver(em.shift()[1]);X.step(w,.1)}g+=w.bitti=='zafer';t+=w.t;ky+=1-X.canli(w,0).reduce((a,u)=>a+u.n,0)/o.reduce((a,b)=>a+b.n,0)}r+=` ${k} %${Math.round(g/N*100)} (${Math.round(t/N)} sn, kayıp %${Math.round(ky/N*100)})`}console.log(r)});
