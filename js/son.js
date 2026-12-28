// Son görüntü katmanı: ortam gölgesi, ekran uzayı yansıması, kamera hareket bulanıklığı, ışık taşması, ACES film tonu.
import * as THREE from '../lib/three.module.min.js';
const MOB=/Android|iPhone|iPad/.test(navigator.userAgent),V2=THREE.Vector2,M4=THREE.Matrix4;
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const ORT=`varying vec2 u;uniform sampler2D tS,tD,tA,tB;uniform mat4 iP,P;uniform vec2 px;
vec3 goz(vec2 q){vec4 a=iP*vec4(q*2.-1.,texture2D(tD,q).r*2.-1.,1.);return a.xyz/a.w;}
float gur(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
const mat=(fs,un,o={})=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:un,depthTest:false,depthWrite:false,toneMapped:false,...o});
export class Son{
 constructor(ren){this.ren=ren;const gl=ren.getContext();this.var=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));this.kal=2;this.n=0;this.on=null;
  this.kam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.kare=new THREE.Mesh(new THREE.PlaneGeometry(2,2),null);this.kare.frustumCulled=false;this.sah=new THREE.Scene();this.sah.add(this.kare);
  const rt=(o={})=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false,generateMipmaps:false,...o});
  const dt=new THREE.DepthTexture(4,4);dt.type=THREE.UnsignedIntType;dt.minFilter=dt.magFilter=THREE.NearestFilter;
  this.S=rt({samples:MOB?2:4,depthBuffer:true,depthTexture:dt});this.A=rt();this.B=[0,1,2,3,4].map(()=>rt());this.Y=[0,1,2,3].map(()=>rt());
  this.G=rt();const v=x=>({value:x}),T=()=>({tS:v(this.S.texture),tD:v(dt),tA:v(this.A.texture),tB:v(this.Y[0].texture),iP:v(new M4()),P:v(new M4()),px:v(new V2())});
  // ortam gölgesi (a): her noktanın çevresi ne kadar kapalı. Seken ışık (rgb): çevredeki parlak yüzey komşusuna kendi renginden ışık verir.
  // Temas gölgesi: noktadan güneşe kısa bir ışın atılır; ayak dibi, ot dibi ve kın altı böylece yere oturur.
  this.mA=mat(ORT+`uniform float N,sek;uniform vec3 gv;void main(){float d=texture2D(tD,u).r;if(d>=.99999){gl_FragColor=vec4(0.,0.,0.,1.);return;}vec3 sk=vec3(0.);vec3 p=goz(u);
   vec3 r=goz(u+vec2(px.x,0.))-p,l=p-goz(u-vec2(px.x,0.)),t=goz(u+vec2(0.,px.y))-p,b=p-goz(u-vec2(0.,px.y));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
   float R=1.7,sr=min(.12,R*P[1][1]*.5/-p.z),a=gur(gl_FragCoord.xy)*6.283,o=0.;for(float i=0.;i<16.;i++){if(i>=N)break;float k=(i+.5)/N,w=a+i*2.39996;vec2 q=u+vec2(cos(w)*P[0][0]/P[1][1],sin(w))*sr*sqrt(k);vec3 v=goz(q)-p;float L=dot(v,v);float dn=max(0.,dot(n,v)-.03+p.z*.0006),ya=step(L,R*R*2.2);o+=dn/(L+.12)*ya;if(sek>0.)sk+=min(texture2D(tS,q).rgb,vec3(3.))*dn/(L+.35)*ya;}
   float uz=-p.z*2.36/P[1][1],tm=0.;if(uz<46.&&dot(n,gv)>.05){float bo=min(1.1,.25-p.z*.03),j=gur(gl_FragCoord.xy+7.);vec3 b=p+n*(.015-p.z*.0012);for(float i=0.;i<${MOB?'6.':'10.'};i++){vec3 q=b+gv*bo*pow((i+j+.3)/${MOB?'6.':'10.'},1.5);vec4 c=P*vec4(q,1.);vec2 w=c.xy/c.w*.5+.5;float f=goz(w).z-q.z;if(f>.012-p.z*.0012&&f<.45){tm=1.-i/${MOB?'8.':'13.'};break;}}tm*=smoothstep(46.,26.,uz);}
   float ao=clamp(1.-o*1.4/N*smoothstep(190.,110.,uz),0.,1.);gl_FragColor=vec4(sk/N*sek*smoothstep(120.,60.,uz),ao*(1.-tm*.36));}`,{...T(),N:v(MOB?8:14),sek:v(1),gv:v(new THREE.Vector3(0,1,0))});
  // ışık huzmesi: güneşin önünü kesen ağaç, tepe ve bayrağın arasından sızan ışık. Sis değildir: göğün görünmediği yere yayılmaz, güneşten uzakta söner.
  this.mG=mat(ORT+`uniform vec3 gs;uniform vec3 gc;void main(){vec2 d=(gs.xy-u)/${MOB?'14.':'26.'},q=u+d*gur(gl_FragCoord.xy);float o=0.,w=1.,t=0.;for(int i=0;i<${MOB?14:26};i++){float ic=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.),g=step(.99999,texture2D(tD,q).r)*ic;o+=g*min(1.,dot(texture2D(tS,q).rgb,vec3(.22)))*w;t+=w;w*=.955;q+=d;}
   vec2 e=(gs.xy-u)*vec2(P[1][1]/P[0][0],1.);float s=exp(-dot(e,e)*2.1);o=o/t;gl_FragColor=vec4(gc*o*o*s*gs.z,1.);}`,{...T(),gs:v(new THREE.Vector3()),gc:v(new THREE.Color())});
  // ışık taşması: yalnız 1'den parlak yer taşar (alev, güneş, namlu, parlayan çelik); kar ve gök taşmaz
  this.mE=mat(`varying vec2 u;uniform sampler2D tS,tD;uniform vec2 px;vec3 al(vec2 q){float gk=step(.99999,texture2D(tD,q).r);vec3 c=min(texture2D(tS,q).rgb,vec3(24.));float m=max(c.r,max(c.g,c.b));return c*max(0.,m-mix(1.,2.6,gk))/max(m,.001)/(1.+m*.12);}void main(){gl_FragColor=vec4((al(u+px*vec2(1.,1.))+al(u+px*vec2(-1.,1.))+al(u+px*vec2(1.,-1.))+al(u-px))*.25,1.);}`,{tS:v(this.S.texture),tD:v(dt),px:v(new V2())});
  this.mK=mat(`varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,u).rgb*4.;c+=texture2D(t,u+px).rgb+texture2D(t,u-px).rgb+texture2D(t,u+px*vec2(1.,-1.)).rgb+texture2D(t,u+px*vec2(-1.,1.)).rgb;gl_FragColor=vec4(c/8.,1.);}`,{t:v(null),px:v(new V2())});
  this.mY=mat(`varying vec2 u;uniform sampler2D t,b;uniform vec2 px;uniform float g;void main(){vec3 c=vec3(0.);for(float y=-1.;y<2.;y++)for(float x=-1.;x<2.;x++)c+=texture2D(t,u+px*vec2(x,y)).rgb*(2.-abs(x))*(2.-abs(y));gl_FragColor=vec4(texture2D(b,u).rgb+c/16.*g,1.);}`,{t:v(null),b:v(null),px:v(new V2()),g:v(.85)});
  this.mS=mat(ORT+`uniform mat4 iV,Vw,eVP;uniform vec2 ap;uniform float uT,kal,gece,hiz,dof,odak,huz,sap;uniform vec3 rg,rp;uniform sampler2D tG;
   float h2(vec2 p){p=fract(p*vec2(.1031,.103));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
   void main(){vec4 s=texture2D(tS,u);vec3 c=s.rgb;if(sap>0.){vec2 e=(u-.5)*dot(u-.5,u-.5)*sap;c.r=texture2D(tS,u+e).r;c.b=texture2D(tS,u-e).b;}float d=texture2D(tD,u).r;vec3 p=goz(u);vec4 w=iV*vec4(p,1.);
   if(hiz>0.&&d<.99999){vec4 e=eVP*w;vec2 v=(u-(e.xy/e.w*.5+.5))*hiz;if(dof>.05)v*=mix(1.,smoothstep(.10,.55,abs(-p.z-odak)/odak),dof);float l=length(v);v*=min(1.,.022/max(l,1e-5));if(l>.0012){float g=gur(gl_FragCoord.xy)-.5;c=vec3(0.);for(float i=0.;i<7.;i++)c+=min(texture2D(tS,u+v*((i+g)/6.-.5)).rgb,vec3(8.));c/=7.;}}
   if(dof>.05){float z=-p.z,cc=clamp((z-odak*1.35)/(odak*2.6),0.,1.);cc=max(cc,clamp((odak*.45-z)/(odak*.45),0.,1.)*.7)*dof;if(cc>.03){float g=gur(gl_FragCoord.xy)*6.283;vec3 t=c;float k=1.;for(float i=1.;i<12.;i++){float r=sqrt(i/12.)*cc*.0085;vec2 q=u+vec2(cos(g+i*2.39996),sin(g+i*2.39996)*P[1][1]/P[0][0])*r;float f=-goz(q).z;float a=step(min(z,odak*1.5)*.82,f);t+=min(texture2D(tS,q).rgb,vec3(6.))*a;k+=a;}c=t/k;}}
   // keskinleştirme: küçük ayrıntı (asker, taş, ot) belirginleşir
   if(dof<.05&&d<.99999){vec3 y=min(texture2D(tS,u+vec2(px.x,0.)).rgb,vec3(3.))+min(texture2D(tS,u-vec2(px.x,0.)).rgb,vec3(3.))+min(texture2D(tS,u+vec2(0.,px.y)).rgb,vec3(3.))+min(texture2D(tS,u-vec2(0.,px.y)).rgb,vec3(3.));vec3 f=c-y*.25;c=max(c+clamp(f*.55,-.12,.12),0.);}
   if(d<.99999){vec3 sk=vec3(0.);float a=0.,k=0.;for(float y=-1.5;y<2.;y++)for(float x=-1.5;x<2.;x++){vec2 q=u+ap*vec2(x,y);float z=goz(q).z,g=exp(-abs(z-p.z)*1.6)+1e-4;vec4 t=texture2D(tA,q);a+=t.a*g;sk+=t.rgb*g;k+=g;}a/=k;sk/=k;float lc=dot(c,vec3(.3,.59,.11));c+=sk*c/(lc+.12)*.55;c*=mix(vec3(1.),vec3(a*.92+.08,a*.95+.05,a),.85);}
   float yn=1.-s.a;if(kal>1.5&&yn>.05&&d<.99999){vec2 q=w.xz;float e=.15,hh=vn(q*vec2(.7,1.4)+uT*.6);vec3 n=normalize(vec3((hh-vn((q+vec2(e,0.))*vec2(.7,1.4)+uT*.6))*.28,1.,(hh-vn((q+vec2(0.,e))*vec2(.7,1.4)+uT*.6))*.28));
    vec3 nv=normalize((Vw*vec4(n,0.)).xyz),g=normalize(p),r=reflect(g,nv);float F=.12+.88*pow(1.-max(0.,dot(nv,-g)),3.),t=.35+gur(gl_FragCoord.xy)*.08,on=0.;vec2 iz=vec2(0.);float bul=0.;
    for(float i=0.;i<22.;i++){vec3 a=p+r*t;vec4 b=P*vec4(a,1.);iz=b.xy/b.w*.5+.5;if(iz.x<0.||iz.x>1.||iz.y<0.||iz.y>1.||b.w<=0.)break;float f=goz(iz).z-a.z;if(f>0.&&f<(t-on)*1.6+.5){float x=on,y=t;for(int j=0;j<4;j++){float m=(x+y)*.5;vec3 a2=p+r*m;vec4 b2=P*vec4(a2,1.);vec2 z=b2.xy/b2.w*.5+.5;if(goz(z).z>a2.z){y=m;iz=z;}else x=m;}bul=1.;break;}on=t;t*=1.24;}
    if(bul>0.){vec2 k=smoothstep(vec2(0.),vec2(.08),iz)*smoothstep(vec2(0.),vec2(.08),1.-iz);c=mix(c,min(texture2D(tS,iz).rgb,vec3(4.)),clamp(F*1.5,0.,.8)*yn*k.x*k.y);}}
   c+=texture2D(tB,u).rgb*.16;{vec3 z=vec3(0.);float jt=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(float i=1.;i<${MOB?'5.':'8.'};i++){float o=(i-jt)*${MOB?'.013':'.011'};z+=(texture2D(tB,u+vec2(o,0.)).rgb+texture2D(tB,u-vec2(o,0.)).rgb)*(1.-i*${MOB?'.2':'.125'});}c+=z*vec3(.4,.55,1.)*${MOB?'.16':'.11'};}if(huz>0.)c+=(texture2D(tG,u+ap*.8).rgb+texture2D(tG,u-ap*.8).rgb+texture2D(tG,u+ap*vec2(.8,-.8)).rgb+texture2D(tG,u+ap*vec2(-.8,.8)).rgb)*.25;
   float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,gece>.5?.92:1.13);if(gece<.5){c*=1.10;c=mix(c,c*c*(3.-2.*min(c,1.))*1.12,.22*step(max(c.r,max(c.g,c.b)),1.));}// renk ayarı: her havanın gölgesi ve ışığı ayrı renge çekilir
   c*=mix(rg,rp,smoothstep(.02,.75,l));vec2 m=u-.5;c*=1.-dot(m,m)*.42;gl_FragColor=vec4(max(c,0.),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   gl_FragColor.rgb+=(gur(gl_FragCoord.xy+uT*7.)-.5)/180.;}`,{...T(),iV:v(new M4()),Vw:v(new M4()),eVP:v(new M4()),ap:v(new V2()),uT:v(0),kal:v(2),gece:v(0),hiz:v(0),dof:v(0),odak:v(20),huz:v(0),sap:v(0),rg:v(new THREE.Vector3(1,1,1)),rp:v(new THREE.Vector3(1,1,1)),tG:v(this.G.texture)},{toneMapped:true})}
 boyut(){const b=this.ren.getDrawingBufferSize(new V2()),w=b.x,h=b.y;if(this.w==w&&this.h==h)return;this.w=w;this.h=h;const k=(n)=>[Math.max(2,Math.round(w/n)),Math.max(2,Math.round(h/n))];this.S.setSize(w,h);this.A.setSize(...k(2));this.G.setSize(...k(4));this.B.forEach((t,i)=>t.setSize(...k(4<<i)));this.Y.forEach((t,i)=>t.setSize(...k(4<<i)));this.on=null}
 ciz(m,h){this.kare.material=m;this.ren.setRenderTarget(h);this.ren.render(this.sah,this.kam)}
 // ilk karelerde sonuç okunur: cihaz bu yolu çizemiyorsa sade yola dönülür
 bak(){const gl=this.ren.getContext(),a=new Uint8Array(4);let t=0;for(let i=1;i<6;i++)for(let j=1;j<4;j++){gl.readPixels(gl.drawingBufferWidth*i/6|0,gl.drawingBufferHeight*j/4|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,a);t+=a[0]+a[1]+a[2]}if(t<12){this.var=false;console.info('son katman kapalı')}}
 render(sc,cam,{uT=0,dt=.016,gece=false,dof=0,odak=20,gunY=null,gunR=null,huz=0,ton=null}={}){const R=this.ren;if(!this.var||!this.kal){R.setRenderTarget(null);R.render(sc,cam);return}this.boyut();R.setRenderTarget(this.S);R.render(sc,cam);const oto=R.shadowMap.enabled;
  const vp=new M4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);for(const m of[this.mA,this.mS,this.mG]){const q=m.uniforms;q.P.value.copy(cam.projectionMatrix);q.iP.value.copy(cam.projectionMatrixInverse);q.px.value.set(1/this.w,1/this.h)}
  {const a=this.mA.uniforms;a.sek.value=MOB&&this.kal<2?0:1;if(gunY)a.gv.value.copy(gunY).transformDirection(cam.matrixWorldInverse);const q=this.mS.uniforms;q.sap.value=this.kal>1?.004+dof*.012:0;if(ton){q.rg.value.set(...ton[0]);q.rp.value.set(...ton[1])}}
  this.ciz(this.mA,this.A);this.mE.uniforms.px.value.set(1/this.w,1/this.h);this.ciz(this.mE,this.B[0]);
  for(let i=1;i<5;i++){const a=this.B[i-1];this.mK.uniforms.t.value=a.texture;this.mK.uniforms.px.value.set(1/a.width,1/a.height);this.ciz(this.mK,this.B[i])}
  for(let i=3;i>=0;i--){const a=i==3?this.B[4]:this.Y[i+1],q=this.mY.uniforms;q.t.value=a.texture;q.b.value=this.B[i].texture;q.px.value.set(1/a.width,1/a.height);this.ciz(this.mY,this.Y[i])}
  // güneşin ekrandaki yeri
  let hz=0;if(huz>0&&gunY&&this.kal){const p=new THREE.Vector3().copy(cam.position).addScaledVector(gunY,500).project(cam),on=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,2).dot(gunY)<-.12;if(on){const x=p.x*.5+.5,y=p.y*.5+.5,dis=Math.max(0,Math.abs(p.x)-1,Math.abs(p.y)-1);hz=huz*Math.max(0,1-dis/1.1);if(hz>.01){const g=this.mG.uniforms;g.gs.value.set(x,y,hz);g.gc.value.copy(gunR);this.ciz(this.mG,this.G)}else hz=0}}
  const q=this.mS.uniforms;q.huz.value=hz;q.iV.value.copy(cam.matrixWorld);q.Vw.value.copy(cam.matrixWorldInverse);q.hiz.value=this.on&&this.kal>1?Math.min(1.4,.012/Math.max(.004,dt)):0;q.eVP.value.copy(this.on||vp);q.ap.value.set(1/this.A.width,1/this.A.height);q.uT.value=uT%1000;q.kal.value=this.kal;q.gece.value=gece?1:0;q.dof.value=this.kal>1?dof:0;q.odak.value=odak;this.ciz(this.mS,null);this.on=vp;if(++this.n==4||this.n==40)this.bak()}
}
// Ekranda istenen rengi ACES'ten önceki parlaklığa çevirir (gökyüzü tonu bozulmasın diye)
const mm=(m,c)=>[0,1,2].map(i=>m[i*3]*c[0]+m[i*3+1]*c[1]+m[i*3+2]*c[2]);
const aces=(c,e)=>{let v=mm([.59719,.35458,.04823,.076,.90834,.01566,.0284,.13383,.83777],c.map(x=>x*e/.6)).map(x=>(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081));return mm([1.60475,-.53108,-.07367,-.10208,1.10813,-.00605,-.00327,-.07276,1.07602],v)};
export const acesTers=(k,e)=>{const h=[k.r,k.g,k.b].map(x=>Math.min(.93,Math.max(.002,x)));let x=[...h];for(let i=0;i<90;i++){const o=aces(x,e);x=x.map((v,j)=>Math.min(6,Math.max(.0004,v*Math.pow(h[j]/Math.max(.0015,o[j]),.6))))}return new THREE.Color(...x)};
