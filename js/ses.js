// Ses tonu: yükseklik, perde, titreme, duraksama ve hız, oyuncunun kendi normal sesiyle kıyaslanır.
const SesTonu=(()=>{let akis=null,ac=null,taban=null,seviye=0,oto=[];
 try{taban=JSON.parse(localStorage.getItem('sozkomutanda-ses'))}catch(e){}
 function perde(b,sr){let n=b.length,e=0;for(let i=0;i<n;i++)e+=b[i]*b[i];if(e/n<1e-6)return 0;const lo=sr/400|0,hi=Math.min(n/2|0,sr/75|0);let en=0,yer=0;const c=[];for(let l=lo;l<=hi;l++){let s=0,x=0,y=0;for(let i=0;i<n-hi;i+=2){s+=b[i]*b[i+l];x+=b[i]*b[i];y+=b[i+l]*b[i+l]}const r=s/Math.sqrt(x*y||1);c[l]=r;if(r>en){en=r;yer=l}}if(en<.55)return 0;for(let l=lo+1;l<yer;l++)if(c[l]>en*.93&&c[l]>=c[l-1]&&c[l]>=(c[l+1]??0)){yer=l;break}return sr/yer}
 const ort=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,med=a=>a.length?a.slice().sort((x,y)=>x-y)[a.length>>1]:0;
 function olcum(k,kelime){if(k.length<8)return null;const g=k.map(x=>x.r).sort((a,b)=>a-b),gur=g[g.length*.2|0],es=Math.max(.0012,gur*2.2),i0=k.findIndex(x=>x.r>es);let i1=k.length-1;while(i1>0&&k[i1].r<=es)i1--;if(i0<0||i1-i0<4)return null;const s=k.slice(i0,i1+1),v=s.filter(x=>x.r>es),p=v.map(x=>x.p).filter(Boolean),sure=(s.at(-1).t-s[0].t)/1000||.3;let j=[];for(let i=1;i<p.length;i++){const d=Math.abs(p[i]-p[i-1])/p[i];if(d<.35)j.push(d)}return{r:ort(v.map(x=>x.r)),p:med(p),tit:ort(j),bos:1-v.length/s.length,hiz:kelime/sure}}
 function sinif(o){if(!o)return null;const b=taban||(oto.length>=2?{r:med(oto.map(x=>x.r)),p:med(oto.map(x=>x.p)),tit:med(oto.map(x=>x.tit)),bos:med(oto.map(x=>x.bos)),hiz:med(oto.map(x=>x.hiz))}:null);if(!taban){oto.push(o);if(oto.length>10)oto.shift()}if(!b)return{ad:'normal'};
  const R=o.r/b.r,P=b.p&&o.p?o.p/b.p:1,H=b.hiz?o.hiz/b.hiz:1;
  if(R<.4&&!(o.tit>b.tit*1.8))return{ad:'fısıltı',R};
  if(R>1.5&&P>1.22&&H>1.12)return{ad:'öfkeli',R};if(R>1.45)return{ad:'gür',R};
  if(R<1.15&&(o.tit>Math.max(.045,b.tit*1.8)||o.bos>b.bos+.28))return{ad:'titrek',R};
  if(R<.95&&H<.88&&P<1.06)return{ad:'sakin',R};return{ad:'normal',R}}
 let hirs=null;try{hirs=JSON.parse(localStorage.getItem('sozkomutanda-hirs'))}catch(e){}
 function sinif2(o){const k=sinif(o);if(!k||!taban||!hirs||!o)return k;const R=o.r/taban.r,H=Math.max(1.15,hirs.r/taban.r),P=o.p&&taban.p?o.p/taban.p:1,HP=hirs.p&&taban.p?hirs.p/taban.p:1;const esik=Math.max(1.12,Math.sqrt(H));
  if(R>=esik)return{ad:R>H*1.35&&P>Math.max(1.2,HP*1.12)?'öfkeli':'gür',R};if(k.ad=='gür'||k.ad=='öfkeli')return{ad:P>1&&HP>1.12&&P>Math.sqrt(HP)*1.05?'gür':'normal',R};return k}
 // kayıttan ölçüm (Float32, örnekleme hızı)
 function kayittan(pcm,sr,kelime){
  // telefonu takmasın diye önce seyreltilir
  const s_=Math.max(1,Math.floor(sr/15000));if(s_>1){const q=new Float32Array(pcm.length/s_|0);for(let i=0;i<q.length;i++){let t=0;for(let j=0;j<s_;j++)t+=pcm[i*s_+j];q[i]=t/s_}pcm=q;sr/=s_}
  const N=Math.min(2048,sr*.046|0),ad=sr*.04|0,k=[];for(let i=0;i+N<=pcm.length;i+=ad){const b=pcm.subarray(i,i+N);let s=0;for(let j=0;j<N;j++)s+=b[j]*b[j];k.push({t:i/sr*1000,r:Math.sqrt(s/N),p:perde(b,sr)})}return olcum(k,kelime)}
 // açık mikrofon: bir kez açılır, susturulana dek dinler. Sözün başını ve sonunu ses seviyesinden kendisi bulur.
 // bilgisayar mikrofonu telefondan çok daha kısık verir: duyma eşiği cihaza göre
 const TEL=/Android|iPhone|iPad/.test(navigator.userAgent),ESIK=TEL?.004:.0016;
 const ON=.35,BASLA=.08,EN_AZ=.17,ERKEN=.2,SUS=.45,EN_COK=15; // saniye: söz öncesi pay, başlama, en kısa söz, sesin yollandığı ilk duraksama, sözü bitiren sessizlik, en uzun söz
 let pay=1,payT=0,isl=null,vad=null,sira=0,kapali=true,acma=null;
 function sozBitti(){const v=vad,k=v.k,ses=v.ses;v.k=null;v.er=0;v.ust=v.ses=v.sus=v.top=0;v.cb.bitti(ses<EN_AZ?null:{pcm:birlestir(k),sr:ac.sampleRate,t0:v.t0,t1:performance.now()})}
 function vadIsle(b,r){const v=vad,d=b.length/ac.sampleRate,z=v.zemin,g=z.length*d<.5?ESIK/3:z.slice().sort((x,y)=>x-y)[z.length*.15|0];
  if(!v.k){v.on.push(b);while(v.on.length*d>ON+d)v.on.shift();v.ust=r>Math.max(ESIK,g*3)*Math.max(performance.now()<payT?2:pay,typeof Muzik!='undefined'&&Muzik.gur?1.7:1)?v.ust+d:Math.max(0,v.ust-d);
   if(v.ust>=BASLA){v.k=v.on;v.on=[];v.ses=v.ust;v.sus=0;v.t0=performance.now()-v.ust*1000;v.top=v.k.length*d;v.cb.basladi()}else{z.push(r);while(z.length*d>6)z.shift()}return}
  v.k.push(b);v.top+=d;v.sev.push(r);if(r>Math.max(ESIK*.7,g*1.8)){v.ses+=d;v.sus=0;if(v.er){v.er=0;v.cb.surdu?.()}}else v.sus+=d;
  // kısa duraksamada ses hemen yollanır; komutan sürdürürse o istek bırakılır, bitirdiyse cevap çoktan yoldadır
  if(!v.er&&v.sus>=ERKEN&&v.sus<SUS&&v.ses>=EN_AZ){v.er=1;v.cb.erken?.({pcm:birlestir(v.k),sr:ac.sampleRate})}
  if(v.sus>=SUS||v.top>=EN_COK){if(v.top>=EN_COK){const o=v.sev.sort((x,y)=>x-y)[v.sev.length*.3|0];v.zemin=Array(Math.ceil(3/d)).fill(o)}v.sev=[];sozBitti()}}
 const canli=()=>!!akis&&akis.getTracks()[0].readyState=='live'&&ac.state=='running';
 function kapat(){vad=null;akis?.getTracks().forEach(t=>t.stop());try{ac?.close()}catch(e){}akis=ac=null;seviye=0;window.SES_OTURUM?.(false)}
 async function ac_(){if(akis&&akis.getTracks()[0].readyState=='live'){if(ac.state!='running')await ac.resume();return}
  if(ac)try{ac.close()}catch(e){}
  ac=new(window.AudioContext||window.webkitAudioContext)();const devam=ac.resume();window.SES_OTURUM?.(true);akis=await navigator.mediaDevices.getUserMedia({audio:{...(window.MIK_ID?{deviceId:{ideal:window.MIK_ID}}:{}),autoGainControl:false,noiseSuppression:true,echoCancellation:true,channelCount:1}});await devam;
  const kay=ac.createMediaStreamSource(akis);isl=ac.createScriptProcessor(2048,1,1);isl.onaudioprocess=e=>{const b=new Float32Array(e.inputBuffer.getChannelData(0));let s=0;for(const x of b)s+=x*x;seviye=Math.sqrt(s/b.length);if(vad)vadIsle(b,seviye)};kay.connect(isl);const sus=ac.createGain();sus.gain.value=0;isl.connect(sus);sus.connect(ac.destination)}
 const hazirla=()=>acma||(acma=ac_().finally(()=>{acma=null}));
 const birlestir=a=>{const r=new Float32Array(a.reduce((s,b)=>s+b.length,0));let i=0;for(const b of a){r.set(b,i);i+=b.length}return r};
 function wav(p,sr){const o=16000,n=Math.floor(p.length*o/sr),v=new DataView(new ArrayBuffer(44+n*2)),y=(i,t)=>[...t].forEach((c,j)=>v.setUint8(i+j,c.charCodeAt()));let tepe=.012;for(const x of p)tepe=Math.max(tepe,Math.abs(x));const kz=Math.min(40,.9/tepe);
  y(0,'RIFF');v.setUint32(4,36+n*2,true);y(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,o,true);v.setUint32(28,o*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);y(36,'data');v.setUint32(40,n*2,true);
  const or=sr/o;for(let i=0;i<n;i++){const a=i*or|0,b=Math.min(p.length,Math.max(a+1,(i+1)*or|0));let s=0;for(let j=a;j<b;j++)s+=p[j];v.setInt16(44+i*2,Math.max(-1,Math.min(1,s/(b-a)*kz))*32767,true)}return new Blob([v],{type:'audio/wav'})}
 return{get acik(){return!!akis},get tanindi(){return!!taban},get hirsli(){return!!hirs},get seviye(){return seviye},olcum,kayittan,sinif:sinif2,wav,
  get canli(){return canli()},
  async dinle(cb){const n=++sira;kapali=false;try{await hazirla()}catch(e){if(n==sira)kapat();throw e}if(n!=sira){if(kapali)kapat();return false}vad={cb,k:null,on:[],zemin:[],sev:[],ust:0,ses:0,sus:0,top:0};return true},
  // asker konuşurken mikrofon eşiği yükselir ki kendi sesini duymasın
  pay(v){if(v==1&&pay>1)payT=performance.now()+300;pay=v},
  // susturunca yarım kalan söz gönderilir (at: gönderme), mikrofon gerçekten kapanır
  sustur(at){sira++;kapali=true;if(vad?.k)at?vad.cb.bitti(null):sozBitti();if(!acma)kapat()},
  tanit(o,h){if(h){hirs=o}else{taban=o;hirs=null;try{localStorage.removeItem('sozkomutanda-hirs')}catch(e){}}try{localStorage.setItem(h?'sozkomutanda-hirs':'sozkomutanda-ses',JSON.stringify(o))}catch(e){}}}})();
