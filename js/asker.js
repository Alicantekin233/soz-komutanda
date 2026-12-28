// Gerçek modelli askerler: 0 A.D. (Wildfire Games, CC BY-SA 3.0) insan, at ve fil modelleri; hareketler ekran kartında oynatılır.
import{indir,resim}from'./indir.js?v=70';
import * as THREE from '../lib/three.module.min.js';
import{GURULTU,GOKF,gokUn,ortak,ATESF,atesUn}from'./doga.js?v=70';
export const surum=1;const MOB=/Android|iPhone|iPad/.test(navigator.userAgent),V='4';
let H=null,BUF=null,DOKU=null,HR={};
export const hazirMi=()=>!!H;
// dosya bütün iner, sonra açılır. Birkaç denemede inmezse oyun sade askerlerle açılır.
const sureli=(p,ms)=>Promise.race([p,new Promise((_,k)=>setTimeout(()=>k(Error('süre doldu')),ms))]);
const ac=async()=>sureli(new Response((await indir('model/asker.bin?v='+V,'askerler')).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),12000);
export async function yukle(){try{const im=resim('model/asker-'+(MOB?'k':'b')+'.webp?v='+V,'askerler');im.catch(()=>{});const b=await ac(),n=new Uint32Array(b,0,1)[0],h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));BUF=b.slice(4+n);
 DOKU=new THREE.Texture(await im);DOKU.needsUpdate=true;DOKU.flipY=false;DOKU.colorSpace=THREE.SRGBColorSpace;DOKU.anisotropy=MOB?4:8;DOKU.premultiplyAlpha=false;
 for(const k in h.hr){const q=h.hr[k],t=new THREE.DataTexture(new Uint16Array(BUF,q.v[0],q.v[1]),q.k*3,q.f,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;HR[k]={t,kl:q.kl}}try{TR=await kiyafet('tripo','')}catch(e){console.info('yeni askerler inmedi, eskileri kullanılacak',e)}H=h}catch(e){console.info('asker modelleri yüklenemedi',e)}}
// seçilen ülkenin kıyafetleri: iskelet ortak, model ve doku ayrı dosyadan. İnmezse temel askerler kullanılır.
let TR=null,UL=null,ulNo=0,DUS=null,dusNo=0;
// düşman da kendi ülkesinin kıyafetini giyebilir (tarihî savaşlar): düşman birliği o ülkenin 0 numaralı modelini kendi rengiyle kullanır
const bul=k=>{if(DUS&&/1$/.test(k)){const z=k.slice(0,-1)+'0';if(DUS.ag?.[z])return{a:DUS.ag[z],buf:DUS.buf,doku:DUS.doku};if(!DUS.ag&&/^(piyade|kilic|okcu|suvari|er)/.test(k)&&H.ag[z])return TR?.ag[z]?{a:TR.ag[z],buf:TR.buf,doku:TR.doku}:{a:H.ag[z],buf:BUF,doku:DOKU}}return UL?.ag[k]?{a:UL.ag[k],buf:UL.buf,doku:UL.doku}:TR?.ag[k]?{a:TR.ag[k],buf:TR.buf,doku:TR.doku}:{a:H.ag[k],buf:BUF,doku:DOKU}},AG=k=>bul(k).a;
async function kiyafet(ad,on='ulke-'){const u='model/'+on+ad,im=resim(u+'-'+(MOB?'k':'b')+'.webp?v='+V,'ulke');im.catch(()=>{});const b=await sureli(new Response((await indir(u+'.bin?v='+V,'ulke')).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),12000),n=new Uint32Array(b,0,1)[0],h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),t=new THREE.Texture(await im);t.needsUpdate=true;t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=MOB?4:8;t.premultiplyAlpha=false;return{ag:h.ag,buf:b.slice(4+n),doku:t}}
export async function dusmanYukle(ad){const no=++dusNo;if(!ad||ad=='roma'){DUS?.doku?.dispose();DUS=ad?{}:null;return true}const y=await kiyafet(ad);if(no!=dusNo)return false;DUS?.doku?.dispose();DUS=y;return true}
export async function ulkeYukle(ad){const no=++ulNo;if(!ad){UL=null;return true}
 const u='model/ulke-'+ad,im=resim(u+'-'+(MOB?'k':'b')+'.webp?v='+V,'ulke');im.catch(()=>{});
 const b=await sureli(new Response((await indir(u+'.bin?v='+V,'ulke')).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),12000),n=new Uint32Array(b,0,1)[0],h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),t=new THREE.Texture(await im);
 if(no!=ulNo)return false;t.needsUpdate=true;t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=MOB?4:8;t.premultiplyAlpha=false;UL?.doku.dispose();UL={ag:h.ag,buf:b.slice(4+n),doku:t};return true}
