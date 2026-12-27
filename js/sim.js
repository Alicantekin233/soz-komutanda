// Savaş motoru. Meydan x -25..125, y -15..150; oyuncu altta (side 0), düşman üstte (side 1). Ekrandan bağımsızdır.
const SOL=-25,SAG=125,UST=-12,ALT=148;
const T={
 piyade:{ad:'Piyade',sp:2.3,atk:1,def:1.15},
 okcu:{ad:'Okçu',sp:2.5,atk:.4,def:.75,R:27,rd:.42},
 suvari:{ad:'Süvari',sp:5.8,atk:1.25,def:1},
 topcu:{ad:'Topçu',sp:1.4,atk:.25,def:.6,R:56,min:9,rd:1},
 fil:{ad:'Fil',sp:3,atk:9,def:7},
 mitralyoz:{ad:'Makineli tüfek',sp:.9,atk:.3,def:.7,R:30,rd:2.4},
 muhafiz:{ad:'Komutan muhafızı',sp:4.8,atk:1.9,def:2.1}
};
const HAVA={acik:{g:200,ad:'açık hava'},sis:{g:34,ad:'sis'},gece:{g:30,ad:'gece'},yagmur:{g:62,ad:'yağmur'},kar:{g:75,ad:'kar'}};
const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
let RND=Math.random;const zar=()=>RND();
function tohum(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,h|1);h^=h+Math.imul(h^h>>>7,h|61);return((h^h>>>14)>>>0)/4294967296}}
const TEMPO=.85,YIP=.62,OKY=.74; // yıpranma payları: savaş uzun sürsün diye darbeler hafif // TEMPO: savaş saatinin gerçek saate oranı, oyunun hızı buradan ayarlanır
let UID=1;
// Mancınık: barut öncesinin topu. Az taşı vardır, taş geç düşer; yerinde sık duranı ezer, yürüyeni ıskalar.
const MANC={tas:14,sure:5,R:46,min:15,ucus:1.9,guc:.36};
// Elle atılan bomba: çağına göre ateş çömleği, humbara ya da el bombası. Piyade taşır; siperdekini de bulur.
const BOMBA=[{ad:'ateş çömleği',adet:1,R:12,guc:.05,mor:7},{ad:'humbara',adet:2,R:12,guc:.075,mor:7},{ad:'el bombası',adet:5,R:15,guc:.085,mor:6}],BOMBA_SN=1.6;
const cagNo=L=>L.bolum==3?2:L.barut?1:0,bombaci=(w,u)=>tt(u)=='piyade'||u.type=='okcu'&&cagNo(w.L)==2;
const bombaVar=(w,u)=>bombaci(w,u)&&(u.bmb??=BOMBA[cagNo(w.L)].adet)>0;
function bombaAt(w,u,h){const c=cagNo(w.L),B=BOMBA[c],x=h.x+(zar()-.5)*2,y=h.y+(h.yuru?(h.side?1.5:-1.5):0)-Math.sign(h.y-u.y)*-1.2;u.bmb--;u.bmT=w.t;u.atesT=w.t;u.face=Math.atan2(y-u.y,x-u.x);if(u.dur=='yat')u.dur='comel';if(!w.alarm)alarm(w,h,'gurultu');w.fx.push({k:'bomba',cag:c,x:u.x,y:u.y,id:u.id,a:x,b:y,t:0,d:1,n:Math.max(2,Math.min(7,Math.ceil(u.n/13)))});
 w.ulak.push({t:BOMBA_SN+.12,fn:()=>{for(const e of w.u){if(e.n<=0||e.kac)continue;const d=Math.hypot(e.x-x,e.y-y);if(d>8.5||e.side==u.side&&d>3)continue;const k=d<4.5?1:.35,f=(e.form=='sik'?1.5:e.form=='dagin'?.6:1)*(e.siper&&!e.yuru?2.4:1)*(e.side==u.side?.15:1);vur(w,u,e,Math.min(16,u.n*B.guc)*k*f*(e.type=='fil'?2:1),true);e.mor-=B.mor*k*(e.type=='fil'?2.5:tt(e)=='suvari'?1.4:1)}}})}
function tasAt(w,u,h){const x=h.x,y=h.y;u.amm--;u.tas=MANC.sure;u.atesT=w.t;u.face=Math.atan2(y-u.y,x-u.x);if(!w.alarm)alarm(w,h,'gurultu');w.fx.push({k:'manc',x:u.x,y:u.y,id:u.id,a:x,b:y,t:0,d:MANC.ucus,n:1});if(u.amm<=0&&!u.side)say(w,u,'cephane');
 w.ulak.push({t:MANC.ucus,fn:()=>{for(const e of w.u){if(e.n<=0||e.kac||e.uyku&&e.side==u.side)continue;const d=Math.hypot(e.x-x,e.y-y);if(d>9||e.side==u.side&&d>4)continue;const f=e.form=='sik'?2:e.form=='kare'?1.5:e.form=='dagin'?.35:1,n0=e.n;vur(w,u,e,u.n*MANC.guc*f*(d<4?1:.4),true);e.mor-=(e.form=='sik'?9:4)*(d<4?1:.4);
  if(e.side&&e.form=='sik'&&d<4){e.tasS=(e.tasS||0)+1;if(e.tasS>=3){e.form='hat';e.kalkan=false;e.sersem=w.t+16;olay(w,'Gözcü','Kalkan duvarı çatladı! Şimdi yüklenelim!','z')}}}}})}
const tt=u=>u.atsiz?'piyade':u.type;
// Kalabalık: hesap birlik başına yüz kişiyle yapılır, meydanda ve ekranda her biri birkaç askerdir (KAT). İlk Kırklar kırk kişidir, katlanmaz.
const KAT={piyade:3,okcu:3,suvari:2},kac=u=>Math.ceil(u.n)*(u.c||1);
function birim(side,type,n,x,y,skill=1){return{id:UID++,c:KAT[type]||1,side,type,n,n0:n,x,y,px:x,py:y,hx:x,hy:y,face:side?Math.PI/2:-Math.PI/2,mor:70,fat:0,skill,o:{k:'hold'},q:[],mom:0,amm:type=='topcu'?75:95,kill:0,gor:-99,tah:.75+zar()*.5,form:'hat',dur:'ayakta',atis:'serbest'}}
function dunya(L,ordu,talim,guven,zorluk=1){
 const w={L,t:0,u:[],fx:[],ev:[],ulak:[],orm:L.orman.map(()=>({s:0,t:0})),cal:L.calilik||[],hava:L.hava||'acik',kom:{x:50,y:136,hp:1,lead:false},ucak:L.ucak||0,guven,konus:0,kul:{},ofke:0,temkin:0,ganimet:0,tedavi:0,merhamet:0,st:{yan:0,arka:0,top:0,kayip:0,alev:0,baskin:0,tuzak:0},bitti:null,basla:false,alarm:L.plan!='uyku',intikal:0,sinir:L.plan=='kusatma'?44:67};
 const add=(s,t,n,x,y,sk)=>{const u=birim(s,t,Math.max(1,Math.round(n)),x,y,sk);u.no=w.u.filter(z=>z.side==s&&z.type==t).length+1;if(L.hizli)u.c=1;w.u.push(u);return u};
 const m=64+(guven-50)*.28;
 const TP=[];if(Array.isArray(ordu))TP.push(...ordu);else for(const t of['piyade','okcu','suvari','topcu']){const B=t=='topcu'?30:t=='suvari'?80:100,k=Math.max(1,Math.ceil((ordu[t]||0)/B*.999));if(ordu[t])for(let i=0;i<k;i++)TP.push({tip:t,n:ordu[t]/k,tal:talim[t]})}
 {const g={};for(const b of TP)if(b.tip!='topcu'||L.barut||L.manc)(g[b.tip]=g[b.tip]||[]).push(b);const X={piyade:[120,25,5],okcu:[133,25,5],topcu:[144,20,4]};for(const t in g)g[t].forEach((b,i)=>{const k=g[t].length;let x,y;if(t=='suvari'){x=i%2?106+(i>>2)*18:-6-(i>>2)*18;y=122+(i>>1)%2*14}else{const sr=i/X[t][2]|0,m=Math.min(X[t][2],k-sr*X[t][2]);x=50+(i%X[t][2]-(m-1)/2)*X[t][1];y=X[t][0]+sr*13}const u=add(0,t,b.n,cl(x,SOL+3,SAG-3),y,b.tal||1);u.bid=b.id;u.badi=b.ad;if(t=='topcu'&&!L.barut){u.manc=true;u.amm=MANC.tas}});w.kom.y=140}
 if(L.yakin){w.u.forEach(u=>{u.y-=L.yakin;u.hy=u.py=u.y});w.kom.y-=L.yakin}
 w.u.forEach(u=>u.mor=m);
 const e=L.e,sk=(L.sk||1)*zorluk,v=n=>Math.round(n*(.92+zar()*.16)),yy=L.ey??30,p=v(e.piyade||0),h=L.tek?p/2:Math.round(p*.4),bolu=(t,n,x,y,rol,en=94,B=t=='suvari'?85:100)=>{const k=Math.max(1,Math.round(n/B)),sr=Math.min(k,5),ar=Math.min(24,en/sr);for(let i=0;i<k;i++){const r=i/sr|0,m=Math.min(sr,k-r*sr);add(1,t,n/k,cl(x+(i%sr-(m-1)/2)*ar,SOL+3,SAG-3),Math.max(UST+4,y-r*13),sk).rol=rol}};
 if(L.plan=='kusatma'){
  w.u.forEach(u=>{u.x=cl(50+(u.x-50)*.75,8,92);u.y-=59;u.hy=u.py=u.y;u.hx=u.px=u.x});w.kom.y=84;
  bolu('piyade',h,50,20,'hat');for(const[x,n]of[[-8,h],[108,p-2*h]]){const k=Math.max(1,Math.round(n/100));for(let i=0;i<k;i++)add(1,'piyade',n/k,x,62+(i-(k-1)/2)*20,sk).rol='hat2'}
  bolu('okcu',v(e.okcu),50,8,'ates');if(e.suvari)bolu('suvari',v(e.suvari),50,141,'gec');
 }else{
  bolu('piyade',h*2,48,yy,'hat');if(p-2*h>0)bolu('piyade',p-2*h,50,yy-20,'yedek');
  if(e.okcu)bolu('okcu',v(e.okcu),48,yy-11,'ates');
  const s=zar()<.5?1:-1;
  if(e.suvari){const n=v(e.suvari),r=L.plan=='hat'?'kanat':'karsi';if(L.plan=='pusu')for(const i of[0,1]){const c=add(1,'suvari',n/2,L.orman[i][0],L.orman[i][1],sk);c.rol='pusu'}else if(n>110){add(1,'suvari',n/2,50+56,yy-4,sk).rol=r;add(1,'suvari',n/2,50-56,yy-4,sk).rol=r}else add(1,'suvari',n,50+s*54,yy-4,sk).rol=r}
 }
 if(e.fil)add(1,'fil',v(e.fil),50,yy+9,sk).rol='hat';
 if(e.topcu)add(1,'topcu',e.topcu,84,yy-14,sk).rol='ates';
 if(e.mitralyoz){add(1,'mitralyoz',e.mitralyoz/2,34,yy+3,sk).rol='ates';add(1,'mitralyoz',e.mitralyoz/2,65,yy+3,sk).rol='ates'}
 if(!L.komsuz){const k=add(1,'muhafiz',12,50,Math.max(UST+4,yy-31),sk);k.rol='kom';w.dk=k}
 for(const u of w.u)if(u.side){u.mor=70;if(L.sik&&u.type=='piyade'){u.form='sik';u.kalkan=true}if(L.avci&&u.type=='suvari')u.rol='avci';if(L.plan=='uyku'){u.uyku=true}if(L.siper&&['piyade','okcu','mitralyoz'].includes(u.type)&&u.rol!='yedek')u.siper=true;if(L.hava=='gece'&&L.plan!='uyku')u.mesale=true}
 w.guc0=[0,1].map(s=>guc(w,s));algila(w,true);return w}
