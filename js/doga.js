// Gerçek taramalardan ve fotoğraflardan çevre: zemin, ağaç, ot, kaya, kerpiç, duman, su.
import{resim}from'./indir.js?v=75';
import * as THREE from '../lib/three.module.min.js';
import{BITKI}from'./doga-veri.js?v=75';
const MOB=/Android|iPhone|iPad/.test(navigator.userAgent),SUR='1',V=THREE.Vector3;
export const ortak={uT:{value:0},bulut:{value:1},gokU:{value:new THREE.Color()},gokA:{value:new THREE.Color()},gunR:{value:new THREE.Color()},gunY:{value:new V(0,1,0)},yag:{value:0},merc:{value:1},ates:{value:Array.from({length:8},()=>new THREE.Vector4())},atD:{value:new Array(8).fill(0)},atN:{value:0},izT:{value:null},izN:{value:2048},izK:{value:new THREE.Vector4()},dlT:{value:null}};
const BEK=[],dk=(ad,o={})=>{const t=new THREE.Texture();BEK.push(resim('doku/'+(MOB&&/^(cam|cayir|duman)/.test(ad)?ad.replace('.','-k.'):ad)+'?v='+SUR,'harita').then(m=>{t.image=m;t.needsUpdate=true}));t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=o.tek?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;t.anisotropy=o.an??(MOB?4:8);if(o.ters)t.flipY=false;return t};
export const DK={ot:dk('zemin-ot.webp'),kuru:dk('zemin-kuru.webp'),orman:dk('zemin-orman.webp'),tas:dk('zemin-tas.webp'),duman:dk('duman.webp',{tek:1,an:1}),cam:dk('cam.webp',{tek:1}),cayir:dk('cayir.webp',{tek:1})};
// yüzey haritaları: fotoğrafın kendisinden eğim (normal), pürüz ve oyuk gölgesi çıkarılır; ek indirme yok
const YD={},YB=MOB?512:1024;
function yuzey(ad,kuv,pz){const c=document.createElement('canvas');c.width=c.height=YB;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(DK[ad].image,0,0,YB,YB);const a=x.getImageData(0,0,YB,YB).data,n=YB*YB,m=YB-1,h=new Float32Array(n),b=new Float32Array(n),t=new Float32Array(n),o=new Uint8Array(n*4),q=MOB?5:10,s=2*q+1;
 for(let i=0;i<n;i++)h[i]=(a[i*4]*.3+a[i*4+1]*.59+a[i*4+2]*.11)/255;
 for(let j=0;j<YB;j++){let w=0;for(let i=-q;i<=q;i++)w+=h[j*YB+(i&m)];for(let i=0;i<YB;i++){t[j*YB+i]=w/s;w+=h[j*YB+((i+q+1)&m)]-h[j*YB+((i-q)&m)]}}
 for(let i=0;i<YB;i++){let w=0;for(let j=-q;j<=q;j++)w+=t[(j&m)*YB+i];for(let j=0;j<YB;j++){b[j*YB+i]=w/s;w+=t[((j+q+1)&m)*YB+i]-t[((j-q)&m)*YB+i]}}
 const H=(i,j)=>{const k=(j&m)*YB+(i&m);return h[k]*.6+b[k]*1.2},kl=v=>v<0?0:v>255?255:v;
 for(let j=0;j<YB;j++)for(let i=0;i<YB;i++){const k=(YB-1-j)*YB+i,dx=(H(i+1,j)-H(i-1,j))*kuv,dy=(H(i,j-1)-H(i,j+1))*kuv,e=h[j*YB+i]-b[j*YB+i];o[k*4]=kl(127.5+dx*127);o[k*4+1]=kl(127.5+dy*127);o[k*4+2]=kl((pz-e*.7)*255);o[k*4+3]=kl((.86+e*1.9)*255)}
 const z=new THREE.DataTexture(o,YB,YB);z.wrapS=z.wrapT=THREE.RepeatWrapping;z.magFilter=THREE.LinearFilter;z.minFilter=THREE.LinearMipmapLinearFilter;z.generateMipmaps=true;z.anisotropy=MOB?4:8;z.needsUpdate=true;return z}
