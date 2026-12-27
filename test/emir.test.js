const fs=require('fs'),vm=require('vm');vm.runInThisContext(fs.readFileSync(__dirname+'/../js/emir.js','utf8')+';globalThis.X={coz,cagriBul,argoSil}');
const B=`bomba atın|? bomba
dalga dalga saldırın|? dalga
piyadeler sırayla hücum etsin|piyade dalga
okçular sırayla ateş etsin|okcu nobet
nöbetleşe ateş edin|? nobet
okçular geri çekilirken ateş etsin|okcu cekates
ateş ederek geri çekilin|? cekates
okçular düşmanı ateş altına alsın|okcu baski
baskı ateşi açın|? baski
piyadeler mızrak duvarı kursun|piyade mizrak
mızrakları indirin|? mizrak
sancağın etrafında toplanın|? sancak
2. piyade yedekte beklesin|piyade yedek
omuz omuza ilerleyin|? omuz
ortayı yarın|? yar
süvariler merkezi yarsın|suvari yar
yorulanlar geri dinç olanlar öne|? nobetdegis
ön safı değiştirin|? nobetdegis
piyadeler genişlesin|piyade bicim
okçular kol düzenine geçsin|okcu bicim
piyadeler el bombası atsın|piyade bomba
siperlere bomba atın|? bomba
uçak bomba bıraksın|? hava
düşmana humbara fırlatın|? bomba
bütün bombaları atın|hepsi bomba
çömlekleri fırlatın|? bomba
topçular bombalasın|topcu ates
Demir bomba at|piyade bomba
Okçular sağa git|okcu git sag
dur|? bekle
geri dön|? geridon geri
sag git|? git sag
okcular sola git|okcu git sol
okurlar geri çekilsin|okcu cekil geri
Süvariler dursun|suvari bekle
herkes dursun|hepsi bekle
saldırmayın|? bekle
okçular ateş etmeyin|okcu ateskes
okçular ateşi kessin|okcu ateskes
ateş kes|? ateskes
piyadeler kaçanı kovalamayın|piyade kovma
durmayın|? devam
devam et|? devam
vazgeç|? iptal
piyadeler kare düzeni alsın|piyade bicim
süvariler kama olsun|suvari bicim
dağılın|? bicim
topçular tepeye çıksın|topcu git tepe
piyadeler topçuları korusun|piyade koru
Mancınık, sık duranlara at!|topcu ates
mancınık ateş|topcu ates
mancınıklar taş atsın|topcu ates
taş atın|topcu ates
mancınık sağa git|topcu git sag
mancınık dursun|topcu bekle
piyadeler mancınığı korusun|piyade koru
okçular mancınığın arkasına geçsin|okcu git
piyadeler okçuların önüne geçsin|piyade git
okçular piyadelerin arkasında dursun|okcu git
süvariler topçuların sağına geçsin|suvari git
piyadeler 10 adım ileri|piyade git ileri
biraz sola kayın|? git sol
sağa dön|? don sag
arkanı dön|? don
süvariler eski yerine dönsün|suvari geridon
yanıma gelin|? git yanima
süvariler arkamdan gelin|suvari takip
beni takip edin|? takip
ben ileri gidiyorum| kom ileri
ikiye ayrılın|? ayril
piyadeler birleşsin|piyade birles
2. piyade sola geçsin|piyade git sol
soldaki piyade saldırsın|piyade saldir
yirmi atlı sağdan saldırsın|suvari saldir sag
yüz elli asker ileri|piyade git ileri
okçular topçulara ateş etsin|okcu ates
süvariler okçuları ezsin|suvari saldir
süvariler düşmanın arkasına dolansın|suvari kusat arka
okçular düşman yaklaşmadan ateş etmesin|okcu ates
piyadeler düşman yaklaşana kadar beklesin|piyade saldir
koşun|? hizlan
süvariler koşarak sağa git|suvari git sag
yavaşlayın|? yavasla
piyadeler dinlensin|piyade dinlen
sağa git sonra saldır|? git sag;? saldir
10 saniye bekle sonra saldır|? bekle;? saldir
piyadeler sağa gidip dursun|piyade bekle sag
piyadeler sağa git, saldır|piyade git sag;? saldir
topçular sağa süvariler sola okçular ortaya|topcu git sag;suvari git sol;okcu git orta
piyade ve okçular ileri|piyade,okcu git ileri
süvarilerin yarısı sağa diğer yarısı sola|suvari git sag;? git sol
piyadeler saldırsın diğerleri beklesin|piyade saldir;? bekle
okçular göğüs göğüse girsin|okcu yakin
yalandan geri çekilin|? sahte geri
süvariler pusuya yatsın|suvari pusu
siper alın|? comel
geri gel|? git geri
ileri|? git ileri
sağ|? git sag
hücum|? saldir
gelin|? git
üstlerine gidin|? saldir
düşmana saldır|? saldir
süvariler filleri vursun|suvari saldir
toparlanın|? toparlan
topçular sağdan yarınız burada kalsın|topcu git sag;? bekle
önce 20 asker sonra sağdan 20 atlı|piyade saldir;suvari saldir sag
herkes geri çekilsin|hepsi cekil geri
süvarileri sağa gönder|suvari git sag
okçuları geri çek|okcu git geri
sağ kanattan saldırın|? saldir sag
ormana girin|? git orman
köprüyü tutun|? bekle kopru
sıkışın|? bicim
saf tutun|? bicim
evin arkasına geçin|? git ev
kayaların arkasına saklanın|? pusu kaya
okçular evlerin önüne geçsin|okcu git ev
süvariler sağdaki tepenin arkasından dolaşsın|suvari kusat sag tepe arka
süvariler sağda arkaya dolansın|suvari kusat sag arka
Yirmi atı orman da pusu ya yatsın|suvari pusu orman
Hilal takti yapın|piyade sahte;okcu ates;suvari kusat sag arka;suvari kusat sol arka
süvariler arkaya dolansın|suvari kusat arka
gelgit yapın|? gelgit
okçular gelgit yapsın|okcu gelgit
süvariler vur kaç yapsın|suvari vurkac
çömelin görmesinler|? gizlen
piyadeler çömelsin|piyade comel
diz çökün|? comel
yere yatın|? yat
ayağa kalkın|? kalk
sessiz olun|? sessiz
susun|? sessiz
ses çıkarmayın|? sessiz
okçular sessizce sola ilerlesin|okcu git sol
süvariler gizlice düşmanın arkasına dolansın|suvari kusat arka
çömelerek ilerleyin|? git
kimse nefes bile almasın|? sessiz
hücum marşı çalın| mars
mehter başlasın| mars
marşı kesin| marssus
boruları çalın| boru
bağırın| nara
yeri göğü inletin| nara
düşmana meydan okuyun| tahrik
düşmanı kışkırtın| tahrik
onlarla alay edin| tahrik
er meydanına çıkın| duello
düşman teslim olsun| cagri
teslim olun diye seslenin| cagri
elçi gönderin| elci
kalabalık görünün| aldat
ormanı yakın| yak
sağdaki ormanı ateşe verin| yak sag
ateşli ok atın|? alev
okçular ateşli ok kullansın|okcu alev
meşaleleri yakın|? mesale
meşaleleri söndürün|? sondur
süvariler attan insin|suvari attanin
atlara binin|? atabin
piyadeler kalkanları kaldırsın|piyade kalkan
kalkan duvarı kurun|? kalkan
kazık çakın|? kazik
siper kazın|? siperkaz
yaylım ateşi|? yaylim
hep birden atın|? yaylim
serbest atış|? serbest
okları idareli kullanın|? idareli
topçular saçma atsın|topcu sacma
gözcü gönderin| gozcu
keşif yapın| gozcu
yaralıları toplayın|? yarali
esir alın| birak
bırakın kaçsınlar| birak
kaçanları kovalayın| kovala
sancağı kaldırın| bayrak
dua edin| dua
yemin edin| yemin
şarkı söyleyin| sarki
Boran arkaya dolan|suvari kusat arka
Elif ateş et|okcu ates
Demir yerinde kal|piyade bekle
Kazım ateş kes|topcu ateskes
süvariler çalılıklara saklansın|suvari pusu cali
bağırarak saldırın| nara;? saldir
piyadeler çömelsin okçular ateş etsin|piyade comel;okcu ates
sessizce yaklaşın sonra saldırın|? git;? saldir
hilal taktiği yapın|piyade sahte;okcu ates;suvari kusat sag arka;suvari kusat sol arka
kıskaca alın|suvari kusat sag;suvari kusat sol;piyade saldir;okcu,topcu ates
iki koldan saldırın|suvari kusat sag;suvari kusat sol;piyade saldir;okcu,topcu ates
çekiç örs yapın|piyade saldir;okcu,topcu ates;suvari kusat arka
piyadeler kaçınca saldırsın|piyade saldir
düşman kaçınca süvariler kovalasın| kovala
durum ne|S rapor
rapor ver|S rapor
düşman nerede|S dusman
kaç kişiler|S dusman
ne yapalım|S oneri
hazır mısınız|S hazir
korkuyor musunuz|S moral
beni duyuyor musunuz|S duy
aferin size|S ovgu
özür dilerim|S ozur
selam askerler|S selam
nasılsınız|S nasil
teslim olun|R
uçun|R
yatın|? yat
piyadeler yatsın|piyade yat
ateşkes|? ateskes
okçular ateşkes|okcu ateskes
hücumu durdur|? bekle
hücumu kesin|? bekle
hücumu durdurun geri çekilin|? bekle;? cekil geri
marşı sustur| marssus
askerler sağa kaysın|hepsi git sag
sola kaysınlar|? git sol
askerler dursun|hepsi bekle
sağdan hücum|? saldir sag
soldan hücum edin|? saldir sol
okçulara hücum|? saldir
hücum borusu çal| boru
hücum borusunu çalın| boru
hücum marşı çal| mars
savaş müziği çal| mars`.split('\n');
let y=0;for(const b of B){const[s,e]=b.split('|'),r=X.coz(s),g=r.soru?'S '+r.soru:r.red?'R':r.emir.map(o=>[o.ayni?'?':o.u.join(),o.act,o.yer].filter((v,i)=>v||!i).join(' ')).join(';');if(g!=e||r.guven<.72){y++;console.log('X',s,'| bek:',e,'| çık:',g,r.guven.toFixed(2),JSON.stringify(r.emir))}}// borazancı Çağrı: ad | kalan emir (YOK: ad değil, - : yalnız adı söylendi)
const C=`Çağrı|-
Çağrı!|-
hey Çağrı|-
Çağrı, boruyu çal|boru
Çağrı boruları çalsın|boru
boruyu çal Çağrı|boru
ÇAĞRI BORUYU ÇAL|boru
Çağrı çal|boru
Çağrı hücum marşı çal|mars
Çağrı'ya söyle marş çalsın|mars
Çağrı sus|marssus
Çağrı, teslim olun diye seslen|cagri
Çağrı okçular ateş etsin|ates
Çağrı nasılsın|S nasil
Çağrı kimsin|S kim
teslim çağrısı yapın|YOK cagri
teslim olmaları için çağrı yapın|YOK
çağrı yapın teslim olsunlar|YOK
süvariler saldırsın|YOK saldir`.split('\n');
for(const b of C){const[s,e]=b.split('|'),c=X.cagriBul(s),r=c.t?X.coz(c.t):null,a=r?.soru?'S '+r.soru:(r?.emir||[]).map(o=>o.act).join(';'),g=c.ad?c.t?a:'-':'YOK'+(e=='YOK'?'':' '+a);if(g!=e||c.ad&&r&&r.guven<.9){y++;console.log('X',s,'| bek:',e,'| çık:',g,r?.guven)}}
const A=[['saldırın amına koyayım','saldırın'],['Dalın lan orospu çocuklarına','Dalın'],['süvariler sağa kaysın amk','süvariler sağa kaysın'],['orospu çocuklarına saldırın','düşmana saldırın'],['dur','dur'],['planı uygula','planı uygula'],['amk','amk']];
for(const[s,e]of A){const g=X.argoSil(s);if(g!=e&&!(e=='Dalın'&&/^Dalın/.test(g))){y++;console.log('X',s,'| bek:',e,'| çık:',g)}}
console.log(B.length+C.length+A.length,'emir, sorun',y)
;process.exit(y?1:0);
