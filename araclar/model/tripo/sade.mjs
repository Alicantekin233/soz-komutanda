// Baş ve atı sadeleştirir: doku dikişleri korunur, üçgen azalır. Çıktı src/tripo/<ad>.json içinde I alanına yazılır (özgün I0 olarak saklanır).
import{MeshoptSimplifier as S}from'meshoptimizer';import fs from'fs';await S.ready;S.useExperimentalFeatures=true;
for(const[ad,h]of[['bas',3300],['at',3600]]){const f='src/tripo/'+ad+'.json',o=JSON.parse(fs.readFileSync(f)),g=o.ag[0];g.I0??=g.I;const p=new Float32Array(g.P),n=p.length/3,a=new Float32Array(n*5);for(let i=0;i<n;i++){a.set(g.N.slice(i*3,i*3+3),i*5);a.set([g.U[i*2],g.U[i*2+1]],i*5+3)}
 // yüzün önü daha ayrıntılı kalsın diye arka kafa küçültülmüş ölçekle hesaplanır
 const q=p.slice();if(ad=='bas')for(let i=0;i<n;i++){const k=p[i*3]>.05?1.7:.8;q[i*3]*=k;q[i*3+1]*=k;q[i*3+2]*=k}
 const[ix,e]=S.simplifyWithAttributes(new Uint32Array(g.I0),ad=='bas'?p:q,3,a,5,[.25,.25,.25,1.2,1.2],null,h*3,1,[]);g.I=[...ix];fs.writeFileSync(f,JSON.stringify(o));console.log(ad,g.I0.length/3,'->',ix.length/3,e)}