const yuzeyler=()=>{for(const[a,k,p]of[['ot',2.6,.86],['kuru',3.4,.82],['orman',3,.9],['tas',3.4,.7]])try{YD[a]=yuzey(a,k,p)}catch(e){const z=new THREE.DataTexture(new Uint8Array([128,128,220,255]),1,1);z.needsUpdate=true;YD[a]=z}};
// ışığa göre kabartı: renk değişiminden yüzey eğimi
const KABAR=(y,g)=>`{float yk_=${y};float dd=length(vViewPosition),kk=${g}*smoothstep(150.,15.,dd);vec3 sx=dFdx(vViewPosition),sy=dFdy(vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(dFdx(yk_)*r1+dFdy(yk_)*r2)*kk;normal=normalize(abs(dt)*normal+gr);}`;
// Meşale, kamp ateşi, yangın ve namlu alevi: yere ve askere gerçek ışık verir (atesI), ıslak yerde ve suda yansır (atesY)
export const ATESF=`uniform vec4 ates[8];uniform float atD[8];uniform int atN;
vec3 atesI(vec3 w,vec3 n){vec3 t=vec3(0.);for(int i=0;i<8;i++){if(i>=atN)break;vec3 l=ates[i].xyz-w;float d=dot(l,l);if(d>700.)continue;t+=vec3(1.,.44,.13)*atD[i]*max(0.,dot(n,l)*inversesqrt(d)*.75+.25)/(2.+d)*smoothstep(700.,150.,d);}return t;}
vec3 atesY(vec3 w,vec3 r,float p){vec3 t=vec3(0.);for(int i=0;i<8;i++){if(i>=atN)break;vec3 l=normalize(ates[i].xyz-w);float q=max(0.,dot(r,l));t+=vec3(1.,.50,.17)*ates[i].w*(pow(q,p)+pow(q,p*.14)*.05);}return t;}
`;
export const atesUn=()=>({ates:ortak.ates,atD:ortak.atD,atN:ortak.atN});
export const GOKF='uniform float merc;uniform vec3 gokU,gokA,gunR,gunY;vec3 gok(vec3 r){return mix(gokA,gokU,clamp(r.y*1.5,0.,1.))+gunR*pow(max(0.,dot(r,gunY)),60.)*1.5;}';
export const gokUn=()=>({merc:ortak.merc,gokU:ortak.gokU,gokA:ortak.gokA,gunR:ortak.gunR,gunY:ortak.gunY});
export const hazirla=()=>Promise.all(BEK).then(yuzeyler);
const GUR=`float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.13+7.)*.3+vn(p*4.31+3.)*.15;}
float blt(vec2 p,float t){return smoothstep(.38,.66,fb(p*.011+vec2(t*.0035,t*.0012)));}`;
// ---- zemin
const CN=256;let ct=null,cv=null,kirli=false,ctZ=0,BO=[380,390];
export function zemin(boy,{agirlik,ton,kuruluk=0,kar=0,saban=0,cag}){BO=boy;cv=new Uint8Array(CN*CN*4);for(let j=0;j<CN;j++)for(let i=0;i<CN;i++){const a=agirlik((i+.5)/CN*boy[0]-boy[0]/2,(j+.5)/CN*boy[1]-boy[1]/2),k=(j*CN+i)*4;for(let q=0;q<4;q++)cv[k+q]=Math.max(0,Math.min(255,a[q]*255))}
 ct?.dispose();ct=new THREE.DataTexture(cv,CN,CN);ct.magFilter=ct.minFilter=THREE.LinearFilter;ct.needsUpdate=true;
 const m=new THREE.MeshStandardMaterial({roughness:.9,metalness:0});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{...gokUn(),...atesUn(),izT:ortak.izT,izN:ortak.izN,izK:ortak.izK,yag:ortak.yag,nO:{value:YD.ot},nK:{value:YD.kuru},nF:{value:YD.orman},nT:{value:YD.tas},tO:{value:DK.ot},tK:{value:DK.kuru},tF:{value:DK.orman},tT:{value:DK.tas},tM:{value:ct},ton:{value:new THREE.Color(ton)},kuruluk:{value:kuruluk},kar:{value:kar},saban:{value:saban},boy:{value:new THREE.Vector2(...boy)},uT:ortak.uT,blk:ortak.bulut});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wP;varying float eg;').replace('#include <begin_vertex>','#include <begin_vertex>\nwP=position;eg=normal.y;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 wP;varying float eg;uniform sampler2D tO,tK,tF,tT,tM;uniform vec3 ton;uniform float kuruluk,kar,uT,blk,yag,saban;uniform vec2 boy;uniform sampler2D nO,nK,nF,nT,izT;uniform float izN;uniform vec4 izK;vec2 ZG;vec2 zo;float zh(vec2 z){return z.g*(1.-z.r)*.6-z.r;}${GUR}${GOKF}${ATESF}