const guc=(w,s)=>w.u.reduce((a,u)=>u.side==s&&!u.kac&&u.type!='muhafiz'?a+u.n*(u.type=='fil'?9:u.type=='suvari'?1.6:u.type=='topcu'||u.type=='mitralyoz'?2.5:1):a,0);
const icinde=(c,u,r=0)=>Math.hypot(c[0]-u.x,c[1]-u.y)<c[2]+r;
const ormanda=(w,u)=>w.L.orman.some((c,i)=>w.orm[i].s<2&&icinde(c,u)),tepede=(w,u)=>w.L.tepe.some(c=>icinde(c,u)),calida=(w,u)=>w.cal.some(c=>icinde(c,u));
const canli=(w,s)=>w.u.filter(u=>u.side==s&&u.n>0&&!u.kac);
const gorunur=(w,u)=>w.t-u.gor<3.2||u.mel;
const gizli=u=>u.dur!='ayakta';
function gorusR(w,u){let R=HAVA[w.hava].g;if(w.hava=='acik'&&gizli(u))R=78;else if(u.dur=='comel')R*=.6;else if(u.dur=='yat')R*=.42;
 if(u.sessiz)R*=.8;if(u.mesale)R*=1.8;if(u.type=='suvari'&&!u.atsiz&&u.yuru&&!u.sessiz)R*=1.15;
 if(ormanda(w,u))R=Math.min(R,u.sessiz||gizli(u)?11:16);else if((calida(w,u)||siperde(w,u))&&gizli(u))R=Math.min(R,12);
 if(w.t-(u.atesT??-99)<3)R=Math.max(R*1.8,u.type=='topcu'?90:40);return R}
const ortulu=(w,a,b)=>w.L.tepe.some(c=>{const q=c[2]*.72,da=Math.hypot(a.x-c[0],a.y-c[1]),db=Math.hypot(b.x-c[0],b.y-c[1]);if(da<c[2]*.85||db<c[2]*.85)return false;const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy||1,t=cl(((c[0]-a.x)*dx+(c[1]-a.y)*dy)/l,0,1);return Math.hypot(a.x+dx*t-c[0],a.y+dy*t-c[1])<q});
const siperde=(w,u)=>!u.yuru&&((w.L.kaya||[]).some(c=>icinde(c,u,4))||(w.L.ev||[]).some(c=>Math.hypot(c[0]-u.x,c[1]-u.y)<8.5)||(w.L.duvar||[]).some(c=>u.x>c[0]-4&&u.x<c[2]+4&&Math.abs(u.y-c[1]-(u.side?-5:5))<7));
function algila(w,ilk){for(const u of w.u){if(u.n<=0)continue;const R=gorusR(w,u);for(const o of w.u){if(o.side==u.side||o.n<=0||o.kac)continue;let r=R;if(o.uyku)r=u.sessiz&&gizli(u)?6:u.sessiz||gizli(u)?11:u.o.k=='attack'?58:u.type=='suvari'&&!u.atsiz?40:30;
   if(D(u,o)<r&&!ortulu(w,u,o)){if(o.uyku&&!ilk)alarm(w,o,'gordu');if(!o.uyku||D(u,o)<9)u.gor=w.t;break}}}
 if(!w.u.some(u=>u.side==1&&u.uyku)&&w.u.length&&w.L.plan=='uyku')for(const u of w.u)if(u.side&&u.n>0)u.gor=Math.max(u.gor,w.t-1);
 if(w.L.plan=='uyku')for(const u of w.u)if(u.side&&u.uyku)u.gor=w.t}
function alarm(w,o,ned){if(w.alarm||w.intikal>0)return;w.alarm=true;w.alarmT=w.t;olay(w,'Düşman nöbetçisi',ned=='gurultu'?'Bu ses de ne? Silah başına!':'Kim var orada? Baskın! Uyanın!','d');for(const u of w.u)if(u.side&&u.uyku){u.uyanT=w.t+(ned=='gurultu'?1.5+zar()*3:o==u?3:6+Math.min(16,D(u,o)*.35)+zar()*8);u.duzenli=ned=='gurultu'}}
function yol(w,u,x,y){const r=w.L.nehir;if(r&&(u.y-r)*(y-r)<0&&Math.abs(u.y-r)>1){const g=w.L.gecit.slice().sort((a,b)=>Math.abs(a-u.x)+Math.abs(a-x)-Math.abs(b-u.x)-Math.abs(b-x))[0];return[g,Math.abs(u.x-g)>2.5?(u.y>r?r+6:r-6):(u.y>r?r-7:r+7)]}return[x,y]}
function hizi(w,u){if(u.esit&&!u._ez&&u.o.k=='move'){const l=canli(w,0).filter(z=>z.esit&&z.o.k=='move');if(l.length>1){let m=99;for(const z of l){z._ez=1;m=Math.min(m,hizi(w,z));z._ez=0}return m}}const p=tt(u);let s=T[p].sp*(1-u.fat*.004)*(u.hizm=='hizlan'?1.6:u.hizm=='yavasla'?.65:1)*({kare:.35,sik:.85,kol:1.22,genis:.92}[u.form]||1)*(w.t-(u.bask??-99)<2.5?.62:1)*(u.dur=='comel'?.55:u.dur=='yat'?.24:1)*(u.sessiz?.78:1)*(u.kalkan?.6:1);
 if(ormanda(w,u))s*=p=='suvari'||p=='topcu'?.5:.75;if(tepede(w,u)&&p!='piyade')s*=.8;if(w.L.nehir&&Math.abs(u.y-w.L.nehir)<4)s*=.6;if(w.hava=='yagmur')s*=p=='suvari'||p=='topcu'?.75:.9;if(w.hava=='kar')s*=.82;if(w.L.camur&&!(w.L.camur>u.y&&0))s*=p=='suvari'||p=='topcu'?.66:.84;if(w.L.cit)for(const c of w.L.cit)if(Math.abs(u.y-c[1])<2.5&&u.x>c[0]&&u.x<c[2])s*=.45;if(w.t<(w.mars?.[u.side]||0))s*=1.08;return s}
function git(w,u,x,y,dt,hiz=1){[x,y]=yol(w,u,x,y);const dx=x-u.x,dy=y-u.y,d=Math.hypot(dx,dy);if(d<.8)return true;const hd=hizi(w,u)*hiz*(w.intikal>0&&!u.side?1.45:1);u.v=u.v==null?0:u.v;u.v+=(hd-u.v)*Math.min(1,dt*(tt(u)=='suvari'?2.2:tt(u)=='topcu'?1.4:4));let m=Math.min(d,u.v*dt);if(w.intikal>0&&!u.side&&u.y-Math.abs(dy/d*m)<w.sinir&&dy<0){if(u.y<=w.sinir+.6)return Math.abs(dx)<1.5&&d<.8;m=Math.min(m,u.y-w.sinir)}
 u.x+=dx/d*m;u.y+=dy/d*m;u.face=Math.atan2(dy,dx);u.mom=Math.min(30,u.mom+m);u.fat=Math.min(100,u.fat+m*(tt(u)=='suvari'?.28:.36)*(u.hizm=='hizlan'?1.7:u.hizm=='yavasla'?.5:1));u.yuru=true;u.kazik=0;if(u.side==0)u.siper=false;return false}
function hedef(w,u,tip,kac){if(tip=='kom'&&w.dk&&w.dk.n>0&&!w.dk.kac&&u.side==0)return w.dk;let b=null,bs=1e9;for(const e of w.u){if(e.side==u.side||e.n<=0||!!e.kac!=!!kac||!kac&&!gorunur(w,e))continue;let s=D(u,e);if(tip&&e.type==tip)s-=70;else if(!tip&&tt(u)=='suvari'&&['okcu','topcu','mitralyoz'].includes(e.type))s-=14;if(e.type=='muhafiz'&&tip!='kom')s+=16;if(s<bs){bs=s;b=e}}return b}
const aciFark=(a,b)=>{const c=a-b;return Math.abs(Math.atan2(Math.sin(c),Math.cos(c)))};
function vur(w,a,b,ham,uzak){let m=1;
 if(tepede(w,b)&&!tepede(w,a))m*=uzak?.78:.62;if(tepede(w,a)&&!tepede(w,b))m*=1.25;
 if(uzak){if(ormanda(w,b))m*=.45;else if(siperde(w,b))m*=.55;if(b.siper&&!b.yuru)m*=.45;m*=b.dur=='yat'?.3:b.dur=='comel'?.5:1;if(w.L.barut&&b.yuru&&b.dur=='ayakta'&&b.form!='dagin'&&!b.sessiz)m*=1.5;if(b.kalkan&&!a.manc)m*=.42;if(w.hava=='yagmur')m*=a.type=='okcu'&&!w.L.barut?.8:.55;if(w.hava=='gece')m*=.7;if(w.hava=='sis')m*=.8;if(a.type=='mitralyoz'&&b.yuru&&b.dur=='ayakta')m*=1.7}
 const ac=aciFark(Math.atan2(a.y-b.y,a.x-b.x),b.face);let yan=0;
 if(!uzak&&b.form!='kare'){if(ac>2){m*=2.1;yan=2}else if(ac>1){m*=1.5;yan=1}else if(b.siper)m*=b.side?.6:.5;else if(b.side&&!w.kizgin&&['savun','siper','pusu'].includes(w.L.plan)&&Math.hypot(b.x-b.hx,b.y-b.hy)<15)m*=.7}
 const at=tt(a);if(b.form=='kare')m*=uzak?(a.type=='topcu'?1.5:1.15):at=='suvari'?.45:1;if(b.form=='dagin')m*=uzak?.6:1.25;if(b.form=='sik')m*=uzak?1.25:.85;if(a.form=='kama'&&!uzak)m*=1.18;if(b.form=='kama')m*=1.12;if(a.form=='kare'&&!uzak)m*=.8;
 if(b.kazik>=1&&!uzak&&(at=='suvari'||at=='fil')&&yan<2){m*=.4;const z=Math.min(a.n,a.n*.05*ham);a.n-=z;a.mor-=z/a.n0*150;if(!a.side)w.st.kayip+=z;else w.st.tuzak+=z}
 if(b.kalkan&&b.form=='sik'&&b.side&&!uzak&&!yan)m*=.62; // kalkan duvarı: önden geçilmez
 if(!uzak&&!yan&&w.L.duvar&&siperde(w,b))m*=.6; // taş duvarın ardı
 if(b.uyku){m*=6;yan=2;alarm(w,b,'gordu');if(!a.side)w.st.baskin+=ham*m}
 if(w.t>15){if(!a.side&&!a.emirli)m*=.68;if(!b.side&&!b.emirli)m*=1.35}if(a.side&&w.t<(w.ofkeT||0))m*=1.25;if(a.kalkan&&!uzak)m*=.85;if(a.sersem>w.t)m*=.45;if(b.sersem>w.t)m*=1.35;
 const kanat=yan&&!a.side&&a.dolan!=null&&w.t-a.dolan<60;if(w.duvar&&!uzak&&!kanat){if(b.side&&tt(b)!='okcu')m*=DUVAR.al;else if(a.side&&tt(a)!='okcu')m*=DUVAR.ver}
 if(uzak){if(b.form=='genis')m*=.78;else if(b.form=='kol')m*=1.35;if(a.form=='genis')m*=1.12;if(a.atis=='baski'){m*=.72;b.bask=w.t}}else{if(b.form=='genis'&&a.form!='genis')m*=1.15;if(b.form=='kol')m*=1.3}if(b.mizrak&&!yan&&tt(a)=='suvari')m*=.5;if(a.mizrak&&tt(b)=='suvari')m*=1.35;
 m*=a.skill*(1-a.fat*.004)*(.6+a.mor/175)/b.skill/T[tt(b)].def;
 const k=Math.min(b.n,ham*m);b.n-=k;b.vur=1;if(kanat&&w.duvar&&!uzak)w.duvar.k+=k;a.kill+=k;b.mor-=k/b.n0*(yan==2?170:yan?135:105)*(a.atis=='yaylim'&&uzak?1.25:1)*(uzak?{alev:1.5,nobet:1.3,baski:1.9}[a.atis]||1:1);
 if(!a.side){if(!uzak&&yan==2)w.st.arka+=k;else if(!uzak&&yan)w.st.yan+=k;if(a.type=='topcu')w.st.top+=k}else w.st.kayip+=k;return yan}
