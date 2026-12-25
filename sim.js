// Savaş motoru: dünya 100 x 130. Oyuncu altta (side 0), düşman üstte (side 1).
const T={
 piyade:{ad:'Piyade',sub:'Piyade yüzbaşısı',sp:2.3,atk:1,def:1.15},
 okcu:{ad:'Okçu',sub:'Okçubaşı',sp:2.5,atk:.4,def:.75,R:27,rd:.42},
 suvari:{ad:'Süvari',sub:'Süvari kaptanı',sp:5.8,atk:1.25,def:1},
 topcu:{ad:'Topçu',sub:'Topçubaşı',sp:1.4,atk:.25,def:.6,R:56,min:9,rd:1},
 fil:{ad:'Fil',sub:'Filci',sp:3,atk:9,def:7},
 mitralyoz:{ad:'Makineli tüfek',sub:'Makineli',sp:.9,atk:.3,def:.7,R:30,rd:2.6}
};
const LV=[
 {ad:'Ovada ilk çarpışma',yer:'Açık ova, sağında orman var.',orman:[[82,66,11]],tepe:[],plan:'hat',e:{piyade:115,okcu:55,suvari:45},not:'Düz arazide düşman üzerine yürüyecek. Kanatları zayıf görünüyor.',odul:150},
 {ad:'Tepedeki düşman',yer:'Düşman yamaca yerleşmiş, sol tarafta orman uzanıyor.',orman:[[13,50,11],[16,68,9]],tepe:[[52,32,17]],plan:'savun',e:{piyade:135,okcu:85,suvari:35},not:'Yerlerinden kıpırdamıyorlar. Tepeye cepheden yürümek pahalıya patlar.',odul:180},
 {ad:'Köprü başı',yer:'Arada nehir var. Ortada köprü, sağ uçta sığ bir geçit.',orman:[[80,84,8]],tepe:[[25,30,11]],nehir:60,gecit:[50,87],plan:'savun',e:{piyade:150,okcu:85,suvari:55},not:'Köprünün karşısını tutmuşlar. Geçidi ne kadar koruduklarını göremedik.',odul:200},
 {ad:'Toprağı titreten sesler',yer:'Geniş bozkır, sol geride alçak bir tepe.',orman:[[88,58,8]],tepe:[[24,88,12]],plan:'hat',e:{piyade:140,okcu:70,suvari:50,fil:9},not:'Gece ağır ayak sesleri duyduk. Fil getirmiş olabilirler, emin değiliz.',odul:230},
 {ad:'Barut dumanı',yer:'İki yanı ormanlı bir geçit, karşı sırtta toplar.',orman:[[9,60,11],[91,60,11]],tepe:[[50,24,15]],plan:'pusu',e:{piyade:150,okcu:92,suvari:74,topcu:25},not:'Karşıda top namluları parlıyor. Ormanlar fazla sessiz.',odul:260},
 {ad:'Siper hattı',yer:'Açık arazi, karşıda siperler. Gökyüzünde ilk uçaklar.',orman:[[10,72,10]],tepe:[[84,46,10]],plan:'siper',e:{piyade:165,okcu:90,suvari:44,topcu:15,mitralyoz:16},not:'Siperlerde makineli tüfek var. Bir uçağımız emrinde, tek sefer bomba bırakabilir.',odul:320,hava:1}
];
const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
let UID=1;
function birim(side,type,n,x,y,skill=1){return{id:UID++,side,type,n,n0:n,x,y,px:x,py:y,face:side?Math.PI/2:-Math.PI/2,mor:70,fat:0,skill,o:{k:'hold'},q:[],mom:0,amm:type=='topcu'?70:90,kill:0,seen:side==0,tah:.75+Math.random()*.5}}
function dunya(lv,ordu,talim,guven){
 const L=LV[lv],w={L,lv,t:0,u:[],fx:[],ev:[],ulak:[],kom:{x:50,y:117,hp:1,lead:false},hava:L.hava||0,guven,soz:0,st:{yan:0,arka:0,top:0,kayip:0,ormandan:0,yorgun:0},bitti:null,basla:false,konus:0};
 const add=(s,t,n,x,y,sk)=>{const u=birim(s,t,n,x,y,sk);u.no=w.u.filter(z=>z.side==s&&z.type==t).length+1;u.form='hat';w.u.push(u);return u};
 const m=65+(guven-50)*.25;
 if(ordu.piyade){const a=Math.ceil(ordu.piyade/2);add(0,'piyade',a,38,95,talim.piyade);if(ordu.piyade-a)add(0,'piyade',ordu.piyade-a,60,95,talim.piyade)}
 if(ordu.okcu)add(0,'okcu',ordu.okcu,49,104,talim.okcu);
 if(ordu.suvari)add(0,'suvari',ordu.suvari,80,103,talim.suvari);
 if(ordu.topcu)add(0,'topcu',ordu.topcu,24,106,talim.topcu);
 w.u.forEach(u=>u.mor=m);
 const e=L.e,sk=1+lv*.03,v=n=>Math.round(n*(.9+Math.random()*.2)),yy=L.plan=='hat'?30:L.tepe.length&&lv!=5?L.tepe[0][1]+4:32,p=v(e.piyade),h=Math.round(p*.4);
 const cx=lv==2?50:50;
 add(1,'piyade',h,cx-13,yy,sk).rol='hat';add(1,'piyade',h,cx+9,yy,sk).rol='hat';
 const r=add(1,'piyade',p-2*h,cx,yy-14,sk);r.rol='yedek';
 add(1,'okcu',v(e.okcu),cx-2,yy-7,sk).rol='ates';
 const sag=Math.random()<.5?1:-1;
 if(L.plan=='pusu'){for(const [i,s] of [[0,0],[1,1]]){const c=add(1,'suvari',v(e.suvari/2),L.orman[i][0],L.orman[i][1],sk);c.rol='pusu'}}
 else add(1,'suvari',v(e.suvari),50+sag*34,yy-4,sk).rol=L.plan=='hat'?'kanat':'karsi';
 if(e.fil)add(1,'fil',v(e.fil),50,yy+9,sk).rol='hat';
 if(e.topcu)add(1,'topcu',e.topcu,cx+22,yy-8,sk).rol='ates';
 if(e.mitralyoz){add(1,'mitralyoz',e.mitralyoz/2,34,yy+2,sk).rol='ates';add(1,'mitralyoz',e.mitralyoz/2,64,yy+2,sk).rol='ates'}
 w.u.forEach(u=>{if(u.side)u.mor=70});w.guc0=[0,1].map(s=>guc(w,s));return w}
