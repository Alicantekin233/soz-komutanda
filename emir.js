// Türkçe emir çözücü. Bütün sözler önce Türkçe karaktersiz hale getirilir (sağ -> sag), kalıplar da öyledir.
// Emin olmadığında güven puanı düşer, oyun Claude'a sorar.
const kat=s=>s.toLocaleLowerCase('tr').replace(/[ıîİ]/g,'i').replace(/ğ/g,'g').replace(/ş/g,'s').replace(/ç/g,'c').replace(/[öô]/g,'o').replace(/[üû]/g,'u').replace(/â/g,'a').replace(/\u0307/g,'');
const nor=s=>kat(s).replace(/['’]/g,'').replace(/[^a-z0-9.,;!? ]/g,' ').replace(/\s+/g,' ').trim();
const TIP=[['piyade',/^(piyade|yaya|mizrak)/],['okcu',/^(okcu|okur|tufekci|nisanci)/],['suvari',/^(suvari|atli|sipahi|atlar)/],['topcu',/^(topcu|toplar|topu$|batarya)/],['fil',/^fil(ler|e|i|lere|leri)?$/],['mitralyoz',/^(makineli|mitralyoz)/]];
const HEPSI=/^(herkes|hepiniz|hepsi|ordu|asker|butun|tum$|birlikler|hep$)/;
const YER=[['sag',/^sag(a|dan|i|inda|ina|indan|im|ima|imdan)?$/],['sol',/^sol(a|dan|u|unda|una|undan|um|uma|umdan)?$/],['orta',/^(orta|merkez)/],['ileri',/^(ileri|one$|onde$|on$)/],['geri',/^(geri$|geriye|geride|arkada$|arkaya$)/],['tepe',/^(tepe|sirt[a-z]|yamac)/],['orman',/^(orman|agac)/],['kopru',/^kopru/],['gecit',/^geci(t|di)/],['yanima',/^(yanim|buraya)/]];
const ACT=[
 ['takip',/^(arkamdan|pesimden|pesime|arkama|benimle|takip)/],['pusu',/^(pusu|saklan|gizlen)/],
 ['kusat',/^(kusat|cevir|dolan|dolas|sarin|sarsin|arkasin|arkalarin|arkadan)/],['sahte',/^(sahte|yalandan|kacar)/],['hava',/^(ucak|bomba)/],
 ['yakin',/^(gogus|kilic|sungu|hancer)/],['koru',/^(koru|destek|yardim|kolla|muhafaza)/],['birles',/^(birles|kaynas)/],['ayril',/^(ayril|bolun|ikiye)/],
 ['iptal',/^(vazgec|iptal|bosver)/],['devam',/^(devam|surdur)/],['hizlan',/^(hizlan|kos|dortnala|acele|cabuk|hizli)/],['yavasla',/^(yavas|agir$)/],['dinlen',/^(dinlen|nefes|mola)/],
 ['bicim',/^(kare|kama|dag(in|il)|sik$|siki|sikis|saf$|safa|saflar|hat$|hatta|duzen|hizaya|hizalan|sira$|siraya)/],
 ['saldir',/^(saldir|hucum|vur|ezin|ezsin|ez$|dal$|dalin|dalsin|yuklen|carp|taarruz|bic(in|sin)|dagit|bas(in|sin|kin)|kovala|kirin|yok$|oldur)/],
 ['ates',/^(ates|atis|atin$|yagdir|dov)/],['cekil',/^(cekil|kac(in|sin)?$|ricat)/],
 ['don',/^(don$|donun|donsun|donup|yuzunu|yonunu)/],
 ['bekle',/^(dur|bekle|kal$|kalin|kalsin|tut|savun|mevzi|siper|sabit|kimilda|kipirda|otur)/],['toparlan',/^(toparlan|toplan)/],
 ['git',/^(git|gid|gel|gir(in|sin)?$|gec$|gecin|gecsin|gecip|cik|ilerle|yuru|yanas|yaklas(in|sin)?$|kay$|kayin|kaysin|yerles|gonder|konuslan|konlan|diz|hareket|var(in|sin)$|yolla|cek(in|sin)?$|al$|alin|acil|uzaklas|kaydir)/]];
const DOLGU=/^(simdi|hemen|haydi|hadi|lutfen|ve|de|da|bir|biraz|azicik|cok|iyice|dusman.*|ustune|uzerine|once|ilk|burada|orada|oraya|yerinde|yerinizde|yerinden|askerler.*|et|edin|etsin|etmeyin|etme|etmesin|edelim|olsun|olun|ol|dogru|taraf.*|kana(t|d).*|yap.*|kadar|emrim.*|isaretim.*|beni|bizim|birli(k|g).*|kalan.*|hava|birak.*|onlar.*|sunlar.*|adim|metre|saniye|dakika|kisi|tane|sen|siz|ben|artik|tekrar|yeniden|yine|sakin|asla|kimse|hic|duzen.*|formasyon.*|savas.*|ardina|yanina|onune|onunde|sagina|soluna|arkasina|arkasinda|gidiyorum|geciyorum|cekiliyorum|yardima|komutan.*|hepsi|kendi|yer.*|eski|git|uzak.*|dan|den|icin|pes.*|kisa|mesafe|kacan.*|arkani|yat.*|ust.*|uzerlerine|bana|size|kos.*|dogrudan|lan|ulan|be|ya|tamam|evet)$/;
const ABSURT=[[/isinlan|gorunmez ol/,'Bu komut kabul edilemez: öyle bir hünerimiz yok komutanım.'],[/(^| )(ucun|ucsun|ucarak|kanat acin)/,'Bu komut kabul edilemez: askerin kanadı yok komutanım.'],[/roket|fuze|lazer|nukleer|atom|(^| )tank|dron/,'Bu komut kabul edilemez: o silah daha icat edilmedi komutanım.'],[/ejderha|zombi|buyuyle|sihir/,'Bu komut kabul edilemez: masal değil bu, savaş komutanım.'],[/teslim ol(un|sun|alim)?( |$)/,'Bu komut kabul edilemez: savaşmadan teslim olmayız komutanım.'],[/(kendi|birbiri)(nizi|nize|ni) (vur|saldir|oldur)/,'Bu komut kabul edilemez: silah arkadaşımıza vurmayız komutanım.']];
const SOV=/(aptal|salak|geri ?zek|ahmak|korkak|serefsiz|namussuz|siktir|sikey|(^| )(amk|aq) |amina|orospu|(^| )pic(ler)?( |$)|pezevenk|beceriksiz|ise yaramaz|(^| )it(ler|sin)?( |$)|kopek|esek|hayvan|rezil)/;
const GAZ=/(aslan|yigit|koclar|zafer|kahraman|evlat|korkmayin|vatan|seref|gurur|guveniyorum|yaninizdayim|birakmam|birakmayacag|kazanacagiz|dayanin|cesur|haydi|helal|aferin|bravo|kardeslerim|birlikte)/;
function soz(s,ton){s=nor(s);let d=0;const dus=/dusman|su (it|kopek|pic|serefsiz)|onlar|alcaklar/.test(s);if(SOV.test(s))d+=dus?4:-8;const g=(s.match(new RegExp(GAZ,'g'))||[]).filter(x=>x!='haydi'||s.length<25).length;d+=Math.min(8,g*2.5+(g&&s.length>60?2:0));if(d>0&&ton)d*=ton.gur?1.35:ton.titrek?.6:1;return Math.max(-10,Math.min(10,d))}
// yazım hatası düzeltme
const KOK=['okcu','suvari','topcu','piyade','saldir','hucum','bekle','cekil','ilerle','dolan','kusat','toparlan','yaklas','devam','vazgec','hizlan','yavasla','dinlen','birles','ayril','destek','dusman','orman','kopru','saniye','herkes'];
function uzak(a,b){const n=b.length;let p=[...Array(n+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=n;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!=b[j-1]));p=q}return p[n]}
const bilinen=t=>/^_?\d/.test(t)||t=='sonra'||TIP.some(x=>x[1].test(t))||HEPSI.test(t)||YER.some(x=>x[1].test(t))||ACT.some(x=>x[1].test(t))||DOLGU.test(t)||GAZ.test(t)||SOV.test(t)||SAYI[t]!=null||SEC.test(t)||OLUMSUZ.test(t);
const SEC=/^(sag|sol|orta|on|arka)(daki|deki|dakiler|dekiler)|^(birinci|ikinci|ucuncu|dorduncu|diger|oteki|kalanlar|yari|yaris)/;
const OLUMSUZ=/^(?!(sikis|topla)ma$)[a-z]{2,}(mayin|meyin|masin|mesin|mayiniz|meyiniz|mayalim|meyelim)$|^(saldir|vur|dur|kac|ilerle|git|gid|bekle|dal|kovala|cekil|kipirda|kimilda|yaklas|gel|gec|et|don|kos)(ma|me)$/;
const SAYI={iki:2,uc:3,dort:4,bes:5,alti:6,yedi:7,sekiz:8,dokuz:9,on:10,yirmi:20,otuz:30,kirk:40,elli:50,altmis:60,yetmis:70,seksen:80,doksan:90,yuz:100};
function duzelt(t){if(t.length<4||bilinen(t))return t;let en=null,bd=2;for(const k of KOK)for(const l of[k.length,k.length-1,k.length+1]){if(l<4||l>t.length)continue;const d=uzak(t.slice(0,l),k);if(d<bd){bd=d;en=k+t.slice(l)}}return en||t}
function sayilar(a){const o=[];for(let i=0;i<a.length;i++){let v=SAYI[a[i]];if(v==null||a[i]=='on'&&!/^(\d|asker|kisi|adim|metre|saniye|bes|iki|uc|dort|alti|yedi|sekiz|dokuz|suvari|atli|piyade|okcu|topcu)/.test(a[i+1]||'')){o.push(a[i]);continue}while(SAYI[a[i+1]]!=null&&(SAYI[a[i+1]]<v||a[i+1]=='yuz')){v=a[i+1]=='yuz'?v*100:v+SAYI[a[i+1]];i++}o.push(String(v))}return o}
const DATIF=/(lara|lere|larina|lerine|cuya|riye|deye|cilara)$/,AKUZ=/(lari|leri|cuyu|riyi|deyi|cusunu|risini|desini)$/,GEN=/(larin|lerin|cunun|rinin|denin)$/;
const HAREKET=['git','saldir','kusat','cekil','sahte','takip','pusu','ates','yakin','don','geridon','koru'];
const ANLIK=['bicim','hizlan','yavasla','dinlen','birles','ayril','ateskes','kovma','toparlan','iptal'];
function coz(ham,son){let s=' '+nor(ham)+' ';const out=[];let taninan=0,top=0,sira=0,tasi=0;
 for(const[r,m] of ABSURT)if(r.test(s))return{emir:[],red:m,guven:1};
 const karisik=/ (eger|haric|disinda) /.test(s);
 s=s.replace(/ (\d)\. ?(?=[a-z])/g,(m,d)=>' '+(['','birinci','ikinci','ucuncu','dorduncu'][d]||d)+' ').replace(/ (ardindan|daha sonra|ondan sonra|sonrasinda) /g,' sonra ').replace(/([.,;!?])/g,' $1 ');
 s=' '+sayilar(s.trim().split(/\s+/).map(duzelt)).join(' ')+' ';
 s=s.replace(/ (\d+) dakika/g,(m,d)=>` ${d*60} saniye`).replace(/ (\d+) saniye (sonra|gecince|icinde) /g,' _$1sn ').replace(/ sonra /g,' ; sonra ').replace(/ (ama|fakat|bu arada|ayni anda) /g,' ; ');
 const tipMi=t=>TIP.some(x=>x[1].test(t))&&!DATIF.test(t)&&!GEN.test(t);
 const fiil=t=>{const a=ACT.find(x=>x[1].test(t));return a&&['git','saldir','cekil','bekle','don','ates','pusu','takip','koru','kusat'].includes(a[0])&&!/(ip|up|arak|erek|mis|a|e|dan|ina|ine)$|^al/.test(t)?a[0]:null};
 const cl2=[];
 for(const p of s.split(/[.,;!?]/)){let cur=[],dolu=false,vb=null;const at=p.trim().split(' ').filter(Boolean);
  at.forEach((t,i)=>{const isl=cur.some(c=>YER.concat(ACT).some(x=>x[1].test(c)))&&!/^(sag|sol|orta|on|arka)(daki|deki)/.test(cur.at(-1)||'')&&!/^dusman/.test(cur.at(-1)||'');
   const tip=tipMi(t)&&!(AKUZ.test(t)&&/^(koru|destek|kolla|vur|ez|dagit|bic|dov)/.test(at[i+1]||'')),yar=/^(yariniz|yarisi|diger|oteki|kalanlar)/.test(t),sec=/^(sag|sol|orta|on|arka)(daki|deki)|^(birinci|ikinci|ucuncu|dorduncu)$/.test(t);
   const f=fiil(t);
   if(cur.length&&((tip||yar||sec)&&isl&&(dolu||vb)&&!/^(birinci|ikinci|ucuncu|dorduncu|\d+)$/.test(cur.at(-1))||t=='ve'&&isl||f&&vb&&f!=vb&&!(vb=='ates'&&f=='bekle'))){const son1=/^\d+$/.test(cur.at(-1))?cur.pop():null;cl2.push(cur);cur=son1?[son1]:[];dolu=false;vb=null}
   if(t=='ve'&&!cur.length)return;cur.push(t);if(tip||yar||sec)dolu=true;if(f)vb=f});if(cur.length)cl2.push(cur)}
 let onceki=son||[],bekleyen=null;
 for(const c of cl2){const o={u:[],yer:''};let acts=[],hep=false,olm=false,sn=0,dusmanVar=false;
  const vurma=c.some(t=>/^(vur|ez|dagit|bic|dov|bombala|bas|oldur|kovala)/.test(t)),kor=c.some(t=>/^(koru|destek|kolla|yardim)/.test(t));
  c.forEach((t,i)=>{top++;let k=false;const n1=c[i+1]||'',p1=c[i-1]||'',dus=c.slice(Math.max(0,i-2),i).some(x=>/^dusman/.test(x));
   if(/^(dusman|ust(un|ler)|uzerlerin)/.test(t))dusmanVar=true;
   if(OLUMSUZ.test(t)){olm=true;k=true;o.ol=t}
   const m=t.match(/^(sag|sol|orta|on|arka)(daki|deki)/);if(m){if(tipMi(n1)||/ler$/.test(t)||!n1)o.kon=m[1];else o.yer+=({on:'ileri',arka:'geri'}[m[1]]||m[1])+' ';k=true}
   const si=['birinci','ikinci','ucuncu','dorduncu'].indexOf(t);if(si>=0){o.sira=si+1;k=true}
   if(/^(diger|oteki|kalanlar)/.test(t)||t=='kalan'&&/^asker|^birlik/.test(n1)){o.diger=1;k=true}
   if(!k)for(const[n,r]of TIP)if(r.test(t)){k=true;
     if(!dus&&GEN.test(t)&&/^(on|arka|ard|sag|sol|yan)/.test(n1)){o.dost=n;o.rel=/^on/.test(n1)?'on':/^(arka|ard)/.test(n1)?'arka':/^sag/.test(n1)?'sag':/^sol/.test(n1)?'sol':'yan'}
     else if(!dus&&kor&&(DATIF.test(t)||AKUZ.test(t)))o.dost=n;
     else if(dus||n=='fil'||n=='mitralyoz'||DATIF.test(t)||(vurma&&AKUZ.test(t)))o.hedef=n;else if(!o.u.includes(n))o.u.push(n)}
   if(/^\d+$/.test(t)){k=true;if(/^(adim|metre)/.test(n1))o.adim=+t;else if(/^saniye/.test(n1))sn=+t;else o.adet=+t}
   if(!k&&/^(asker|kisi)/.test(t)&&/^\d+$/.test(p1)){if(!o.u.length)o.u.push('piyade');k=true}
   if(!k&&HEPSI.test(t)&&!(t=='hepsi'&&o.u.length)){hep=true;k=true}
   if(/^yari/.test(t)){o.part=.5;k=true}
   if(t=='biraz'||t=='azicik')o.olc=.45;if(t=='cok'||t=='iyice')o.olc=1.7;if(/^kana(t|d)/.test(t))o.kanat=1;
   const rel=o.dost&&!k&&/^(on|arka|ard|sag|sol|yan)/.test(t)&&TIP.some(x=>x[1].test(p1));
   if(rel)k=true;
   if(!k||m===null)for(const[n,r]of YER)if(!rel&&r.test(t)&&!(n=='ileri'&&t=='on')){o.yer+=n+' ';k=true;if(/dan$/.test(t))o.dan=1}
   if(!rel&&!OLUMSUZ.test(t))for(const[n,r]of ACT)if(r.test(t)&&!/^(yaklas|carpis)(inca|irsa|tiginda|madan|ana|incaya)/.test(t)){if(n=='git'&&t=='al')break;acts.push(n);k=true;if(n=='kusat'&&/^arka/.test(t))o.yer+='arka ';if(n=='bicim'&&!/^duzen/.test(t))o.bic=/^kare/.test(t)?'kare':/^kama/.test(t)?'kama':/^dag(in|il)/.test(t)?'dagin':/^sik/.test(t)?'sik':'hat';break}
   if(/^(yaklas|gelince|gelirse|menzil|yakina)/.test(t)&&/(inca|ince|irsa|irse|diginda|tiginda|madan|ana|incaya|menzil[a-z]*)$/.test(t)){o.ne='yakin';o.v=o.u.includes('okcu')?27:20;acts=acts.filter(a=>a!='git');k=true;if(/(madan|ana|incaya)$/.test(t))o.kadar=1}
   if(/^(carpisinca|tutusunca|temas|catisinca|baslayinca)/.test(t)){o.ne='temas';k=true}
   if(/^(varinca|ulasinca|yetisince|bitince)/.test(t)){o.ne='varinca';k=true}
   if(/^_\d+sn/.test(t)){o.ne='sn';o.v=+t.match(/\d+/)[0];k=true}
   if(t=='sonra'){sira++;o.sonra=sira;k=true}
   if(k||DOLGU.test(t)||GAZ.test(t)||SOV.test(t))taninan++});
  if(hep&&!o.u.length&&!o.hedef&&!o.diger)o.u=['hepsi'];
  // olumsuz emirler
  if(olm){const h=c.join(' ');if(o.kadar)acts=acts.includes('ates')?['ates']:['saldir'];
   else if(/ates|(^| )at(is|ma)/.test(h))acts=['ateskes'];else if(/kovala|takip|pes/.test(h))acts=['kovma'];else if(/(^| )(dur|bekle)(ma|me)/.test(h))acts=['devam'];else if(/kosma/.test(h))acts=['yavasla'];else if(/korkma|dagilma|birakma/.test(h)&&!acts.length)acts=[];else{acts=['bekle'];o.yer='';delete o.hedef}}
  else if(o.kadar&&(!acts.length||acts.includes('bekle')))acts=[c.some(t=>/^ates/.test(t))?'ates':'saldir'];
  if(acts.includes('ates')&&c.some(t=>/^kes/.test(t))){acts=['ateskes'];taninan++}
  if(/(^| )ben (?!.*(koru|takip))/.test(' '+c.join(' '))&&o.yer&&!o.u.length){out.push({u:[],act:'kom',yer:o.yer.trim(),olc:o.olc});continue}
  if(acts.includes('don')){if(/geri(ye)?( |$)/.test(o.yer)&&!/arkani|yuzunu/.test(c.join(' '))&&!c.includes('geriye')&&!c.includes('arkaya')||/yerin|eski/.test(c.join(' ')))acts=['geridon']}
  else if(/eski yer|yerinize|yerine (git|gec|don)/.test(c.join(' '))&&!o.dost)acts=['geridon'];
  const pr=['hava','sahte','ateskes','kovma','geridon','don','iptal','devam','koru','birles','ayril','takip','yakin','pusu','kusat','cekil','saldir','bicim','ates','toparlan','bekle','git','dinlen','hizlan','yavasla'];
  const hizMod=acts.find(a=>a=='hizlan'||a=='yavasla');
  o.act=pr.find(a=>acts.includes(a));if(hizMod&&o.act!=hizMod)o.hizm=hizMod;
  if(hizMod&&o.act==hizMod&&(o.yer||o.dost)){o.hizm=hizMod;o.act='git'}
  if(o.act=='bicim'&&!o.bic)o.bic='hat';
  if(o.act=='bekle'&&sn){tasi=sn;o.sure=sn}
  if(o.act=='takip'&&/geri /.test(o.yer))o.yer='';
  if(o.act=='kusat')o.yer=o.yer.replace(/geri/g,'arka');
  if(o.act=='takip'&&dusmanVar)o.act='saldir';
  if(o.dost&&(!o.act||o.act=='bekle'||o.act=='kusat'||o.act=='takip'))o.act='git';
  if(!o.act&&o.yer)o.act=o.dan&&!(o.u.length==1&&(o.u[0]=='topcu'||o.u[0]=='okcu'))?'saldir':'git';
  if(o.act=='git'&&o.dan&&!o.u.includes('topcu')&&!/yanima/.test(o.yer)&&!o.dost&&!o.adim)o.act='saldir';
  if(o.act=='git'&&dusmanVar&&!o.yer)o.act='saldir';
  if(o.act=='git'&&/^(git|gel)/.test('')&&0)o.act='git';
  if(!o.act&&(o.sonra&&o.u.length||o.hedef))o.act='saldir';
  if(!o.act&&(o.part||o.diger)&&bekleyen==null)o.act='bekle';
  if(!o.act){if(o.u.length&&!c.some(t=>GAZ.test(t)||SOV.test(t)))bekleyen=o;continue}
  const ozne=o.u.length||o.kon||o.sira;
  if(ozne&&bekleyen){if(o.sonra)out.push({u:bekleyen.u,yer:bekleyen.yer||'',act:'saldir',...(bekleyen.adet?{adet:bekleyen.adet}:{}),...(bekleyen.part?{part:bekleyen.part}:{})});else if(!bekleyen.adet&&!o.adet)o.u=[...new Set([...bekleyen.u,...o.u])]}
  if(!ozne){if(bekleyen){for(const k of['u','ne','v','part','adet','sira','kon','sonra'])if(bekleyen[k]!=null&&(o[k]==null||k=='u'))o[k]=bekleyen[k]}else{o.u=onceki.length?onceki:['hepsi'];o.ayni=1}}
  if(!o.u.length&&(o.kon||o.sira))o.u=onceki.length&&!onceki.includes('hepsi')?onceki:['hepsi'];
  // zincir: aynı birliğe ikinci hareket emri, ilki bitince
  if(tasi&&o.act!='bekle'){o.ne=o.ne||'sn';o.v=o.v||tasi;tasi=0}
  if(!o.ne&&o.sonra){if(o.ayni)o.ne='varinca';else{o.ne='sonra';o.v=o.sonra}}
  if(!o.ne&&o.ayni&&!o.part&&!o.diger&&out.length&&HAREKET.includes(out.at(-1).act)&&!ANLIK.includes(o.act))o.ne='varinca';
  if(ANLIK.includes(o.act)&&o.ayni&&o.ne=='varinca'&&!o.sonra)delete o.ne;
  bekleyen=null;onceki=o.u;for(const k of['dan','kadar','sonra','ol'])delete o[k];o.yer=[...new Set(o.yer.trim().split(' '))].join(' ');out.push(o)}
 return{emir:out,guven:karisik?0:top?taninan/top:0,son:onceki}}