function karsi(a,b,mom){let m=1;const A=tt(a),B=tt(b);
 if(A=='suvari'){if(['okcu','topcu','mitralyoz'].includes(B))m=2.1;if(B=='piyade')m=.75;if(B=='fil')m=.45;if(mom>12)m*=2.4}
 if(A=='piyade'&&(B=='suvari'||B=='muhafiz'))m=1.55;if(A=='fil'&&B=='suvari')m=1.7;if(A=='fil')m*=.95;return m}
function olay(w,s,tx,cl2,id){w.ev.push({s,tx,t:w.t,c:cl2||'',id})}
const say=(w,u,k)=>olay(w,u.type,k,'r',u.id); // r: replik anahtarı, veri.js çevirir
function moralKat(w,s,d,x,y,r){for(const u of canli(w,s))if(r==null||Math.hypot(u.x-x,u.y-y)<r)u.mor=cl(u.mor+d,0,97)}
const SOGUKKAN=['temkinli','kurnaz','soğuk'];
function dusman(w,u){const L=w.L,ben=canli(w,0);if(!ben.length)return;const yakin=ben.filter(o=>gorunur(w,o)).sort((a,b)=>D(u,a)-D(u,b))[0],d=yakin?D(u,yakin):99;
 if(u.uyku)return;
 const g=guc(w,1),aktif=w.kizgin||L.plan=='hat'||L.plan=='kusatma'||L.plan=='uyku'||L.plan=='pusu'&&w.t>120||g<w.guc0[1]*.72,cek=w.t<w.temkin&&d>20;
 if(u.rol=='kom'){if(d<9)u.o={k:'attack',id:yakin.id};else if(w.t>12&&aktif&&L.plan!='kusatma'){const c=canli(w,1).filter(o=>o!=u);if(c.length){const my=c.reduce((a,o)=>a+o.y,0)/c.length;if(my-u.y>32)u.o={k:'move',pts:[[50,Math.min(60,my-24)]]};else if(u.o.k=='attack')u.o={k:'hold'}}}else if(u.o.k=='attack')u.o={k:'hold'};return}
 if(cek&&u.rol!='pusu'){if(u.o.k=='attack'&&!u.mel)u.o={k:'hold'};return}
 if(u.rol=='pusu'){const i=L.orman.findIndex(c=>icinde(c,u,2));if(d<24||w.t>75||i>=0&&w.orm[i].s==1)u.o={k:'attack'};return}
 if(u.rol=='kanat'){if(!u.bas&&w.t>3){u.bas=1;const s=u.x>50?Math.max(97,u.x):Math.min(3,u.x);u.o={k:'flank',pts:[[s,70],[s,102]]}}else if(d<13)u.o={k:'attack'};return}
 if(u.rol=='bekci'){if(d<24)u.o={k:'attack',id:yakin.id};else{u.o={k:'hold'};if(yakin)u.face=Math.atan2(yakin.y-u.y,yakin.x-u.x)}return}
 if(u.rol=='avci'){const h=ben.find(o=>o.type=='topcu')||ben.find(o=>o.type=='okcu');if(d<11&&u.o.k!='flank'||w.t>95)u.o={k:'attack'};else if(w.t>L.avci&&h&&!u.bas){u.bas=1;const s=u.x>50?100:0;u.o={k:'flank',pts:[[s,70],[s,Math.min(ALT-8,h.y-3)]],t:h.type};olay(w,'Gözcü',`Atlıları ${s?'sağdan':'soldan'} ${h.type=='topcu'?'mancınığa':'okçulara'} geliyor! Önüne asker koyalım!`,'k')}return}
 if(u.rol=='gec'){if(w.t>45||d<16)u.o={k:'attack'};return}
 if(u.rol=='karsi'){if(d<30||aktif)u.o={k:'attack'};return}
 if(u.rol=='yedek'){const c=w.u.find(o=>o.side&&o.type=='okcu'&&o.n>0&&!o.kac);if(d<20)u.o={k:'attack',id:yakin.id};else if(aktif&&w.t>14)u.o={k:'attack'};else if(c&&L.plan=='hat')u.o={k:'move',pts:[[c.x,c.y-6]]};return}
 if(u.rol=='ates'){if(u.amm<=0&&u.type=='okcu'){u.o={k:'attack'};return}if(d<=T[u.type].R*.95||!aktif||u.type=='mitralyoz')u.o={k:'hold'};else u.o={k:'move',pts:[[yakin?yakin.x:u.x,Math.min(ALT-20,u.y+8)]]};return}
 if(u.type=='piyade'&&yakin&&tt(yakin)=='suvari'&&d<24&&!u.mel)u.face=Math.atan2(yakin.y-u.y,yakin.x-u.x);
 if(aktif&&!w.kizgin&&w.t<170&&d>17&&d<36&&SOGUKKAN.includes(L.kom?.huy)&&(yakin.kazik>=1||yakin.siper)&&canli(w,1).some(o=>T[o.type].R&&o.amm>0)){u.o={k:'hold'};return}
 if(aktif&&w.t>4||d<13){u.o=yakin?{k:'attack'}:{k:'move',pts:[[cl(u.x+(50-u.x)*.3,10,90),Math.min(ALT-14,u.y+14)]]};if(aktif)u.siper=false}else u.o={k:'hold'}}
// Bütün ordu cepheden yüklenirse düşman niyeti okur: saf sıklaştırır, mızrak indirir, atlısını okçuların üstüne yollar.
// Kanattan ya da arkadan vurulunca saf bozulur. Dolanan, pusu kuran, düşmanı öfkelendiren komutanı okuyamaz.
const DUVAR={al:.5,ver:1.35,bozan:12};
function niyetOku(w){if(w.L.saf)return;if(w.duvar){if(w.duvar.k>DUVAR.bozan||w.kizgin||w.t>w.duvar.t+110){w.duvar=null;w.okuSon=w.t;olay(w,'Gözcü','Safları bozuldu! Mızrak duvarı dağılıyor!','z')}return}
 if(!w.basla||w.kizgin||w.L.plan=='uyku'&&(!w.alarm||w.t-w.alarmT<25)||w.okuSon!=null&&w.t-w.okuSon<30)return;
 let at=0,top=0;for(const u of canli(w,0)){if(u.o.k=='flank'||u.o.k=='hide'||u.o.feint||u.yuro&&u.sessiz&&gizli(u)){w.dolanT=w.t;u.dolan=w.t;if(u.o.k=='flank'&&!w.kanatYon&&u.o.pts?.[0])w.kanatYon=u.o.pts[0][0]>50?'sag':'sol'}const p=tt(u);if(p!='piyade'&&p!='suvari')continue;top+=u.n;if(u.o.k=='attack')at+=u.n}
 if(!top||at<top*.8||w.dolanT!=null&&w.t-w.dolanT<60||guc(w,1)<guc(w,0)*.55){w.yuklen=0;return}
 if((w.yuklen=(w.yuklen||0)+.25)<1.5)return;w.duvar={t:w.t,k:0};w.yuklen=0;
 olay(w,'Gözcü','Niyetimizi okudular! Cephe mızrak duvarı, kanattan dolanalım!','k');
 const av=canli(w,0).filter(u=>u.type=='okcu').sort((a,b)=>a.n-b.n)[0];if(av)for(const u of canli(w,1))if(u.type=='suvari'&&!u.mel)u.o={k:'flank',pts:[[u.x>50?Math.max(97,u.x):Math.min(3,u.x),av.y-6]],t:'okcu'}}
// Emir beklemeyen asker savaş aklıyla davranır: dibine geleni karşılar, yanında boğuşan birliğe yetişir, düşman sokulunca bomba atar.
// "Dur", "bekle", "ateş kes" denmişse, gizleniyorsa ya da siperdeyse kıpırdamaz: komutanın sözü her şeyin önündedir.
function dogac(w,u){const c=cagNo(w.L),yas=u.kes||u.sessiz||u.dur=='yat'||w.L.plan=='uyku'&&!w.alarm;
 if(!yas&&c&&bombaVar(w,u)&&u.o.k!='retreat'&&u.o.k!='move'&&!u.mel&&w.t-(u.bmT??-99)>(c==2?9:16)&&(u.side||u.emirli&&u.bmb>1)){const h=hedef(w,u);if(h){const d=D(u,h);if(d>6.2&&d<BOMBA[c].R-1&&zar()<(u.side&&c==1?.2:.6)&&!canli(w,u.side).some(o=>o!=u&&D(o,h)<6))bombaAt(w,u,h)}}
 if(u.side||yas||u.kal||u.o.k!='hold'||u.mel||u.siper||u.kaz||u.kazik>=1||u.q.length||w.L.amac=='dayan'||tepede(w,u))return;const p=tt(u);if(p!='piyade'&&p!='suvari')return;
 const h=hedef(w,u);if(h&&D(u,h)<11){u.o={k:'attack',id:h.id,dg:1};return}
 const f=canli(w,0).filter(o=>o!=u&&o.mel&&(D(o,u)<20||u.yedek&&D(o,u)<60&&(o.mor<48||o.n<o.n0*.6))).sort((a,b)=>D(a,u)-D(b,u))[0];if(f)u.o={k:'attack',id:f.mel.id,dg:1}}