const guc=(w,s)=>w.u.filter(u=>u.side==s&&!u.kac).reduce((a,u)=>a+u.n*(u.type=='fil'?9:u.type=='suvari'?1.6:u.type=='topcu'||u.type=='mitralyoz'?2.5:1),0);
const icinde=(cs,u)=>cs.some(c=>Math.hypot(c[0]-u.x,c[1]-u.y)<c[2]);
const ormanda=(w,u)=>icinde(w.L.orman,u),tepede=(w,u)=>icinde(w.L.tepe,u);
const canli=(w,s)=>w.u.filter(u=>u.side==s&&u.n>0&&!u.kac);
function gorunur(w,u){if(!ormanda(w,u)||u.vur)return true;return w.u.some(o=>o.side!=u.side&&o.n>0&&!o.kac&&D(o,u)<15)}
function yol(w,u,x,y){const r=w.L.nehir;if(r&&(u.y-r)*(y-r)<0&&Math.abs(u.y-r)>1){const g=w.L.gecit.slice().sort((a,b)=>Math.abs(a-u.x)+Math.abs(a-x)-Math.abs(b-u.x)-Math.abs(b-x))[0];
  if(Math.abs(u.x-g)>2.5&&Math.abs(u.y-r)<20)return[g,u.y>r?r+6:r-6].map((v,i)=>i&&Math.abs(u.x-g)>2.5?v:v);return[g,Math.abs(u.x-g)>2.5?(u.y>r?r+6:r-6):(u.y>r?r-7:r+7)]}
 return[x,y]}
function git(w,u,x,y,dt,hiz=1){[x,y]=yol(w,u,x,y);const dx=x-u.x,dy=y-u.y,d=Math.hypot(dx,dy);if(d<.8)return true;
 let s=T[u.type].sp*hiz*(1-u.fat*.004)*(u.hizm=='hizlan'?1.3:u.hizm=='yavasla'?.65:1)*({kare:.35,sik:.85}[u.form]||1);if(ormanda(w,u))s*=u.type=='suvari'||u.type=='topcu'?.5:.75;if(tepede(w,u)&&u.type!='piyade')s*=.8;if(w.L.nehir&&Math.abs(u.y-w.L.nehir)<4)s*=.6;
 const m=Math.min(d,s*dt);u.x+=dx/d*m;u.y+=dy/d*m;u.face=Math.atan2(dy,dx);u.mom=Math.min(30,u.mom+m);u.fat=Math.min(100,u.fat+m*(u.type=='suvari'?.28:.36)*(u.hizm=='hizlan'?1.7:u.hizm=='yavasla'?.5:1));u.yuru=true;return false}