const geo=(k,l)=>{const q_=bul(k),BF=q_.buf,m=q_.a.l[l],g=new THREE.BufferGeometry(),A=(C,z,n,nr)=>new THREE.BufferAttribute(new C(BF,z[0],z[1]),n,nr);g.setAttribute('position',A(Int16Array,m.p,3,true));g.setAttribute('normal',A(Int8Array,m.n,4,true));g.setAttribute('uv',A(Uint16Array,m.u,2,true));g.setAttribute('aD',A(Uint16Array,m.d,1,true));g.setAttribute('sB',A(Uint8Array,m.b,4,false));g.setAttribute('sW',A(Uint8Array,m.w,4,true));g.setIndex(A(Uint16Array,m.i,1,false));for(const[ad,q]of[['aY',m.y],['aC',m.c]])if(q||!l||(ad=='aY'&&q_.a.is_=='a'))g.setAttribute(ad,q?A(ad=='aC'?Int8Array:Int16Array,q,4,true):new THREE.BufferAttribute(new Int16Array(m.p[1]/3*4),4,true));g.userData.s=m.s;
 // sade bedenlerde yüzeyler tek tek parlamasın: aynı yerdeki köşelerin yönü ortaklanır, uzak asker kırık kâğıt gibi durmaz
 if(l){const P=g.attributes.position,I=g.index.array,E=g.attributes.normal.array,n=P.count,M=new Map(),id=new Uint32Array(n);for(let i=0;i<n;i++){const k=P.array[i*3]+','+P.array[i*3+1]+','+P.array[i*3+2];let j=M.get(k);if(j==null){j=M.size;M.set(k,j)}id[i]=j}
  const S=new Float32Array(M.size*3);for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2],ax=P.getX(a),ay=P.getY(a),az=P.getZ(a),ux=P.getX(b)-ax,uy=P.getY(b)-ay,uz=P.getZ(b)-az,vx=P.getX(c)-ax,vy=P.getY(c)-ay,vz=P.getZ(c)-az,nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;for(const v of[a,b,c]){const o=id[v]*3;S[o]+=nx;S[o+1]+=ny;S[o+2]+=nz}}
  const O=new Int8Array(n*4);for(let i=0;i<n;i++){const o=id[i]*3,u=Math.hypot(S[o],S[o+1],S[o+2]);if(u>0){O[i*4]=Math.round(S[o]/u*127);O[i*4+1]=Math.round(S[o+1]/u*127);O[i*4+2]=Math.round(S[o+2]/u*127)}else{O[i*4]=E[i*4];O[i*4+1]=E[i*4+1];O[i*4+2]=E[i*4+2]}O[i*4+3]=E[i*4+3]}g.setAttribute('normal',new THREE.BufferAttribute(O,4,true))}
 return g};