function step(w,dt){if(w.bitti)return;w.t+=dt;if(w.intikal>0)w.intikal-=dt;const K=w.kom;
 if((w.alg=(w.alg||0)-dt)<=0){w.alg=.25;algila(w);niyetOku(w)}
 if(K.lead&&K.hp>0){const f=canli(w,0).filter(u=>u.o.k=='follow');const h=hedef(w,{x:K.x,y:K.y,side:0,type:'kom'});if(!f.length)K.lead=false;else{const g=f.reduce((m,u)=>Math.max(m,D(u,K)),0),hx=h?h.x:50,hy=h?h.y:20,uz=Math.hypot(K.x-hx,K.y-hy),hz=Math.min(4.6,...f.map(u=>hizi(w,u)*.95));if(uz>7&&g<13&&!(w.intikal>0&&K.y<w.sinir+7)){const p=yol(w,K,hx,hy),dd=Math.hypot(p[0]-K.x,p[1]-K.y)||1;K.x+=(p[0]-K.x)/dd*hz*dt;K.y+=(p[1]-K.y)/dd*hz*dt}else if(h&&uz<=9)f.forEach(u=>{u.o={k:'attack',id:h.id}})}}
 if(K.git){const dd=Math.hypot(K.git[0]-K.x,K.git[1]-K.y);if(dd<1)K.git=null;else{K.x+=(K.git[0]-K.x)/dd*6*dt;K.y+=(K.git[1]-K.y)/dd*6*dt}}
 if(K.hp>0&&w.u.some(u=>u.side&&u.n>0&&!u.kac&&!u.uyku&&D(u,K)<7)&&zar()<.018*dt)if(w.koruma){w.koruma=0;w.korundu=1;olay(w,'Yaver','Affettiğin asker önüne atıldı! Yaralandı ama sen ayaktasın!','k')}else{K.hp=0;w.u.forEach(u=>{if(!u.side)u.mor-=20});olay(w,'Yaver','Komutan yaralandı! Emirlerini ben haykırıyorum!','k')}
 for(const m of w.ulak){m.t-=dt;if(m.t<=0&&!m.ok){m.ok=1;m.fn()}}w.ulak=w.ulak.filter(m=>!m.ok);
 if(w.u.some(u=>!u.side&&u.mel)&&!w.temas)w.temas=w.t;
 w.orm.forEach((o,i)=>{if(o.s==1){o.t+=dt;const c=w.L.orman[i];for(const u of w.u)if(u.n>0&&icinde(c,u,1)){const k=u.n*.022*dt;u.n-=k;u.mor-=4.5*dt;if(u.side)w.st.alev+=k;else w.st.kayip+=k;if(!u.side&&!u.yandi){u.yandi=1;say(w,u,'yandi')}if(!u.side&&u.o.k!='retreat'&&!u.mel&&o.t>1){u.o={k:'retreat',pts:[[u.x,Math.min(ALT-4,c[1]+c[2]+6)]]};u.vardi=false}}if(o.t>24)o.s=2}});
 for(const u of w.u){if(u.n<=0)continue;u.yuro=u.yuru;u.yuru=false;u.melo=u.mel;u.mel=null;u.vur=Math.max(0,(u.vur||0)-dt*.7);
  if(u.uyku&&u.uyanT&&w.t>u.uyanT){u.uyku=false;if(!u.duzenli){u.mor-=20;u.sersem=w.t+18}}
  if(u.side&&!u.kac&&!u.gordum&&w.t-u.gor<1){u.gordum=1;if(w.t>1&&u.rol=='pusu')olay(w,'Gözcü',`Ormandan ${T[u.type].ad.toLocaleLowerCase('tr')} çıkıyor! Pusuya düştük!`,'k');else if(w.t>2&&w.L.hava!='acik')olay(w,'Gözcü',`${T[u.type].ad} göründü, ${u.x>62?'sağdan':u.x<38?'soldan':'karşıdan'} geliyor, ${Math.max(5,Math.round(u.n/10)*10)} kadar.`)}
  if(u.kac){u.y+=(u.side?-1:1)*T[u.type].sp*1.15*dt;u.face=u.side?-Math.PI/2:Math.PI/2;if(!u.side&&D(u,K)<16&&K.hp>0)u.mor+=1.6*dt;u.mor+=.25*dt;if(u.y<UST-8||u.y>ALT+8){u.gitti=true;u.kacn=u.n;u.n=0}else if(u.side&&!u.top_&&!w.dkoldu&&u.type!='muhafiz'&&u.n>14&&(u.kt=(u.kt||0)+dt)>9&&w.t>20&&guc(w,1)>w.guc0[1]*.3){u.top_=1;if(zar()<.55){u.kac=false;u.mor=52;u.n0=Math.max(u.n,u.n0*.6);u.o={k:'hold'};olay(w,'Gözcü',`Kaçan düşman ${T[u.type].ad.toLocaleLowerCase('tr')} birliği toparlandı, yeniden geliyor!`,'k')}}else if(!u.side&&u.mor>42){u.kac=false;u.o={k:'hold'};say(w,u,'toparlandi')}continue}
  if(!u.side){u.mels=u.mel||u.melo?(u.mels||0)+dt:0;for(let i=0;i<u.q.length;i++){const q=u.q[i];if(q.done)continue;if(i&&u.q[i-1].t1==w.t)break;const e=hedef(w,u);if(q.ne=='sn'?w.t-q.t0>=q.v:q.ne=='yakin'?e&&D(u,e)<(q.v||20):q.ne=='temas'?w.temas&&w.t-w.temas>1.5:q.ne=='isaret'?w.isaret>=q.t0:q.ne=='kacinca'?w.u.some(e=>e.side&&e.kac):q.ne=='varinca'?u.q.slice(0,i).every(z=>z.done)&&!w.ulak.some(m=>m.id==u.id)&&(!u.melo&&(u.o.k=='hold'||u.o.k=='hide'&&u.vardi)||u.mels>6)&&w.t-q.t0>.4:q.ne=='sonra'?(w.temas&&w.t-w.temas>2&&q.v<2)||w.t-q.t0>=14*q.v:true){q.done=1;q.t1=w.t;u.mels=0;u.o=q.o();if(q.ne!='sn'||q.v)say(w,u,'simdi')}}u.q=u.q.filter(q=>!q.done)}
  if(!u.side&&!(w.intikal>0)&&w.basla!==false&&(u.dg=(u.dg??zar())-dt)<=0){u.dg=.9;dogac(w,u)}
  if(u.side&&!(w.intikal>0)&&(u.th=(u.th||0)-dt)<=0){u.th=.8+zar()*.4;dusman(w,u);if(!u.uyku&&!u.mel)dogac(w,u)}}
 const A=w.u.filter(u=>u.n>0&&!u.kac);
 for(const u of A){let b=null,bd=5.6;for(const e of A)if(e.side!=u.side){const d=D(u,e);if(d<bd){bd=d;b=e}}if(b){u.mel=b;b.gor=w.t;if(u.dur!='ayakta'&&!u.uyku)u.dur='ayakta';u.sessiz=false}}
 for(const u of A){const p=tt(u),t=T[p],o=u.o;if(u.uyku)continue;
  if(o.k=='bomba'){const h=o.id&&w.u.find(e=>e.id==o.id&&e.n>0&&!e.kac)||hedef(w,u,o.t),B=BOMBA[cagNo(w.L)];if(!h||!bombaVar(w,u))u.o=o.don||{k:'hold'};else if(D(u,h)<=B.R&&w.t-(u.bmT??-99)>1.8){bombaAt(w,u,h);if(--o.adet<=0||!bombaVar(w,u))u.o=o.don||{k:'hold'}}else if(D(u,h)>B.R&&!u.mel)git(w,u,h.x,h.y,dt,u.dur=='ayakta'?1.35:2.1);if(!u.mel)continue}
  // savaşırken adıyla ya da türüyle çağrılan birlik boğuşmayı bırakıp emrini yapar; ayrılırken birkaç darbe yer
  if(u.mel&&o.kop&&['move','flank','hide','follow','guard','eslik'].includes(o.k)){u.mor-=.6*dt;vur(w,u.mel,u,u.mel.n*.005*dt,false)}
  else if(u.mel&&o.k!='retreat'){const b=u.mel,v=vur(w,u,b,u.n*.017*YIP*t.atk*karsi(u,b,u.mom)*dt,false);u.mom=Math.max(0,u.mom-5*dt);u.fat=Math.min(100,u.fat+.55*dt);
   {const g=(u.n*(.5+u.mor/100)*(u.form=='kama'?1.2:1)-b.n*(.5+b.mor/100)*(b.siper||b.kazik>=1?1.6:1))/(u.n+b.n+1);if(g>.04&&u.o.k=='attack'){const q=Math.min(.55,g*1.5)*dt,dx=b.x-u.x,dy=b.y-u.y,d=Math.hypot(dx,dy)||1;b.x+=dx/d*q;b.y+=dy/d*q;u.x+=dx/d*q;u.y+=dy/d*q}}
   if(!u.melo&&p=='suvari'&&!u.side){if(v==2)say(w,u,'arka');else if(v==0&&b.type=='piyade')say(w,u,'mizrak')}
   if(!u.melo||(u.dn=(u.dn||0)+dt)>5){u.face=Math.atan2(b.y-u.y,b.x-u.x);u.dn=0}
   if(b.type=='fil'&&p=='suvari')u.mor-=1.6*dt;continue}
  let ates=null;const sac=u.atis=='sacma';
  if(u.manc)u.tas=Math.max(0,(u.tas||0)-dt);
  if(!(w.intikal>0)&&t.R&&u.amm>0&&!u.mel&&!u.kes&&!o.yakin&&u.dur!='yat'){const R=(sac?17:u.manc?MANC.R:t.R)*(tepede(w,u)?1.15:1);let bs=1e9;for(const e of A)if(e.side!=u.side&&gorunur(w,e)){const d=D(u,e);if(d>R||d<(sac?0:u.manc?MANC.min:t.min||0))continue;let s=(u.manc?d*.3-(e.form=='sik'?40:0)+(e.yuru?18:0)-Math.min(30,e.n*.15):d)+(e.mel?25:0)-(o.t==e.type||o.t=='kom'&&e.type=='muhafiz'?60:0)-(u.type=='okcu'&&e.type=='fil'?10:0);if(u.type=='mitralyoz'&&aciFark(Math.atan2(e.y-u.y,e.x-u.x),u.face)>1.05)continue;if(s<bs){bs=s;ates=e}}}
  const durur=o.k=='hold'||o.k=='attack'||o.k=='hide'&&u.vardi&&false||o.k=='guard'&&!u.yuro||o.k=='vurkac'&&(!ates||D(u,ates)>14);
  if(ates&&durur&&u.manc){if(!u.tas&&!u.yuro)tasAt(w,u,ates);if(o.k!='vurkac')continue}
  if(ates&&durur){if(u.type!='mitralyoz')u.face=Math.atan2(ates.y-u.y,ates.x-u.x);const ida=u.atis=='idareli'?.5:1,x=(ates.type=='fil'&&u.type=='okcu'?1.9:1)*(sac?3.2:1)*(u.atis=='alev'?.8:1)*ida;u.amm-=dt*ida;u.atesT=w.t;if(!w.alarm&&u.type=='topcu')alarm(w,ates,'gurultu');vur(w,u,ates,u.n*.017*OKY*t.rd*x*(ates.mel?.5:1)*dt,true);
   if(ates.type=='fil')ates.mor-=(u.atis=='alev'?2.4:.9)*dt;if(ates.type=='suvari'&&u.type!='topcu')ates.mor-=.5*dt;
   u.fxt=(u.fxt||0)-dt;if(u.fxt<=0){const yl=u.atis=='yaylim';u.fxt=yl?2.6:u.type=='topcu'?1.6:u.type=='mitralyoz'?.22:.55;w.fx.push({k:u.type,al:u.atis=='alev',yl,x:u.x,y:u.y,id:u.id,a:ates.x+(Math.random()-.5)*6,b:ates.y+(Math.random()-.5)*5,t:0,d:u.type=='topcu'?.8:w.L.barut&&u.type=='okcu'||u.type=='mitralyoz'?.16:.85,n:yl?14:u.type=='okcu'?6:1})}
   if(u.amm<=0&&!u.side)say(w,u,'cephane');if(o.k!='vurkac')continue}
  if(o.k=='attack'){let h=o.id&&w.u.find(e=>e.id==o.id&&e.n>0&&!e.kac)||(o.kov?hedef(w,u,null,true):null)||hedef(w,u,o.t);if(o.kov&&h&&h.kac){git(w,u,h.x,h.y,dt,1.45);if(D(u,h)<5){const k=Math.min(h.n,u.n*.05*dt);h.n-=k;w.ganimet+=k*.5;u.kill+=k}}else if(h&&u.kovma&&D(u,h)>26)u.o={k:'hold'};else if(h)git(w,u,h.x,h.y,dt,tt(u)=='suvari'?D(u,h)<30?1.35:1:D(u,h)<18?1.35:1);else if(!u.side)git(w,u,u.x+(50-u.x)*.05,Math.max(18,u.y-10),dt)}
  else if(o.k=='move'||o.k=='retreat'||o.k=='flank'||o.k=='hide'&&!u.vardi){const q=o.pts[0];if(!q)u.o={k:'hold'};else if(git(w,u,q[0],q[1],dt,o.k=='retreat'?1.15:1)){o.pts.shift();if(!o.pts.length){if(o.k=='flank')u.o={k:'attack',t:o.t};else if(o.k=='hide'){u.vardi=true;u.o={k:'hide',pts:[]};u.dur='comel';u.sessiz=true;say(w,u,'pusuda')}else if(o.feint){u.o={k:'attack'};w.st.tuzak++;say(w,u,'donus')}else if(o.sonra=='vurkac'){u.o={k:'vurkac'}}else{u.o={k:'hold'};u.face=u.side?Math.PI/2:-Math.PI/2}}}
   if(o.k=='flank'){const h=hedef(w,u,o.t);if(h&&o.pts.length<=1&&D(u,h)<9)u.o={k:'attack',t:o.t}}}
  else if(o.k=='hide'){const h=hedef(w,u);if(h&&D(u,h)<19){u.o={k:'attack'};u.mom=20;u.vardi=false;u.dur='ayakta';u.sessiz=false;h.mor-=10;w.st.baskin++;if(!u.side)say(w,u,'baskin')}}
  else if(o.k=='guard'){const f=w.u.find(e=>e.id==o.d&&e.n>0&&!e.kac);if(!f)u.o={k:'attack'};else{const h=hedef(w,{...f,type:'x',atsiz:0});if(h&&!t.R&&D(h,f)<17)git(w,u,h.x,h.y,dt,1.15);else{let dx=h?h.x-f.x:0,dy=h?h.y-f.y:-1;const d=Math.hypot(dx,dy)||1,k=t.R?-7:8.5;if(Math.hypot(f.x+dx/d*k-u.x,f.y+dy/d*k-u.y)>2.5)git(w,u,f.x+dx/d*k,f.y+dy/d*k,dt);else u.face=Math.atan2(dy,dx)}}}
  else if(o.k=='eslik'){const f=w.u.find(e=>e.id==o.d&&e.n>0&&!e.kac);if(!f)u.o={k:'hold'};else if(f.mel)git(w,u,f.mel.x+o.yon*3,f.mel.y,dt,1.15);else{const X=cl(f.x+o.yon*12,SOL+3,SAG-3),d=Math.hypot(X-u.x,f.y-u.y);u.dur=f.dur=='yat'&&tt(u)=='suvari'?'comel':f.dur;u.sessiz=f.sessiz;if(d>1.6)git(w,u,X,f.y,dt,d>7?1.3:Math.min(1.3,hizi(w,f)*1.08/hizi(w,u)));else u.face=f.face}}
  else if(o.k=='follow'){const f=canli(w,0).filter(x=>x.o.k=='follow'),i=f.indexOf(u);git(w,u,cl(K.x+(i-(f.length-1)/2)*10,SOL+3,SAG-3),K.y+6,dt)}
  else if(o.k=='vurkac'){const h=hedef(w,u);if(h){const d=D(u,h);if(t.R){if(d<14)u.o={k:'retreat',sonra:'vurkac',pts:[[u.x,Math.min(ALT-6,u.y+14)]]};else if(!ates)git(w,u,h.x,h.y,dt)}else if((u.vk=(u.vk||0)+(u.melo?dt:0))>3){u.vk=0;u.o={k:'retreat',sonra:'vurkac',pts:[[u.x+(u.x>50?6:-6),Math.min(ALT-6,u.y+20)]]}}else git(w,u,h.x,h.y,dt,1.1)}}
  else if(o.k=='gelgit'){const h=hedef(w,u);o.t=(o.t||0)+dt;const il=o.t%9<4.5;const hy=il?u.hy-24:u.hy;git(w,u,u.hx,Math.max(hy,h&&il?h.y+13:0),dt);if(h&&D(u,h)<40&&(o.k2=(o.k2||0)+dt)>9){o.k2=0;kizdir(w,.16)}}
  if(o.k=='retreat'&&u.mel){u.mor-=1.2*dt;vur(w,u.mel,u,u.mel.n*.006*dt,false)}
  if(!u.yuru){u.v=Math.max(0,(u.v||0)-9*dt);u.mom=Math.max(0,u.mom-8*dt);u.fat=Math.max(0,u.fat-(u.dinlen?2.6:1.1)*dt);if(!u.mel&&!u.vur)u.mor=Math.min(85,u.mor+(u.dinlen?1.1:.6)*dt);if(u.kaz&&u.kazik<1&&(u.kazik=(u.kazik||0)+dt/12)>=1){u.kaz=0;if(u.kazT=='siper')u.siper=true,u.kazik=0;say(w,u,'kazdi')}if(u.tedavi&&!u.mel)w.tedavi+=dt*u.n/60}
  else u.dinlen=false;
 }
 for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j];if(a.side!=b.side||a.uyku)continue;const d=D(a,b)||.1;if(d<7.5){const f=(7.5-d)*.8*dt/d,g=(a.x-b.x||.1);a.x+=g*f;b.x-=g*f;a.y+=(a.y-b.y)*f;b.y-=(a.y-b.y)*f}}
 for(const u of A){if(w.L.ev)for(const c of w.L.ev){const dx=u.x-c[0],dy=u.y-c[1],d=Math.hypot(dx,dy)||.1;if(d<5){u.x+=(dx||.5)/d*(5-d)*dt*3;u.y+=dy/d*(5-d)*dt*3}}u.x=cl(u.x,SOL,SAG);u.y=cl(u.y,UST,ALT);if(!u.side&&K.hp>0&&D(u,K)<18)u.mor=Math.min(95,u.mor+(K.bayrak?.9:.5)*dt);
  if(w.mars&&w.t<w.mars[u.side]&&!u.sessiz){u.mor=Math.min(94,u.mor+.55*dt);if(!u.side)for(const e of A)if(e.side&&D(e,u)<30)e.mor-=(e.type=='fil'?.9:.12)*dt}
  if(u.n<2||u.mor<22||u.n<u.n0*.18){if(u.n<2)u.n=0;u.kac=true;u.mor=Math.min(u.mor,20);u.dur='ayakta';for(const o of A)if(o.side==u.side&&o!=u&&D(o,u)<22)o.mor-=7;
   if(u==w.dk){w.dkoldu=true;w.u.forEach(o=>{if(o.side)o.mor-=22});olay(w,'Gözcü',`${w.L.kom.ad} düştü! Düşman başsız kaldı!`,'z')}
   else if(u.side)olay(w,'Gözcü',`Düşman ${{piyade:'piyadesi',okcu:w.L.barut?'tüfekçileri':'okçuları',suvari:'süvarisi',topcu:'topçusu',fil:'filleri',mitralyoz:'makinelileri'}[u.type]} kaçıyor!`,'z');else say(w,u,'dagil')}}
 for(const f of w.fx)f.t+=dt;w.fx=w.fx.filter(f=>f.t<f.d+.9);
 const a=canli(w,0).length,b=w.u.filter(u=>u.side&&u.n>0&&!u.kac&&u!=w.dk).length;
 if(w.intikal>0)return;
 if(!b)w.bitti='zafer';else if(w.L.amac=='dayan'&&w.t>w.L.sure&&a)w.bitti='zafer',w.dayandi=true;
 else if(!a){w.yokt=(w.yokt||0)+dt;if(w.yokt>7||!w.u.some(u=>!u.side&&u.kac&&u.n>0))w.bitti='yenilgi'}else w.yokt=0;
 if(!w.bitti&&w.t>(w.L.sure||470)){w.bitti=w.L.plan=='hat'&&guc(w,0)/w.guc0[0]>guc(w,1)/w.guc0[1]+.3?'zafer':'yenilgi';w.aksam=true}}