function hedef(w,u,tip){let b=null,bs=1e9;for(const e of w.u){if(e.side==u.side||e.n<=0||e.kac||!gorunur(w,e))continue;let s=D(u,e);if(tip&&e.type==tip)s-=70;else if(!tip&&u.type=='suvari'&&(e.type=='okcu'||e.type=='topcu'||e.type=='mitralyoz'))s-=14;if(s<bs){bs=s;b=e}}return b}
function vur(w,a,b,ham,uzak){let m=1;
 if(tepede(w,b)&&!tepede(w,a))m*=uzak?.85:.72;if(tepede(w,a)&&!tepede(w,b))m*=1.15;
 if(uzak&&ormanda(w,b))m*=.45;if(uzak&&a.type=='mitralyoz')m*=2.6;if(uzak&&w.L.plan=='siper'&&b.side&&b.o.k=='hold')m*=.5;
 let ac=Math.atan2(a.y-b.y,a.x-b.x)-b.face;ac=Math.abs(Math.atan2(Math.sin(ac),Math.cos(ac)));let yan=0;
 if(!uzak){if(b.form=='kare');else if(ac>2){m*=2.1;yan=2}else if(ac>1){m*=1.5;yan=1}else if(w.L.plan=='siper'&&b.side&&b.y<44)m*=.62}
 if(b.form=='kare'){yan=0;m*=uzak?(a.type=='topcu'?1.5:1.15):a.type=='suvari'?.45:1}if(b.form=='dagin')m*=uzak?.6:1.25;if(b.form=='sik')m*=uzak?1.25:.85;if(a.form=='kama'&&!uzak)m*=1.18;if(b.form=='kama')m*=1.12;if(a.form=='kare'&&!uzak)m*=.8;
 m*=a.skill*(1-a.fat*.004)*(.6+a.mor/175)/b.skill/T[b.type].def;
 const k=Math.min(b.n,ham*m);b.n-=k;b.vur=1;a.kill+=k;b.mor-=k/b.n0*(yan==2?170:yan?135:105);
 if(a.side==0){if(yan==2)w.st.arka+=k;else if(yan)w.st.yan+=k;if(a.type=='topcu')w.st.top+=k}else w.st.kayip+=k;return yan}
function karsi(a,b,mom){let m=1;const A=a.type,B=b.type;
 if(A=='suvari'){if(B=='okcu'||B=='topcu'||B=='mitralyoz')m=2.1;if(B=='piyade')m=.75;if(B=='fil')m=.45;if(mom>12)m*=2.4}
 if(A=='piyade'&&B=='suvari')m=1.55;if(A=='fil'&&B=='suvari')m=1.7;if(A=='fil')m*=.95;return m}
function olay(w,s,tx){w.ev.push({s,tx,t:w.t})}
function dusman(w,u){const L=w.L,ben=canli(w,0);if(!ben.length)return;const yakin=ben.slice().sort((a,b)=>D(u,a)-D(u,b)).find(o=>gorunur(w,o));const d=yakin?D(u,yakin):99;
 const aktif=L.plan=='hat'||L.plan=='pusu'&&w.t>120||guc(w,1)<w.guc0[1]*.72;
 if(u.rol=='pusu'){if(d<24||w.t>70)u.o={k:'attack'};return}
 if(u.rol=='kanat'){if(!u.bas&&w.t>3){u.bas=1;const s=u.x>50?93:7;u.o={k:'flank',pts:[[s,70],[s,98]]}}else if(d<13)u.o={k:'attack'};return}
 if(u.rol=='karsi'){if(d<30||aktif)u.o={k:'attack'};return}
 if(u.rol=='yedek'){const c=w.u.find(o=>o.side&&o.type=='okcu'&&o.n>0&&!o.kac);if(d<20)u.o={k:'attack',id:yakin.id};else if(aktif&&w.t>14)u.o={k:'attack'};else if(c&&L.plan=='hat')u.o={k:'move',pts:[[c.x,c.y-6]]};return}
 if(u.rol=='ates'){if(d<=T[u.type].R*.95||!aktif||u.type=='mitralyoz')u.o={k:'hold'};else u.o={k:'move',pts:[[yakin?yakin.x:u.x,u.y+8]]};return}
 if(aktif&&w.t>4||d<13)u.o={k:'attack'};else u.o={k:'hold'}}
