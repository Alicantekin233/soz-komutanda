// Gerçek modelli askerler: 0 A.D. (Wildfire Games, CC BY-SA 3.0) insan, at ve fil modelleri; hareketler ekran kartında oynatılır.
import{indir,resim}from'./indir.js?v=55';
import * as THREE from '../lib/three.module.min.js';
import{GURULTU,GOKF,gokUn}from'./doga.js?v=55';
export const surum=1;const MOB=/Android|iPhone|iPad/.test(navigator.userAgent),V='1';
let H=null,BUF=null,DOKU=null,HR={};
export const hazirMi=()=>!!H;
// dosya bütün iner, sonra açılır. Birkaç denemede inmezse oyun sade askerlerle açılır.
const sureli=(p,ms)=>Promise.race([p,new Promise((_,k)=>setTimeout(()=>k(Error('süre doldu')),ms))]);
const ac=async()=>sureli(new Response((await indir('model/asker.bin?v='+V,'askerler')).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),12000);
export async function yukle(){try{const im=resim('model/asker-'+(MOB?'k':'b')+'.webp?v='+V,'askerler');im.catch(()=>{});const b=await ac(),n=new Uint32Array(b,0,1)[0],h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));BUF=b.slice(4+n);
 DOKU=new THREE.Texture(await im);DOKU.needsUpdate=true;DOKU.flipY=false;DOKU.colorSpace=THREE.SRGBColorSpace;DOKU.anisotropy=MOB?4:8;DOKU.premultiplyAlpha=false;
 for(const k in h.hr){const q=h.hr[k],t=new THREE.DataTexture(new Uint16Array(BUF,q.v[0],q.v[1]),q.k*3,q.f,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;HR[k]={t,kl:q.kl}}H=h}catch(e){console.info('asker modelleri yüklenemedi',e)}}
// seçilen ülkenin kıyafetleri: iskelet ortak, model ve doku ayrı dosyadan. İnmezse temel askerler kullanılır.
let UL=null,ulNo=0;const AG=k=>UL?.ag[k]||H.ag[k];
export async function ulkeYukle(ad){const no=++ulNo;if(!ad){UL=null;return true}
 const u='model/ulke-'+ad,im=resim(u+'-'+(MOB?'k':'b')+'.webp?v='+V,'ulke');im.catch(()=>{});
 const b=await sureli(new Response((await indir(u+'.bin?v='+V,'ulke')).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),12000),n=new Uint32Array(b,0,1)[0],h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),t=new THREE.Texture(await im);
 if(no!=ulNo)return false;t.needsUpdate=true;t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=MOB?4:8;t.premultiplyAlpha=false;UL?.doku.dispose();UL={ag:h.ag,buf:b.slice(4+n),doku:t};return true}