const mat2 DN=mat2(.79,-.61,.61,.79);vec4 YZ;float SU_;
vec4 yz(sampler2D t,vec2 p,float n,vec2 a,vec2 b){vec4 q=textureGrad(t,p,a,b);vec4 w=textureGrad(t,DN*p*.41+.37,DN*a*.41,DN*b*.41);q.xy=q.xy*2.-1.;w.xy=(w.xy*2.-1.)*DN*.8;return mix(q,w,n);}
// su birikintisine düşen damlaların halkaları
vec2 hlk(vec2 p){vec2 g=vec2(0.);for(int i=0;i<2;i++){vec2 q=p*(1.3+float(i)*.7)+float(i)*3.7,c=floor(q),f=fract(q)-.5;float r=hs(c),t=fract(uT*1.1+r);f-=(vec2(hs(c+7.),hs(c+3.))-.5)*.5;float d=length(f);g+=f/(d+.01)*sin((d-t*.45)*46.)*smoothstep(.09,0.,abs(d-t*.45))*(1.-t);}return g;}
float YK;
vec3 ck(sampler2D t,vec2 p,float n){return mix(texture2D(t,p).rgb,texture2D(t,DN*p*.41+.37).rgb,n);}
float lm(vec3 c){return dot(c,vec3(.3,.59,.11));}`).replace('#include <map_fragment>',`
 vec2 P=wP.xz;${MOB?'':`{float yk=smoothstep(24.,9.,length(vViewPosition)*merc);if(yk>0.){vec3 vd=normalize(cameraPosition-wP);float m0=smoothstep(.3,.6,texture2D(tM,P/boy+.5).r),h=mix(texture2D(tO,P*.13).g,texture2D(tK,P*.085).g*1.2,m0);P-=vd.xz/max(.35,vd.y)*(.42-h)*.17*yk*(1.-kar*.8);}}`}float n1=fb(P*.055),n2=fb(P*.31+9.),n3=vn(P*1.7),kr=smoothstep(.3,.7,vn(P*.16+4.));vec4 M=texture2D(tM,P/boy+.5);
 vec3 o=ck(tO,P*.13,kr),k=ck(tK,P*.085,kr),f=ck(tF,P*.12,kr),t=ck(tT,P*.1,kr);
 float lo=lm(o);o=mix(vec3(lo),o,.60)*ton*2.0;float ls=mix(lo,.2,.45);vec3 sm=vec3(1.02,.86,.52)*(ls*1.75+.03);o=mix(o,sm,clamp(smoothstep(.46,.74,n1+kuruluk*.42+(n2-.5)*.35)*.7+kuruluk*.3,0.,1.));
 k=mix(vec3(lm(k)),k,.52)*vec3(1.,.93,.84)*1.25;f=mix(vec3(lm(f)),f,.6)*vec3(.95,.92,.78);t=mix(vec3(lm(t)),t,.7)*.95;
 float g=(n2-.5)*.75+(n3-.5)*.28;
 float wK=smoothstep(.36,.62,M.r+g*.62+(.42-lm(k))*.3),wF=smoothstep(.32,.68,M.g+g*.5),wT=smoothstep(.36,.62,M.b+g*.55+(1.-eg)*1.1);
 vec3 c=mix(o,f,wF);c=mix(c,t,wT);c=mix(c,k,wK);c*=mix(1.,.52,smoothstep(.25,.9,M.a+(n2-.5)*.4));
 if(kar>0.){float ks=clamp(kar*1.25-wK*.55-wF*.25+(n2-.5)*.6-(1.-eg)*1.3,0.,1.);c=mix(c*.8,vec3(.52,.565,.63)*(.80+.16*n3+.22*n1+(n2-.5)*.18),smoothstep(.28,.6,ks));}
 if(saban>0.){float sf=sin(P.x*3.6+n1*1.4),su=smoothstep(110.,25.,length(vViewPosition)*merc)*.75+.25;c*=mix(1.,.66+.34*smoothstep(-.5,.7,sf),saban*su);}
 c*=.80+.42*n1;c*=mix(1.,mix(.66,1.06,blt(P,uT)),blk);YK=lm(c);
 {vec2 gx=dFdx(P),gy=dFdy(P);float a3=wK,a2=wT*(1.-wK),a1=wF*(1.-wT)*(1.-wK),a0=(1.-wF)*(1.-wT)*(1.-wK);YZ=vec4(0.);if(a0>.03)YZ+=yz(nO,P*.13,kr,gx*.13,gy*.13)*a0;if(a3>.03)YZ+=yz(nK,P*.085,kr,gx*.085,gy*.085)*a3;if(a1>.03)YZ+=yz(nF,P*.12,kr,gx*.12,gy*.12)*a1;if(a2>.03)YZ+=yz(nT,P*.1,kr,gx*.1,gy*.1)*a2;}
 float nem=clamp(M.a*.9+yag*.5,0.,1.);SU_=yag*smoothstep(.53,.60,n1*.62+M.a*.2+M.r*.16+(n2-.5)*.16)*smoothstep(.86,.95,eg);
 // ayak izleri: karda basılan yer çöker ve mavileşir, kenarı kabarıp ışık alır; çamurda iz suyla dolar
 ZG=vec2(0.);zo=vec2(0.);if(izK.x+izK.y>0.){vec3 vd=normalize(cameraPosition-wP);vec2 zu=P/200.+.5;float zr=texture2D(izT,zu).r;zu-=vd.xz/max(.4,vd.y)*izK.z*zr/200.;if(max(abs(zu.x-.5),abs(zu.y-.5))<.495){float e=1./izN;zo=texture2D(izT,zu).rg;float h0=zh(zo);ZG=vec2(zh(texture2D(izT,zu+vec2(e,0.)).rg)-h0,zh(texture2D(izT,zu+vec2(0.,e)).rg)-h0)*izK.z*izN/200.;ZG=clamp(ZG,-1.4,1.4);
  float kn=zo.g*(1.-zo.r);c=mix(c,c*vec3(.56,.64,.78),zo.r*izK.x*.85);c*=1.+kn*izK.x*.16;c=mix(c,vec3(.105,.080,.055)*(.65+.7*n3),izK.y*min(.88,zo.r+kn*.9));ZG*=1.-.55*izK.y;SU_=max(SU_,izK.y*smoothstep(.40,.78,zo.r)*smoothstep(.72,.88,eg));nem=max(nem,izK.y*(.55*wK+.7*kn));}}
 c*=mix(1.,YZ.a,1.-kar*.6);c*=1.-yag*.18;c=mix(c,c*vec3(.42,.40,.38),SU_);diffuseColor.rgb=c;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(clamp(YZ.b+.06,.45,1.),.34,nem*.75);roughnessFactor=mix(roughnessFactor,.07,SU_);if(kar>0.)roughnessFactor=mix(roughnessFactor,.55,kar*.7);').replace('#include <emissivemap_fragment>',`
 {vec3 wn=normalize((vec4(normal,0.)*viewMatrix).xyz),wv=normalize(cameraPosition-wP);float F=pow(1.-max(0.,dot(wn,wv)),4.);totalEmissiveRadiance+=gok(reflect(-wv,wn))*(SU_*(.10+.22*izK.y*zo.r+.75*F)+(1.-SU_)*(1.-roughnessFactor)*(.02+.16*F))*.8;if(atN>0)totalEmissiveRadiance+=diffuseColor.rgb*atesI(wP,wn)*(1.-SU_*.7)+atesY(wP,reflect(-wv,wn),90.)*SU_*(.25+.75*F);}`).replace('#include <opaque_fragment>','#include <opaque_fragment>\n gl_FragColor.a=1.-SU_*.9;').replace('#include <normal_fragment_maps>',`
 {vec2 gg=(YZ.xy+vec2(cos(P.x*3.6+n1*1.4)*.42*saban,0.))*mix(1.,.45,kar)*(1.-SU_)*.85+ZG*(1.-SU_)*(1.-SU_)*.9+hlk(wP.xz)*SU_*yag*.22*smoothstep(90.,20.,length(vViewPosition)*merc);vec3 wn=(vec4(normal,0.)*viewMatrix).xyz;wn=mix(wn,vec3(0.,1.,0.),SU_*.8);normal=normalize((viewMatrix*vec4(normalize(wn-vec3(gg.x,0.,gg.y)),0.)).xyz);}`)};return m}
export const toprakDoku=()=>ct;
// savaş toprağı çiğner: otlar çamura döner
export function cigne(x,z,r,k){if(!cv)return;const i0=(x/BO[0]+.5)*CN,j0=(z/BO[1]+.5)*CN,q=r/BO[0]*CN;for(let j=Math.max(0,Math.floor(j0-q));j<=Math.min(CN-1,j0+q);j++)for(let i=Math.max(0,Math.floor(i0-q));i<=Math.min(CN-1,i0+q);i++){const d=Math.hypot(i+.5-i0,j+.5-j0)/q;if(d<1){const a=(j*CN+i)*4;cv[a]=Math.min(225,cv[a]+k*(1-d)*255);cv[a+3]=Math.min(120,cv[a+3]+k*.35*(1-d)*255)}}kirli=true}
export function guncelle(dt){ortak.uT.value+=dt;ctZ-=dt;if(kirli&&ctZ<0){ct.needsUpdate=true;kirli=false;ctZ=.8}}
// ---- bitkiler: gerçek modelin sekiz yönden, üç yükseklikten çekilmiş görüntüsü
const KARE=new THREE.PlaneGeometry(2,2);
function bmat(set,{renk='#fff',kes=.36,golge=false,sal=1,parlak=1,kar=0,buyuk=0}={}){const B=BITKI[set],n=B.tur.length,ub=B.tur.flatMap(t=>[t[0],t[1]]),kod=`
attribute float iT;varying vec2 vU;varying vec3 vNw,vPw;uniform float uT;uniform vec2 uB[${n}];
vec3 yer(){vec3 c=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float s=length(instanceMatrix[1].xyz);int ti=int(iT+.5);vec2 b=uB[ti]*s;vec3 m=c+vec3(0.,b.y,0.);
 vec3 D=${golge?'vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])':'normalize(cameraPosition-m)'};float th=atan(instanceMatrix[2][0],instanceMatrix[2][2]),ya=atan(D.x,D.z)-th,sut=mod(floor(ya/6.28318*8.+.5),8.),el=asin(clamp(D.y,-1.,1.)),sat=el<.436?0.:el<.89?1.:2.;
 vec3 sg=normalize(cross(vec3(0.,1.,0.),D)),yk=cross(D,sg);vec2 q=position.xy;vU=vec2((sut+.5+q.x*.492)/8.,1.-(iT*3.+sat+.5-q.y*.492)/${(n*3).toFixed(1)});
 vNw=normalize(sg*q.x*.9+yk*(q.y*.6+.25)+D*.55+vec3(0.,.45,0.));float ru=(q.y*.5+.5);vec3 p=m+(sg*q.x+yk*q.y)*b.x;p+=sg*sin(uT*1.3+c.x*.21+c.z*.17)*b.x*.022*ru*ru*${sal.toFixed(2)};vPw=c;${golge?'':'if(distance(cameraPosition,m)<4.+b.x)p=m;'}${!golge&&set=='cayir'&&!buyuk?`{float ky=smoothstep(${MOB?'9.,16.':'15.,26.'},distance(cameraPosition,m));p=mix(c,p,ky);}`:''}return p;}`;
 const m=golge?new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}):new THREE.MeshLambertMaterial({color:renk});m.side=THREE.DoubleSide;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tA:{value:DK[set]},uT:ortak.uT,blk:ortak.bulut,uB:{value:ub},gunR:ortak.gunR,gunY:ortak.gunY});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>'+kod).replace('#include <project_vertex>','vec4 mvPosition=viewMatrix*vec4(yer(),1.);gl_Position=projectionMatrix*mvPosition;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec2 vU;varying vec3 vNw,vPw;uniform sampler2D tA;uniform float uT,blk;uniform vec3 gunR,gunY;${GUR}`).replace('#include <map_fragment>',golge?'if(texture2D(tA,vU).a<.34)discard;':`vec4 ta=texture2D(tA,vU,-.75);if(ta.a<${kes.toFixed(2)})discard;diffuseColor.rgb*=ta.rgb*${parlak.toFixed(2)}*(.82+.36*hs(floor(vPw.xz*3.)))*mix(1.,mix(.7,1.06,blt(vPw.xz,uT)),blk);${kar?`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.67,.74),smoothstep(.35,.85,vNw.y*.75+(vn(vU*vec2(190.,300.)+vPw.xz)*.6+vn(vU*vec2(420.,660.))*.4)*.55-.12)*${kar.toFixed(2)});`:''}`);
  if(!golge)s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','{vec3 bv=normalize(vPw-cameraPosition);float ge=pow(max(0.,dot(bv,gunY)*.5+.5),3.),kn=pow(1.-abs(dot(vNw,bv)),2.);totalEmissiveRadiance+=diffuseColor.rgb*gunR*(ge*.26+ge*kn*.3);}').replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize((viewMatrix*vec4(vNw,0.)).xyz);vec3 nonPerturbedNormal=normal;')};
 m.customProgramCacheKey=()=>[set,golge,kes,sal,parlak,kar,buyuk].join();return m}