// Düşman komutanı tanır: iki savaş üst üste aynı yandan dolanana karşı yedek mızrakçılar o yanı tutar.
function bekciKur(w,yon){if(['uyku','kusatma'].includes(w.L.plan))return false;const l=w.u.filter(u=>u.side&&u.type=='piyade'),u=l.find(u=>u.rol=='yedek')||l[l.length-1];if(!u||l.length<2)return false;const yy=w.L.ey??30;u.rol='bekci';u.x=u.hx=u.px=yon=='sag'?94:6;u.y=u.hy=u.py=yy+8;u.o={k:'hold'};u.kazik=1;u.face=Math.PI/2;return true}
// Sesle toparlama: dağılan ve sarsılan birlikler komutanın sesini duyunca döner. Dokunarak yapılamaz.
function toparla(w,gur){const son=w.topT??-99,G=w.yet?.has('gur');if(w.t-son<(G?11:18))return{r:'erken',l:[]};const l=w.u.filter(u=>!u.side&&u.n>=4&&(u.kac&&!u.gitti||!u.kac&&u.mor<45)&&D(u,w.kom)<(gur?170:95)).sort((a,b)=>(b.kac?1:0)-(a.kac?1:0)||a.mor-b.mor).slice(0,(gur?3:2)+(G?1:0));if(!l.length)return{r:'yok',l};w.topT=w.t;
 for(const u of l){if(u.kac){u.kac=false;u.n0=Math.max(u.n,u.n0*.75);u.o={k:'hold'};u.q=[];u.face=-Math.PI/2}u.mor=Math.max(u.mor,gur?62:52)}return{r:'dondu',l}}
function kizdir(w,m){if(w.kizgin||w.L.plan=='uyku'&&!w.alarm)return;w.kzn=(w.kzn||0)+1;w.ofke+=m*({temkinli:.6,'soğuk':.4,kurnaz:.8}[w.L.kom.huy]||1)*(w.L.kom.ofke??.5)*2.1*(.75+zar()*.5)*Math.pow(.8,w.kzn-1);if(w.ofke>=1&&['savun','siper','pusu'].includes(w.L.plan)){w.kizgin=true;w.ofkeT=w.t+45;w.u.forEach(u=>{if(u.side){u.siper=false;if(u.type!='muhafiz')u.o={k:'attack'}}});olay(w,'dkom','kizdi','d')}}
// ---- Emir uygulama
function bol(w,u,p){const a=Math.round(u.n*p);if(a<2||u.n-a<2)return u;const c={...u,id:UID++,n:a,n0:u.n0*p,q:[],x:u.x+5};u.n-=a;u.n0*=1-p;c.no=Math.max(...w.u.filter(z=>!z.side&&z.type==u.type).map(z=>z.no))+1;w.u.push(c);return c}
const olcu=o=>o?.adim?Math.max(2,o.adim/2):22*(o?.olc||1);
function konum(w,u,yer,plan,o){const L=w.L,k=olcu(o),gor=!plan&&!o?.kanat||o?.adim||o?.olc;let x=u.x,y=u.y;yer=yer||'';if(o?.nokta){const n=o._n||1,i=o._i||0;return[cl(o.nokta[0]+(i-(n-1)/2)*15,SOL+3,SAG-3),cl(o.nokta[1],UST+4,ALT-4)]}const alt=L.plan=='kusatma'?0:1;
 if(o?.dost){const f=canli(w,0).filter(z=>(o.dostId?z.id==o.dostId:z.type==o.dost)&&z.id!=u.id).sort((a,b)=>D(a,u)-D(b,u))[0];if(f){const d=o.rel=='on'?[0,-9]:o.rel=='arka'?[0,9]:o.rel=='sag'?[14,0]:o.rel=='sol'?[-14,0]:[u.x>f.x?13:-13,0];return[cl(f.x+d[0],SOL+3,SAG-3),cl(f.y+d[1],UST+4,ALT-4)]}}
 if(/sag/.test(yer))x=gor?u.x+k:82;if(/sol/.test(yer))x=gor?u.x-k:18;if(/orta/.test(yer))x=50;if(/ileri/.test(yer))y=plan&&!gor&&alt?80:u.y-k;if(/geri/.test(yer))y=plan&&!gor&&alt?114:u.y+k;
 const en=cs=>cs.slice().sort((a,b)=>Math.hypot(a[0]-u.x,a[1]-u.y)-Math.hypot(b[0]-u.x,b[1]-u.y))[0],sc=cs=>{const f=/sag/.test(yer)?cs.filter(c=>c[0]>50):/sol/.test(yer)?cs.filter(c=>c[0]<50):cs;return en(f.length?f:cs)};
 if(/tepe/.test(yer)&&L.tepe[0]){const c=sc(L.tepe);x=c[0];y=c[1]}if(/orman/.test(yer)&&L.orman[0]){const c=sc(L.orman);x=c[0];y=c[1]}if(/cali/.test(yer)&&w.cal[0]){const c=sc(w.cal);x=c[0];y=c[1]}
 if(/ev/.test(yer)&&L.ev?.[0]){const c=sc(L.ev);x=c[0];y=c[1]+7}if(/kaya/.test(yer)&&L.kaya?.[0]){const c=sc(L.kaya);x=c[0];y=c[1]+c[2]+3}
 if(o?.rel&&/tepe|orman|cali|ev|kaya/.test(yer)){const c=/ev/.test(yer)?[...sc(L.ev).slice(0,2),4]:/kaya/.test(yer)?sc(L.kaya):/tepe/.test(yer)?sc(L.tepe):/orman/.test(yer)?sc(L.orman):sc(w.cal);if(c){const q=c[2]+5;if(o.rel=='arka')y=c[1]+q;if(o.rel=='on')y=c[1]-q;if(o.rel=='sag')x=c[0]+q;if(o.rel=='sol')x=c[0]-q;if(o.rel=='yan')x=c[0]+(u.x>c[0]?q:-q)}}
 if(/karsi/.test(yer)){if(L.nehir){x=L.gecit.slice().sort((a,b)=>Math.abs(a-u.x)-Math.abs(b-u.x))[0];y=L.nehir+(u.y>L.nehir?-14:14)}else y=u.y-k}
 if(/kopru/.test(yer)&&!/karsi/.test(yer)&&L.nehir){x=L.gecit[0];y=L.nehir+(u.y>L.nehir?8:-8)}if(/gecit/.test(yer)&&L.nehir){x=L.gecit[1]??L.gecit[0];y=L.nehir+(u.y>L.nehir?8:-8)}
 if(/yanima/.test(yer)){x=w.kom.x+(u.id%5-2)*5;y=w.kom.y-7}return[cl(x,SOL+3,SAG-3),cl(y,UST+4,ALT-4)]}