// ağırlık sayısı ve kare geçişi ayrıntı düzeyine göre azalır
const KOS=l=>`attribute float aD;attribute vec4 sB,sW,iF,iK;uniform highp sampler2D kem;uniform float olc;varying vec4 vK;varying float vMt,vYk;
mat4 kr(int f,int b){b*=3;vec4 x=texelFetch(kem,ivec2(b,f),0),y=texelFetch(kem,ivec2(b+1,f),0),z=texelFetch(kem,ivec2(b+2,f),0);return mat4(vec4(x.x,y.x,z.x,0.),vec4(x.y,y.y,z.y,0.),vec4(x.z,y.z,z.z,0.),vec4(x.w,y.w,z.w,1.));}
mat4 pz(int b){int f=int(iF.x);${l>1?'return kr(f,b);':`mat4 m=kr(f,b)*(1.-iF.z)+kr(int(iF.y),b)*iF.z;${l?'':'if(iF.w>0.){float g=fract(iF.w);m=m*(1.-g)+kr(int(iF.w),b)*g;}'}return m;`}}
mat4 dr(){${l>1?'return pz(int(sB.x));':l?'float t=sW.x+sW.y;return pz(int(sB.x))*(sW.x/t)+pz(int(sB.y))*(sW.y/t);':'mat4 m=pz(int(sB.x))*sW.x;if(sW.y>0.)m+=pz(int(sB.y))*sW.y;if(sW.z>0.)m+=pz(int(sB.z))*sW.z;if(sW.w>0.)m+=pz(int(sB.w))*sW.w;return m;'}}
`;
// Yüz: aY köşenin yüzdeki yeridir (yan, yükseklik: ağız 0, göz 1). Her askerin çenesi, yanağı, burnu, teni ve sakalı tohumundan gelir (iK.z); iK.w ağzın ne kadar açık olduğudur.
const YUZ_V=`attribute vec4 aY,aC;varying vec4 vY;float yh(float a){return fract(sin(iK.z*91.7+a*37.3)*437.5);}
vec3 yuzSekil(vec3 p){vec2 y=aY.xy*8.;float t=max(0.,aY.w*8.),a=iK.w;p+=aC.xyz*.13*(1.-a);if(t<=0.)return p;float en=yh(1.)-.5,ce=yh(2.)-.5,bu=yh(3.)-.5,ya=yh(4.)-.5;
 float alt=smoothstep(.45,-.5,y.y);p.x*=1.+t*(en*.10+ya*.10*exp(-pow((y.y-.1)*1.6,2.)));p.y-=t*alt*smoothstep(-2.4,-1.2,y.y)*ce*.03;p.z+=t*exp(-y.x*y.x*9.-pow((y.y-.62)*3.2,2.))*bu*.034;
 p.y-=t*(yh(9.)-.4)*.010*exp(-pow((y.y-1.35)*4.,2.));return p;}
`,YUZ_F=`varying vec4 vY;float yf(float a){return fract(sin(vK.z*91.7+a*37.3)*437.5);}
vec3 yuzRenk(vec3 c){float l=dot(c,vec3(.3,.59,.11));
 if(vY.w<-.5){float k=yf(8.);return k<.34?c:k<.56?c*vec3(.30,.28,.30):k<.74?c*vec3(1.5,1.08,.82):k<.86?mix(vec3(.46,.45,.43),vec3(.80,.78,.74),smoothstep(.02,.22,l)):c*vec3(.58,.56,.56);}
 float t=smoothstep(.72,.95,vY.z),h=smoothstep(.25,.45,vY.z)*(1.-t);if(t+h<=0.)return c;vec2 y=vY.xy;
 vec3 kr=yf(7.)<.45?vec3(.035,.026,.020):yf(7.)<.8?vec3(.10,.060,.034):yf(7.)<.92?vec3(.20,.105,.045):vec3(.23,.21,.18);c=mix(c,kr*(.25+l*11.),h*.85);
 // ten: güneş yanığı, solgun, esmer; ter ve is lekesi
 float k=yf(5.);vec3 ten=k<.3?mix(vec3(.76,.66,.59),vec3(.92,.83,.76),k/.3):k<.7?vec3(1.02,.98,.95):vec3(1.18,1.10,1.06);c=mix(c,c*ten,t);c*=1.-t*.26*smoothstep(.56-.16*yf(10.),.74,fb(y*1.7+vK.z*40.));
 // sakal ve bıyık
 float s=yf(6.),kil=fb(vec2(y.x*52.,y.y*19.)+vK.z*9.),ks=length(vec2(y.x/.66,(y.y+.1)/.23)),bi=smoothstep(.17,.08,abs(y.y-.21+.10*y.x*y.x))*smoothstep(1.15,.85,abs(y.x))*(1.-.5*exp(-y.x*y.x*60.)),cene=smoothstep(-.05+.85*smoothstep(.75,1.6,abs(y.x)),-.34+.6*smoothstep(.75,1.6,abs(y.x)),y.y)*smoothstep(-2.5,-1.9,y.y),dud=smoothstep(.95,1.2,ks);
 float m=s<.26?.18*max(cene,bi):s<.48?.55*max(cene,bi):s<.66?bi*.95:s<.72?0.:.95*max(cene,bi);c=mix(c,kr*(.55+kil*1.1),m*dud*t*smoothstep(.12,.62,kil+.24*step(.6,m)));
 // eski yara izi
 if(yf(11.)<.14){float yz=yf(12.)<.5?-1.:1.,d=abs(y.x*yz-(.86-.16*y.y))*22.;c=mix(c,vec3(.52,.27,.22)*(.5+l*1.6),exp(-d*d)*smoothstep(-.3,.0,y.y)*smoothstep(1.7,1.4,y.y)*.75*t);}
 return c;}
`,AT_F=`varying float vAt;vec3 yuzRenk(vec3 c){if(vAt>-.5)return c;float l=dot(c,vec3(.3,.59,.11)),k=fract(sin(vK.z*91.7+298.4)*437.5);return k<.34?c:k<.56?c*vec3(.30,.28,.30):k<.74?c*vec3(1.5,1.08,.82):k<.86?mix(vec3(.46,.45,.43),vec3(.80,.78,.74),smoothstep(.02,.22,l)):c*vec3(.58,.56,.56);}
`;
const RT=[new THREE.Color(),new THREE.Color()];
function malz(isk,l,s,taraf,olc,doku=DOKU){const un=()=>({kem:{value:HR[isk].t},olc:{value:olc}});
 const m=new THREE.MeshStandardMaterial({map:doku,metalness:0,side:l?THREE.FrontSide:THREE.FrontSide});m.onBeforeCompile=q=>{Object.assign(q.uniforms,un(),gokUn(),atesUn(),{tR:{value:RT[taraf]},yag:ortak.yag});
  q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\n'+KOS(l)+(l?isk!='b'?'attribute vec4 aY;varying float vAt;':'':YUZ_V)).replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv.x+=aD*floor(iK.x);').replace('#include <beginnormal_vertex>','mat4 SK=dr();vec3 objectNormal=mat3(SK)*normal.xyz;').replace('#include <begin_vertex>',`${l?'vec3 yzp=position*olc;':'vec3 yzp=yuzSekil(position*olc);'}vec3 transformed=(SK*vec4(yzp,1.)).xyz;vK=iK;vMt=aNm;vYk=transformed.y;${l?isk!='b'?'vAt=aY.w*8.;':'':'vY=aY*8.;'}`).replace('attribute vec4 iK','attribute vec4 iK');
  q.vertexShader=q.vertexShader.replace('vMt=aNm;','vMt=nM;').replace('attribute float aD;','attribute float aD,nM;');
  q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vK;varying float vMt,vYk;uniform vec3 tR;uniform float yag;'+GURULTU+GOKF+ATESF+(l?isk!='b'?AT_F:'':YUZ_F)).replace('#include <map_fragment>',`vec4 tx=texture2D(map,vMapUv${l?'':',-.4'});if(vMt<-.5){if(tx.a<.45)discard;}else{float tn_=step(tx.b,tx.g)*step(tx.g,tx.r)*smoothstep(.3,.46,(tx.r-tx.b)/max(tx.r,.01))*smoothstep(.2,.32,tx.r);tx.a=max(tx.a,tn_);${l?'':'tx.a=max(tx.a,smoothstep(.2,.4,vY.z));'}tx.rgb*=mix(tR,vec3(1.),tx.a);} // ten ve açık deri takım rengine boyanmaz

 float d1=fb(vMapUv*vec2(420.,340.)+vK.z*31.);tx.rgb*=(.84+.3*fract(vK.z*7.3))*(.86+d1*.3);
 ${l&&isk=='b'?'':'tx.rgb=yuzRenk(tx.rgb);'}
 float cm=smoothstep(.95,.05,vYk+d1*.5-.1);tx.rgb=mix(tx.rgb,tx.rgb*.4+vec3(.045,.034,.022),cm*.75*step(-.5,vMt+step(.9,vYk)));
 float kn=vK.y*smoothstep(.62-.3*vK.y,.72,fb(vMapUv*vec2(150.,120.)+vK.z*17.));tx.rgb=mix(tx.rgb,vec3(.13,.012,.010),kn*.85);
 ${l?`{float ku=1.-tx.a;tx.rgb=mix(tx.rgb,tR*(.26+dot(tx.rgb,vec3(.3,.59,.11))*1.05),min(.85,${isk!='b'?(l>1?'.10':'.03'):(l>1?'.52':'.34')}+ku*${l>1?'.6':'.45'})*step(-.5,vMt)*step(.7,vYk));}`:''}diffuseColor.rgb*=tx.rgb*1.12;float mt=max(0.,vMt)*(1.-kn);diffuseColor.rgb*=1.-yag*.2*(1.-mt);`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.86-yag*.38,.30+d1*.25-yag*.08,step(.5,mt));').replace('#include <normal_fragment_maps>',l?'':`{ // zırh pulu, zincir ve kumaş kıvrımı ışığa göre kabarır
 float kk=mix(.55,.9,step(.5,mt))*smoothstep(26.,5.,length(vViewPosition)*merc);vec3 sx=dFdx(vViewPosition),sy=dFdy(vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);const vec3 LM=vec3(.3,.59,.11);float y0=dot(texture2D(map,vMapUv).rgb,LM);vec2 yk_=clamp(vec2(dot(texture2D(map,vMapUv+dFdx(vMapUv)).rgb,LM),dot(texture2D(map,vMapUv+dFdy(vMapUv)).rgb,LM))-y0,-.25,.25);vec3 gr=sign(dt)*(yk_.x*r1+yk_.y*r2)*kk*.028;normal=normalize(abs(dt)*normal-gr);}`).replace('#include <emissivemap_fragment>',`
 if(atN>0)totalEmissiveRadiance+=diffuseColor.rgb*atesI(cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz,normalize((vec4(normal,0.)*viewMatrix).xyz))*1.1;
 {vec3 wv=normalize(vViewPosition),L=normalize((viewMatrix*vec4(gunY,0.)).xyz);float nv=max(0.,dot(normal,wv)),fr=pow(1.-nv,3.4),ark=max(0.,dot(-wv,L)*.5+.5);totalEmissiveRadiance+=(gunR*ark*max(0.,dot(normal,L)*.5+.5)*.4+gokU*.12)*fr*(.3+diffuseColor.rgb*2.);
 {vec3 rk=reflect(-wv,normal);float ci=max(0.,dot(rk,L)),cila=mt>.5?1.:yag*.35;totalEmissiveRadiance+=gunR*(pow(ci,260.)*3.4+pow(ci,38.)*.35)*cila;} // cila: asker döndükçe güneş zırhta gezer
 if(mt>.5){vec3 ry=(vec4(reflect(-wv,normal),0.)*viewMatrix).xyz;totalEmissiveRadiance+=gok(ry)*diffuseColor.rgb*(.55+fr);}}`)};
 m.customProgramCacheKey=()=>'as'+l+(isk=='b'?'b':'');
 const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});d.onBeforeCompile=q=>{Object.assign(q.uniforms,un());q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\n'+KOS(Math.max(1,l)).replace('varying vec4 vK;varying float vMt,vYk;','')).replace('#include <begin_vertex>','mat4 SK=dr();vec3 transformed=(SK*vec4(position*olc,1.)).xyz;')};d.customProgramCacheKey=()=>'ad'+Math.max(1,l);return[m,d]}
const YR=MOB?14:25,OR=MOB?38:78;
export const GK={yakin:null};
class Kit{constructor(ad,sah,kap,golge){this.ad=ad;this.isk=AG(ad).is_;this.kl=HR[this.isk].kl;const tr=ad=='kom'?0:+ad.at(-1);this.m=[0,1,2].map(l=>{const n=l?kap:Math.min(kap,AG(ad).is_=='b'?(MOB?26:130):(MOB?10:48)),g0=geo(ad,l),g=g0,[a,d]=malz(this.isk,l,g.userData.s,tr,g.userData.s,bul(ad).doku);
   // metal bayrağı normalin 4. bileşeninde gelir
   const N=g.attributes.normal,nM=new Float32Array(N.count),n3=new Int8Array(N.count*4);for(let i=0;i<N.count;i++){nM[i]=N.array[i*4+3]/127}g.setAttribute('nM',new THREE.BufferAttribute(nM,1));
   const iF=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4),iK=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);iF.setUsage(THREE.DynamicDrawUsage);iK.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iF',iF);g.setAttribute('iK',iK);const m=new THREE.InstancedMesh(g,a,n);m.customDepthMaterial=d;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.castShadow=golge;m.receiveShadow=true;m.frustumCulled=false;m.count=0;sah.add(m);return{m,iF,iK,n:0,kap:n}});if(golge)this.golge(sah)}
 // Gölgeyi en sade beden düşürür: ayrıntılı bedenin yerine, aynı yer ve hareket verisiyle çizilen eş. Ayrıntılı beden yalnız yakın gölge haritasına çizilir.
 golge(sah){const u=this.m[2].m;this.es=[0,1].map(l=>{const L=this.m[l],g=new THREE.BufferGeometry();for(const k of['position','normal','uv','aD','sB','sW'])g.setAttribute(k,u.geometry.attributes[k]);g.setIndex(u.geometry.index);g.setAttribute('iF',L.iF);g.setAttribute('iK',L.iK);
   const e=new THREE.InstancedMesh(g,u.material,1);e.instanceMatrix=L.m.instanceMatrix;e.customDepthMaterial=u.customDepthMaterial;e.castShadow=true;e.frustumCulled=false;e.count=0;e.visible=false;const kendi=l==0||!MOB,yak=c=>c===GK.yakin;
   e.onBeforeShadow=(a,b,c,k)=>{e.count=kendi&&yak(k)?0:L.n};e.onAfterShadow=()=>{e.count=0};L.m.castShadow=kendi;if(kendi){L.m.onBeforeShadow=(a,b,c,k)=>{L.m.count=yak(k)?L.n:0};L.m.onAfterShadow=()=>{L.m.count=L.n}}sah.add(e);return e})}
 sil(sah){for(const e of this.es||[]){sah.remove(e);e.geometry.dispose()}for(const l of this.m){sah.remove(l.m);l.m.geometry.dispose();l.m.material.dispose();l.m.customDepthMaterial.dispose();l.m.dispose()}}}
// Savrulan kılıcın izi: ağzın ucu ve dibi iskeletten okunur, son anlardaki yeri ince bir çelik parıltısı olarak kalır.
const yari=THREE.DataUtils.fromHalfFloat;
function kemik(isk,f,b,p,o){const im=HR[isk].t.image,d=im.data,i=(f*im.width+b*3)*4;for(let k=0;k<3;k++)o[k]=yari(d[i+k*4])*p[0]+yari(d[i+k*4+1])*p[1]+yari(d[i+k*4+2])*p[2]+yari(d[i+k*4+3]);return o}
// kılıç köşeleri: vuruşta en çok yol alan maden köşe uçtur, aynı kemikte ona en uzak maden köşe diptir
function agizBul(K){const g=K.m[0].m.geometry,P=g.attributes.position,B=g.attributes.sB.array,W=g.attributes.sW.array,M=g.attributes.nM.array,s=g.userData.s,c=K.kl.vurK1||K.kl[Object.keys(K.kl).find(k=>/^vur/.test(k))];if(!c)return null;let en=0,uc=-1;const o=[0,0,0],e=[0,0,0],pt=i=>[P.getX(i)*s,P.getY(i)*s,P.getZ(i)*s];
 for(let i=0;i<P.count;i++)if(M[i]>.5&&W[i*4]>250){const p=pt(i);let y=0;for(let k=0;k<c.n;k+=3){kemik(K.isk,c.b+k,B[i*4],p,o);if(k)y+=Math.hypot(o[0]-e[0],o[1]-e[1],o[2]-e[2]);e[0]=o[0];e[1]=o[1];e[2]=o[2]}if(y>en){en=y;uc=i}}
 if(uc<0)return null;const b=B[uc*4],u=pt(uc);let dip=null,dm=0;for(let i=0;i<P.count;i++)if(M[i]>.5&&B[i*4]==b&&W[i*4]>250){const p=pt(i),m=Math.hypot(p[0]-u[0],p[1]-u[1],p[2]-u[2]);if(m>dm){dm=m;dip=p}}
 return dm>.25&&dm<2.2?{b,u,d:dip.map((v,k)=>v+(u[k]-v)*.45)}:null}
class Iz{constructor(sah){this.N=MOB?5:10;this.L=7;const n=this.N*this.L*2,g=new THREE.BufferGeometry(),ix=[];this.p=new THREE.BufferAttribute(new Float32Array(n*3),3);this.r=new THREE.BufferAttribute(new Float32Array(n*4).fill(1),4);for(let a=0;a<this.N;a++)for(let i=0;i<this.L-1;i++){const o=(a*this.L+i)*2;ix.push(o,o+1,o+2,o+1,o+3,o+2)}g.setAttribute('position',this.p);g.setAttribute('color',this.r);g.setIndex(ix);
  this.m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide}));this.m.frustumCulled=false;this.m.visible=false;sah.add(this.m);this.a=new Map();this.g=[]}
 ekle(no,u,d){if(this.g.length<this.N)this.g.push([no,u,d])}
 bit(dt){const P=this.p.array,C=this.r.array,L=this.L,gun=Math.min(1,.12+(ortak.gunR.value.r+ortak.gunR.value.g)*.3),yeni=new Map();let n=0;C.fill(0);
  for(const[no,u,d]of this.g){const l=this.a.get(no)||[];if(dt>0)for(const s of l)s.t+=dt;const o=l[0],h=o&&dt>0?Math.hypot(u[0]-o.u[0],u[1]-o.u[1],u[2]-o.u[2])/dt:0;if(dt>0||!o)l.unshift({u,d,t:0,h:h>60?0:h});while(l.length>L||l.length&&l.at(-1).t>.13)l.pop();yeni.set(no,l);if(l.length<2)continue;
   for(let i=0;i<L;i++){const s=l[Math.min(i,l.length-1)],k=(n*L+i)*2,al=i>=l.length?0:Math.min(1,Math.max(0,s.h-7)/12)*Math.max(0,1-s.t/.13)*.34*gun;P.set(s.d,k*3);P.set(s.u,k*3+3);C.set([.86,.9,.94,0],k*4);C.set([.93,.95,.98,al],k*4+4)}n++}
  for(let i=n*L*6;i<P.length;i++)P[i]=0;this.a=yeni;this.g=[];this.m.visible=n>0;this.p.needsUpdate=this.r.needsUpdate=true}}
export class Ordu{
 constructor(sah){this.sah=sah;this.k={};this.c=new THREE.Vector3();this.f=new THREE.Vector3();this.zo=1}
 kur(liste,r0,r1){for(const k in this.k)this.k[k].sil(this.sah);this.k={};this.iz||=new Iz(this.sah);this.sah.add(this.iz.m);RT[0].set(r0);RT[1].set(r1);for(const[ad,n]of liste)if(H.ag[ad])this.k[ad]=new Kit(ad,this.sah,n,true)}
 sifir(cam,zo,film){this.yk=film?1:0;this.c.copy(cam.position);cam.getWorldDirection(this.f);this.zo=zo;const e=cam.matrixWorld.elements,ty=Math.tan(cam.fov*Math.PI/360),tx=ty*cam.aspect;this.r0=e[0];this.r1=e[1];this.r2=e[2];this.tx=tx;this.px=6.5*Math.sqrt(1+tx*tx);for(const k in this.k)for(const l of this.k[k].m)l.n=0}
 // f0,f1: iki komşu kare, fr aradaki yer; onc: önceki hareketin karesi + geçiş payı
 koy(ad,x,y,z,ry,rx,sc,f0,f1,fr,onc,vr,kan,tohum,ifade=0,a=null){if(this.giz)return;const K=this.k[ad];if(!K)return;const dx=x-this.c.x,dy=y-this.c.y,dz=z-this.c.z;{const on=dx*this.f.x+dy*this.f.y+dz*this.f.z;if(on<-6||Math.abs(dx*this.r0+dy*this.r1+dz*this.r2)>Math.max(0,on)*this.tx+this.px)return}const d=Math.sqrt(dx*dx+dy*dy+dz*dz)*this.zo*(K.isk=='b'?1:.92);const oz=this.oz,ben=oz&&Math.abs(oz.x-x)<.3&&Math.abs(oz.z-z)<.3;if((this.yk||oz)&&!ben&&d<(oz?K.isk=='b'?2.7:5.6:K.isk=='b'?3:5.2)&&dy<1.6)return;K.yr??=YR;const lq=a?.lq??1;let q=ben||d<K.yr*(lq==0?1.1:1)?0:d<OR*(lq==2?.94:1.06)?1:2;let L=K.m[q];if(q==0&&!ben&&L.n>=L.kap-1){K.tas=1;L=K.m[q=1]}if(L.n>=L.kap)return;if(a)a.lq=q;
  const i=L.n++,e=L.m.instanceMatrix.array,o=i*16,c=Math.cos(ry),s=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx);e[o]=c*sc;e[o+1]=0;e[o+2]=-s*sc;e[o+3]=0;e[o+4]=s*sx*sc;e[o+5]=cx*sc;e[o+6]=c*sx*sc;e[o+7]=0;e[o+8]=s*cx*sc;e[o+9]=-sx*sc;e[o+10]=c*cx*sc;e[o+11]=0;e[o+12]=x;e[o+13]=y;e[o+14]=z;e[o+15]=1;
  const F=L.iF.array,G=L.iK.array,j=i*4;F[j]=f0;F[j+1]=f1;F[j+2]=fr;F[j+3]=onc;if(q==0&&d<17&&vr!=null&&/^kilic/.test(ad)){if(K.ag===undefined)K.ag=agizBul(K);if(K.ag){const a=K.ag,w=p=>{const v0=kemik(K.isk,f0,a.b,p,[0,0,0]),v1=kemik(K.isk,f1,a.b,p,[0,0,0]),g=onc>0?onc%1:0,v2=g?kemik(K.isk,Math.floor(onc),a.b,p,[0,0,0]):v0,[X,Y,Z]=v0.map((v,k)=>(v+(v1[k]-v)*fr)*(1-g)+v2[k]*g);return[e[o]*X+e[o+4]*Y+e[o+8]*Z+x,e[o+5]*Y+e[o+9]*Z+y,e[o+2]*X+e[o+6]*Y+e[o+10]*Z+z]};this.iz.ekle(tohum,w(a.u),w(a.d))}}G[j]=vr;G[j+1]=kan;G[j+2]=tohum;G[j+3]=ifade}
 bit(dt=0){this.iz?.bit(dt);for(const k in this.k){const K=this.k[k];const L=K.m[0];K.yr??=YR;if(K.tas)K.yr=Math.max(3,K.yr*.93);else if(L.n<L.kap*.6)K.yr=Math.min(YR,K.yr*1.01);K.tas=0;K.es?.forEach((e,i)=>e.visible=K.m[i].n>0)}for(const k in this.k)for(const l of this.k[k].m){l.m.count=l.n;l.m.visible=l.n>0;if(l.n){for(const a of[l.m.instanceMatrix,l.iF,l.iK]){a.clearUpdateRanges();a.addUpdateRange(0,l.n*a.itemSize);a.needsUpdate=true}}}}
 // askerin yüzünün o anki yeri: iskeletten okunur, koşarken eğilen baş da izlenir
 kafa(a,y){const K=this.k[a.kk];if(!K||a.f0==null)return null;if(!K.yz){const g=K.m[0].m.geometry,P=g.attributes.position,Y=g.attributes.aY,B=g.attributes.sB,s=g.userData.s;let n=0,b=0;const p=[0,0,0];if(Y)for(let i=0;i<P.count;i++)if(Y.getZ(i)*8>.8&&Y.getW(i)*8>.6){p[0]+=P.getX(i)*s;p[1]+=P.getY(i)*s;p[2]+=P.getZ(i)*s;b=B.array[i*4];n++}K.yz=n?{p:p.map(v=>v/n),b}:{}}if(!K.yz.p)return null;
  const v=kemik(K.isk,a.f0,K.yz.b,K.yz.p,[0,0,0]),c=Math.cos(a.y),s=Math.sin(a.y),k=a.ssc||1;return[a.x+(c*v[0]+s*v[2])*k,y+v[1]*k,a.z+(-s*v[0]+c*v[2])*k]}
 klip(ad,k){return this.k[ad]?.kl[k]}
 // bir askerin hareketini ilerletir: a kendi durumunu taşır (kl, z, mx, b0)
 oynat(a,ad,k,ilerle,dt,{bas=0,tut=false}={}){const K=this.k[ad];if(!K)return null;let c=K.kl[k];if(!c){k=k.replace(/^vur.3$/,'vurK1').replace(/^hazir/,'rahat');c=K.kl[k]||Object.values(K.kl)[0]}
  if(a.kl!==k){a.b0=a.fr!=null?Math.floor(a.fr):-1;a.mx=a.b0>=0?.98:0;a.kl=k;a.fz=bas}a.fz+=ilerle;if(tut)a.fz=Math.min(.9999,a.fz);else a.fz-=Math.floor(a.fz);a.mx=Math.max(0,a.mx-dt*4.5);
  const t=a.fz*(tut?c.n-1:c.n),i=Math.floor(t);a.f0=c.b+Math.min(i,c.n-1);a.f1=c.b+(tut?Math.min(i+1,c.n-1):(i+1)%c.n);a.ff=t-i;a.ih=dt>0?ilerle*c.n/dt:0;a.fr=a.f0;a.on=a.mx>.01?a.b0+Math.min(.98,a.mx*a.mx*(3-2*a.mx)):0;return c}
}