// liste: [x,z,ölçek,dönüş,tür]
export function bitki(set,liste,gz,{golge=true,...o}={}){const n=Math.max(1,liste.length),g=KARE.clone(),it=new Float32Array(n),m=new THREE.InstancedMesh(g,bmat(set,o),n),d=new THREE.Object3D();liste.forEach(([x,z,s,r,t],i)=>{d.position.set(x,gz(x,z)-(set=='cam'&&(Math.abs(x)>86||z<-90||z>95)?.75:.06)*s,z);d.rotation.set(0,r,0);d.scale.setScalar(s);d.updateMatrix();m.setMatrixAt(i,d.matrix);it[i]=t});g.setAttribute('iT',new THREE.InstancedBufferAttribute(it,1));m.count=liste.length;m.frustumCulled=false;m.castShadow=golge;m.receiveShadow=false;if(golge)m.customDepthMaterial=bmat(set,{...o,golge:true});return m}
// ---- kaya
const hk=(x,y,z)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1440662683)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296},g3=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=t=>t*t*(3-2*t),a=f(x-i),b=f(y-j),c=f(z-k),L=(p,q,t)=>p+(q-p)*t;return L(L(L(hk(i,j,k),hk(i+1,j,k),a),L(hk(i,j+1,k),hk(i+1,j+1,k),a),b),L(L(hk(i,j,k+1),hk(i+1,j,k+1),a),L(hk(i,j+1,k+1),hk(i+1,j+1,k+1),a),b),c)};
// kırık yüzeyli taş: rastgele düzlemlerle kesilmiş, sonra aşınmış küre
const tasYap=(no,ay)=>{const g=new THREE.IcosahedronGeometry(1,ay),p=g.attributes.position,v=new V(),D=[];for(let i=0;i<13;i++){const a=hk(i,no,1)*6.283,y=hk(i,no,2)*1.7-.6,k=Math.sqrt(Math.max(0,1-y*y));D.push([new V(Math.cos(a)*k,Math.min(1,y),Math.sin(a)*k),.58+hk(i,no,3)*.32])}
 const sx=[1.15,1,.85,1.3][no],sy=[.8,1.1,1.35,.65][no],c=new Float32Array(p.count*3),uv=g.attributes.uv;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);let r=1.05;for(const[n,d]of D){const t=v.dot(n);if(t>.01)r=Math.min(r,d/t)}const o=no*31,a=g3(v.x*2.6+o,v.y*2.6,v.z*2.6),b=g3(v.x*7+o,v.y*7,v.z*7),e=g3(v.x*17+o,v.y*17,v.z*17);r*=.9+a*.16+(b-.5)*.09+(e-.5)*.035;const X=v.x*r*sx,Y=v.y*r*sy,Z=v.z*r,ko=.62+.34*Math.min(1,Math.max(0,Y+.75))+(b-.5)*.5+(e-.5)*.35;p.setXYZ(i,X,Y,Z);const yo=Math.max(0,Math.min(1,(v.y-.25)*1.5+(a-.5)*2.4))*.55;c.set([ko*(1-yo*.32),ko*(1-yo*.1),ko*(1-yo*.5)],i*3);const ax=Math.abs(v.x),ay=Math.abs(v.y),az=Math.abs(v.z);uv.setXY(i,(ax>ay&&ax>az?Z:X)*.42,(ay>ax&&ay>az?Z:Y)*.42)}g.setAttribute('color',new THREE.BufferAttribute(c,3));
 // yumuşak ama kırıkları belli normaller
 const h=new Map(),n=new Float32Array(p.count*3),a=new V(),b=new V(),e=new V(),key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(t=>Math.round(t*900)).join();for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);e.fromBufferAttribute(p,i+2).sub(a);b.cross(e);for(let q=0;q<3;q++){const k=key(i+q),t=h.get(k)||[0,0,0];t[0]+=b.x;t[1]+=b.y;t[2]+=b.z;h.set(k,t)}}for(let i=0;i<p.count;i++){const t=h.get(key(i)),l=Math.hypot(...t)||1;n.set([t[0]/l,t[1]/l,t[2]/l],i*3)}g.setAttribute('normal',new THREE.BufferAttribute(n,3));return g};