function step(w,dt){if(w.bitti)return;w.t+=dt;
 const K=w.kom;
 if(K.lead&&K.hp>0){const f=canli(w,0).filter(u=>u.o.k=='follow');const h=hedef(w,{x:K.x,y:K.y,side:0,type:'kom'});if(!f.length)K.lead=false;else if(h){const g=f.reduce((m,u)=>Math.max(m,D(u,K)),0);if(D(K,h)>7&&g<13){const p=yol(w,K,h.x,h.y),dd=Math.hypot(p[0]-K.x,p[1]-K.y)||1;K.x+=(p[0]-K.x)/dd*4.6*dt;K.y+=(p[1]-K.y)/dd*4.6*dt}else if(D(K,h)<=9)f.forEach(u=>{u.o={k:'attack',id:h.id}})}}
 if(K.git){const dd=Math.hypot(K.git[0]-K.x,K.git[1]-K.y);if(dd<1)K.git=null;else{K.x+=(K.git[0]-K.x)/dd*6*dt;K.y+=(K.git[1]-K.y)/dd*6*dt}}
 if(K.hp>0&&w.u.some(u=>u.side&&u.n>0&&!u.kac&&D(u,K)<7)&&Math.random()<.018*dt){K.hp=0;w.u.forEach(u=>{if(!u.side)u.mor-=22});olay(w,'Yaver','Komutan yaralandı! Emirler artık geç ulaşacak.')}
 for(const m of w.ulak){m.t-=dt;if(m.t<=0&&!m.ok){m.ok=1;m.fn()}}w.ulak=w.ulak.filter(m=>!m.ok);
 const temas=w.u.some(u=>!u.side&&u.mel);if(temas&&!w.temas)w.temas=w.t;
 for(const u of w.u){if(u.n<=0)continue;u.yuro=u.yuru;u.yuru=false;u.melo=u.mel;u.mel=null;u.vur=Math.max(0,(u.vur||0)-dt*.7);
  if(u.side&&!u.seen){u.seen=gorunur(w,u);if(u.seen&&(ormanda(w,u)||u.rol=='pusu')&&w.t>1)olay(w,'Gözcü',`Ormandan ${T[u.type].ad.toLocaleLowerCase('tr')} çıkıyor!`)}
  if(u.kac){u.y+=(u.side?-1:1)*T[u.type].sp*1.15*dt;u.face=u.side?-Math.PI/2:Math.PI/2;if(!u.side&&D(u,K)<16&&K.hp>0)u.mor+=1.6*dt;u.mor+=.25*dt;if(u.y<-6||u.y>136){u.gitti=true;u.kacn=u.n;u.n=0;if(!u.side)w.donen=(w.donen||0)+0,(w.kacan=w.kacan||[]).push([u.type,u.kacn])}else if(!u.side&&u.mor>42){u.kac=false;u.o={k:'hold'};olay(w,T[u.type].sub,'Toparlandık, emrindeyiz!')}continue}
  if(!u.side){u.mels=u.mel?(u.mels||0)+dt:0;for(let i=0;i<u.q.length;i++){const q=u.q[i];if(q.done)continue;const e=hedef(w,u);if(i&&u.q[i-1].t1==w.t)break;if(q.ne=='sn'?w.t-q.t0>=q.v:q.ne=='yakin'?e&&D(u,e)<(q.v||20):q.ne=='temas'?w.temas&&w.t-w.temas>1.5:q.ne=='varinca'?u.q.slice(0,i).every(z=>z.done)&&!w.ulak.some(m=>m.id==u.id)&&(!u.mel&&(u.o.k=='hold'||u.o.k=='hide'&&u.vardi)||u.mels>6)&&w.t-q.t0>.4:q.ne=='sonra'?(w.temas&&w.t-w.temas>2&&q.v<2)||w.t-q.t0>=14*q.v:true){q.done=1;q.t1=w.t;u.mels=0;u.o=q.o();olay(w,T[u.type].sub,q.say)}}u.q=u.q.filter(q=>!q.done)}
  else if((u.th=(u.th||0)-dt)<=0){u.th=1;dusman(w,u)}}
 // yakın dövüş eşleşmesi
 const A=w.u.filter(u=>u.n>0&&!u.kac);
 for(const u of A){let b=null,bd=5.6;for(const e of A)if(e.side!=u.side){const d=D(u,e);if(d<bd){bd=d;b=e}}u.mel=b}
 for(const u of A){const t=T[u.type],o=u.o;
  if(u.mel&&o.k!='retreat'){const b=u.mel;const v=vur(w,u,b,u.n*.017*t.atk*karsi(u,b,u.mom)*dt,false);u.mom=Math.max(0,u.mom-5*dt);u.fat=Math.min(100,u.fat+.55*dt);
   if(!u.melo&&u.type=='suvari'&&v==2&&!u.side)olay(w,t.sub,'Arkalarındayız! Bozuluyorlar!');
   if(!u.melo&&u.type=='suvari'&&v==0&&b.type=='piyade'&&!u.side)olay(w,t.sub,'Mızrakların tam önüne çarptık, zorlanıyoruz!');
   if(!u.melo||(u.dn=(u.dn||0)+dt)>5){u.face=Math.atan2(b.y-u.y,b.x-u.x);u.dn=0}
   if(b.type=='fil'&&u.type=='suvari')u.mor-=1.6*dt;continue}
  let ates=null;
  if(t.R&&u.amm>0&&!u.mel&&!u.kes&&!o.yakin){const R=t.R*(tepede(w,u)?1.15:1);let bs=1e9;for(const e of A)if(e.side!=u.side&&gorunur(w,e)){const d=D(u,e);if(d>R||d<(t.min||0))continue;let s=d+(e.mel?25:0)-(o.t==e.type?40:0)-(u.type=='okcu'&&e.type=='fil'?10:0);if(u.type=='mitralyoz'){let a=Math.atan2(e.y-u.y,e.x-u.x)-u.face;a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if(a>1.05)continue}if(s<bs){bs=s;ates=e}}}
  const durur=o.k=='hold'||o.k=='attack'||o.k=='hide'&&u.vardi||o.k=='guard'&&!u.yuro;
  if(ates&&durur&&!(o.k=='hide')){if(u.type!='mitralyoz')u.face=Math.atan2(ates.y-u.y,ates.x-u.x);const x=ates.type=='fil'&&u.type=='okcu'?1.9:1;u.amm-=dt;vur(w,u,ates,u.n*.017*t.rd*x*(ates.mel?.5:1)*dt,true);if(ates.type=='fil')ates.mor-=.9*dt;if(ates.type=='suvari'&&u.type!='topcu')ates.mor-=.5*dt;
   u.fxt=(u.fxt||0)-dt;if(u.fxt<=0){u.fxt=u.type=='topcu'?1.5:u.type=='mitralyoz'?.25:.7;w.fx.push({k:u.type,x:u.x,y:u.y,a:ates.x+(Math.random()-.5)*6,b:ates.y+(Math.random()-.5)*5,t:0,d:u.type=='topcu'?.7:.55})}
   if(u.amm<=0&&!u.side)olay(w,t.sub,u.type=='topcu'?'Gülle bitti komutanım!':'Cephanemiz bitti komutanım!');continue}
  if(o.k=='attack'){let h=o.id&&w.u.find(e=>e.id==o.id&&e.n>0&&!e.kac)||hedef(w,u,o.t);if(h&&u.kovma&&D(u,h)>26)u.o={k:'hold'};else if(h)git(w,u,h.x,h.y,dt,D(u,h)<18?1.15:1);else if(!u.side)git(w,u,u.x,Math.max(20,u.y-10),dt)}
  else if(o.k=='move'||o.k=='retreat'||o.k=='flank'||o.k=='hide'&&!u.vardi){const p=o.pts[0];if(!p){u.o={k:'hold'}}else if(git(w,u,p[0],p[1],dt,o.k=='retreat'?1.15:1)){o.pts.shift();if(!o.pts.length){if(o.k=='flank')u.o={k:'attack',t:o.t};else if(o.k=='hide'){u.vardi=true;u.o={k:'hide',pts:[]}}else if(o.feint){u.o={k:'attack'};olay(w,t.sub,'Peşimize takıldılar, dönüyoruz!')}else{u.o={k:'hold'};u.face=u.side?Math.PI/2:-Math.PI/2}}}
   if(o.k=='flank'){const h=hedef(w,u,o.t);if(h&&o.pts.length<=1&&D(u,h)<9)u.o={k:'attack',t:o.t}}}
  else if(o.k=='hide'){const h=hedef(w,u);if(h&&D(u,h)<19){u.o={k:'attack'};u.mom=20;u.vardi=false;if(!u.side)olay(w,t.sub,'Pusudan çıkıyoruz!')}}
  else if(o.k=='guard'){const f=w.u.find(e=>e.id==o.d&&e.n>0&&!e.kac);if(!f)u.o={k:'attack'};else{const h=hedef(w,{...f,type:'x'});if(h&&!t.R&&D(h,f)<17)git(w,u,h.x,h.y,dt,1.15);else{let dx=h?h.x-f.x:0,dy=h?h.y-f.y:-1;const d=Math.hypot(dx,dy)||1,k=t.R?-7:8.5;if(Math.hypot(f.x+dx/d*k-u.x,f.y+dy/d*k-u.y)>2.5)git(w,u,f.x+dx/d*k,f.y+dy/d*k,dt);else u.face=Math.atan2(dy,dx)}}}
  else if(o.k=='follow'){const f=canli(w,0).filter(x=>x.o.k=='follow'),i=f.indexOf(u);git(w,u,cl(K.x+(i-(f.length-1)/2)*10,5,95),K.y+6,dt)}
  if(!u.yuru){u.mom=Math.max(0,u.mom-8*dt);u.fat=Math.max(0,u.fat-1.1*dt);if(!u.mel&&!u.vur)u.mor=Math.min(85,u.mor+.6*dt)}
 }
 for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j];if(a.side!=b.side)continue;const d=D(a,b)||.1;if(d<7.5){const f=(7.5-d)*.8*dt/d,g=(a.x-b.x||.1);a.x+=g*f;b.x-=g*f;a.y+=(a.y-b.y)*f;b.y-=(a.y-b.y)*f}}
 for(const u of A){u.x=cl(u.x,3,97);u.y=cl(u.y,4,126);if(!u.side&&K.hp>0&&D(u,K)<18)u.mor=Math.min(95,u.mor+.5*dt);
  if(u.n<2||u.mor<22||u.n<u.n0*.18){if(u.n<2)u.n=0;u.kac=true;u.kacti=true;u.mor=Math.min(u.mor,20);for(const o of A)if(o.side==u.side&&o!=u&&D(o,u)<22)o.mor-=7;olay(w,u.side?'Gözcü':T[u.type].sub,u.side?`Düşman ${{piyade:'piyadesi',okcu:'okçuları',suvari:'süvarisi',topcu:'topçusu',fil:'filleri',mitralyoz:'makinelileri'}[u.type]} kaçıyor!`:'Dayanamıyoruz, dağılıyoruz!')}}
 for(const f of w.fx)f.t+=dt;w.fx=w.fx.filter(f=>f.t<f.d+(f.k=='topcu'||f.k=='hava'?.8:0));
 const a=canli(w,0).length,b=canli(w,1).length;if(!b)w.bitti='zafer';else if(!a&&!w.u.some(u=>!u.side&&u.kac&&u.n>0))w.bitti='yenilgi';
 else if(!a&&w.t>5){w.yokt=(w.yokt||0)+dt;if(w.yokt>7)w.bitti='yenilgi'}else w.yokt=0;
 if(!w.bitti&&w.t>300)w.bitti=w.L.plan=='hat'&&guc(w,0)/w.guc0[0]>guc(w,1)/w.guc0[1]?'zafer':'yenilgi',w.aksam=true}
