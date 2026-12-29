// Yakın yüzler: kameraya en yakın birkaç askerin başı, fotoğraftan kurulmuş ayrıntılı başla değişir (araclar/model/yuz). Göz kırpar, bakışını gezdirir, bağırınca çenesi açılır, kaşını çatar.
// Uzaktaki askerler eski sade başlarıyla kalır; dosya inmezse oyun aynen sürer.
import{indir,resim}from'./indir.js?v=75';
import*as THREE from'../lib/three.module.min.js';
import{GURULTU,GOKF,gokUn,ortak,ATESF,atesUn}from'./doga.js?v=75';
const MOB=/Android|iPhone|iPad/.test(navigator.userAgent),V='2',BOL=.53;
export const YAKIN=MOB?6:12,YUZ_D=MOB?11:17;
let H=null,BUF=null,DK=[],BAS=null;
const dok=im=>{const t=new THREE.Texture(im);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=MOB?4:8;t.needsUpdate=true;return t};
export async function yuzYukle(){const b=await new Response((await indir('model/yuz.bin?v='+V,'yüzler')).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new Uint32Array(b,0,1)[0],h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),im=await Promise.all([...h.map(k=>resim(`model/yuz-${k.ad}-${MOB?'k':'b'}.webp?v=${V}`,'yüzler')),resim('model/yuz-bas.webp?v='+V,'yüzler')]);BUF=b.slice(4+n);DK=im.slice(0,-1).map(dok);BAS=dok(im.at(-1));H=h}
export const yuzHazir=()=>!!H;
const KOSE=`attribute vec4 nj,uvv,tw,kB;attribute vec3 kO,kG;uniform vec4 iA[${YAKIN*9}];uniform float agz,gzz;varying vec4 yM;uniform float mm;uniform vec3 mens;varying vec4 yU;varying vec4 yT;varying vec3 yP,yE;varying float yS,yTip;
// mimik: x gülümseme (eksi: dudak ucu düşer), y gözü kısma, z ağzın eğriliği
float tepe(float a,float b){return exp(-a*a/b);}
vec3 mimik(vec3 p,vec4 m){float s=sign(p.x),ax=abs(p.x),on=smoothstep(-.10,-.24,p.y),g=m.x*(1.+s*m.z);vec3 d=vec3(0.);
 float ag=tepe(ax-.088,.0020)*tepe(p.z-agz,.0016)*on,yn=tepe(ax-.125,.0030)*tepe(p.z-agz-.105,.0040)*on,al=tepe(ax-.116,.0032)*tepe(p.z-gzz+.050,.0005)*on;
 if(g>0.)d+=vec3(s*.022,.008,.032)*ag*g+vec3(s*.004,-.009,.011)*yn*g;else d+=vec3(-s*.002,.0,.020)*ag*g+vec3(0.,.0,-.006)*tepe(ax,.004)*tepe(p.z-agz+.05,.0012)*on*g;
 d.z+=(.012*max(0.,m.y)+.006*max(0.,g))*al;d+=vec3(0.,-.004,.006)*yn*max(0.,m.y);return d;}
vec3 cen(vec3 p,float a){vec3 d=p-mens;float c=cos(a),s=sin(a);return mens+vec3(d.x,d.y*c-d.z*s,d.y*s+d.z*c);}
vec3 yer(vec3 q,vec4 iY,out float by){float b=clamp((-.36-q.z)/.14,0.,1.);by=b*.85;q*=BOL;float x=q.x,yn=abs(iY.w),sp=step(1.5,yn)*step(yn,5.);if(yn<1.){float k=yn*.92,ax=abs(x);x=sign(x)*(ax>k?k+(ax-k)*(yn<.165?.14:.34):ax);}float y=q.y+iY.y;float us=smoothstep(-.02,.16,q.z);y=yn<1.?(y>.085?.085+(y-.085)*mix(.55,.22,us):y):y;if(sp>.5){float u=smoothstep(.10,.17,y);x*=1.-.14*u;y=y>.12?.12+(y-.12)*.72:y;}if(yn<1.)x*=1.-.16*us*smoothstep(-.10,.05,y);float z=q.z+iY.z,zg=iY.z+.134*BOL;z-=b*.16;z=z>zg+.10?zg+.10+(z-zg-.10)*(yn<1.?.55:.95):z;if(sp>.5)z=mix(z,iY.z-.09+(z-iY.z+.09)*.74,smoothstep(.085,.15,y));if(iY.w<0.)y-=.022*(1.-by);if(yn<1.)z-=smoothstep(.055,.10,y)*smoothstep(-.02,.10,z-iY.z)*.085;return vec3(x*(1.+b*.12)+iY.x,y+b*.03,z);}
`;
const RENK=`varying vec4 yM;uniform float agz,gzz;varying vec4 yU,yT;varying vec3 yP,yE;varying float yS,yTip;uniform sampler2D mB;uniform vec3 iris;uniform float yag,ark_;
vec3 L2(vec3 c){return pow(c,vec3(2.2));}
`;
class Bas{constructor(k,no,sah){const g=this.g=new THREE.InstancedBufferGeometry(),A=(C,z,n,nr)=>new THREE.BufferAttribute(new C(BUF,z[0],z[1]),n,nr);g.setAttribute('position',A(Int16Array,k.p,4,true));g.setAttribute('nj',A(Int8Array,k.nj,4,true));g.setAttribute('uvv',A(Int16Array,k.uv,4,true));g.setAttribute('tw',A(Uint8Array,k.tw,4,true));for(const[a,b]of[['kB',k.b],['kO',k.o],['kG',k.g]])g.setAttribute(a,A(Int16Array,b,4,true));{const p=g.attributes.position,b=g.attributes.kB;for(let i=0;i<k.n;i++)b.array[i*4+3]=p.array[i*4+3]}g.setIndex(A(Uint16Array,k.i,1));
  // köşe özniteliği sınırı dolu: asker başına veri değişmez diziden, sıra numarasıyla okunur
  this.a=Array.from({length:YAKIN*9},()=>new THREE.Vector4());g.instanceCount=0;
  const m=new THREE.MeshStandardMaterial({map:DK[no],metalness:0,roughness:.6}),un={iA:{value:this.a},mm:{value:k.mm},mens:{value:new THREE.Vector3(...k.mens)},agz:{value:k.agz},gzz:{value:k.gozz},iris:{value:new THREE.Color(...k.iris).convertSRGBToLinear()},mB:{value:BAS},tm:{value:k.tm},yag:ortak.yag};this.un=un;
  const konum=`int I8=gl_InstanceID*9;vec4 h0=iA[I8],h1=iA[I8+1],h2=iA[I8+2],b0=iA[I8+3],b1=iA[I8+4],b2=iA[I8+5],iY=iA[I8+6],iE=iA[I8+7],iM=iA[I8+8];float yby;vec3 q0=position.xyz+(kB.xyz*iE.y+kO.xyz*iE.z+kG.xyz*iE.w)*mm;float tp=floor(kB.w*8.+.5);if(tp<1.5||tp>3.5)q0+=mimik(q0,iM);yM=vec4(iE.z,iE.w,iM.x,iM.y);
   vec3 n0=nj.xyz;if(nj.w>.001){float ca=iE.x*nj.w;q0=cen(q0,ca);float c_=cos(ca),s_=sin(ca);n0=vec3(n0.x,n0.y*c_-n0.z*s_,n0.y*s_+n0.z*c_);}
   vec3 q1=yer(q0,iY,yby);q1=vec3(q1.x,q1.z,-q1.y);n0=vec3(n0.x,n0.z,-n0.y);vec4 Q=vec4(q1,1.);vec3 wh=vec3(dot(h0,Q),dot(h1,Q),dot(h2,Q)),wb=vec3(dot(b0,Q),dot(b1,Q),dot(b2,Q));vec3 yerD=mix(wh,wb,yby);`;
  m.onBeforeCompile=q=>{Object.assign(q.uniforms,un,gokUn(),atesUn());
   q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nuniform float tm;'+KOSE.replaceAll('BOL',BOL.toFixed(3))).replace('#include <uv_vertex>','').replace('#include <beginnormal_vertex>',konum+'vec3 objectNormal=normalize(vec3(dot(h0.xyz,n0),dot(h1.xyz,n0),dot(h2.xyz,n0))+vec3(0.,1e-4,0.));').replace('#include <begin_vertex>','vec3 transformed=yerD;yU=uvv*2.;yT=vec4(tw.rgb*tm,tw.w);yTip=tp;yP=position.xyz;yS=iY.x;yE=vec3(iE.y,h0.w*3.7+h2.w*1.9,iE.x);');
   q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\n'+RENK+GURULTU+GOKF+ATESF).replace('#include <map_fragment>',`vec3 yc;float yR=.58,yL=0.;vec2 yb=vec2(0.);
    if(yTip<1.5){vec3 f=texture2D(map,yU.zw,${MOB?'0.':'-.25'}).rgb;float w=yT.w;
     if(yTip<.5){float k=smoothstep(.36,.08,w);if(k>0.)f=mix(f,texture2D(map,yU.zw,3.2).rgb*(.86+.28*fb(yP.yz*210.)),k);w=1.;}
     yc=mix(texture2D(mB,yU.xy).rgb*yT.rgb,f,w);yL=1.;float lu=dot(yc,vec3(.3,.59,.11));yR=mix(.88,.50,smoothstep(.03,.30,lu))-yag*.18;yc*=1.+(vec3(fract(yE.y*7.1),fract(yE.y*3.7),fract(yE.y*5.3))-.5)*vec3(.16,.18,.22)-.10*fract(yE.y*11.3);yc=mix(yc,dot(yc,vec3(.3,.59,.11))*vec3(1.30,.98,.80),.30);
     // gözenek ve ince kırışık
     if(yP.y<-.12){float ax=abs(yP.x),x_=yP.x,z_=yP.z,kv=0.;const float I=1.;
      // alın çizgileri (şaşkın, korkmuş), iki kaş arası (öfke), burun-ağız oluğu (gülme, diş sıkma), göz kenarı
      float al_=max(0.,-yM.x)*smoothstep(.055,.085,z_-gzz)*smoothstep(.21,.16,z_-gzz)*smoothstep(.17,.09,ax);kv+=al_*.55*pow(.5+.5*sin((z_-gzz+.010*sin(x_*22.)+.004*sin(x_*61.))*235.),5.);
      float ks=max(0.,yM.x)*smoothstep(.0,.03,z_-gzz-.012)*smoothstep(.115,.07,z_-gzz);kv+=ks*.62*exp(-pow((ax-.017-.10*max(0.,z_-gzz-.05))/.0045,2.));
      float t_=(z_-agz)/.115,ol=max(max(0.,yM.z)*.8,max(yM.y*.85,max(0.,-yM.z)*.35));kv+=ol*.40*smoothstep(-.35,.05,t_)*smoothstep(1.,.75,t_)*exp(-pow((ax-mix(.112,.056,clamp(t_,0.,1.)))/.0095,2.));
      float kz_=max(max(0.,yM.w),max(0.,yM.z)*.7)*smoothstep(.165,.18,ax)*smoothstep(.225,.200,ax)*smoothstep(.062,.030,abs(z_-gzz+.006));kv+=kz_*.4*pow(.5+.5*sin(atan(z_-gzz+.004,ax-.150)*21.),6.);
      yc*=1.-min(.62,kv);yc=mix(yc,yc*vec3(1.10,.93,.90),min(1.,kv*1.4));}
     yb=yP.xz+yP.yy*.7;yc*=.95+.10*fb(yb*260.);}
    else if(yTip<2.5){vec2 g=yU.xy*2.-vec2(sin(yE.y*3.1+floor(ark_*.7+yE.y)*2.4)*.16,sin(yE.y+floor(ark_*.45+yE.y*2.)*3.1)*.06);g=yU.xy-vec2(sin(yE.y*3.1+floor(ark_*.7+yE.y)*2.4)*.13,sin(yE.y+floor(ark_*.45+yE.y*2.)*3.1)*.05);float r=length(g),a=atan(g.y,g.x);
     vec3 ak=mix(vec3(.44,.40,.37),vec3(.36,.18,.14),smoothstep(.5,1.,abs(yU.x))*.75+.10*fb(yU.xy*14.));float li=.55+.7*fb(vec2(a*5.,r*5.))+.25*sin(a*31.+r*9.);vec3 ir=iris*iris*2.1*(.45+li*.7)*(1.-.5*smoothstep(.34,.47,r));ir=mix(ir,iris*1.6,smoothstep(.26,.18,r)*.35);
     yc=mix(mix(vec3(.004),ir,smoothstep(.165,.20,r)),ak,smoothstep(.43,.49,r));yc*=mix(.30,1.,smoothstep(.50,.05,yU.y));yR=.06;}
    else if(yTip<3.5){float d=abs(fract(yU.x*11.)-.5)*2.;yc=vec3(.50,.43,.33)*(.55+.45*smoothstep(1.,.82,d))*(.45+.55*smoothstep(0.,.25,yE.z));yR=.22;yc*=.35+.65*smoothstep(1.02,.55,abs(yU.x*2.-1.));}
    else{yc=texture2D(map,yU.zw).rgb*yT.rgb*vec3(1.15,.72,.68);yR=.35;}
    diffuseColor.rgb*=yc;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=yR;').replace('#include <normal_fragment_maps>',`if(yL>.5){vec3 sx=dFdx(vViewPosition),sy=dFdy(vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1),k=smoothstep(9.,2.,length(vViewPosition)*merc);if(k>0.){const vec3 LM=vec3(.3,.59,.11);float y0=dot(yc,LM);vec2 gr=clamp(vec2(dFdx(y0),dFdy(y0)),-.05,.05);normal=normalize((abs(dt)+1e-9)*normal-sign(dt)*(gr.x*r1+gr.y*r2)*k*${MOB?'.004':'.0065'});}}`)
   .replace('#include <emissivemap_fragment>',`if(atN>0)totalEmissiveRadiance+=diffuseColor.rgb*atesI(cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz,normalize((vec4(normal,0.)*viewMatrix).xyz))*1.1;
    {vec3 wv=normalize(vViewPosition),L=normalize((viewMatrix*vec4(gunY,0.)).xyz);float nl=dot(normal,L),nv=max(0.,dot(normal,wv)),fr=pow(1.-nv,4.);
    // deri: ışık altından kızararak yayılır, gölgede de gök ve yer ışığı alır
    if(yL>.5){float sar=smoothstep(-.45,.15,nl)*(1.-smoothstep(.0,.45,nl));totalEmissiveRadiance+=diffuseColor.rgb*(gunR*vec3(.20,.055,.030)*sar+gokU*vec3(.40,.36,.33)*(.55+.45*(vec4(normal,0.)*viewMatrix).y));float yg=pow(max(0.,dot(reflect(-wv,normal),L)),14.);totalEmissiveRadiance+=gunR*yg*.035*(1.+yag*3.)+gokU*fr*.10;}
    else if(yTip<2.5){vec3 ry=(vec4(reflect(-wv,normal),0.)*viewMatrix).xyz;totalEmissiveRadiance+=diffuseColor.rgb*gokU*.35+vec3(dot(gok(ry),vec3(.33)))*(.018+fr*.12)+gunR*pow(max(0.,dot(reflect(-wv,normal),L)),420.)*5.;}
    else totalEmissiveRadiance+=diffuseColor.rgb*gokU*.18;}`)};
  m.customProgramCacheKey=()=>'yuz2';this.m=new THREE.Mesh(g,m);this.m.frustumCulled=false;this.m.receiveShadow=true;this.m.castShadow=false;this.m.visible=false;un.ark_={value:0};sah.add(this.m);this.n=0}
 ekle(M,B,y,e,m){const i=this.n++*9,a=this.a;for(let r=0;r<3;r++){a[i+r].fromArray(M[r]);a[i+3+r].fromArray(B[r])}a[i+6].fromArray(y);a[i+7].fromArray(e);a[i+8].fromArray(m)}
 bit(t){this.un.ark_.value=t;this.g.instanceCount=this.n;this.m.visible=this.n>0;this.n=0}}