export const kayaGeo=[0,1,2,3].map(n=>tasYap(n,MOB?5:8)),tasGeo=[0,1,2,3].map(n=>tasYap(n,1));
// Üç yönlü kaplama: doku üç eksenden birden serilir ve yüzeyin yönüne göre karışır, dik yüzde çizgi çizgi uzamaz. Küçük ölçekli ikinci kat ayrıntı verir, üst yüz yosun ve toz tutar.
export const kayaMat=(renk,yosun=.35)=>{const m=new THREE.MeshLambertMaterial({map:DK.kuru,color:renk,vertexColors:true});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 tP,tN,tW;').replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 tP=position*length(instanceMatrix[1].xyz)+instanceMatrix[3].xyz*.37;tW=mat3(instanceMatrix)*normal;
 #else
 tP=position;tW=normal;
 #endif
 tN=normal;`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 tP,tN,tW;float tL;`).replace('#include <map_pars_fragment>',`#include <map_pars_fragment>
float uc(vec3 p,vec3 b){float t=0.;if(b.x>.02)t+=texture2D(map,p.zy).g*b.x;if(b.y>.02)t+=texture2D(map,p.xz).g*b.y;if(b.z>.02)t+=texture2D(map,p.xy).g*b.z;return t;}
vec3 uc3(vec3 p,vec3 b){vec3 t=vec3(0.);if(b.x>.02)t+=texture2D(map,p.zy).rgb*b.x;if(b.y>.02)t+=texture2D(map,p.xz).rgb*b.y;if(b.z>.02)t+=texture2D(map,p.xy).rgb*b.z;return t;}`).replace('#include <map_fragment>',`vec3 b_=pow(abs(normalize(tN)),vec3(5.));b_/=b_.x+b_.y+b_.z;vec3 a_=uc3(tP*.21,b_);float ay=uc(tP*.55+.3,b_),l_=dot(a_,vec3(.3,.59,.11))*.70+ay*.30;tL=l_;diffuseColor.rgb*=mix(vec3(l_),a_,.18)*(.55+l_*2.2)*2.05;float us=smoothstep(.45,.9,normalize(tW).y+(ay-.3)*.6);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.78,.92,.52),us*${yosun.toFixed(2)});`).replace('#include <normal_fragment_maps>',KABAR('tL','.12'))};m.customProgramCacheKey=()=>'kaya'+yosun;return m};
// ---- kerpiç
export const kerpicMat=()=>{const m=new THREE.MeshLambertMaterial({vertexColors:true,map:DK.kuru});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec3 a_=texture2D(map,vMapUv).rgb,b_=texture2D(map,vMapUv*.31+.2).rgb;float l_=dot(a_,vec3(.33));vec3 e_=mix(a_,b_,.4);diffuseColor.rgb*=mix(vec3(dot(e_,vec3(.3,.59,.11))),e_,.6)*(1.1+l_*1.3)*2.1;').replace('#include <normal_fragment_maps>',KABAR('texture2D(map,vMapUv,1.6).g','.16'))};return m};
// ---- su
export function suMat({ust,alt,gunes,yon,koyu,akis,uz=380,gen=13,eks=0}){return new THREE.ShaderMaterial({transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,uniforms:{uT:ortak.uT,dlT:ortak.dlT,...atesUn(),tF:{value:akis},ol:{value:new THREE.Vector3(uz,gen,eks)},a:{value:new THREE.Color(ust)},b:{value:new THREE.Color(alt)},s:{value:new THREE.Color(gunes)},y:{value:new V(...yon).normalize()},d:{value:new THREE.Color(koyu)}},vertexShader:'varying vec3 w;varying vec2 u;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:`varying vec3 w;varying vec2 u;uniform float uT;uniform vec3 a,b,s,y,d,ol;uniform sampler2D tF,dlT;${GUR}${ATESF}float DH(vec2 q){return texture2D(dlT,q).r;}
 float H0(vec2 p){return vn(p*vec2(.75,1.5))*.6+vn(p*vec2(1.9,3.2)+3.)*.3+vn(p*vec2(4.4,6.)+uT*.3)*.14;}
 // akış haritası: desen akıntıyla sürüklenir, iki evre birbirine geçer, böylece hiç uzayıp bozulmaz
 vec2 ak,f1_,f2_;float ev;float H(vec2 p){return mix(H0(p-ak*f1_.x),H0(p-ak*f2_.x+vec2(17.3,5.1)),ev);}
 void main(){vec4 F=texture2D(tF,u);ak=(F.rg*2.-1.)*2.05*1.9;float f0=fract(uT*.42+vn(u*vec2(60.,3.))*.4);f1_=vec2(f0);f2_=vec2(fract(f0+.5));ev=abs(f0-.5)*2.;vec2 p=vec2((u.x-.5)*ol.x,(.5-u.y)*ol.y);float h=H(p),e=.12;vec3 n=normalize(vec3(h-H(p+vec2(e,0.)),e*(5.5-F.a*2.),h-H(p+vec2(0.,e))));float dh=0.;{vec2 q=vec2(p.x/200.+.5,p.y/ol.y+.5),e2=vec2(.2/200.,.2/ol.y);if(abs(q.x-.5)<.495){dh=DH(q);n=normalize(n-vec3(DH(q+vec2(e2.x,0.))-DH(q-vec2(e2.x,0.)),0.,DH(q+vec2(0.,e2.y))-DH(q-vec2(0.,e2.y)))*2.6);}}if(ol.z>.5)n=vec3(n.z,n.y,-n.x);vec3 v=normalize(cameraPosition-w),r=reflect(-v,n);float f=.05+.95*pow(1.-max(0.,dot(n,v)),4.);vec3 g=mix(b,a,clamp(r.y*.95,0.,1.));vec3 c=mix(d*(.8+h*.5),g,clamp(f*1.1+.10,0.,.62))+s*pow(max(0.,dot(r,y)),140.)*2.2;c+=clamp(dh,0.,.5)*.35*a;vec3 atY=atN>0?atesY(w,r,70.)*(.35+.65*f)*1.4:vec3(0.);float k=abs(u.y-.5)*2.;float sg=smoothstep(.42,.86,k);vec2 kp=p*1.15+n.xz*.8;float k1=abs(vn(kp+uT*.35)-.5),k2=abs(vn(kp*1.7-uT*.3+4.)-.5),ks=pow(1.-min(1.,(k1+k2)*2.3),5.);{vec2 yp=p+n.xz*(1.8+3.2*(1.-sg));float t1=vn(yp*2.6),t2=vn(yp*6.3+7.);vec3 yt=mix(vec3(.2,.16,.11),vec3(.36,.31,.22),t1)*(.86+.28*smoothstep(.5,.7,t2));yt*=mix(vec3(.35,.55,.6),vec3(1.),sg)*(.5+.55*max(0.,y.y));c=mix(c,yt,(1.-f)*mix(.11,.78,sg));}c+=ks*sg*s*.22*max(0.,y.y);c=mix(c,vec3(.62,.63,.58),smoothstep(.74,.95,k+(vn(p*2.+vec2(uT*.7,0.))-.5)*.35)*.4);{float sd=F.b*4.5-.5,ky=vn(p*vec2(2.4,4.)-ak*f1_.x*2.4)*(1.-ev)+vn(p*vec2(2.4,4.)-ak*f2_.x*2.4+9.)*ev,ko=max(smoothstep(.42,.02,sd+(ky-.5)*.5),F.a*1.15*smoothstep(.42,.72,ky+F.a*.22));c=mix(c,vec3(.74,.76,.73)*(.55+.5*y.y)*mix(vec3(1.),s,.4),clamp(ko,0.,1.)*.72);}c+=atY;gl_FragColor=vec4(c,smoothstep(1.,.8,k)*.93);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`})}
// ---- gökyüzü bulutu için ortak gürültü
export const GURULTU=GUR;