const FORM={kare:'kare düzeni',kama:'kama düzeni',dagin:'dağınık düzen',sik:'sık saf',hat:'düz saf',hilal:'hilal şekli',serpme:'serbest dizilim',genis:'geniş hat',kol:'yürüyüş kolu'};
const top_=u=>!u.mel;
// anlık durum değişiklikleri: her biri birliğe uygulanan bir işlev
function anlik(w,u,o,us){const p=tt(u),h=()=>hedef(w,u);switch(o.act){
 case'bicim':return()=>{u.form=o.bic||'hat';u.mizrak=false};
 case'nobet':return T[p].R?()=>{u.atis='nobet';u.kes=false}:null;case'baski':return T[p].R?()=>{u.atis='baski';u.kes=false;if(!u.mel)u.o={k:'attack',t:o.hedef}}:null;
 case'mizrak':return p=='piyade'?()=>{u.form='sik';u.mizrak=true;u.kalkan=true;u.dur='ayakta';if(!u.mel)u.o={k:'hold'};const e=hedef(w,u,'suvari');if(e)u.face=Math.atan2(e.y-u.y,e.x-u.x)}:null;
 case'yedek':return()=>{u.yedek=1;u.kal=false;u.o={k:'move',pts:[[u.x,Math.min(ALT-6,u.y+20)]]}};
 case'omuz':return()=>{u.esit=1;u.hizm=null;if(u.o.k=='hold')u.o={k:'move',pts:[[u.x,Math.max(UST+6,u.y-30)]]}};
 case'hizlan':return()=>{u.hizm='hizlan';u.dur='ayakta'};case'yavasla':return()=>{u.hizm='yavasla'};
 case'dinlen':return()=>{u.o={k:'hold'};u.hizm=null;u.q=[];u.dinlen=true};
 case'toparlan':return()=>{u.mor=Math.min(90,u.mor+4);if(!u.mel)u.o={k:'hold'}};
 case'ateskes':return()=>{u.kes=true};case'kovma':return()=>{u.kovma=true};
 case'iptal':return()=>{u.q=[];if(!u.mel)u.o={k:'hold'}};
 case'devam':return()=>{u.kes=false;if(u.o.k=='hold')u.o=u.onc||{k:'attack'}};
 case'don':{const y=o.yer||'';return()=>{const e=h();u.o={k:'hold'};u.face=/sag/.test(y)?0:/sol/.test(y)?Math.PI:/geri/.test(y)?Math.PI/2:/ileri/.test(y)||!e?-Math.PI/2:Math.atan2(e.y-u.y,e.x-u.x)}}
 case'ayril':return()=>{if(u.n>=8){u.x-=5;const c=bol(w,u,.5);c.x=u.x+10;c.hx=c.x;c.hy=u.hy;c.o={k:'hold'}}};
 case'birles':return()=>{const f=us.find(z=>z.type==u.type&&z.n>0&&!z.kac);if(f&&f!=u&&D(f,u)<26){f.mor=(f.mor*f.n+u.mor*u.n)/(f.n+u.n);f.fat=(f.fat*f.n+u.fat*u.n)/(f.n+u.n);f.n+=u.n;f.n0+=u.n0;f.kill+=u.kill;u.n=0;u.n0=0;u.kat=f.id;w.u=w.u.filter(z=>z!=u)}else if(f&&f!=u){u.o={k:'move',pts:[[f.x+(u.x>f.x?8:-8),f.y]]};u.q=[{ne:'varinca',v:0,t0:w.t,o:()=>{anlik(w,u,o,us)();return u.o},mk:()=>({k:'hold'})}]}};
 case'comel':return()=>{if(top_(u))u.dur='comel'};case'yat':return()=>{if(top_(u)&&p!='suvari'&&p!='topcu')u.dur='yat';else if(top_(u))u.dur='comel'};
 case'kalk':return()=>{u.dur='ayakta';u.sessiz=false;u.kalkan=false};
 case'sessiz':return()=>{u.sessiz=true;u.mesale=false};case'gizlen':return()=>{if(top_(u)){u.dur='comel';u.sessiz=true;u.mesale=false;u.kes=true}};
 case'kalkan':return p=='piyade'?()=>{u.kalkan=!/indir/.test(o.yer||'')&&!o.kapat}:null;
 case'kazik':return()=>{u.o={k:'hold'};u.kaz=1;u.kazik=0;u.kazT='kazik'};case'siperkaz':return()=>{u.o={k:'hold'};u.kaz=1;u.kazik=0;u.kazT='siper'};
 case'yaylim':return T[p].R?()=>{u.atis='yaylim';u.kes=false}:null;case'serbest':return T[p].R?()=>{u.atis='serbest';u.kes=false}:null;case'idareli':return T[p].R?()=>{u.atis='idareli';u.kes=false}:null;
 case'alev':return p=='okcu'?()=>{u.atis='alev';u.kes=false}:null;case'sacma':return p=='topcu'&&!u.manc?()=>{u.atis='sacma';u.kes=false}:null;
 case'attanin':return u.type=='suvari'?()=>{u.atsiz=true}:null;case'atabin':return u.type=='suvari'?()=>{if(!u.mel)u.atsiz=false}:null;
 case'mesale':return()=>{u.mesale=true;u.sessiz=false};case'sondur':return()=>{u.mesale=false};
 case'yarali':return()=>{u.tedavi=true;if(!u.mel)u.o={k:'hold'}};
 }}
// birliğe değil bütün orduya işleyen eylemler; dönüş: {ok,replik,...}
function genel(w,o){const k=w.kul,t=w.t,bz=canli(w,0),gurultu=()=>{if(!w.alarm&&w.basla)alarm(w,w.u.find(u=>u.side&&u.n>0),'gurultu');bz.forEach(u=>{u.gor=t;u.sessiz=false})},bekle=(a,s)=>{if(k[a]!=null&&t-k[a]<s)return true;k[a]=t;return false};
 switch(o.act){
 case'mars':w.mars=w.mars||[0,0];w.mars[0]=t+38;gurultu();return{r:'mars',ses:'mars'};
 case'marssus':if(w.mars)w.mars[0]=0;return{r:'sustu',ses:'sus'};
 case'boru':if(bekle('boru',14))return{r:'boru',ses:'boru'};moralKat(w,0,5);gurultu();return{r:'boru',ses:'boru'};
 case'nara':{if(bekle('nara',16))return{r:'nara',ses:'nara'};const us=o.ids?bz.filter(u=>o.ids.includes(u.id)):o.u?.length&&!o.u.includes('hepsi')?bz.filter(u=>o.u.includes(u.type)):bz;us.forEach(u=>{u.mor=Math.min(95,u.mor+4);for(const e of canli(w,1))if(D(e,u)<34)e.mor-=3.2});gurultu();if(us.some(u=>canli(w,1).some(e=>D(e,u)<45)))kizdir(w,.12);return{r:'nara',ses:'nara'}}
 case'tahrik':if(bekle('tahrik',9))return{r:'tahrik',ses:'nara'};gurultu();moralKat(w,0,1.5);kizdir(w,.34);return{r:'tahrik',ses:'nara',dk:w.kizgin?null:'tahrik'};
 case'duello':{if(k.duello!=null)return{r:'duello_oldu'};if(!w.basla)return{r:'duello_erken'};if(w.temas||w.L.plan=='uyku')return{r:'duello_gec'};k.duello=t;const p=.5+(w.guven-50)/260+((bz.find(u=>u.type=='suvari')||{skill:1}).skill-1)*.4,z=zar()<p;w.duello={t:t+9,z};w.ulak.push({t:9,fn:()=>{moralKat(w,0,z?12:-11);moralKat(w,1,z?-13:10);if(z)kizdir(w,.5);olay(w,z?'Yaver':'dkom',z?'Yiğidimiz teke tekte üstün geldi! Meydan inliyor!':'duello_kazandi',z?'z':'d')}});return{r:'duello',ses:'boru',dk:'duello'}}
 case'cagri':{if(bekle('cagri',14))return{r:'cagri'};if(!w.basla)return{r:'erken'};const o1=guc(w,1)/w.guc0[1],o2=guc(w,1)/Math.max(1,guc(w,0));if(o1<.4&&o2<.55&&zar()<.85||w.dkoldu&&o1<.65){w.teslim=true;w.bitti='zafer';return{r:'teslim',dk:'teslim'}}return{r:'cagri',dk:'cagri_red'}}
 case'elci':if(k.elci!=null)return{r:'elci_oldu'};k.elci=t;w.temkin=Math.max(w.temkin,t+(w.basla?16:22));return{r:'elci',dk:'elci'};
 case'aldat':if(k.aldat!=null)return{r:'aldat_oldu'};k.aldat=t;w.temkin=t+(w.basla?20:26);moralKat(w,1,-6);return{r:'aldat',dk:'aldat'};
 case'gozcu':{if(k.gozcu>=(w.basla?2:1))return{r:'gozcu_yok'};k.gozcu=(k.gozcu||0)+1;const bil=()=>{canli(w,1).forEach(u=>{u.tah=1;u.gor=w.t+14});w.kesif=w.t+14;const g={};canli(w,1).forEach(u=>{if(u.type!='muhafiz')g[u.type]=(g[u.type]||0)+Math.ceil(u.n)});const ps=canli(w,1).filter(u=>u.rol=='pusu').length;olay(w,'Gözcü','Saydım komutanım: '+Object.entries(g).map(([a,n])=>n+' '+T[a].ad.toLocaleLowerCase('tr')).join(', ')+(ps?'. Dikkat, ormanda saklananlar var!':'.')+(w.L.plan=='uyku'&&!w.alarm?' Çoğu uyuyor.':''))};if(w.basla)w.ulak.push({t:7,fn:bil});else bil();return{r:w.basla?'gozcu':null}}
 case'bayrak':if(w.kom.bayrak)return{r:'bayrak_var'};w.kom.bayrak=1;moralKat(w,0,3);return{r:'bayrak'};
 case'dua':if(bekle('dua',999))return{r:'dua'};moralKat(w,0,5);return{r:'dua'};
 case'yemin':if(bekle('yemin',999))return{r:'yemin'};moralKat(w,0,6);return{r:'yemin',ses:'nara'};
 case'sarki':if(bekle('sarki',60))return{r:'sarki'};moralKat(w,0,3);gurultu();return{r:'sarki',ses:'mars'};
 case'yemek':if(w.basla)return{r:'yemek_yok'};if(bekle('yemek',999))return{r:'yemek'};moralKat(w,0,4);return{r:'yemek'};
 case'gul':case'alkis':if(bekle('gul',30))return{r:o.act};moralKat(w,0,2);return{r:o.act};
 case'kovala':{const kc=w.u.filter(u=>u.side&&u.kac&&u.n>0);if(!kc.length)return{r:'kacan_yok'};const us=(o.u?.length&&!o.u.includes('hepsi')?bz.filter(u=>o.u.includes(u.type)):bz.filter(u=>tt(u)=='suvari')).filter(u=>!u.mel);(o.ids?bz.filter(u=>o.ids.includes(u.id)):us.length?us:bz.filter(u=>!u.mel)).forEach(u=>{u.o={k:'attack',kov:1};u.kovma=false});return{r:'kovala'}}
 case'birak':w.merhamet=1;bz.forEach(u=>{u.kovma=true;if(u.o.kov)u.o={k:'hold'}});return{r:'birak'};
 case'yak':{const ok=bz.filter(u=>u.type=='okcu');if(!ok.length)return{r:'yak_yok'};if(w.hava=='yagmur'||w.hava=='kar')return{r:'yak_islak'};const c=w.L.orman.map((c,i)=>({c,i,d:Math.min(...ok.map(u=>Math.hypot(u.x-c[0],u.y-c[1])-c[2]))})).filter(z=>!w.orm[z.i].s&&(!/sag/.test(o.yer)||z.c[0]>50)&&(!/sol/.test(o.yer)||z.c[0]<50)).sort((a,b)=>a.d-b.d)[0];if(!c)return{r:'yak_orman'};if(!w.basla)return{r:'yak_erken'};if(c.d>34)return{r:'yak_uzak'};const u=ok.sort((a,b)=>Math.hypot(a.x-c.c[0],a.y-c.c[1])-Math.hypot(b.x-c.c[0],b.y-c.c[1]))[0];for(let i=0;i<3;i++)w.fx.push({k:'okcu',al:1,x:u.x,y:u.y,a:c.c[0]+i*3-3,b:c.c[1],t:-i*.2,d:1,n:8});w.ulak.push({t:1.6,fn:()=>{w.orm[c.i].s=1;w.orm[c.i].t=0;olay(w,'Gözcü','Orman tutuştu!','z')}});gurultu();return{r:'yak'}}
 }}
