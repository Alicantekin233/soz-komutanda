// Türkçe emir çözücü. Bütün sözler önce Türkçe karaktersiz hale getirilir (sağ -> sag), kalıplar da öyledir.
// Emin olmadığında güven puanı düşer, oyun Claude'a sorar.
const kat=s=>s.toLocaleLowerCase('tr').replace(/[ıîİ]/g,'i').replace(/ğ/g,'g').replace(/ş/g,'s').replace(/ç/g,'c').replace(/[öô]/g,'o').replace(/[üû]/g,'u').replace(/â/g,'a').replace(/\u0307/g,'');
const nor=s=>kat(s).replace(/['’]/g,'').replace(/[^a-z0-9.,;!? ]/g,' ').replace(/\s+/g,' ').trim();
const TIP=[['piyade',/^(piyade|yaya|mizrak|demir$|demirin$|demire$)/],['okcu',/^(okcu|okur|tufekci|nisanci|elif$|elifin$|elife$)/],['suvari',/^(suvari|atli|sipahi|atlar|boran$|borani$|borana$)/],['topcu',/^(topcu|toplar|topu$|batarya|kazim$|kazima$|usta$)/],['fil',/^fil(ler|e|i|lere|leri)?$/],['mitralyoz',/^(makineli|mitralyoz)/]];
const HEPSI=/^(herkes|hepiniz|hepsi|ordu|asker|butun|tum$|birlikler|hep$)/;
const YER=[['sag',/^sag(a|da|dan|i|inda|ina|indan|im|ima|imdan)?$/],['sol',/^sol(a|da|dan|u|unda|una|undan|um|uma|umdan)?$/],['orta',/^(orta|merkez)/],['ileri',/^(ileri|one$|onde$|on$)/],['geri',/^(geri$|geriye|geride|arkada$|arkaya$)/],['tepe',/^(tepe|sirt[a-z]|yamac)/],['orman',/^(orman|agac)/],['cali',/^(calilik|calilar|calida|caliya|otlar|ekin|basak|bugday)/],['ev',/^(ev(in|ler|lerin|e|den|de|i)?|kerpic.*|bina.*|kulube.*)$/],['kaya',/^(kaya|kayalik|taslar|taslik)/],['kopru',/^kopru/],['gecit',/^geci(t|di)/],['yanima',/^(yanim|buraya)/]];
const ACT=[
 ['gelgit',/^xgelgit$/],['vurkac',/^xvurkac$/],['gizli',/^xgizli$/],['sessiz',/^xsessiz$/],['marssus',/^xmarssus$/],['mars',/^xmars$/],['boru',/^xboru$/],['tahrik',/^xtahrik$/],['duello',/^xduello$/],['cagri',/^xcagri$/],['elci',/^xelci$/],['aldat',/^xaldat$/],['yak',/^xyak$/],['alev',/^xalev$/],['mesale',/^xmesale$/],['sondur',/^xsondur$/],['attanin',/^xattanin$/],['atabin',/^xatabin$/],['kalkanin',/^xkalkanin$/],['kalkan',/^xkalkan$/],['siperkaz',/^xsiperkaz$/],['kazik',/^xkazik$/],['yat',/^xyat$/],['comel',/^xcomel$/],['kalk',/^xkalk$/],['yaylim',/^xyaylim$/],['serbest',/^xserbest$/],['idareli',/^xidareli$/],['sacma',/^xsacma$/],['gozcu',/^xgozcu$/],['yarali',/^xyarali$/],['birak',/^xbirak$/],['kovala',/^xkovala$/],['bayrak',/^xbayrak$/],['dua',/^xdua$/],['yemin',/^xyemin$/],['sarki',/^xsarki$/],['yemek',/^xyemek$/],['gul',/^xgul$/],['alkis',/^xalkis$/],['nara',/^xnara$/],['hilal',/^xhilal$/],['kiskac',/^xkiskac$/],['cekic',/^xcekic$/],
 ['takip',/^(arkamdan|pesimden|pesime|arkama|benimle|takip)/],['pusu',/^(pusu|saklan|gizlen)/],
 ['kusat',/^(kusat|cevir|dolan|dolas|sarin|sarsin|arkasin|arkalarin|arkadan)/],['sahte',/^(sahte|yalandan|kacar)/],['hava',/^(ucak|bomba)/],
 ['yakin',/^(gogus|kilic|sungu|hancer)/],['koru',/^(koru|destek|yardim|kolla|muhafaza)/],['birles',/^(birles|kaynas)/],['ayril',/^(ayril|bolun|ikiye)/],
 ['iptal',/^(vazgec|iptal|bosver)/],['devam',/^(devam|surdur)/],['hizlan',/^(hizlan|kos|dortnala|acele|cabuk|hizli)/],['yavasla',/^(yavas|agir$)/],['dinlen',/^(dinlen|nefes|mola)/],
 ['bicim',/^(dizil|kare|kama|dag(in|il)|sik$|siki|sikis|saf$|safa|saflar|hat$|hatta|duzen|hizaya|hizalan|sira$|siraya)/],
 ['saldir',/^(saldir|hucum|vur|ezin|ezsin|ez$|dal$|dalin|dalsin|yuklen|carp|taarruz|bic(in|sin)|dagit|bas(in|sin|kin)|kovala|kirin|yok$|oldur)/],
 ['ates',/^(ates|atis|atin$|atsin(lar)?$|yagdir|dov)/],['cekil',/^(cekil|kac(in|sin)?$|ricat)/],
 ['don',/^(don$|donun|donsun|donup|yuzunu|yonunu)/],
 ['bekle',/^(dur|bekle|kal$|kalin|kalsin|tut|savun|mevzi|siper|sabit|kimilda|kipirda|otur)/],['toparlan',/^(toparlan|toplan)/],
 ['git',/^(git|gid|gel|gir(in|sin)?$|gec$|gecin|gecsin|gecip|cik|ilerle|yuru|yanas|yaklas(in|sin)?$|kay$|kayin|kaysin|yerles|gonder|konuslan|konlan|hareket|var(in|sin)$|yolla|cek(in|sin)?$|al$|alin|acil|uzaklas|kaydir)/]];
const DOLGU=/^(kaldir.*|hazir.*|nisan.*|al|tam|dinle.*|.*(iyor|uyor).*|kere|kez|defa|birlik|birlikler|dibin.*|icin(e|den|de)|arasin.*|altin.*|ici|sinyal.*|soyle.*|dedim|cal(in|sin|insin)?|baslat.*|ok(lar|lari|u|la)?|at(in|sin|inlar)|bile|sakin|sizi|bizi|hepiniz|ordan|surdan|buradan|sadece|yalniz|artik|iste|ha|hey|bakalim|gosterin|elinizden|geleni|lazim|gerek|istiyorum|komutunuz|dikkat.*|dikkatli.*|sekilde|halde|hatta|simdi|hemen|haydi|hadi|lutfen|ve|de|da|bir|biraz|azicik|cok|iyice|dusman.*|ustune|uzerine|once|ilk|burada|orada|oraya|yerinde|yerinizde|yerinden|askerler.*|et|edin|etsin|etmeyin|etme|etmesin|edelim|olsun|olun|ol|dogru|taraf.*|kana(t|d).*|yap.*|kadar|emrim.*|isaretim.*|beni|bizim|birli(k|g).*|kalan.*|hava|birak.*|onlar.*|sunlar.*|adim|metre|saniye|dakika|kisi|tane|sen|siz|ben|artik|tekrar|yeniden|yine|sakin|asla|kimse|hic|duzen.*|formasyon.*|savas.*|ardina|yanina|onune|onunde|sagina|soluna|arkasina|arkasinda|gidiyorum|geciyorum|cekiliyorum|yardima|komutan.*|hepsi|kendi|yer.*|eski|git|uzak.*|dan|den|icin|pes.*|kisa|mesafe|kacan.*|arkani|yat.*|ust.*|uzerlerine|bana|size|kos.*|dogrudan|lan|ulan|be|ya|tamam|evet)$/;
const ABSURT=[[/isinlan|gorunmez ol/,'Bu komut kabul edilemez: öyle bir hünerimiz yok komutanım.'],[/(^| )(ucun|ucsun|ucarak|kanat acin)/,'Bu komut kabul edilemez: askerin kanadı yok komutanım.'],[/roket|fuze|lazer|nukleer|atom|(^| )tank|dron/,'Bu komut kabul edilemez: o silah daha icat edilmedi komutanım.'],[/ejderha|zombi|buyuyle|sihir/,'Bu komut kabul edilemez: masal değil bu, savaş komutanım.'],[/^(?!.*(dusman|diye|onlar|cagri)).*teslim ol(un|alim|uyoruz)?( |$)/,'Bu komut kabul edilemez: savaşmadan teslim olmayız komutanım.'],[/(kendi|birbiri)(nizi|nize|ni) (vur|saldir|oldur|bicakla)/,'Bu komut kabul edilemez: silah arkadaşımıza vurmayız komutanım.']];
const SOV=/(lanet|allah kahretsin|geberin|aptal|salak|geri ?zek|ahmak|korkak|serefsiz|namussuz|siktir|sikey|(^| )(amk|aq) |amina|orospu|(^| )pic(ler)?( |$)|pezevenk|beceriksiz|ise yaramaz|(^| )it(ler|sin)?( |$)|kopek|esek|hayvan|rezil)/;
const GAZ=/(aslan|yigit|koclar|zafer|kahraman|evlat|korkmayin|vatan|seref|gurur|guveniyorum|yaninizdayim|birakmam|birakmayacag|kazanacagiz|dayanin|cesur|haydi|helal|aferin|bravo|kardeslerim|birlikte)/;
function soz(s,ton){s=nor(s);let d=0;const dus=/dusman|su (it|kopek|pic|serefsiz)|onlar|alcaklar/.test(s);if(SOV.test(s))d+=dus?4:-8;const g=(s.match(new RegExp(GAZ,'g'))||[]).filter(x=>x!='haydi'||s.length<25).length;d+=Math.min(8,g*2.5+(g&&s.length>60?2:0));if(d>0&&ton)d*=ton.gur?1.35:ton.titrek?.6:1;return Math.max(-10,Math.min(10,d))}
// yazım hatası düzeltme
const KOK=['okcu','suvari','topcu','piyade','saldir','hucum','bekle','cekil','ilerle','dolan','kusat','toparlan','yaklas','devam','vazgec','hizlan','yavasla','dinlen','birles','ayril','destek','dusman','orman','kopru','saniye','herkes'];
function uzak(a,b){const n=b.length;let p=[...Array(n+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=n;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!=b[j-1]));p=q}return p[n]}
const bilinen=t=>/^_?\d/.test(t)||t=='sonra'||TIP.some(x=>x[1].test(t))||HEPSI.test(t)||YER.some(x=>x[1].test(t))||ACT.some(x=>x[1].test(t))||DOLGU.test(t)||GAZ.test(t)||SOV.test(t)||SAYI[t]!=null||SEC.test(t)||OLUMSUZ.test(t);
const SEC=/^(sag|sol|orta|on|arka|kanat)(daki|deki|dakiler|dekiler)|^(birinci|ikinci|ucuncu|dorduncu|diger|oteki|kalanlar|yari|yaris)/;
const OLUMSUZ=/^(?!(sikis|topla)ma$)[a-z]{2,}(mayin|meyin|masin|mesin|mayiniz|meyiniz|mayalim|meyelim)$|^(saldir|vur|dur|kac|ilerle|git|gid|bekle|dal|kovala|cekil|kipirda|kimilda|yaklas|gel|gec|et|don|kos)(ma|me)$/;
const SAYI={iki:2,uc:3,dort:4,bes:5,alti:6,yedi:7,sekiz:8,dokuz:9,on:10,yirmi:20,otuz:30,kirk:40,elli:50,altmis:60,yetmis:70,seksen:80,doksan:90,yuz:100};
function duzelt(t){if(t.length<4||bilinen(t))return t;let en=null,bd=2;for(const k of KOK)for(const l of[k.length,k.length-1,k.length+1]){if(l<4||l>t.length)continue;const d=uzak(t.slice(0,l),k);if(d<bd){bd=d;en=k+t.slice(l)}}return en||t}
function sayilar(a){const o=[];for(let i=0;i<a.length;i++){let v=SAYI[a[i]];if(v==null||a[i]=='on'&&!/^(\d|asker|kisi|adim|metre|saniye|bes|iki|uc|dort|alti|yedi|sekiz|dokuz|suvari|atli|piyade|okcu|topcu)/.test(a[i+1]||'')){o.push(a[i]);continue}while(SAYI[a[i+1]]!=null&&(SAYI[a[i+1]]<v||a[i+1]=='yuz')){v=a[i+1]=='yuz'?v*100:v+SAYI[a[i+1]];i++}o.push(String(v))}return o}
const DATIF=/(lara|lere|larina|lerine|cuya|riye|deye|cilara)$/,AKUZ=/(lari|leri|cuyu|riyi|deyi|cusunu|risini|desini)$/,GEN=/(larin|lerin|cunun|rinin|denin)$/;
const HAREKET=['vurkac','git','saldir','kusat','cekil','sahte','takip','pusu','ates','yakin','don','geridon','koru'];
const ANLIK=['bicim','hizlan','yavasla','dinlen','birles','ayril','ateskes','kovma','toparlan','iptal','comel','yat','kalk','sessiz','gizlen','kalkan','kazik','siperkaz','yaylim','serbest','idareli','alev','sacma','attanin','atabin','mesale','sondur','yarali'];
const GEN_ACT=['mars','marssus','boru','nara','tahrik','duello','cagri','elci','aldat','gozcu','bayrak','dua','yemin','sarki','yemek','gul','alkis','kovala','birak','yak'];
// Çok kelimeli kalıplar tek işarete (x...) çevrilir. Sıra önemlidir.
const KALIP=[
 [/(^| )(gel ?git|git ?gel|ileri geri)( (yap|et|oyna|hareket)\w*)*/g,'gelgit'],
 [/(^| )(vur ?kac|vurup kac\w*|vurun kacin|isirip kac\w*|taciz et\w*)( (yap|et|taktig)\w*)*/g,'vurkac'],
 [/(^| )(meydan oku\w*|dusman\w* (kiskirt|tahrik|bagir|kufr?et|kufred|hakaret|alay|sataş|satas|kizdir|sinirlendir|laf at)\w*( et\w*)?|(kiskirt|tahrik|alay|dalga|kizdir|sinirlendir|cildirt)\w*( (et|gec|on|onlar)\w*)*)/g,'tahrik'],
 [/(^| )(er meydan\w*( cik\w*)?|teke ?tek\w*( (dovus|cik)\w*)*|duello\w*( (iste|yap|cagir)\w*)*|(en iyi |yigit |pehlivan)\w*( dovuscu\w*)? (cik|gonder)\w*|pehlivan\w*)/g,'duello'],
 [/(^| )(dusman\w* )?(teslim ol\w* (diye|cagri\w*|de)( \w+(in|sin|yin))?|teslim(e|iyet)? cag(ri|ir)\w*( (yap|et)\w*)?)/g,'cagri'],[/(^| )(dusman\w*|onlar\w*) (teslim|silah\w* birak)\w*( ol\w*)?/g,'cagri'],
 [/(^| )(elci\w*( (gonder|yolla|cikar)\w*)?|baris (iste|teklif|yap)\w*( et\w*)?|muzakere\w*( et\w*)?|konusmaya cagir\w*)/g,'elci'],
 [/(^| )((cok|kalabalik|daha fazla|fazla) (gorun|goster)\w*|toz (kaldir|cikar)\w*|(sahte|bos|fazladan|cok|bol) ates\w*( yak\w*)?|korkuluk\w*( dik\w*)?|blof\w*( yap\w*)?)/g,'aldat'],
 [/(^| )(orman\w*|agac\w*|koru\w*)( \w+)? ?(yak(in|sin|alim)?|atese ver\w*|tutustur\w*|kundakla\w*)(?= |$)/g,'yak'],[/(^| )(yakin|tutusturun|atese verin) (su |o )?(orman\w*|agac\w*)/g,'yak'],
 [/(^| )(atesli|alevli|yanan|yagli) ok\w*( (at|yagdir|kullan|gonder|hazirla)\w*)?|(^| )ok\w* (tutustur|yakin|atesle)\w*/g,'alev'],
 [/(^| )(mesale|fener|isik)\w*( (hepsi\w*|hemen))? (son|sondur|kapat|kis)\w*|(^| )ates\w* (sondur|son(sun|dur))\w*|(^| )karanlikta kal\w*/g,'sondur'],[/(^| )(mesale|fener|isik)\w* (yak|ac)\w*/g,'mesale'],
 [/(^| )(at(tan|lardan|inizdan|larinizdan)( asagi)? in\w*|in\w* at(tan|lardan)|yaya dovus\w*)/g,'attanin'],[/(^| )(at(a|lara|iniza|lariniza) (geri )?(bin|atla)\w*|bin\w* at(a|lara))/g,'atabin'],
 [/(^| )kalkan\w* (indir|birak|kapat|asagi)\w*/g,'kalkanin'],[/(^| )kalkan\w*( (kaldir|duvar|ac|havaya|yukari|birlestir|or|kur|yap|tut)\w*)*/g,'kalkan'],
 [/(^| )(siper\w* (kaz|ac|yap)\w*|hendek\w*( (kaz|ac)\w*)?|toprag\w* kaz\w*|kazin|mevzi kaz\w*)/g,'siperkaz'],[/(^| )(kazik\w*( (cak|dik|yerlestir|kur)\w*)?|barikat\w*( (kur|yap)\w*)?|engel (kur|koy|yap)\w*)/g,'kazik'],
 [/(^| )(yere yat\w*|yat(in|sin) yere|toprag\w* yat\w*|yuzustu\w*( yat\w*)?|surun\w*|yere kapan\w*|yat asagi|yat(in|sin|iniz|sinlar)?(?= |$))/g,'yat'],
 [/(^| )(diz(ler\w*)?( ustu\w*)? cok\w*|comel\w*|egil\w*|bas\w* (eg|asagi|indir)\w*|kafa\w* (eg|asagi|indir)\w*|alcal\w*|siper al\w*|tam siper|sipere( gir\w*)?|sinin|sinsin\w*|cokun)/g,'comel'],
 [/(^| )(ayaga( kalk\w*)?|kalk(in|sin|iniz|sinlar)?( ayaga)?|dogrul\w*|dik dur\w*|dikil\w*)(?= |$)/g,'kalk'],
 [/(^| )((sizi |bizi |kimse )*(gormesin\w*|gorunme\w*|gormeden|fark ?et(me|tir?me|mesin)\w*|caktirma\w*|gizlice|gizli gizli|belli etme\w*|sinsice|sinsi sinsi|yakalanma\w*|saklanarak|gorulme\w*|gorunmeden|farkettirmeden))/g,'gizli'],
 [/(^| )(ses\w* (cikar|cikma|cikart|yap)\w*|ses(siz)? ?(ol|kal|dur)\w*|sessiz\w*|sus(un|sun|unuz|sunlar)?|cit cik\w*( \w*ma\w*)?|nefes( bile)? al\w*|gurultu\w*( (yap|et|cikar|kes)\w*)?|fisilda\w*|parmak uc\w*|usulca|ses kes\w*|kesin sesinizi)(?= |$)/g,'sessiz'],
 [/(^| )(hucum |savas |zafer )?(mars|mehter|davul|muzik|calgi|trampet|zurna|bando)\w* (sus|kes|dur|bitir|yeter)\w*/g,'marssus'],
 [/(^| )(hucum |savas |zafer )?(mars|mehter|davul|muzik|calgi|trampet|zurna|bando)\w*( (basla|cal|vur|soyle|gir|ver|patlat|hizlan)\w*)*/g,'mars'],
 [/(^| )(boru|borazan)\w*( (cal|ottur|ufle|ot)\w*)*/g,'boru'],
 [/(^| )((ayni anda|hep birden|hep beraber|toplu( halde)?|birlikte) (at|ates)\w*( et\w*)?|yaylim\w*( (ates|at)\w*)*( (et|ac)\w*)?|salvo\w*( at\w*)?)/g,'yaylim'],
 [/(^| )(serbest\w*( (ates|at|atis)\w*)*( et\w*)?|istedig\w* gibi (at|ates)\w*( et\w*)?|kafaniza gore (at|ates)\w*)/g,'serbest'],
 [/(^| )((idareli|tutumlu|az az|tasarruflu|yavas yavas) (at|ates|kullan|harca)\w*( et\w*)?|(cephane|mermi|ok|barut)\w* (idare\w*|israf|harcama|tutumlu|bosa)\w*( \w+(in|yin|sin))?)/g,'idareli'],
 [/(^| )(sacma\w*|misket\w*|salkim\w*)( (at|kullan|doldur|ates)\w*)*/g,'sacma'],
 [/(^| )(gozcu\w*|izci\w*|casus\w*|kesif\w*|kesfe)( (kol\w*|gonder|yolla|cikar|cik|yap|git|gitsin|baksin|bak)\w*)*/g,'gozcu'],
 [/(^| )(yarali\w*|hekim\w*|sifaci\w*|tedavi\w*)( (topla|tasi|bak|ilgilen|sar|et|al|kurtar|geri|cek|gelsin)\w*)*/g,'yarali'],
 [/(^| )(esir\w*( al\w*)?|birak\w* (gitsin|kacsin|kac|git)\w*|kacan\w* (dokunma|birak|vurma|oldurme|serbest)\w*|aman ver\w*|merhamet\w*( (et|goster)\w*)?|canlarini bagisla\w*)/g,'birak'],
 [/(^| )(kacan\w* (kovala(yin|sin|sinlar)?|yakala\w*|vurun|ezin|bicin|birakmayin|pes\w*( dus\w*)?)|pes\w* (birakmayin|dusun|gidin)|kovala(yin|sin|sinlar)?|kacirmayin)(?= |$)/g,'kovala'],
 [/(^| )(kaldir\w*|dik\w*|yukselt\w*) (bayra(k|g)|sanca(k|g))\w*/g,'bayrak'],[/(^| )(bayra(k|g)\w*|sanca(k|g)\w*)( (kaldir|dik|ac|dalgalandir|goster|yukselt|one)\w*)*/g,'bayrak'],
 [/(^| )(dua\w*( (et|oku)\w*)*)/g,'dua'],[/(^| )(yemin\w*|ant ic\w*|and ic\w*)( et\w*)?/g,'yemin'],[/(^| )(sarki\w*|turku\w*)( (soyle|cal|patlat)\w*)*/g,'sarki'],
 [/(^| )(yemek\w*|karavana\w*|corba\w*|su dagit\w*|ekmek\w*)( (dagit|ye|ver|yiyin|yesin)\w*)*/g,'yemek'],[/(^| )(gulun|gulsun\w*|guldur\w*|kahkaha\w*( at\w*)?)/g,'gul'],[/(^| )(alkis\w*|dans\w*|halay\w*|zipla\w*)( (et|cek|tut)\w*)?/g,'alkis'],
 [/(^| )((bir )?nara\w*( at\w*)?|bagir\w*|haykir\w*|kukre\w*|gurle\w*|(yeri gogu|ortaligi|meydani) inlet\w*|inlet\w*|ciglik at\w*|savas cigli\w*( at\w*)?|allah allah\w*)/g,'nara'],
 [/(^| )(hilal\w*|turan\w*|kurt kapan\w*)( (taktig|duzen|yap|kur|al|gec|uygula)\w*)*/g,'hilal'],
 [/(^| )(kiskac\w*( (al|yap|taktig)\w*)*|iki (yandan|koldan|kanattan|taraftan)( (saldir|vur|sar|gir|bas)\w*)?|(etraf|cevre|dort bir yan)\w* (sar|cevir)\w*|cember\w* al\w*)/g,'kiskac'],
 [/(^| )(cekic\w*( (ve )?ors\w*)?|ors\w*)( (taktig|yap|uygula)\w*)*/g,'cekic']];
// Sorular ve sohbet: emir değildir, subaylar cevap verir.
const SORU=[
 ['oneri',/ne (yapalim|yapayim|yapsak|onerirsin|onerirsiniz|dersin|dersiniz|yapmaliyiz)|(fikrin|onerin|tavsiyen|planin|akl)\w* (ne|var|ver)|fikir ver|yol goster|taktik ver|yardim et bana|nasil (yeneriz|kazaniriz)/],
 ['dusman',/dusman\w* (nerede|nerde|kac( |$)|ne kadar|ne yapiyor|sayisi)|(nerede|nerde)ler|kac kisi(ler)?( var| karsi| dusman| ?$)|ne gor(uyor|du)|karsida (ne|kim|kac)|kac asker(i|leri) var/],
 ['cephane',/(cephane|mermi|ok|barut|gulle)\w*( \w+)? (ne kadar|kaldi|var mi|kac)|kac (ok|mermi|gulle)/],
 ['rapor',/rapor|durum\w* (ne|nedir|nasil|bildir)|ne durumda|(kayip|kayb)\w* (ne|kac|var)|kac kisi kaldi|ne haber|neler oluyor|son durum|bilgi ver/],
 ['hazir',/hazir mi(yiz|siniz|sin)?|hazirmisiniz|hazir misin/],['moral',/(moral\w*) nasil|korku(yor)? ?mu|korktunuz mu|korkuyor musun/],['duy',/duyuyor mu|beni duy|orada misi|kimse var mi|ses ver/],
 ['kim',/kimsin|adin ne|adiniz ne|sen kim|kimsiniz/],['hava',/hava nasil|hava ne|yagmur mu/],['nasil',/nasilsin|naber|iyi misin|nasil gidiyor/],
 ['ozur',/ozur|kusura bakma|affed|pisman|haksizlik ettim/],['tesekkur',/tesekkur|(^| )sag ?ol(un)?( |$)|eline saglik|elinize saglik/],['ovgu',/aferin|bravo|helal|harikasin|mukemmel|cok iyi(ydi|siniz)|gurur duy/],['selam',/(^| )(selam|merhaba|gunaydin|iyi aksamlar|selamun)/]];
function kalipla(s){s=s.replace(/(^| )ateskes(?= |$)/g,'$1ates kes').replace(/ geri bas\w*/g,' geri cekilin').replace(/ (sag|sol) (kanat|cenah)(?= )/g,' $1daki birlik').replace(/ (merkez|orta)(?= (dur|ileri|bekle|git|saldir|cekil|kal|ates)\w*)/g,' ortadaki birlik').replace(/ kanatlar(?= )/g,' kanatdaki birlik');for(const[r,k]of KALIP)s=s.replace(r,(m,...a)=>{const y=(m.match(/ (sag|sol)\w*/)||[])[1];return ' x'+k+(y&&k=='yak'?' '+y:'')});return s.replace(/\s+/g,' ')}
function coz(ham,son){let s=' '+nor(ham)+' ';const out=[];let taninan=0,top=0,sira=0,tasi=0;
 for(const[r,m] of ABSURT)if(r.test(s))return{emir:[],red:m,guven:1};
 const duz=s.replace(/[.,;!?]/g,' ').replace(/\s+/g,' ');let soru=null;for(const[n,q]of SORU)if(q.test(duz)){soru=n;break}
 if(soru&&(/[?]/.test(s)||duz.trim().split(' ').length<=6&&!/(^| )(saldir|git|gel|cek|dolan|hucum)\w*|(^| )(dur|durun|bekle|bekleyin|ates)( |$)/.test(duz)))return{emir:[],soru,guven:1,son};
 s=s.replace(/ geri ?zek\w*/g,' ');
 s=s.replace(/ (\d+|on|yirmi|otuz|kirk|elli|altmis|yuz) (atin|ati|atli lar|at) /g,' $1 atli ').replace(/ (piyade|okcu|suvari|topcu) (ler|lar) /g,' $1$2 ').replace(/ takti /g,' taktigi ');
 s=kalipla(s);
 const karisik=/ (eger|haric|disinda) /.test(s);
 s=s.replace(/ (\d)\. ?(?=[a-z])/g,(m,d)=>' '+(['','birinci','ikinci','ucuncu','dorduncu'][d]||d)+' ').replace(/ (ardindan|daha sonra|ondan sonra|sonrasinda) /g,' sonra ').replace(/([.,;!?])/g,' $1 ');
 s=' '+sayilar(s.trim().split(/\s+/).map(duzelt)).join(' ')+' ';
 s=kalipla(s);
 s=s.replace(/ (\d+) dakika/g,(m,d)=>` ${d*60} saniye`).replace(/ (\d+) saniye (sonra|gecince|icinde) /g,' _$1sn ').replace(/ sonra /g,' ; sonra ').replace(/ (ama|fakat|bu arada|ayni anda) /g,' ; ');
 const tipMi=t=>TIP.some(x=>x[1].test(t))&&!DATIF.test(t)&&!GEN.test(t);
 const fiil=t=>{if(/^x/.test(t))return /^x(gizli|sessiz|comel|yat)$/.test(t)?null:t;const a=ACT.find(x=>x[1].test(t));return a&&['git','saldir','cekil','bekle','don','ates','pusu','takip','koru','kusat'].includes(a[0])&&!/(ip|up|arak|erek|mis|a|e|dan|ina|ine)$|^al/.test(t)?a[0]:null};
 const cl2=[];
 for(const p of s.split(/[.,;!?]/)){let cur=[],dolu=false,vb=null;const at=p.trim().split(' ').filter(Boolean);
  at.forEach((t,i)=>{const isl=cur.some(c=>YER.concat(ACT).some(x=>x[1].test(c)))&&!/^(sag|sol|orta|on|arka|kanat)(daki|deki)/.test(cur.at(-1)||'')&&!/^dusman/.test(cur.at(-1)||'');
   const tip=tipMi(t)&&!(AKUZ.test(t)&&/^(koru|destek|kolla|vur|ez|dagit|bic|dov)/.test(at[i+1]||'')),yar=/^(yariniz|yarisi|diger|oteki|kalanlar)/.test(t),sec=/^(sag|sol|orta|on|arka|kanat)(daki|deki)|^(birinci|ikinci|ucuncu|dorduncu)$/.test(t);
   const f=fiil(t);
   if(cur.length&&((tip||yar||sec)&&isl&&(dolu||vb)&&cur.length>1||t=='ve'&&isl||f&&vb&&f!=vb&&!(vb=='ates'&&f=='bekle'))){const son1=/^(\d+|birinci|ikinci|ucuncu|dorduncu)$/.test(cur.at(-1))?cur.pop():null;cl2.push(cur);cur=son1?[son1]:[];dolu=false;vb=null}
   if(t=='ve'&&!cur.length)return;cur.push(t);if(tip||yar||sec)dolu=true;if(f)vb=f});if(cur.length)cl2.push(cur)}
 let onceki=son||[],bekleyen=null;
 for(const c of cl2){const o={u:[],yer:''};let acts=[],hep=false,olm=false,sn=0,dusmanVar=false;
  const vurma=c.some(t=>/^(vur|ez|dagit|bic|dov|bombala|bas|oldur|kovala)/.test(t)),kor=c.some(t=>/^(koru|destek|kolla|yardim)/.test(t));
  c.forEach((t,i)=>{top++;let k=false;const n1=c[i+1]||'',p1=c[i-1]||'',dus=c.slice(Math.max(0,i-2),i).some(x=>/^dusman/.test(x));
   if(/^(dusman|ust(un|ler)|uzerlerin)/.test(t))dusmanVar=true;
   if(OLUMSUZ.test(t)){olm=true;k=true;o.ol=t}
   if(/^komutan(i|ini|ina|larina|larini|lari|in)$/.test(t)&&(dus||vurma||c.some(z=>/^(saldir|hucum|hedef|nisan)/.test(z)))){o.hedef='kom';k=true}
   const m=t.match(/^(sag|sol|orta|on|arka|kanat)(daki|deki)/);if(m){if(n1=='birlik'||m[1]=='kanat'||tipMi(n1)||/ler$/.test(t)||!n1)o.kon=m[1];else o.yer+=({on:'ileri',arka:'geri'}[m[1]]||m[1])+' ';k=true}
   const si=['birinci','ikinci','ucuncu','dorduncu'].indexOf(t);if(si>=0){o.sira=si+1;k=true}
   if(/^(diger|oteki|kalanlar)/.test(t)||t=='kalan'&&/^asker|^birlik/.test(n1)){o.diger=1;k=true}
   if(!k)for(const[n,r]of TIP)if(r.test(t)){k=true;
     if(!dus&&GEN.test(t)&&/^(on|arka|ard|sag|sol|yan)/.test(n1)){o.dost=n;o.rel=/^on/.test(n1)?'on':/^(arka|ard)/.test(n1)?'arka':/^sag/.test(n1)?'sag':/^sol/.test(n1)?'sol':'yan'}
     else if(!dus&&kor&&(DATIF.test(t)||AKUZ.test(t)))o.dost=n;
     else if(dus||n=='fil'||n=='mitralyoz'||DATIF.test(t)||(vurma&&AKUZ.test(t)))o.hedef=n;else if(!o.u.includes(n))o.u.push(n)}
   if(/^\d+$/.test(t)){k=true;if(/^(adim|metre)/.test(n1))o.adim=+t;else if(/^saniye/.test(n1))sn=+t;else if(!/^(kere|kez|defa|tur|sira)/.test(n1))o.adet=+t}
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
   if(/^(kacinca|bozulunca|dagilinca|cozulunce)/.test(t)){o.ne='kacinca';k=true;acts=acts.filter(a=>a!='cekil')}
   if(/^(varinca|ulasinca|yetisince|bitince)/.test(t)){o.ne='varinca';k=true}
   if(/^_\d+sn/.test(t)){o.ne='sn';o.v=+t.match(/\d+/)[0];k=true}
   if(t=='sonra'){sira++;o.sonra=sira;k=true}
   if(k||DOLGU.test(t)||GAZ.test(t)||SOV.test(t))taninan++});
  if(hep&&!o.u.length&&!o.hedef&&!o.diger)o.u=['hepsi'];
  // olumsuz emirler
  if(/ev|kaya|tepe|orman|cali/.test(o.yer)&&!o.dost&&!dusmanVar&&c.some(t=>/^on(un|une|unde|unden)$/.test(t))){o.rel='on';o.yer=o.yer.replace(/ileri ?/g,'')}
  if(olm){const h=c.join(' ');if(o.kadar)acts=acts.includes('ates')?['ates']:['saldir'];
   else if(/ates|(^| )at(is|ma)/.test(h))acts=['ateskes'];else if(/kovala|takip|pes/.test(h))acts=['kovma'];else if(/(^| )(dur|bekle)(ma|me)/.test(h))acts=['devam'];else if(/kosma/.test(h))acts=['yavasla'];else if(/korkma|dagilma|birakma/.test(h)&&!acts.length)acts=[];else{acts=[...acts.filter(a=>['gizli','sessiz','comel','yat'].includes(a)),'bekle'];o.yer='';delete o.hedef}}
  else if(o.kadar&&(!acts.length||acts.includes('bekle')))acts=[c.some(t=>/^ates/.test(t))?'ates':'saldir'];
  if(acts.includes('ates')&&c.some(t=>/^kes/.test(t))){acts=['ateskes'];taninan++}
  if(/(^| )ben (?!.*(koru|takip))/.test(' '+c.join(' '))&&o.yer&&!o.u.length){out.push({u:[],act:'kom',yer:o.yer.trim(),olc:o.olc});continue}
  if(acts.includes('don')){if(/geri(ye)?( |$)/.test(o.yer)&&!/arkani|yuzunu/.test(c.join(' '))&&!c.includes('geriye')&&!c.includes('arkaya')||/yerin|eski/.test(c.join(' ')))acts=['geridon']}
  else if(/eski yer|yerinize|yerine (git|gec|don)/.test(c.join(' '))&&!o.dost)acts=['geridon'];
  const pr=['hilal','kiskac','cekic','marssus','mars','tahrik','duello','cagri','elci','aldat','yak','gozcu','bayrak','dua','yemin','sarki','yemek','gul','alkis','birak','kovala','alev','mesale','sondur','attanin','atabin','kalkanin','kalkan','siperkaz','kazik','yaylim','serbest','idareli','sacma','yarali','gelgit','vurkac','kalk','boru','nara','hava','sahte','ateskes','kovma','geridon','don','iptal','devam','koru','birles','ayril','takip','yakin','pusu','kusat','cekil','saldir','bicim','ates','toparlan','bekle','git','dinlen','hizlan','yavasla'];
  if(!dusmanVar&&/cali|orman|tepe|kopru|ev|kaya/.test(o.yer)&&c.some(t=>/^arka(sin|larin)/.test(t))&&!acts.includes('saldir')&&!c.some(t=>/^(dolan|dolas|kusat)/.test(t))){acts=acts.filter(a=>a!='kusat').concat('git');o.rel='arka';o.yer=o.yer.replace(/arka ?/g,'')}
  const cift=acts.includes('sessiz')&&(acts.includes('yat'))&&!acts.includes('git');
  const giz=acts.includes('gizli')||acts.includes('comel')&&acts.includes('sessiz')?'gizli':acts.includes('sessiz')?'sessiz':acts.includes('comel')?'comel':acts.includes('yat')?'yat':null;
  if(giz)acts=acts.filter(a=>!['gizli','sessiz','comel','yat'].includes(a));
  const hizMod=acts.find(a=>a=='hizlan'||a=='yavasla');
  o.act=pr.find(a=>acts.includes(a));if(giz){if(o.act&&['git','saldir','kusat','bekle','cekil','geridon','pusu','takip','koru'].includes(o.act)&&!(o.act=='bekle'&&!o.yer))o.giz=giz=='gizli'?'gizli':giz;else if(!o.act&&o.yer){o.act='git';o.giz=giz}else if(!o.act||o.act=='bekle'){o.act=giz=='gizli'?'gizlen':giz;if(cift){out.push({u:o.u.length?o.u:onceki.length?onceki:['hepsi'],act:'sessiz',yer:''});o.act='yat'}}}
  if(o.act=='kalkanin'){o.act='kalkan';o.kapat=1}
  if(o.act=='nara'&&acts.includes('saldir')){out.push({u:o.u.length?o.u:['hepsi'],act:'nara',yer:''});o.act='saldir'}
  if(o.act=='mars'&&acts.includes('saldir')&&o.u.length){out.push({u:[],act:'mars',yer:''});o.act='saldir'}
  if(GEN_ACT.includes(o.act)){const g={u:o.u,act:o.act,yer:o.yer.trim()};if(o.ne){g.ne=o.ne;g.v=o.v}out.push(g);if(o.u.length)onceki=o.u;continue}
  if(['hilal','kiskac','cekic'].includes(o.act)){out.push(...{hilal:[{u:['piyade'],act:'sahte',yer:''},{u:['okcu'],act:'ates',yer:''},{u:['suvari'],act:'kusat',yer:'sag arka',part:.5,ne:'sn',v:3},{u:['suvari'],act:'kusat',yer:'sol arka',diger:1,ne:'sn',v:3}],kiskac:[{u:['suvari'],act:'kusat',yer:'sag',part:.5},{u:['suvari'],act:'kusat',yer:'sol',diger:1},{u:['piyade'],act:'saldir',yer:'',ne:'sn',v:5},{u:['okcu','topcu'],act:'ates',yer:''}],cekic:[{u:['piyade'],act:'saldir',yer:''},{u:['okcu','topcu'],act:'ates',yer:''},{u:['suvari'],act:'kusat',yer:'arka',ne:'temas'}]}[o.act].map(z=>({...z,makro:o.act})));continue}if(hizMod&&o.act!=hizMod)o.hizm=hizMod;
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
 return{emir:out,guven:karisik?0:top?taninan/top:0,son:onceki,eksik:bekleyen&&!out.length?bekleyen.u[0]:null}}
