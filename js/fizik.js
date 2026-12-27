// Fizik: Verlet kumaş (bayrak), katı cisim (enkaz, gülle, savrulan kalkan) ve kuş sürüsü (boids).
// Yalnız görüntüdür, savaşın hesabına dokunmaz.
import * as THREE from '../lib/three.module.min.js';
const MOB=/Android|iPhone|iPad/.test(navigator.userAgent),R=()=>Math.random();
// ---- rüzgâr: bayrak, çimen ve yaprak aynı yöne yatar
export const RUZ={x:1,z:.25,g:1,t:0};
export function ruzgar(dt){RUZ.t+=dt;const t=RUZ.t,a=.25+Math.sin(t*.11)*.35;RUZ.g=.8+.35*Math.sin(t*.43)+.22*Math.sin(t*1.27+1);RUZ.x=Math.cos(a);RUZ.z=Math.sin(a)}
// ---- Verlet kumaş
const NX=MOB?8:11,NY=MOB?5:7,NN=NX*NY;
export class Bayraklar{
 constructor(sc,kap=MOB?28:44){this.kap=kap;this.l=new Map();this.m=[0,1].map(d=>{const g=new THREE.BufferGeometry(),n=kap*NN,ix=[],uv=new Float32Array(n*2);
   for(let k=0;k<kap;k++)for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const o=k*NN+j*NX+i;uv[o*2]=i/(NX-1);uv[o*2+1]=.0625+(1-j/(NY-1))*.9375;if(i<NX-1&&j<NY-1)ix.push(o,o+NX,o+1,o+1,o+NX,o+NX+1)}
   for(const[a,s]of[['position',3],['normal',3],['color',3]])g.setAttribute(a,new THREE.BufferAttribute(new Float32Array(n*s),s).setUsage(THREE.DynamicDrawUsage));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(ix);
   const mt=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.86,metalness:0,vertexColors:!d});
   // dokuma izi, kir ve arkadan vuran güneş
   mt.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vK;').replace('#include <begin_vertex>','#include <begin_vertex>\nvK=uv;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vK;').replace('#include <color_fragment>','#include <color_fragment>\n{vec2 w=vK*vec2(260.,170.);float ip=.93+.07*sin(w.x)*sin(w.y),kr=sin(vK.x*9.+vK.y*5.)*sin(vK.y*13.-vK.x*3.)*.5+.5;diffuseColor.rgb*=ip*(.84+.16*kr)*(1.-.22*smoothstep(.86,1.,vK.x));}').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS > 0\nreflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*max(0.,-dot(normal,directionalLights[0].direction))*.13;\n#endif')};
   mt.customProgramCacheKey=()=>'kumas'+d;const m=new THREE.Mesh(g,mt);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;m.visible=false;sc.add(m);return m});this.kr=0}
 doku(t){const m=this.m[1].material;m.map=t;m.needsUpdate=true}
 temizle(){this.l.clear()}
 // direğin yeri: ry direğin dönüşü, w kumaş eni, h boyu, ust kumaşın üst kenarı
 koy(ad,x,y,z,w,h,ust,renk,dokulu){let b=this.l.get(ad);if(!b||b.w!=w){b={w,h,p:new Float32Array(NN*3),o:new Float32Array(NN*3),n:new Float32Array(NN*3),s:R()*50};this.l.set(ad,b);b.ye=1}
  if(!b.ye&&Math.hypot(x-b.x,z-b.z)>4)b.ye=1;b.x=x;b.y=y+ust;b.z=z;b.r=renk;b.d=dokulu?1:0;b.kr=this.kr;
  if(b.ye){b.ye=0;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const o=(j*NX+i)*3,q=i/(NX-1);b.p[o]=b.o[o]=x+RUZ.x*q*w*.93;b.p[o+1]=b.o[o+1]=b.y-j/(NY-1)*h-q*.25;b.p[o+2]=b.o[o+2]=z+RUZ.z*q*w*.93+Math.sin(q*6)*.1;b.n[o+2]=1}}}
 adim(b,h){const{p,o,n}=b,dx=b.w/(NX-1),dy=b.h/(NY-1),dg=Math.hypot(dx,dy),t=RUZ.t,wg=9.5*RUZ.g;
  for(let j=0;j<NY;j++)for(let i=1;i<NX;i++){const k=(j*NX+i)*3,vx=(p[k]-o[k])/h,vy=(p[k+1]-o[k+1])/h,vz=(p[k+2]-o[k+2])/h,f=i*.55-t*7.5+b.s,tb=Math.sin(f)*.75+Math.sin(f*1.9+j*.6)*.4;
   const wx=RUZ.x*wg-RUZ.z*tb*wg*.55-vx,wy=Math.sin(f*.7+j)*.9-vy,wz=RUZ.z*wg+RUZ.x*tb*wg*.55-vz,d=(wx*n[k]+wy*n[k+1]+wz*n[k+2])*3.4;
   const ax=n[k]*d+wx*1.1,ay=n[k+1]*d+wy*.8-6.5,az=n[k+2]*d+wz*1.1,hh=h*h;
   for(const[q,a]of[[0,ax],[1,ay],[2,az]]){const v=p[k+q];p[k+q]=v+(v-o[k+q])*.985+Math.max(-160,Math.min(160,a))*hh;o[k+q]=v}}
  const bag=(a,c,L)=>{const A=a*3,B=c*3,x=p[B]-p[A],y=p[B+1]-p[A+1],z=p[B+2]-p[A+2],l=Math.sqrt(x*x+y*y+z*z)||1e-4,ia=a%NX?1:0,ic=c%NX?1:0,s=ia+ic;if(!s)return;const e=(l-L)/l/s;if(ia){p[A]+=x*e;p[A+1]+=y*e;p[A+2]+=z*e}if(ic){p[B]-=x*e;p[B+1]-=y*e;p[B+2]-=z*e}};
  for(let it=0;it<3;it++){for(let j=0;j<NY;j++){const k=j*NX*3;p[k]=o[k]=b.x;p[k+1]=o[k+1]=b.y-j*dy;p[k+2]=o[k+2]=b.z}
   for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i;if(i<NX-1)bag(k,k+1,dx);if(j<NY-1)bag(k,k+NX,dy);if(i<NX-1&&j<NY-1){bag(k,k+NX+1,dg);bag(k+1,k+NX,dg)}}}
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=(j*NX+Math.min(NX-1,i+1))*3,c=(j*NX+Math.max(0,i-1))*3,d=(Math.min(NY-1,j+1)*NX+i)*3,e=(Math.max(0,j-1)*NX+i)*3,ux=p[a]-p[c],uy=p[a+1]-p[c+1],uz=p[a+2]-p[c+2],vx=p[d]-p[e],vy=p[d+1]-p[e+1],vz=p[d+2]-p[e+2],X=vy*uz-vz*uy,Y=vz*ux-vx*uz,Z=vx*uy-vy*ux,l=Math.sqrt(X*X+Y*Y+Z*Z)||1,k=(j*NX+i)*3;n[k]=X/l;n[k+1]=Y/l;n[k+2]=Z/l}}
 bit(dt){const h=Math.min(.034,Math.max(.004,dt))/2,s=[0,0];for(const[ad,b]of this.l){if(b.kr!=this.kr){this.l.delete(ad);continue}if(dt>0){this.adim(b,h);this.adim(b,h)}const d=b.d,g=this.m[d].geometry.attributes,q=s[d];if(q>=this.kap)continue;s[d]++;g.position.array.set(b.p,q*NN*3);g.normal.array.set(b.n,q*NN*3);if(!d){const r=b.r,a=g.color.array;for(let i=q*NN*3,e=i+NN*3;i<e;i+=3){a[i]=r.r;a[i+1]=r.g;a[i+2]=r.b}}}
  this.kr++;this.m.forEach((m,d)=>{m.visible=s[d]>0;if(!s[d])return;m.geometry.setDrawRange(0,s[d]*(NX-1)*(NY-1)*6);for(const k of['position','normal','color'])m.geometry.attributes[k].needsUpdate=true})}
}
// ---- katı cisim: sekiz köşesiyle yere çarpan, sürtünen, yuvarlanan ve duran kutu
const BIC={tas:[.24,.17,.2,.28],moloz:[.26,.19,.23,.22],tahta:[.95,.05,.11,.22],kalkan:[.46,.05,.46,.3],kilic:[.06,.03,.62,.34],gulle:[.17,.17,.17,.5]};
export class Enkaz{
 constructor(sc,geo,gz){this.gz=gz;this.b=[];this.uyan=0;this.kap=MOB?70:220;this.m={};this.d=new THREE.Matrix4();this.q=new THREE.Quaternion();this.p=new THREE.Vector3();this.s=new THREE.Vector3();for(const k in BIC){const[g,mt]=geo[k],m=new THREE.InstancedMesh(g,mt,this.kap);m.count=0;m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);sc.add(m);this.m[k]=m}}
 temizle(gz){this.gz=gz;this.b=[];this.kirli=1}
 at(tur,x,y,z,vx,vy,vz,olcek=1,don=9){if(this.uyan>(MOB?26:80))return;if(this.b.length>=this.kap){const i=this.b.findIndex(b=>b.uyu);if(i<0)return;this.b.splice(i,1)}const h=BIC[tur],a=R()*6.28,c=R()*2-1,s=Math.sqrt(1-c*c),w=R()*3.1;
  this.b.push({tur,o:olcek,h:[h[0]*olcek,h[1]*olcek,h[2]*olcek],e:h[3],p:[x,y,z],v:[vx,vy,vz],q:[Math.cos(a)*s*Math.sin(w),c*Math.sin(w),Math.sin(a)*s*Math.sin(w),Math.cos(w)],w:[(R()-.5)*don*2,(R()-.5)*don*2,(R()-.5)*don*2],t:0,uyu:0});this.uyan++}
 adim(b,h){const{p,v,w,q}=b;v[1]-=13*h;for(let i=0;i<3;i++){p[i]+=v[i]*h;v[i]*=1-.12*h;w[i]*=1-.35*h}
  const[x,y,z,k]=q;q[0]+=.5*h*(w[0]*k+w[1]*z-w[2]*y);q[1]+=.5*h*(w[1]*k+w[2]*x-w[0]*z);q[2]+=.5*h*(w[2]*k+w[0]*y-w[1]*x);q[3]-=.5*h*(w[0]*x+w[1]*y+w[2]*z);const l=Math.hypot(...q);for(let i=0;i<4;i++)q[i]/=l;
  const[X,Y,Z,W]=q,M=[1-2*(Y*Y+Z*Z),2*(X*Y-Z*W),2*(X*Z+Y*W),2*(X*Y+Z*W),1-2*(X*X+Z*Z),2*(Y*Z-X*W),2*(X*Z-Y*W),2*(Y*Z+X*W),1-2*(X*X+Y*Y)],H=b.h,rm=Math.hypot(...H),y0=this.gz(p[0],p[2]);if(p[1]-y0>rm+.3)return;
  // yerin eğimi
  const e=.35,nx=(this.gz(p[0]-e,p[2])-this.gz(p[0]+e,p[2]))/(2*e),nz=(this.gz(p[0],p[2]-e)-this.gz(p[0],p[2]+e))/(2*e),nl=Math.hypot(nx,1,nz),N=[nx/nl,1/nl,nz/nl],I=[3/(H[1]*H[1]+H[2]*H[2]),3/(H[0]*H[0]+H[2]*H[2]),3/(H[0]*H[0]+H[1]*H[1])];
  const ters=a=>{const r=[0,1,2].map(i=>(M[i]*a[0]+M[3+i]*a[1]+M[6+i]*a[2])*I[i]);return[0,1,2].map(i=>M[i*3]*r[0]+M[i*3+1]*r[1]+M[i*3+2]*r[2])},cr=(a,c)=>[a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]],dt=(a,c)=>a[0]*c[0]+a[1]*c[1]+a[2]*c[2];
  let der=0,say=0;for(let c=0;c<8;c++){const a=[c&1?H[0]:-H[0],c&2?H[1]:-H[1],c&4?H[2]:-H[2]],r=[0,1,2].map(i=>M[i*3]*a[0]+M[i*3+1]*a[1]+M[i*3+2]*a[2]),d=(p[1]+r[1]-y0-(-N[0]*r[0]-N[2]*r[2])/N[1])*N[1];if(d>=0)continue;der=Math.min(der,d);say++;
   const u=cr(w,r).map((s,i)=>s+v[i]),vn=dt(u,N);if(vn>=0)continue;const rn=cr(r,N),j=-(1+(vn<-1.2?b.e:0))*vn/(1+dt(cr(ters(rn),r),N)),it=(J)=>{const f=ters(cr(r,J));for(let i=0;i<3;i++){v[i]+=J[i];w[i]+=f[i]}};it(N.map(s=>s*j));
   const T=u.map((s,i)=>s-vn*N[i]),tl=Math.hypot(...T);if(tl>1e-3){const tn=T.map(s=>s/tl),jt=Math.min(tl/(1+dt(cr(ters(cr(r,tn)),r),tn)),(b.tur=='gulle'?.22:.62)*j);it(tn.map(s=>-s*jt))}}
  if(say){for(let i=0;i<3;i++){p[i]-=N[i]*der*.7;w[i]*=1-2.4*h}b.dg=1;if(Math.hypot(...v)<.35&&Math.hypot(...w)<.9){b.t+=h;if(b.t>.35){b.uyu=1;this.uyan--}}else b.t=0}}
 bit(dt,duste){if(!this.uyan&&!this.kirli)return;this.uyan=0;for(const b of this.b)if(!b.uyu)this.uyan++;const n=Math.min(4,Math.max(1,Math.round(dt*90))),h=Math.min(.05,dt)/n;for(const b of this.b)if(!b.uyu){const v0=b.v[1];for(let i=0;i<n&&!b.uyu;i++)this.adim(b,h);b.om=(b.om||0)+dt;if(b.om>14&&!b.uyu){b.uyu=1;this.uyan--}if(b.dg&&!b.ilk){b.ilk=1;if(v0<-4)duste?.(b)}}
  const s={};for(const k in this.m)s[k]=0;for(const b of this.b){this.p.set(...b.p);this.q.set(...b.q);this.s.setScalar(b.o);this.d.compose(this.p,this.q,this.s);this.m[b.tur].setMatrixAt(s[b.tur]++,this.d)}for(const k in this.m){this.m[k].count=s[k];this.m[k].instanceMatrix.needsUpdate=true}this.kirli=0}
}
// ---- kuş sürüsü: ayrılma, hizalanma, birlikte kalma; patlamadan ürker. Sessizdir.
export class Kuslar{
 constructor(sc,uT){const n=this.n=MOB?18:38,y=[],a=[],k=[],T=(...p)=>{for(const[x,yy,z,f]of p){y.push(x,yy,z);k.push(f)}};
  T([0,.05,.62,0],[.09,0,.05,0],[-.09,0,.05,0],[-.09,0,.05,0],[.09,0,.05,0],[0,.02,-.55,0],[0,.02,-.45,0],[.17,.02,-.78,0],[-.17,.02,-.78,0],[0,-.09,.1,0],[0,.05,.62,0],[-.09,0,.05,0],[0,-.09,.1,0],[.09,0,.05,0],[0,.05,.62,0]);
  for(const s of[-1,1])T([s*.07,.03,.26,0],[s*.07,.03,-.2,0],[s*.62,.03,.3,.55],[s*.62,.03,.3,.55],[s*.07,.03,-.2,0],[s*.6,.03,-.12,.55],[s*.62,.03,.3,.55],[s*.6,.03,-.12,.55],[s*1.22,.03,-.06,1.2],[s*.6,.03,-.12,.55],[s*1.05,.03,-.26,1.1],[s*1.22,.03,-.06,1.2]);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(y,3));g.setAttribute('kn',new THREE.Float32BufferAttribute(k,1));g.computeVertexNormals();this.f=new THREE.InstancedBufferAttribute(new Float32Array(n*2),2);this.f.setUsage(THREE.DynamicDrawUsage);g.setAttribute('fz',this.f);
  const m=new THREE.MeshLambertMaterial({color:'#17161a',side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float kn;attribute vec2 fz;').replace('#include <begin_vertex>','vec3 transformed=position;{float w=sin(fz.x)*fz.y,w2=sin(fz.x-.9)*fz.y;transformed.y+=min(kn,.55)*w+max(0.,kn-.55)*(w2*1.5)+kn*.1;transformed.x*=1.-kn*.12*abs(w);}')};
  this.m=new THREE.InstancedMesh(g,m,n);this.m.frustumCulled=false;this.m.visible=false;sc.add(this.m);this.d=new THREE.Object3D();this.d.rotation.order='YXZ';this.b=[];this.kork=[];for(let i=0;i<n;i++)this.b.push({p:[0,0,0],v:[0,0,0],f:R()*6,k:0,y:0})}
 kur(var_,ruh=0){this.m.visible=var_;this.ac=var_;const a=R()*6.28;for(const b of this.b){b.p=[Math.cos(a)*62+R()*30,20+R()*14,-34+Math.sin(a)*30+R()*30];b.v=[-Math.sin(a)*8,0,Math.cos(a)*8]}this.t=R()*50;this.kork=[]}
 urk(x,z,g=1){if(this.ac&&this.kork.length<4)this.kork.push({x,z,g,t:1.6})}
 bit(dt,cam,gz){if(!this.ac||dt<=0)return;this.t+=dt;dt=Math.min(dt,.05);const t=this.t,hx=Math.cos(t*.13)*52,hz=-34+Math.sin(t*.17)*38,hy=21+Math.sin(t*.21)*7,F=this.f.array;for(const k of this.kork)k.t-=dt;this.kork=this.kork.filter(k=>k.t>0);
  this.b.forEach((b,i)=>{let ax=0,ay=0,az=0,cx=0,cy=0,cz=0,vx=0,vy=0,vz=0,n=0;for(const c of this.b){if(c===b)continue;const x=c.p[0]-b.p[0],y=c.p[1]-b.p[1],z=c.p[2]-b.p[2],d=x*x+y*y+z*z;if(d>190)continue;n++;cx+=x;cy+=y;cz+=z;vx+=c.v[0];vy+=c.v[1];vz+=c.v[2];if(d<20){const s=(20-d)/(d+.8)*.8;ax-=x*s*.9;ay-=y*s*.9;az-=z*s*.9}}
   if(n){ax+=cx/n*.22+(vx/n-b.v[0])*.55;ay+=cy/n*.2+(vy/n-b.v[1])*.5;az+=cz/n*.22+(vz/n-b.v[2])*.55}
   ax+=(hx-b.p[0])*.07;ay+=(hy-b.p[1])*.16;az+=(hz-b.p[2])*.07;const ta=Math.max(0,13+gz(b.p[0],b.p[2])-b.p[1]);ay+=ta*1.6;
   const kx=b.p[0]-cam.x,ky=b.p[1]-cam.y,kz=b.p[2]-cam.z,kd=Math.hypot(kx,ky,kz);if(kd<26){const s=(26-kd)/kd*1.5;ax+=kx*s;ay+=Math.abs(ky)*s*.3;az+=kz*s}
   let pn=0;for(const k of this.kork){const x=b.p[0]-k.x,z=b.p[2]-k.z,d=Math.hypot(x,z);if(d<46){const s=(46-d)/46*k.g*k.t;ax+=x/(d+1)*26*s;az+=z/(d+1)*26*s;ay+=14*s;pn=Math.max(pn,s)}}
   b.v[0]+=ax*dt;b.v[1]+=ay*dt;b.v[2]+=az*dt;const s=Math.hypot(...b.v)||1,mx=11+pn*8,mn=6.5,q=s>mx?mx/s:s<mn?mn/s:1;for(let k=0;k<3;k++){b.v[k]*=q;b.p[k]+=b.v[k]*dt}
   const h=Math.atan2(b.v[0],b.v[2]);let dh=h-b.y;dh=Math.atan2(Math.sin(dh),Math.cos(dh));b.y=h;b.k+=(Math.max(-1,Math.min(1,-dh/dt*.45))-b.k)*Math.min(1,dt*4);const cr=Math.max(.12,Math.min(1,.5+b.v[1]*.16+pn+.35*Math.sin(t*.8+i)));b.f+=dt*(7+cr*7);F[i*2]=b.f;F[i*2+1]=.16+cr*.62;
   this.d.position.set(...b.p);this.d.rotation.set(-Math.atan2(b.v[1],Math.hypot(b.v[0],b.v[2]))*.7,h,b.k);this.d.scale.setScalar(.72);this.d.updateMatrix();this.m.setMatrixAt(i,this.d.matrix)});this.m.instanceMatrix.needsUpdate=true;this.f.needsUpdate=true}
}