const GENEL=['mars','marssus','boru','nara','tahrik','duello','cagri','elci','aldat','gozcu','bayrak','dua','yemin','sarki','yemek','gul','alkis','kovala','birak','yak'];
// "ateş" denince beklemeden ilk yaylım çıkar; menzil dışıysa önlerine düşer
function yaylimAt(w,u,tip){const t=T[tt(u)];u.kes=false;if(u.dur=='yat')u.dur='comel';if(!t.R||w.intikal>0||u.mel||u.amm<=0||w.t-(u.yayT??-9)<3)return;if(u.manc)return;const h=hedef(w,u,tip);if(!h)return;u.yayT=u.atesT=w.t;const d=D(u,h),R=t.R*(tepede(w,u)?1.15:1),k=Math.min(1,R/d);u.face=Math.atan2(h.y-u.y,h.x-u.x);w.fx.push({k:u.type,al:u.atis=='alev',yl:1,x:u.x,y:u.y,id:u.id,a:u.x+(h.x-u.x)*k,b:u.y+(h.y-u.y)*k,t:0,d:u.type=='topcu'?.8:w.L.barut&&u.type=='okcu'||u.type=='mitralyoz'?.16:.85,n:u.type=='okcu'?16:4});u.amm-=.8;if(d<=R&&d>=(t.min||0))vur(w,u,h,u.n*.017*OKY*t.rd*1.1,true);if(!w.alarm&&u.type=='topcu')alarm(w,h,'gurultu')}
function uygula(w,o,plan){
 // kaçan asker de komutanını duyar: dur, toplan, geri dön emriyle döner
 if(['bekle','toparlan','geridon'].includes(o.act)||o.ids)for(const u of w.u)if(!u.side&&u.kac&&!u.gitti&&u.n>=2&&(u.cev||0)<(w.ton=='gür'||w.ton=='öfkeli'?2:1)&&(!o.ids||o.ids.includes(u.id))&&(!o.u?.length||o.u.includes('hepsi')||o.u.includes(u.type))){u.cev=(u.cev||0)+1;u.kac=false;u.mor=46;u.n0=Math.min(u.n0,u.n*3);u.o={k:'hold'};say(w,u,'toparlandi')}
 let us=canli(w,0).filter(u=>!o.u||!o.u.length||o.u.includes('hepsi')||o.u.includes(u.type)).filter(u=>(!o.ids||o.ids.includes(u.id))&&!(o.dostId?u.id==o.dostId:o.dost&&!o.ids&&o.u?.includes('hepsi')&&u.type==o.dost));
 const L=w.L,y0=o.yer||'';
 if(o.act=='kom'){const K=w.kom;if(K.hp<=0)return{hata:'yarali_kom'};const p=konum(w,{x:K.x,y:K.y,id:-1},y0,0,o);if(!w.basla){K.x=p[0];K.y=L.plan=='kusatma'?p[1]:Math.max(80,p[1])}else{K.lead=false;K.git=p}return{ids:[],red:[],kom:1}}
 if(GENEL.includes(o.act))return{ids:[],red:[],genel:genel(w,o)};
 if(o.act=='hava'&&!w.ucak&&canli(w,0).some(u=>bombaVar(w,u)))o={...o,act:'bomba'};
 if(o.act=='hava'){if(!w.ucak)return{hata:'ucak_yok'};w.ucak--;w.ulak.push({t:7,fn:()=>{const h=hedef(w,{x:50,y:60,side:0,type:'hava'},o.hedef);if(!h)return;w.fx.push({k:'hava',x:h.x,y:130,a:h.x,b:h.y,t:0,d:1.6});h.n*=.5;h.mor-=38;w.st.top+=h.n;olay(w,'Pilot',`${T[h.type].ad} mevzisine bombayı bıraktım!`)}});return{ids:[],red:[],hava:1}}
 if(o.sira&&us.length){us=us.filter(u=>u.no==o.sira);if(!us.length)return{hata:'sira_yok'}}
 if(o.kon&&us.length>1){const f={sag:u=>-u.x,sol:u=>u.x,on:u=>u.y,arka:u=>-u.y,orta:u=>Math.abs(u.x-50),kanat:u=>-Math.abs(u.x-50)}[o.kon];us.sort((a,b)=>f(a)-f(b));us.length=o.u?.includes('hepsi')?Math.max(o.kon=='kanat'?2:1,Math.round(us.length/3)):1}
 if(!us.length)return{hata:'kimse_yok',tip:o.u?.[0]};
 if(o.dost&&!canli(w,0).some(u=>u.type==o.dost))return{hata:'kimse_yok',tip:o.dost};
 if(/tepe/.test(y0)&&!L.tepe.length)return{hata:'tepe_yok'};if(/orman/.test(y0)&&!L.orman.length||o.act=='pusu'&&!L.orman.length&&!w.cal.length&&!/ev|kaya|tepe/.test(y0))return{hata:'orman_yok'};if(/kopru|gecit/.test(y0)&&!L.nehir)return{hata:'nehir_yok'};if(/ev/.test(y0)&&!L.ev?.length)return{hata:'ev_yok'};if(/kaya/.test(y0)&&!L.kaya?.length)return{hata:'kaya_yok'};if(/cali/.test(y0)&&!w.cal.length)return{hata:'orman_yok'};
 if(o.act=='kazik'||o.act=='siperkaz'){us=us.filter(u=>u.type!='topcu'&&u.type!='suvari');if(!us.length)return{hata:'kazamaz'}}
 if(o.adet){us.sort((a,b)=>b.n-a.n);us.length=1;o={...o,part:Math.min(1,Math.max(5,o.adet/(us[0].c||1))/us[0].n)}}
 if(o.act=='ates'){const a=us.filter(u=>T[tt(u)].R);if(a.length)us=a;else o={...o,act:'saldir'}}
 if(o.act=='bomba'){const a=us.filter(u=>bombaci(w,u));if(!a.length)return{hata:'bomba_yok'};us=a.filter(u=>bombaVar(w,u));if(!us.length)return{hata:'bomba_bitti'};if(!o.ids&&(!o.u?.length||o.u.includes('hepsi'))&&us.length>3){const m=u=>{const h=hedef(w,u,o.hedef);return h?D(u,h):999};us=us.slice().sort((x,y)=>m(x)-m(y)).slice(0,3)}}
 const ids=[],red=[];let uymaz=null;
 if(o.act=='karsila'){const e=canli(w,1).filter(e=>gorunur(w,e)&&e!=w.dk&&(!/sag/.test(y0)||e.x>58)&&(!/sol/.test(y0)||e.x<42)&&(!o.hedef||e.type==o.hedef)).sort((a,b)=>b.y-a.y)[0],p=e?[cl(e.x+(w.kom.x-e.x)*.25,SOL+4,SAG-4),cl(Math.min(e.y+20,(e.y+w.kom.y)/2),20,ALT-16)]:[/sag/.test(y0)?80:/sol/.test(y0)?20:50,80];if(!o.ids&&(o.u||[]).includes('hepsi')||!o.u?.length){const f=us.filter(u=>!u.mel&&tt(u)!='topcu'&&tt(u)!='okcu').sort((a,b)=>Math.hypot(a.x-p[0],a.y-p[1])-Math.hypot(b.x-p[0],b.y-p[1]));if(f.length)us=f.slice(0,2)}o={...o,nokta:p,karsi:e?.id}}
 if(o.act=='degis'){const a=us[0],b=o.dost?canli(w,0).filter(u=>(o.dostId?u.id==o.dostId:u.type==o.dost)&&u!=a)[0]:us[1];if(!a||!b)return{hata:'degis_yok'};const pa=[a.x,a.y],pb=[b.x,b.y];for(const[u,p]of[[a,pb],[b,pa]]){u.q=[];if(plan&&!w.basla){u.x=u.hx=p[0];u.y=u.hy=p[1]}else w.ulak.push({t:ulakSure(w,u),d:1,id:u.id,fn:()=>{u.o={k:'move',pts:[p]}}})}return{ids:[a.id,b.id],red:[],gec:0}}
 // bütün orduyu düzenleyen emirler: hangi birliğin ne zaman ne yapacağı burada paylaştırılır
 if(['dalga','sancak','yar','nobetdegis','cekates'].includes(o.act)){const D0=u=>{const h=hedef(w,u);return h?D(u,h):u.y},git_=(u,f)=>{u.q=[];u.emirli=1;u.kal=false;if(plan&&!w.basla)u.q.push({ne:'sn',v:0,t0:w.t,o:f,mk:f});else w.ulak.push({t:0,d:0,id:u.id,fn:()=>{const m=u.mel;u.o=f();if(m)u.o.kop=1}})},sonra=(u,v,f)=>u.q.push({ne:'sn',v,t0:w.t,o:f,mk:f}),ids=u=>u.map(z=>z.id);
  if(o.act=='dalga'){const s=us.filter(u=>tt(u)!='topcu').sort((a,b)=>D0(a)-D0(b));if(!s.length)return{hata:'uymaz',tip:us[0].type};s.forEach((u,i)=>{const f=()=>({k:'attack',t:o.hedef});if(!i)git_(u,f);else{u.q=[];u.emirli=1;sonra(u,i*7,f)}});return{ids:ids(s),red:[],gec:0}}
  if(o.act=='sancak'){const K=w.kom,n=us.length;us.forEach((u,i)=>{const a=n>1?-Math.PI*(i+.5)/n:-Math.PI/2,r=n>1?13+n*1.3:8;git_(u,()=>({k:'move',pts:[[cl(K.x+Math.cos(a)*r*1.4,SOL+3,SAG-3),cl(K.y+Math.sin(a)*r,UST+4,ALT-5)]]}));u.mor=Math.min(92,u.mor+(w.sanc?1:5))});w.sanc=1;return{ids:ids(us),red:[],gec:0}}
  if(o.act=='yar'){const s=us.filter(u=>['piyade','suvari','fil'].includes(tt(u))),e=canli(w,1).filter(e=>gorunur(w,e)&&e.type!='muhafiz').sort((a,b)=>Math.abs(a.x-50)*1.3-a.y-Math.abs(b.x-50)*1.3+b.y)[0];if(!s.length)return{hata:'uymaz',tip:us[0].type};s.forEach(u=>{u.form='kama';u.hizm='hizlan';git_(u,()=>e&&e.n>0&&!e.kac?{k:'attack',id:e.id}:{k:'attack'})});return{ids:ids(s),red:[],gec:0}}
  if(o.act=='nobetdegis'){const b=us.filter(u=>tt(u)!='topcu'),yor=b.filter(u=>u.mel).sort((a,c)=>a.mor-a.fat*.3+a.n/a.n0*40-c.mor+c.fat*.3-c.n/c.n0*40)[0]||b.slice().sort((a,c)=>c.fat-a.fat)[0],din=b.filter(u=>u!=yor&&!u.mel).sort((a,c)=>c.mor-c.fat*.3-D(c,yor)*.4-a.mor+a.fat*.3+D(a,yor)*.4)[0];if(!yor||!din)return{hata:'degis_yok'};const h=yor.mel||hedef(w,yor),yx=yor.x,yy=yor.y;git_(din,()=>h&&h.n>0?{k:'attack',id:h.id}:{k:'move',pts:[[yx,yy]]});yor.q=[];sonra(yor,2.5,()=>({k:'move',kop:1,pts:[[yx,Math.min(ALT-6,yy+22)]]}));return{ids:[din.id,yor.id],red:[],gec:0}}
  const s=us.filter(u=>T[tt(u)].R&&tt(u)!='topcu');if(!s.length)return{hata:'uymaz',tip:us[0].type};s.forEach(u=>{u.kes=false;const ger=()=>({k:'retreat',pts:[[u.x,Math.min(ALT-5,u.y+12)]]}),at=()=>({k:'hold'});git_(u,ger);for(const[v,f]of[[5,at],[9,ger],[14,at],[18,ger],[23,at]])sonra(u,v,f)});return{ids:ids(s),red:[],gec:0}}
 if(o.act=='isaret'){const v=canli(w,0).filter(u=>u.q.some(q=>q.ne=='isaret'));w.isaret=w.t;return v.length?{ids:v.map(u=>u.id),red:[],gec:0}:{hata:'isaret_yok'}}
 if(o.act=='dizhilal'){ // birlikler yay üzerine dağılır, uçlar düşmana doğru; kimin nereye düşeceği rastgele, süvari uçlara yakın
  const n=us.length,go=us.map(u=>({u,x:u.x,y:u.y})),ids=us.map(u=>u.id);if(n>1){const cx=cl(us.reduce((a,u)=>a+u.x,0)/n,38,62),sv=us.filter(u=>tt(u)=='suvari').sort(()=>zar()-.5),dg=us.filter(u=>tt(u)!='suvari').sort(()=>zar()-.5),s=[...sv.filter((u,i)=>i%2==0),...dg,...sv.filter((u,i)=>i%2)],R=Math.max(16,17*(n-1)/2.5);let ky=cl(us.reduce((a,u)=>a+u.y,0)/n+R*.35,30,ALT-8);if(w.intikal>0)ky=Math.min(ALT-8,Math.max(ky,w.sinir+2+R*.7));s.forEach((u,i)=>{const a=(i/(n-1)-.5)*2.5,g=go.find(z=>z.u==u);g.x=cl(cx+Math.sin(a)*R+(zar()-.5)*3,SOL+3,SAG-3);g.y=cl(ky-(1-Math.cos(a))*R+(zar()-.5)*3,UST+4,ALT-4)})}
  for(const{u,x,y}of go){const f=()=>{u.form=n>1?'serpme':'hilal';u.dur='ayakta';return n>1?{k:'move',pts:[[x,y]]}:{k:'hold'}};if(o.hizm)u.hizm=o.hizm;if(o.ne)u.q.push({ne:o.ne,v:o.v||1,t0:w.t,o:f,mk:()=>({k:'hold'})});else{u.q=[];w.ulak.push({t:0,d:0,id:u.id,fn:()=>{u.o=f()}})}}return{ids,red:[],gec:0}}
 o._n=us.length;let _i=-1;
 for(let u of us){_i++;const oo=o;o={...o,_i};
  if(o.part&&o.part<1){const px=u.px,py=u.py,c=bol(w,u,o.part);if(c!=u&&o.act=='bekle'&&plan){c.x=px;c.y=py}u=c}
  if(o.act=='pusu'&&u.type=='topcu'&&us.length>1)continue;
  let an=anlik(w,u,o,us);if(an&&o.hedef){const a0=an;an=()=>{a0();u.o={...u.o,t:o.hedef}}}if(an===null){uymaz=u.type;continue}
  ids.push(u.id);u.emirli=1;u.vardi=false;u.kal=['bekle','ateskes','gizlen','kovma','kazik','siperkaz'].includes(o.act)&&!o.ne;const y=y0,yon=/sag/.test(y)?1:/sol/.test(y)?-1:0,pl0=plan&&!w.basla;
  if(o.tem&&!an&&!o.tem.has(u.id)){if(o.ne!='varinca')u.q=[];o.tem.add(u.id)}
  if(an){const f=()=>{an();return u.o};if(o.ne)u.q.push({ne:o.ne,v:o.v||1,t0:w.t,o:f,mk:()=>({k:'hold'})});else if(plan)an();else{const d=ulakSure(w,u);w.ulak.push({t:d,d,id:u.id,tem:o.tem,fn:an})}continue}
  u.esit=0;u.yedek=0;if(!['bekle','ates'].includes(o.act))u.mizrak=false;const oe=o;const mk=()=>{const o=oe,[x,yy]=konum(w,u,y,pl0,o);if(['saldir','kusat','kovala','yakin'].includes(o.act)){u.kovma=false}if(['ates','saldir'].includes(o.act))u.kes=false;if(o.act!='bekle'&&!u.gizliGit&&['saldir','yakin'].includes(o.act)&&!o.giz){}
   switch(o.act){
    case'bekle':return y||o.dost||o.nokta?{k:'move',pts:[[x,yy]]}:{k:'hold'};
    case'git':return{k:'move',pts:[[x,yy]]};
    case'karsila':return{k:'flank',pts:[[x,yy]],t:(w.u.find(e=>e.id==o.karsi)||{}).type};
    case'cekil':return o.nokta||o.rel||/orman|tepe|cali/.test(y)?{k:'retreat',pts:[[x,yy]]}:{k:'retreat',pts:[[y&&yon?x:u.x,Math.min(ALT-4,u.y+(o.adim||o.olc?olcu(o):26))]]};
    case'geridon':return{k:'move',pts:[[u.hx,u.hy]]};
    case'koru':{const f=canli(w,0).filter(z=>z.id!=u.id&&(o.dostId?z.id==o.dostId:!o.dost||z.type==o.dost)).sort((a,b)=>D(a,u)-D(b,u))[0];return f?{k:'guard',d:f.id}:{k:'hold'}}
    case'eslik':{const f=canli(w,0).filter(z=>z.id!=u.id&&(o.dostId?z.id==o.dostId:z.type==o.dost)).sort((a,b)=>D(a,u)-D(b,u))[0];return f?{k:'eslik',d:f.id,yon:u.x>=f.x?1:-1}:{k:'hold'}}
    case'yakin':return{k:'attack',t:o.hedef,yakin:1};
    case'sahte':return{k:'retreat',feint:1,pts:[[u.x,Math.min(ALT-6,u.y+22)]]};
    case'bomba':return{k:'bomba',t:o.hedef,adet:o.hepsi?9:1,don:['attack','flank','guard'].includes(u.o.k)?u.o:{k:'hold'}};
    case'takip':w.kom.lead=true;return{k:'follow'};
    case'vurkac':return{k:'vurkac'};case'gelgit':u.hx=u.x;u.hy=u.y;return{k:'gelgit'};
    case'pusu':{if(/ev|kaya|tepe/.test(y)){const q=konum(w,u,y,0,{...o,rel:o.rel||'arka'});return{k:'hide',pts:[q]}}const c=L.orman.length&&!/cali/.test(y)?konum(w,u,'orman '+y,0):konum(w,u,'cali '+y,0);return{k:'hide',pts:[c]}}
    case'kusat':{if(o.nokta)return{k:'flank',t:o.hedef,pts:[[x,yy]]};if((o.yol||/tepe|orman|ev|kaya/.test(y))&&!o.rel){const ad=o.yol||(y.match(/tepe|orman|ev|kaya/)||[])[0],cs=(ad=='tepe'?L.tepe:ad=='orman'?L.orman:ad=='ev'?(L.ev||[]).map(c=>[c[0],c[1],5]):L.kaya||[]).filter(c=>c[1]>12);const f=cs.filter(c=>yon>0?c[0]>50:yon<0?c[0]<50:1),c=(f.length?f:cs).slice().sort((a,b)=>Math.hypot(a[0]-u.x,a[1]-u.y)-Math.hypot(b[0]-u.x,b[1]-u.y))[0];if(c){const dis=c[0]>50?1:-1,xo=cl(c[0]+dis*(c[2]*.95+3),SOL+3,SAG-3);return{k:'flank',t:o.hedef,pts:[[xo,cl(c[1]+c[2]*.7,10,ALT-8)],[xo,Math.max(10,c[1]-c[2]*.8)],...(/arka/.test(y)?[[xo>50?66:34,Math.max(10,canli(w,1).filter(e=>e!=w.dk).reduce((m,e)=>gorunur(w,e)?Math.min(m,e.y):m,60)-8)]]:[])]}}}const gE=canli(w,1).filter(e=>gorunur(w,e)),sg=cl(Math.max(84,...gE.map(e=>e.x+17)),84,SAG-6),sl=cl(Math.min(16,...gE.map(e=>e.x-17)),SOL+6,16),s=yon?(yon>0?sg:sl):(u.x>=50?sg:sl),h=hedef(w,u,o.hedef),ey=h?h.y:30,ar=canli(w,1).filter(e=>e!=w.dk).reduce((m,e)=>gorunur(w,e)?Math.min(m,e.y):m,60),a=/arka/.test(y);return{k:'flank',t:o.hedef,pts:[[s,Math.min(u.y,98)],[s,Math.max(10,a?ar-8:ey)]].concat(a?[[s>50?60:40,Math.max(8,ar-9)]]:[])}}
    case'ates':return y||o.nokta?{k:'move',pts:[[x,yy]]}:T[tt(u)].R?{k:'attack',t:o.hedef}:{k:'hold'};
    default:return o.nokta?{k:'flank',t:o.hedef,pts:[[x,yy]]}:yon?{k:'flank',t:o.hedef,pts:[[yon>0?Math.max(88,u.x+12):Math.min(12,u.x-12),Math.min(u.y,86)]]}:{k:'attack',t:o.hedef}}};
  if(o.hizm)u.hizm=o.hizm;else if(o.act!='bekle')u.hizm=null;
  if(o.giz){u.dur=o.giz=='sessiz'?u.dur:'comel';u.sessiz=true;u.mesale=false}
  if(pl0&&!o.ne&&['git','bekle','ates'].includes(o.act)&&!(/ileri/.test(y)&&!o.adim&&L.plan!='kusatma')){u.px=u.x;u.py=u.y;const s=L.plan=='kusatma'?20:78,[x,yy]=y||o.dost||o.nokta?konum(w,u,y,1,o):[u.x,u.y];const n=ids.length-1;u.x=cl(x+(us.length>1&&y&&!/geri/.test(y)?(n%2?7:-3)*Math.ceil(n/2+.4):0),SOL+3,SAG-3);u.y=Math.max(yy,s);for(let k=0;k<12&&w.u.some(z=>z!=u&&!z.side&&z.n>0&&Math.abs(z.x-u.x)<15&&Math.abs(z.y-u.y)<8);k++){u.y+=8;if(u.y>120){u.y=Math.max(yy,s);u.x=cl(u.x+(u.x>50?-15:15),SOL+3,SAG-3)}}u.hx=u.x;u.hy=u.y;if(yy<s)u.q.push({ne:'sn',v:0,t0:0,o:()=>({k:'move',pts:[[x,yy]]}),mk:()=>({k:'move',pts:[[x,yy]]})});continue}
  if(plan||o.ne){u.q.push({ne:o.ne||'sn',v:o.v||(o.ne=='sonra'?1:0),t0:w.t,o:mk,mk});continue}
  if(!o.tem)u.q=[];const d=0;if(o.act=='bekle'&&!y&&!o.dost&&!o.nokta&&w.t-(u.atesT??-9)<2)u.kes=true;
  w.ulak.push({t:d,d,id:u.id,tem:o.tem,fn:()=>{if(u.o.k!='hold')u.onc=u.o;if(o.act=='ates'&&!y&&!o.nokta)yaylimAt(w,u,o.hedef);if(!o.giz&&['saldir','yakin','kusat'].includes(o.act)&&u.dur!='ayakta'&&o.act!='kusat')u.dur='ayakta';const mel=u.mel;u.o=mk();if(mel)u.o.kop=1}})}
 if(!ids.length&&uymaz)return{hata:'uymaz',tip:uymaz};
 return{ids,red,gec:ids.length&&!plan?Math.max(...ids.map(i=>{const u=w.u.find(u=>u.id==i);return u?ulakSure(w,u):0})):0}}
const ulakSure=()=>0; // emir anında duyulur
function konusma(w,d){const f=(d>0?.55+w.guven/110:1)/(1+(d>0?w.konus*.5:0));if(d>0)w.konus++;const e=cl(d*1.25*f,-15,14);moralKat(w,0,e,w.kom.x,w.kom.y,70);w.guven=cl(w.guven+(d>0?d*.15:d*.9),0,100);return e}