const geo=(k,l)=>{const BF=UL?.ag[k]?UL.buf:BUF,m=AG(k).l[l],g=new THREE.BufferGeometry(),A=(C,z,n,nr)=>new THREE.BufferAttribute(new C(BF,z[0],z[1]),n,nr);g.setAttribute('position',A(Int16Array,m.p,3,true));g.setAttribute('normal',A(Int8Array,m.n,4,true));g.setAttribute('uv',A(Uint16Array,m.u,2,true));g.setAttribute('aD',A(Uint16Array,m.d,1,true));g.setAttribute('sB',A(Uint8Array,m.b,4,false));g.setAttribute('sW',A(Uint8Array,m.w,4,true));g.setIndex(A(Uint16Array,m.i,1,false));g.userData.s=m.s;return g};
// ağırlık sayısı ve kare geçişi ayrıntı düzeyine göre azalır
const KOS=l=>`attribute float aD;attribute vec4 sB,sW,iF,iK;uniform highp sampler2D kem;uniform float olc;varying vec4 vK;varying float vMt,vYk;
mat4 kr(int f,int b){b*=3;vec4 x=texelFetch(kem,ivec2(b,f),0),y=texelFetch(kem,ivec2(b+1,f),0),z=texelFetch(kem,ivec2(b+2,f),0);return mat4(vec4(x.x,y.x,z.x,0.),vec4(x.y,y.y,z.y,0.),vec4(x.z,y.z,z.z,0.),vec4(x.w,y.w,z.w,1.));}
mat4 pz(int b){int f=int(iF.x);${l>1?'return kr(f,b);':`mat4 m=kr(f,b)*(1.-iF.z)+kr(int(iF.y),b)*iF.z;${l?'':'if(iF.w>0.){float g=fract(iF.w);m=m*(1.-g)+kr(int(iF.w),b)*g;}'}return m;`}}
mat4 dr(){${l>1?'return pz(int(sB.x));':l?'float t=sW.x+sW.y;return pz(int(sB.x))*(sW.x/t)+pz(int(sB.y))*(sW.y/t);':'mat4 m=pz(int(sB.x))*sW.x;if(sW.y>0.)m+=pz(int(sB.y))*sW.y;if(sW.z>0.)m+=pz(int(sB.z))*sW.z;if(sW.w>0.)m+=pz(int(sB.w))*sW.w;return m;'}}
`;
const RT=[new THREE.Color(),new THREE.Color()];
function malz(isk,l,s,taraf,olc,doku=DOKU){const un=()=>({kem:{value:HR[isk].t},olc:{value:olc}});
 const m=new THREE.MeshStandardMaterial({map:doku,metalness:0,side:l?THREE.FrontSide:THREE.FrontSide});m.onBeforeCompile=q=>{Object.assign(q.uniforms,un(),gokUn(),{tR:{value:RT[taraf]}});
  q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\n'+KOS(l)).replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv.x+=aD*floor(iK.x);').replace('#include <beginnormal_vertex>','mat4 SK=dr();vec3 objectNormal=mat3(SK)*normal.xyz;').replace('#include <begin_vertex>','vec3 transformed=(SK*vec4(position*olc,1.)).xyz;vK=iK;vMt=aNm;vYk=transformed.y;').replace('attribute vec4 iK','attribute vec4 iK');
  q.vertexShader=q.vertexShader.replace('vMt=aNm;','vMt=nM;').replace('attribute float aD;','attribute float aD,nM;');
  q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vK;varying float vMt,vYk;uniform vec3 tR;'+GURULTU+GOKF).replace('#include <map_fragment>',`vec4 tx=texture2D(map,vMapUv${l?'':',-.4'});if(vMt<-.5){if(tx.a<.45)discard;}else tx.rgb*=mix(tR,vec3(1.),tx.a);
 float d1=fb(vMapUv*vec2(420.,340.)+vK.z*31.);tx.rgb*=(.84+.3*fract(vK.z*7.3))*(.86+d1*.3);
 float cm=smoothstep(.95,.05,vYk+d1*.5-.1);tx.rgb=mix(tx.rgb,tx.rgb*.4+vec3(.045,.034,.022),cm*.75*step(-.5,vMt+step(.9,vYk)));
 float kn=vK.y*smoothstep(.62-.3*vK.y,.72,fb(vMapUv*vec2(150.,120.)+vK.z*17.));tx.rgb=mix(tx.rgb,vec3(.13,.012,.010),kn*.85);
 ${l?`{float ku=1.-tx.a;tx.rgb=mix(tx.rgb,tR*(.26+dot(tx.rgb,vec3(.3,.59,.11))*1.05),min(.85,${isk!='b'?(l>1?'.10':'.03'):(l>1?'.52':'.34')}+ku*${l>1?'.6':'.45'})*step(-.5,vMt)*step(.7,vYk));}`:''}diffuseColor.rgb*=tx.rgb*1.12;float mt=max(0.,vMt)*(1.-kn);`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.86,.30+d1*.25,step(.5,mt));').replace('#include <emissivemap_fragment>',`
 {vec3 wv=normalize(vViewPosition),L=normalize((viewMatrix*vec4(gunY,0.)).xyz);float nv=max(0.,dot(normal,wv)),fr=pow(1.-nv,3.4),ark=max(0.,dot(-wv,L)*.5+.5);totalEmissiveRadiance+=(gunR*ark*max(0.,dot(normal,L)*.5+.5)*.4+gokU*.12)*fr*(.3+diffuseColor.rgb*2.);
 if(mt>.5){vec3 ry=(vec4(reflect(-wv,normal),0.)*viewMatrix).xyz;totalEmissiveRadiance+=gok(ry)*diffuseColor.rgb*(.55+fr);}}`)};
 m.customProgramCacheKey=()=>'as'+l+(isk=='b'?'b':'');
 const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});d.onBeforeCompile=q=>{Object.assign(q.uniforms,un());q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\n'+KOS(Math.max(1,l)).replace('varying vec4 vK;varying float vMt,vYk;','')).replace('#include <begin_vertex>','mat4 SK=dr();vec3 transformed=(SK*vec4(position*olc,1.)).xyz;')};d.customProgramCacheKey=()=>'ad'+Math.max(1,l);return[m,d]}
const YR=MOB?17:25,OR=MOB?48:78;
class Kit{constructor(ad,sah,kap,golge){this.ad=ad;this.isk=AG(ad).is_;this.kl=HR[this.isk].kl;const tr=ad=='kom'?0:+ad.at(-1);this.m=[0,1,2].map(l=>{const n=l?kap:Math.min(kap,AG(ad).is_=='b'?(MOB?70:180):(MOB?26:64)),g0=geo(ad,l),g=g0,[a,d]=malz(this.isk,l,g.userData.s,tr,g.userData.s,UL?.ag[ad]?UL.doku:DOKU);
   // metal bayrağı normalin 4. bileşeninde gelir
   const N=g.attributes.normal,nM=new Float32Array(N.count),n3=new Int8Array(N.count*4);for(let i=0;i<N.count;i++){nM[i]=N.array[i*4+3]/127}g.setAttribute('nM',new THREE.BufferAttribute(nM,1));
   const iF=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4),iK=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);iF.setUsage(THREE.DynamicDrawUsage);iK.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iF',iF);g.setAttribute('iK',iK);const m=new THREE.InstancedMesh(g,a,n);m.customDepthMaterial=d;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.castShadow=golge;m.receiveShadow=true;m.frustumCulled=false;m.count=0;sah.add(m);return{m,iF,iK,n:0,kap:n}})}
 sil(sah){for(const l of this.m){sah.remove(l.m);l.m.geometry.dispose();l.m.material.dispose();l.m.customDepthMaterial.dispose();l.m.dispose()}}}
export class Ordu{
 constructor(sah){this.sah=sah;this.k={};this.c=new THREE.Vector3();this.f=new THREE.Vector3();this.zo=1}
 kur(liste,r0,r1){for(const k in this.k)this.k[k].sil(this.sah);this.k={};RT[0].set(r0);RT[1].set(r1);for(const[ad,n]of liste)if(H.ag[ad])this.k[ad]=new Kit(ad,this.sah,n,true)}
 sifir(cam,zo,film){this.yk=film?1:0;this.c.copy(cam.position);cam.getWorldDirection(this.f);this.zo=zo;for(const k in this.k)for(const l of this.k[k].m)l.n=0}
 // f0,f1: iki komşu kare, fr aradaki yer; onc: önceki hareketin karesi + geçiş payı
 koy(ad,x,y,z,ry,rx,sc,f0,f1,fr,onc,vr,kan,tohum){if(this.giz)return;const K=this.k[ad];if(!K)return;const dx=x-this.c.x,dy=y-this.c.y,dz=z-this.c.z;if(dx*this.f.x+dy*this.f.y+dz*this.f.z<-14)return;const d=Math.sqrt(dx*dx+dy*dy+dz*dz)*this.zo*(K.isk=='b'?1:.92);if(this.yk&&d<(K.isk=='b'?3:5.2)&&dy<1.6)return;let q=d<YR?0:d<OR?1:2;let L=K.m[q];if(L.n>=L.kap&&q==0)L=K.m[1];if(L.n>=L.kap)return;
  const i=L.n++,e=L.m.instanceMatrix.array,o=i*16,c=Math.cos(ry),s=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx);e[o]=c*sc;e[o+1]=0;e[o+2]=-s*sc;e[o+3]=0;e[o+4]=s*sx*sc;e[o+5]=cx*sc;e[o+6]=c*sx*sc;e[o+7]=0;e[o+8]=s*cx*sc;e[o+9]=-sx*sc;e[o+10]=c*cx*sc;e[o+11]=0;e[o+12]=x;e[o+13]=y;e[o+14]=z;e[o+15]=1;
  const F=L.iF.array,G=L.iK.array,j=i*4;F[j]=f0;F[j+1]=f1;F[j+2]=fr;F[j+3]=onc;G[j]=vr;G[j+1]=kan;G[j+2]=tohum;G[j+3]=0}
 bit(){for(const k in this.k)for(const l of this.k[k].m){l.m.count=l.n;l.m.visible=l.n>0;if(l.n){for(const a of[l.m.instanceMatrix,l.iF,l.iK]){a.clearUpdateRanges();a.addUpdateRange(0,l.n*a.itemSize);a.needsUpdate=true}}}}
 klip(ad,k){return this.k[ad]?.kl[k]}
 // bir askerin hareketini ilerletir: a kendi durumunu taşır (kl, z, mx, b0)
 oynat(a,ad,k,ilerle,dt,{bas=0,tut=false}={}){const K=this.k[ad];if(!K)return null;let c=K.kl[k];if(!c){k=k.replace(/^vur.3$/,'vurK1').replace(/^hazir/,'rahat');c=K.kl[k]||Object.values(K.kl)[0]}
  if(a.kl!==k){a.b0=a.fr!=null?Math.floor(a.fr):-1;a.mx=a.b0>=0?.98:0;a.kl=k;a.fz=bas}a.fz+=ilerle;if(tut)a.fz=Math.min(.9999,a.fz);else a.fz-=Math.floor(a.fz);a.mx=Math.max(0,a.mx-dt*4.5);
  const t=a.fz*(tut?c.n-1:c.n),i=Math.floor(t);a.f0=c.b+Math.min(i,c.n-1);a.f1=c.b+(tut?Math.min(i+1,c.n-1):(i+1)%c.n);a.ff=t-i;a.fr=a.f0;a.on=a.mx>.01?a.b0+Math.min(.98,a.mx*a.mx*(3-2*a.mx)):0;return c}
}