// Ruh hali > [kaş (artı çatık, eksi kalkık), diş gösterme, gülümseme (eksi: üzgün ağız), göz kısma, çene]
const HAL={aci:[.62,1,-.35,.95,.55],korku:[-.95,.32,-.9,-.22,.22],kavga:[.95,.62,-.15,.42,0],hucum:[.9,.45,0,.22,0],nisan:[.5,0,-.15,.62,0],gergin:[.5,0,-.45,.18,0],yuru:[.14,0,-.12,.16,0],bekle:[.05,0,0,.02,0],sevinc:[-.4,.18,1,.55,.35]};
// dinlenirken yüz donuk durmaz: birkaç saniyede bir küçük bir ifade gelip geçer
const ARA=[null,[.05,0,.62,.3,0],[-.7,0,0,-.1,0],[-.45,0,-.65,0,0],[.6,0,-.25,.35,0],[0,0,-.1,.1,.20],[.1,0,-.5,.25,0],[-.25,0,.35,.05,.05]];
function mimik(c,t,r){const a=c.a;if(!a)return HAL.bekle;const m=a.mk||=[0,0,0,0,0],dt=Math.min(.1,Math.max(0,t-(a.mt??t)));a.mt=t;let h=HAL[a.md]||HAL.bekle;
 if(a.md=='bekle'||a.md=='yuru'||!a.md){const T=3.6+c.toh*2.6,k=t/T+c.toh*31,i=Math.floor(k),q=(k-i)*T,g=ARA[Math.abs(Math.sin(i*12.99+r)*4375|0)%ARA.length];if(g&&q<2.3)h=h.map((v,j)=>v+g[j])}
 const hz=a.md=='aci'?16:a.md=='kavga'||a.md=='hucum'?9:4.5,k=dt?1-Math.exp(-dt*hz):1;for(let j=0;j<5;j++)m[j]+=(h[j]-m[j])*k;return m}