// ---- Emir uygulama. o:{u:[tipler],part,act,yer,hedef,ne,v}
function bol(w,u,p){const a=Math.round(u.n*p);if(a<2||u.n-a<2)return u;const c={...u,id:UID++,n:a,n0:u.n0*p,q:[],o:u.o,x:u.x+5};u.n-=a;u.n0*=1-p;c.no=Math.max(...w.u.filter(z=>!z.side&&z.type==u.type).map(z=>z.no))+1;w.u.push(c);return c}
const olcu=o=>o?.adim?Math.max(2,o.adim/2):22*(o?.olc||1);
function konum(w,u,yer,plan,o){const L=w.L,k=olcu(o),gor=!plan&&!o?.kanat||o?.adim||o?.olc;let x=u.x,y=u.y;
 if(o?.dost){const f=canli(w,0).filter(z=>z.type==o.dost&&z!=u&&z.id!=u.id).sort((a,b)=>D(a,u)-D(b,u))[0];if(f){const d=o.rel=='on'?[0,-9]:o.rel=='arka'?[0,9]:o.rel=='sag'?[14,0]:o.rel=='sol'?[-14,0]:[u.x>f.x?13:-13,0];return[cl(f.x+d[0],5,95),cl(f.y+d[1],8,122)]}}
 if(/sag/.test(yer))x=gor?u.x+k:82;if(/sol/.test(yer))x=gor?u.x-k:18;if(/orta/.test(yer))x=50;if(/ileri/.test(yer))y=plan&&!gor?80:u.y-k;if(/geri/.test(yer))y=plan&&!gor?114:u.y+k;
 const en=cs=>cs.slice().sort((a,b)=>Math.hypot(a[0]-u.x,a[1]-u.y)-Math.hypot(b[0]-u.x,b[1]-u.y))[0];
 if(/tepe/.test(yer)&&L.tepe[0]){const c=en(L.tepe);x=c[0];y=c[1]}if(/orman/.test(yer)&&L.orman[0]){const c=en(/sag|sol/.test(yer)?L.orman.filter(c=>/sag/.test(yer)?c[0]>50:c[0]<50).concat(L.orman):L.orman);x=c[0];y=c[1]}
 if(/kopru/.test(yer)&&L.nehir){x=L.gecit[0];y=L.nehir+(u.y>L.nehir?8:-8)}if(/gecit/.test(yer)&&L.nehir){x=L.gecit[1];y=L.nehir+(u.y>L.nehir?8:-8)}
 if(/yanima/.test(yer)){x=w.kom.x+(u.id%5-2)*5;y=w.kom.y-7}return[cl(x,5,95),cl(y,8,122)]}
const FORM={kare:'kare düzeni',kama:'kama düzeni',dagin:'dağınık düzen',sik:'sık saf',hat:'düz saf'};
function anlik(w,u,o,us){switch(o.act){
 case'bicim':return()=>{u.form=o.bic||'hat'};
 case'hizlan':return()=>{u.hizm='hizlan'};
 case'yavasla':return()=>{u.hizm='yavasla'};
 case'dinlen':return()=>{u.o={k:'hold'};u.hizm=null;u.q=[]};
 case'toparlan':return()=>{u.mor=Math.min(90,u.mor+4);if(!u.mel)u.o={k:'hold'}};
 case'ateskes':return()=>{u.kes=true};
 case'kovma':return()=>{u.kovma=true};
 case'iptal':return()=>{u.q=[];if(!u.mel)u.o={k:'hold'}};
 case'devam':return()=>{u.kes=false;if(u.o.k=='hold')u.o=u.onc||{k:'attack'}};
 case'don':{const y=o.yer||'';return()=>{const h=hedef(w,u);u.o={k:'hold'};u.face=/sag/.test(y)?0:/sol/.test(y)?Math.PI:/geri/.test(y)?Math.PI/2:/ileri/.test(y)||!h?-Math.PI/2:Math.atan2(h.y-u.y,h.x-u.x)}}
 case'ayril':return()=>{if(u.n>=8){u.x-=5;const c=bol(w,u,.5);c.x=u.x+10;c.hx=c.x;c.hy=u.hy;c.o={k:'hold'}}};
 case'birles':return()=>{const f=us.find(z=>z.type==u.type&&z.n>0&&!z.kac);if(f&&f!=u&&D(f,u)<26){f.mor=(f.mor*f.n+u.mor*u.n)/(f.n+u.n);f.fat=(f.fat*f.n+u.fat*u.n)/(f.n+u.n);f.n+=u.n;f.n0+=u.n0;f.kill+=u.kill;u.n=0;u.n0=0;u.gitti=true;w.u=w.u.filter(z=>z!=u)}else if(f&&f!=u){u.o={k:'move',pts:[[f.x+(u.x>f.x?8:-8),f.y]]};u.q=[{ne:'varinca',v:0,t0:w.t,o:()=>{anlik(w,u,o,us)();return u.o},say:'Birleştik!',mk:()=>({k:'hold'})}]}};
 }}