export class Yuzler{constructor(sah){this.sah=sah;this.b=null}
 ekle(){for(const b of this.b||[])this.sah.add(b.m)}
 // ilk yüz göründüğünde oyun durmasın: malzeme ve dokular önceden ekran kartına yollanır
 isit(ren){if(!this.var)return;for(const d of[...DK,BAS])ren.initTexture(d)}
 get var(){if(!H)return false;if(!this.b)this.b=H.map((k,i)=>new Bas(k,i,this.sah));return true}
 // gövdenin yüz noktalarından: başın oturacağı yer, baş ve boyun kemiği
 static oturt(g){const P=g.attributes.position,Y=g.attributes.aY,B=g.attributes.sB,W=g.attributes.sW,s=g.userData.s;if(!Y)return null;let ny=9,n=0,x0=0,ex=0,zg=[],bb={},bn={};const it=[];
  for(let i=0;i<P.count;i++){const a=Y.getX(i)*8,b=Y.getY(i)*8,c=Y.getZ(i)*8,w=Y.getW(i)*8;if(!a&&!b&&!c&&!w)continue;if(w<-.5)continue;const x=P.getX(i)*s,y=-P.getZ(i)*s,z=P.getY(i)*s;it.push([x,y,z,a,b,c]);const k=B.array[i*4],k2=B.array[i*4+1];bb[k]=(bb[k]||0)+1;if(W.array[i*4+1]>20)bn[k2]=(bn[k2]||0)+1;if(c>.8&&y<ny&&b>0&&b<1.2)ny=y;if(c>.8&&Math.abs(a)<.5&&b>.6&&b<1.8){x0+=x-a*.125*BOL;n++;zg.push(z-((b*.209-.075)*BOL-.134*BOL))}}
  if(n<4)return null;x0/=n;zg.sort((a,b)=>a-b);const z=zg[zg.length>>1];for(const q of it)if(q[5]>.8)ex=Math.max(ex,Math.abs(q[0]-x0));const h=+Object.keys(bb).sort((a,b)=>bb[b]-bb[a])[0],bo=Object.keys(bn).filter(k=>+k!=h).sort((a,b)=>bn[b]-bn[a])[0];
  return{y:[x0,ny+.442*BOL,z-.134*BOL,.13],h,b:bo==null?h:+bo}}
 // her askerin yüzü bir kez seçilir ve değişmez; yan yana aynı yüz düşmesin diye o an en az görünen verilir
 kim(c){const a=c.a;if(a?.yn!=null)return a.yn;const s=this.say||=H.map(()=>0),t=Math.abs(Math.sin(c.toh*91.7+3.1))*997|0;let n=t%s.length;if(a){for(let i=0;i<s.length;i++){const k=(t+i)%s.length;if(s[k]<s[n])n=k}s[n]++;a.yn=n}return n}
 // sıralı adaylardan en yakınlar çizilir; dönen sayı kadarının eski başı gizlenir
 ciz(l,t){for(const c of l){const n=this.kim(c),r=c.toh*57,kir=(t*.9+r)%(2.6+c.toh*2.4),bl=kir<.16?Math.sin(kir/.16*Math.PI):0,a=c.ag;const m=mimik(c,t,r);this.b[n].ekle(c.M,c.B,c.y,[Math.min(.42,a*.36+m[4]*.36)+Math.sin(t*1.7+r)*.006,Math.max(bl,Math.min(.62,.09+a*.10+m[3]*.55)),Math.min(1,m[0]+a*.45),Math.min(1,m[1]+a*.7)],[m[2],m[3],Math.sin(r*3.7)*.38,0])}for(const b of this.b)b.bit(t)}}