function uygula(w,o,plan){const us=canli(w,0).filter(u=>!o.u||!o.u.length||o.u.includes('hepsi')||o.u.includes(u.type)).filter(u=>(!o.ids||o.ids.includes(u.id))&&!(o.dost&&o.u.length&&o.u.includes('hepsi')&&u.type==o.dost));
 if(o.sira&&us.length){const z=us.filter(u=>u.no==o.sira);if(!z.length)return{hata:`${o.sira}. birlik kalmadı komutanım.`};us.splice(0,99,...z)}
 if(o.kon&&us.length>1){const f={sag:u=>-u.x,sol:u=>u.x,on:u=>u.y,arka:u=>-u.y,orta:u=>Math.abs(u.x-50)}[o.kon];us.sort((a,b)=>f(a)-f(b));us.length=o.u.includes('hepsi')?Math.max(1,Math.round(us.length/3)):1}
 const L=w.L;
 if(o.act=='kom'){const K=w.kom;if(K.hp<=0)return{hata:'Yaralısın komutanım, yerinden kalkamazsın.'};const p=konum(w,{x:K.x,y:K.y,id:-1},o.yer,0,o);if(!w.basla){K.x=p[0];K.y=Math.max(80,p[1])}else{K.lead=false;K.git=p}return{ids:[],red:[],kom:1}}
 if(o.dost&&!canli(w,0).some(u=>u.type==o.dost))return{hata:`Yanına gidilecek ${T[o.dost].ad.toLocaleLowerCase('tr')} kalmadı komutanım.`};
 if(o.act=='hava'){if(!w.hava)return{hata:'Emrimizde uçak yok komutanım.'};w.hava--;const f=()=>{const h=hedef(w,{x:50,y:60,side:0,type:'hava'},o.hedef);if(!h)return;w.fx.push({k:'hava',x:h.x,y:130,a:h.x,b:h.y,t:0,d:1.6});h.n*=.55;h.mor-=36;olay(w,'Pilot',`${T[h.type].ad} mevzisine bombayı bıraktım!`)};plan?w.ulak.push({t:8,fn:f}):w.ulak.push({t:7,fn:f});return{ids:[],red:[],hava:1}}
 if(!us.length)return{hata:'O birlikten emir alacak kimse yok komutanım.'};
 if(/tepe/.test(o.yer||'')&&!L.tepe.length)return{hata:'Buralarda tepe yok komutanım, arazi düz.'};
 if(/orman/.test(o.yer||'')&&!L.orman.length)return{hata:'Yakında orman yok komutanım.'};
 if(/kopru|gecit/.test(o.yer||'')&&!L.nehir)return{hata:'Burada nehir yok, köprü de yok komutanım.'};
 const ids=[],red=[];if(o.adet){us.sort((a,b)=>b.n-a.n);us.length=1;o={...o,part:Math.min(1,o.adet/us[0].n)}}
 for(let u of us){if(u.mor<34&&w.guven<40&&Math.random()<.5&&o.act!='cekil'){red.push(T[u.type].sub);continue}
  if(o.part&&o.part<1){const px=u.px,py=u.py;const c=bol(w,u,o.part);if(c!=u&&o.act=='bekle'&&plan){c.x=px;c.y=py}u=c}
  ids.push(u.id);u.vardi=false;const y=o.yer||'',yon=/sag/.test(y)?1:/sol/.test(y)?-1:0;
  const mk=()=>{const [x,yy]=konum(w,u,y,plan&&!w.basla,o);
   if(o.act=='ates'||o.act=='saldir')u.kes=false;if(o.act=='saldir')u.kovma=false;switch(o.act){
    case'bekle':return y||o.dost?{k:'move',pts:[[x,yy]]}:{k:'hold'};
    case'git':return{k:'move',pts:[[x,yy]]};
    case'cekil':return{k:'retreat',pts:[[y&&yon?x:u.x,Math.min(120,u.y+(o.adim||o.olc?olcu(o):26))]]};
    case'geridon':return{k:'move',pts:[[u.hx??u.x,u.hy??u.y]]};
    case'koru':{const f=canli(w,0).filter(z=>z.id!=u.id&&(!o.dost||z.type==o.dost)).sort((a,b)=>D(a,u)-D(b,u))[0];return f?{k:'guard',d:f.id}:{k:'hold'}}
    case'yakin':return{k:'attack',t:o.hedef,yakin:1};
    case'sahte':return{k:'retreat',feint:1,pts:[[u.x,Math.min(118,u.y+22)]]};
    case'takip':w.kom.lead=true;return{k:'follow'};
    case'pusu':{const c=konum(w,u,'orman'+y,0);return{k:'hide',pts:[c]}}
    case'kusat':{const s=yon?(yon>0?94:6):(u.x>=50?94:6),h=hedef(w,u,o.hedef),ey=h?h.y:30;const ar=canli(w,1).reduce((m,e)=>gorunur(w,e)?Math.min(m,e.y):m,60);return{k:'flank',t:o.hedef,pts:[[s,Math.min(u.y,86)],[s,Math.max(10,/arka/.test(y)?ar-8:ey)]].concat(/arka/.test(y)?[[60*(s>50)+40*(s<50),Math.max(8,ar-9)]]:[])}}
    case'ates':{return y?{k:'move',pts:[[x,yy]]}:T[u.type].R?{k:'attack',t:o.hedef}:{k:'hold'}}
    default:return yon?{k:'flank',t:o.hedef,pts:[[yon>0?88:12,Math.min(u.y,80)]]}:{k:'attack',t:o.hedef}}};
  const say={piyade:'Yürüyoruz!',okcu:'Harekete geçiyoruz!',suvari:'Atlar dörtnala!',topcu:'Toplar hazır!'}[u.type]||'Emredersiniz!';
  const an=anlik(w,u,o,us);
  if(o.tem&&!an&&!o.tem.has(u.id)){if(o.ne!='varinca')u.q=[];o.tem.add(u.id)}
  if(an){const f=()=>{an();return u.o};if(o.ne)u.q.push({ne:o.ne,v:o.v||1,t0:w.t,o:f,say:'Emir tamam!',oz:o,mk:()=>({k:'hold'})});else if(plan)an();else{const d=D(u,w.kom)/(w.kom.hp>0?10:5)*({'gür':.7,'öfkeli':.75,'titrek':1.4,'fısıltı':1.5}[w.ton]||1)+.4;w.ulak.push({t:d,d,id:u.id,fn:an})}continue}
  if(o.hizm)u.hizm=o.hizm;else if(o.act!='bekle')u.hizm=null;
  const yerles=plan&&!o.ne&&!w.basla&&(o.act=='git'||o.act=='bekle'||o.act=='ates')&&!/ileri/.test(y);
  if(yerles){u.px=u.x;u.py=u.y;const [x,yy]=y?konum(w,u,y,1,o):o.dost?konum(w,u,'',1,o):[u.x,u.y];const n=ids.length-1;u.x=cl(x+(us.length>1&&y&&!/geri/.test(y)?(n%2?7:-3)*Math.ceil(n/2+.4):0),5,95);u.y=Math.max(yy,78);for(let k=0;k<12&&w.u.some(z=>z!=u&&!z.side&&z.n>0&&Math.abs(z.x-u.x)<15&&Math.abs(z.y-u.y)<8);k++){u.y+=8;if(u.y>120){u.y=Math.max(yy,78);u.x=cl(u.x+(u.x>50?-15:15),5,95)}}if(yy<78){u.q.push({ne:'sn',v:0,t0:0,o:()=>({k:'move',pts:[[x,yy]]}),say,oz:o,mk})}continue}
  if(plan||o.ne){u.q.push({ne:o.ne||'sn',v:o.v||(o.ne=='sonra'?1:0),t0:w.t,o:mk,say,oz:o,mk});continue}
  if(!o.tem)u.q=[];const d=D(u,w.kom)/(w.kom.hp>0?10:5)*({'gür':.7,'öfkeli':.75,'titrek':1.4,'fısıltı':1.5}[w.ton]||1)+.4;
  if(w.kom.hp>0&&canli(w,1).some(e=>D(e,u)<7)&&D(u,w.kom)>35&&Math.random()<.12){w.ulak.push({t:d,x:u.x,y:u.y,d,fn:()=>olay(w,'Yaver',`Ulak ${T[u.type].ad.toLocaleLowerCase('tr')} birliğine ulaşamadı!`)});continue}
  w.ulak.push({t:d,d,id:u.id,fn:()=>{if(u.o.k!='hold')u.onc=u.o;u.o=mk()}})}
 return{ids,red:[...new Set(red)],gec:ids.length&&!plan?Math.max(...ids.map(i=>D(w.u.find(u=>u.id==i),w.kom)/10)):0}}
function konusma(w,d){ // d -10..10
 const f=(d>0?.55+w.guven/110:1)/(1+(d>0?w.konus*.55:0));if(d>0)w.konus++;const e=cl(d*1.25*f,-15,13);w.u.forEach(u=>{if(!u.side&&u.n>0&&D(u,w.kom)<60)u.mor=cl(u.mor+e,0,97)});w.guven=cl(w.guven+(d>0?d*.15:d*.9),0,100);return e}
