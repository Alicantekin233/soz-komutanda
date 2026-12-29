// Türkçe emir çözücü. Bütün sözler önce Türkçe karaktersiz hale getirilir (sağ -> sag), kalıplar da öyledir.
// Emin olmadığında güven puanı düşer, oyun Claude'a sorar.
const kat=s=>s.toLocaleLowerCase('tr').replace(/[ıîİ]/g,'i').replace(/ğ/g,'g').replace(/ş/g,'s').replace(/ç/g,'c').replace(/[öô]/g,'o').replace(/[üû]/g,'u').replace(/â/g,'a').replace(/\u0307/g,'');
// mancınık, barut öncesinin topudur: sözü topçu diye çözülür. "Sık duranlara" demek gerekmez, zaten onları arar.
const MANCI=[[/\b(mancini[kg]|mancilik|mancinni[kg]|manciniq)/g,'mancinik'],[/\bmancinik(ci)?(?=lar)/g,'topcu'],[/\bmancinik(ci)?in\b/g,'topcunun'],[/\bmancinik(ci)?i\b/g,'topcuyu'],[/\bmancinik(ci)?a\b/g,'topcuya'],[/\bmancinik(ci)?l?a\b/g,'topcuyla'],[/\bmancinik\w*/g,'topcu'],
 [/\b(sik|kalabalik|toplu) (duran|dizilen|saf)(lar|lari|lara|a|i|in)?\b,?/g,' '],[/\b(tas|kaya|gulle)(lari|i|lar)? (at|firlat|yagdir|yolla|birak)/g,'ates $3'],[/(topcu(?:lar)?,? *(?:\w+(?:ler|lar)[ea] )?)(at|firlat|birak)(in|sin|sinlar)?\b/g,'$1ates et$3']];
const nor=s=>{s=kat(s).replace(/['’]/g,'').replace(/[^a-z0-9.,;!? ]/g,' ');if(/manci|\b(tas|kaya|gulle)(lari|i|lar)? (at|firlat|yagdir|yolla|birak)/.test(s)){for(const[a,b]of MANCI)s=s.replace(a,b);if(!/topcu/.test(s))s='topcu '+s}return s.replace(/\s+/g,' ').trim()};
const TIP=[['piyade',/^(piyade|yaya|mizrak|demir$|demirin$|demire$)/],['okcu',/^(okcu|okur|tufekci|nisanci|elif$|elifin$|elife$)/],['suvari',/^(suvari|atli|sipahi|atlar|boran$|borani$|borana$)/],['topcu',/^(topcu|toplar|topu$|batarya|kazim$|kazima$|usta$)/],['fil',/^fil(ler|e|i|lere|leri)?$/],['mitralyoz',/^(makineli|mitralyoz)/]];
const HEPSI=/^(herkes|hepiniz|hepsi|ordu|asker|butun|tum$|birlikler|hep$)/;
const YER=[['sag',/^sag(a|da|dan|i|inda|ina|indan|im|ima|imdan)?$/],['sol',/^sol(a|da|dan|u|unda|una|undan|um|uma|umdan)?$/],['orta',/^(orta|merkez)/],['ileri',/^(ileri|one$|onde$|on$)/],['geri',/^(geri$|geriye|geride|arkada$|arkaya$)/],['tepe',/^(tepe|sirt[a-z]|yamac)/],['orman',/^(orman|agac)/],['cali',/^(calilik|calilar|calida|caliya|otlar|ekin|basak|bugday)/],['ev',/^(ev(in|ler|lerin|lere|lerde|lerden|leri|e|den|de|i)?|kerpic.*|bina.*|kulube.*)$/],['kaya',/^(kaya|kayalik|taslar|taslik)/],['kopru',/^kopru/],['gecit',/^geci(t|di)/],['karsi',/^xkarsi$/],['yanima',/^(yanim|buraya)/]];
const ACT=[
 ['dalga',/^xdalga$/],['nobet',/^xnobet$/],['cekates',/^xcekates$/],['baski',/^xbaski$/],['mizrak',/^xmizrak$/],['sancak',/^xsancak$/],['yedek',/^xyedek$/],['omuz',/^xomuz$/],['yar',/^xyar$/],['nobetdegis',/^xnobetdegis$/],
 ['gelgit',/^xgelgit$/],['vurkac',/^xvurkac$/],['gizli',/^xgizli$/],['sessiz',/^xsessiz$/],['marssus',/^xmarssus$/],['mars',/^xmars$/],['boru',/^xboru$/],['tahrik',/^xtahrik$/],['duello',/^xduello$/],['cagri',/^xcagri$/],['elci',/^xelci$/],['aldat',/^xaldat$/],['yak',/^xyak$/],['alev',/^xalev$/],['mesale',/^xmesale$/],['sondur',/^xsondur$/],['attanin',/^xattanin$/],['atabin',/^xatabin$/],['kalkanin',/^xkalkanin$/],['kalkan',/^xkalkan$/],['siperkaz',/^xsiperkaz$/],['kazik',/^xkazik$/],['yat',/^xyat$/],['comel',/^xcomel$/],['kalk',/^xkalk$/],['yaylim',/^xyaylim$/],['serbest',/^xserbest$/],['idareli',/^xidareli$/],['sacma',/^xsacma$/],['gozcu',/^xgozcu$/],['yarali',/^xyarali$/],['birak',/^xbirak$/],['kovala',/^xkovala$/],['bayrak',/^xbayrak$/],['dua',/^xdua$/],['yemin',/^xyemin$/],['sarki',/^xsarki$/],['yemek',/^xyemek$/],['gul',/^xgul$/],['alkis',/^xalkis$/],['nara',/^xnara$/],['hilal',/^xhilal$/],['kiskac',/^xkiskac$/],['cekic',/^xcekic$/],
 ['dizhilal',/^xdizhilal$/],['karsila',/^xkarsila$/],['degis',/^xdegis$/],['nisan',/^xnisan$/],['sahte',/^xsahte$/],['git',/^xkarsi$/],['eslik',/^(eslik|katil|refakat)/],
 ['takip',/^(arkamdan|pesimden|pesime|arkama|benimle|takip)/],['pusu',/^(pusu|saklan|gizlen)/],
 ['kusat',/^(kusat|cevir|dolan|dolas|sarin|sarsin|arkasin|arkalarin|arkadan)/],['sahte',/^(sahte|yalandan|kacar)/],['hava',/^(ucak|xucak$)/],['bomba',/^(bomba|humbara|granat|comlek|comleg)/],
 ['yakin',/^(gogus|kilic|sungu|hancer)/],['koru',/^(koru|destek|yardim|kolla|muhafaza)/],['birles',/^(birles|kaynas)/],['ayril',/^(ayril|bolun|ikiye)/],
 ['iptal',/^(vazgec|iptal|bosver)/],['devam',/^(devam|surdur)/],['hizlan',/^(hizlan|kos|dortnala|acele|cabuk|hizli)/],['yavasla',/^(yavas|agir$)/],['dinlen',/^(dinlen|nefes|mola)/],
 ['bicim',/^(dizil|genisle|genislet|yayil|uzayin|kolda|kola$|kol(?= |$)|rastgele|karisik|kare|kama|dag(in|il)|sik$|siki|sikis|saf$|safa|saflar|hat$|hatta|duzen|hizaya|hizalan|sira$|siraya)/],
 ['saldir',/^(saldir|hucum|vur|ezin|ezsin|ez$|dal$|dalin|dalsin|yuklen|carp|taarruz|bic(in|sin)|dagit|bas(in|sin|kin)|kovala|kirin|yok$|oldur)/],
 ['ates',/^(ates|atis|atin$|atsin(lar)?$|yagdir|dov)/],['cekil',/^(cekil|kac(in|sin)?$|ricat)/],
 ['don',/^(don$|donun|donsun|donup|yuzunu|yonunu)/],
 ['bekle',/^(dur|bekle|kal$|kalin|kalsin|tut|savun|mevzi|siper|sabit|kimilda|kipirda|otur)/],['toparlan',/^(toparlan|toplan)/],
 ['git',/^(git|gid|gel|gir(in|sin)?$|gec$|gecin|gecsin|gecip|cik|ilerle|yuru|yanas|yaklas(in|sin)?$|kay$|kayin|kaysin|yerles|gonder|konuslan|konlan|hareket|var(in|sin)$|yolla|cek(in|sin)?$|al$|alin|acil|uzaklas|kaydir)/]];
const DOLGU=/^(kaldir.*|hazir.*|nisan.*|al|tam|dinle.*|.*(iyor|uyor).*|kere|kez|defa|birlik|birlikler|dibin.*|icin(e|den|de)|arasin.*|altin.*|ici|sinyal.*|soyle.*|dedim|cal(in|sin|insin)?|baslat.*|ok(lar|lari|u|la)?|at(in|sin|inlar)|bile|sakin|sizi|bizi|hepiniz|ordan|surdan|buradan|sadece|yalniz|artik|iste|ha|hey|bakalim|gosterin|elinizden|geleni|lazim|gerek|istiyorum|komutunuz|dikkat.*|dikkatli.*|sekilde|halde|hatta|simdi|hemen|haydi|hadi|lutfen|ve|de|da|bir|biraz|azicik|cok|iyice|dusman.*|ustune|uzerine|once|ilk|burada|orada|oraya|yerinde|yerinizde|yerinden|askerler.*|et|edin|etsin|etmeyin|etme|etmesin|edelim|olsun|olun|ol|dogru|taraf.*|kana(t|d).*|yap.*|kadar|emrim.*|isaretim.*|beni|bizim|birli(k|g).*|kalan.*|hava|birak.*|onlar.*|sunlar.*|adim|metre|saniye|dakika|kisi|tane|sen|siz|ben|artik|tekrar|yeniden|yine|sakin|asla|kimse|hic|duzen.*|formasyon.*|savas.*|ardina|yanina|onune|onunde|sagina|soluna|arkasina|arkasinda|gidiyorum|geciyorum|cekiliyorum|yardima|komutan.*|hepsi|kendi|yer.*|eski|git|uzak.*|dan|den|icin|pes.*|kisa|mesafe|kacan.*|arkani|yat.*|ust.*|uzerlerine|bana|size|kos.*|dogrudan|lan|ulan|be|ya|tamam|evet)$/;
const ABSURT=[[/isinlan|gorunmez ol/,'Bu komut kabul edilemez: öyle bir hünerimiz yok komutanım.'],[/(^| )(ucun|ucsun|ucarak|kanat acin)(?= |$|[,.!])/,'Bu komut kabul edilemez: askerin kanadı yok komutanım.'],[/roket|fuze|lazer|nukleer|atom|(^| )tank|dron/,'Bu komut kabul edilemez: o silah daha icat edilmedi komutanım.'],[/ejderha|zombi|buyuyle|sihir/,'Bu komut kabul edilemez: masal değil bu, savaş komutanım.'],[/^(?!.*(dusman|diye|onlar|cagri)).*teslim ol(un|alim|uyoruz)?( |$)/,'Bu komut kabul edilemez: savaşmadan teslim olmayız komutanım.'],[/(kendi|birbiri)(nizi|nize|ni) (vur|saldir|oldur|bicakla)/,'Bu komut kabul edilemez: silah arkadaşımıza vurmayız komutanım.']];
const SOV=/(lanet|allah kahretsin|geberin|aptal|salak|geri ?zek|ahmak|korkak|serefsiz|namussuz|siktir|sikey|(^| )(amk|aq) |amina|orospu|(^| )pic(ler)?( |$)|pezevenk|beceriksiz|ise yaramaz|(^| )it(ler|sin)?( |$)|kopek|esek|hayvan|rezil)/;
const GAZ=/(aslan|yigit|koclar|zafer|kahraman|evlat|korkmayin|vatan|seref|gurur|guveniyorum|yaninizdayim|birakmam|birakmayacag|kazanacagiz|dayanin|cesur|haydi|helal|aferin|bravo|kardeslerim|birlikte)/;
function soz(s,ton){s=nor(s);let d=0;const dus=/dusman|su (it|kopek|pic|serefsiz)|onlar|alcaklar/.test(s);if(SOV.test(s))d+=dus?4:-8;const g=(s.match(new RegExp(GAZ,'g'))||[]).filter(x=>x!='haydi'||s.length<25).length;d+=Math.min(8,g*2.5+(g&&s.length>60?2:0));if(d>0&&ton)d*=ton.gur?1.35:ton.titrek?.6:1;return Math.max(-10,Math.min(10,d))}
// yazım hatası düzeltme
const KOK=['okcu','suvari','topcu','piyade','saldir','hucum','bekle','cekil','ilerle','dolan','kusat','toparlan','yaklas','devam','vazgec','hizlan','yavasla','dinlen','birles','ayril','destek','dusman','orman','kopru','saniye','herkes'];
function uzak(a,b){const n=b.length;let p=[...Array(n+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=n;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!=b[j-1]));p=q}return p[n]}
const bilinen=t=>/^qb[sdl]\d/.test(t)||/^_?\d/.test(t)||t=='sonra'||TIP.some(x=>x[1].test(t))||HEPSI.test(t)||YER.some(x=>x[1].test(t))||ACT.some(x=>x[1].test(t))||DOLGU.test(t)||GAZ.test(t)||SOV.test(t)||SAYI[t]!=null||SEC.test(t)||OLUMSUZ.test(t);
const SEC=/^(sag|sol|orta|on|arka|kanat)(daki|deki|dakiler|dekiler)|^(birinci|ikinci|ucuncu|dorduncu|diger|oteki|kalanlar|yari|yaris)/;
const OLUMSUZ=/^(?!(sikis|topla)ma$)[a-z]{2,}(mayin|meyin|masin|mesin|mayiniz|meyiniz|mayalim|meyelim)$|^(saldir|vur|dur|kac|ilerle|git|gid|bekle|dal|kovala|cekil|kipirda|kimilda|yaklas|gel|gec|et|don|kos)(ma|me)$/;
const SAYI={iki:2,uc:3,dort:4,bes:5,alti:6,yedi:7,sekiz:8,dokuz:9,on:10,yirmi:20,otuz:30,kirk:40,elli:50,altmis:60,yetmis:70,seksen:80,doksan:90,yuz:100};
function duzelt(t){if(t.length<4||bilinen(t)||/^(duvar|olan|kargi|yorul|yorgun|taze|nobet|genis)/.test(t))return t;let en=null,bd=2;for(const k of KOK)for(const l of[k.length,k.length-1,k.length+1]){if(l<4||l>t.length)continue;const d=uzak(t.slice(0,l),k);if(d<bd){bd=d;en=k+t.slice(l)}}return en||t}
function sayilar(a){const o=[];for(let i=0;i<a.length;i++){let v=SAYI[a[i]];if(v==null||a[i]=='on'&&!/^(\d|asker|kisi|adim|metre|saniye|bes|iki|uc|dort|alti|yedi|sekiz|dokuz|suvari|atli|piyade|okcu|topcu)/.test(a[i+1]||'')){o.push(a[i]);continue}while(SAYI[a[i+1]]!=null&&(SAYI[a[i+1]]<v||a[i+1]=='yuz')){v=a[i+1]=='yuz'?v*100:v+SAYI[a[i+1]];i++}o.push(String(v))}return o}
const DATIF=/(lara|lere|larina|lerine|cuya|riye|deye|cilara)$/,AKUZ=/(lari|leri|larini|lerini|cuyu|riyi|deyi|cusunu|risini|desini)$/,GEN=/(larin|lerin|cunun|rinin|denin)$/;
const HAREKET=['eslik','dizhilal','vurkac','dalga','cekates','sancak','yar','git','saldir','kusat','cekil','sahte','takip','pusu','ates','yakin','don','geridon','koru'];
const ANLIK=['bicim','hizlan','yavasla','dinlen','birles','ayril','ateskes','kovma','toparlan','iptal','comel','yat','kalk','sessiz','gizlen','kalkan','kazik','siperkaz','yaylim','serbest','idareli','alev','sacma','attanin','atabin','mesale','sondur','yarali','nobet','baski','mizrak','yedek','omuz','nobetdegis'];
const GEN_ACT=['mars','marssus','boru','nara','tahrik','duello','cagri','elci','aldat','gozcu','bayrak','dua','yemin','sarki','yemek','gul','alkis','kovala','birak','yak'];
// Çok kelimeli kalıplar tek işarete (x...) çevrilir. Sıra önemlidir.
const KALIP=[
 // savaş düzeni emirleri: tek sözle bütün ordunun davranışı değişir
 [/(^| )(dalga dalga|dalgalar halinde|kademe\w*( kademe\w*)?|pes pese|arka arkaya|ard arda|sirayla (saldir|hucum|gir|yuklen)\w*)( (saldir|hucum|gir|yuklen|ilerle|gelin|vur)\w*)*( e[dt]\w*)?/g,'dalga'],
 [/(^| )(nobetlese|sira sira|sirayla|sira ile|donusumlu|saf saf) (at|ates|atis)\w*( (et|ac|yap)\w*)?|(^| )(sira|yuruyen|kesintisiz|araliksiz) (ates|atis)\w*( (et|ac|yap)\w*)?|(^| )(on|arka) sira (at|ates)\w*( et\w*)?( (arka|on) sira \w+)?/g,'nobet'],
 [/(^| )(cekilirken|geri cekilirken|cekilerek|geri cekilerek|geri geri|geriye giderken) (de )?(at|ates|vur)\w*( (et|ac)\w*)?|(^| )(ates|atis) (ed|yap)erek( geri)? (cekil|gel|git)\w*/g,'cekates'],
 [/(^| )(baski ates\w*|ates baskisi\w*|ates alt\w* (al|tut)\w*|bas\w* kaldirtma\w*|(baslarini|kafalarini) kaldir(a)?ma\w*|ates yagmuru\w*)( (ac|yap|kur|al|et|tut|tutun|altina)\w*)*/g,'baski'],
 [/(^| )(mizrak\w*|kargi\w*|sungu\w*) (duvar\w*|indir\w*|uzat\w*|one|ileri uzat\w*|dik\w*|cevir\w*)( (kur|yap|ol|al|uzat|tut)\w*)*/g,'mizrak'],
 [/(^| )(sanca[kg]\w*|bayra[kg]\w*) (etraf|cevre|alt|yan)\w*( (toplan|gel|birles|kenetlen)\w*)*/g,'sancak'],
 [/(^| )(yede(k|g)(te|e)?|ihtiyat(ta|a)?) ?(bekle|kal|dur|cek|gec|al|ayril|ol)\w*/g,'yedek'],
 [/(^| )(omuz omuza|ayni hizada|hep ayni hizda|adim adim birlikte|safi bozma\w*|hizayi (koru|bozma)\w*|hizada)( (ilerle|yuru|gid|git|kal|dur|yanyana)\w*)*/g,'omuz'],
 [/(^| )(ortay[ia]|merkez\w*|hatt\w*|saf\w*|cephey?i?|ortasindan|ortalarindan) (yar|del|parcala|kir|biç|bic)(in|sin|sinlar|alim|iniz|ip gecin)?(?= |$)|(^| )(yarma|yaris?) (harekat\w*|taarruz\w*)( (yap|basla|et)\w*)*/g,'yar'],
 [/(^| )(yorul\w*|yorgun\w*|bitkin\w*) (olan\w* )?(geri|geriye|arkaya|dinlen|cek|degis)\w*( (cek|gel|gec|al|dinlen|cekil)\w*)*( (dinc|taze|dinlenmis|yeni)\w* (olan\w* )?(one|ileri)?( (gec|cik|gel|al)\w*)?)?|(^| )(dinc|taze|dinlenmis)\w* (birlik\w* |asker\w* |olan\w* )?(one|ileri|cepheye)( (gec|cik|gel|al|sur)\w*)?|(^| )(nobet|on saf\w*|safi?) degis\w*/g,'nobetdegis'],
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
 [/(^| )kacan\w* (birakmayin|kacirmayin|kurtulmasin)\w*/g,'kovala'],
 [/(^| )(esir\w*( al\w*)?|birak\w* (gitsin|kacsin|kac|git)\w*|kacan\w* (dokunma|birak|vurma|oldurme|serbest)\w*|aman ver\w*|merhamet\w*( (et|goster)\w*)?|canlarini bagisla\w*)/g,'birak'],
 [/(^| )(kacan\w* (kovala(yin|sin|sinlar)?|yakala\w*|vurun|ezin|bicin|birakmayin|pes\w*( dus\w*)?)|pes\w* (birakmayin|dusun|gidin)|kovala(yin|sin|sinlar)?|kacirmayin)(?= |$)/g,'kovala'],
 [/(^| )(kaldir\w*|dik\w*|yukselt\w*) (bayra(k|g)|sanca(k|g))\w*/g,'bayrak'],[/(^| )(bayra(k|g)\w*|sanca(k|g)\w*)( (kaldir|dik|ac|dalgalandir|goster|yukselt|one)\w*)*/g,'bayrak'],
 [/(^| )(dua\w*( (et|oku)\w*)*)/g,'dua'],[/(^| )(yemin\w*|ant ic\w*|and ic\w*)( et\w*)?/g,'yemin'],[/(^| )(sarki\w*|turku\w*)( (soyle|cal|patlat)\w*)*/g,'sarki'],
 [/(^| )(yemek\w*|karavana\w*|corba\w*|su dagit\w*|ekmek\w*)( (dagit|ye|ver|yiyin|yesin)\w*)*/g,'yemek'],[/(^| )(gulun|gulsun\w*|guldur\w*|kahkaha\w*( at\w*)?)/g,'gul'],[/(^| )(alkis\w*|dans\w*|halay\w*|zipla\w*)( (et|cek|tut)\w*)?/g,'alkis'],
 [/(^| )((bir )?nara\w*( at\w*)?|bagir\w*|haykir\w*|kukre\w*|gurle\w*|(yeri gogu|ortaligi|meydani) inlet\w*|inlet\w*|ciglik at\w*|savas cigli\w*( at\w*)?|allah allah\w*)/g,'nara'],
 [/(^| )(hilal\w* taktig\w*|turan\w*|kurt kapan\w*)( (taktig|duzen|yap|kur|al|gec|uygula)\w*)*/g,'hilal'],
 [/(^| )(hilal\w*|(yarim )?ay (?=sekl|sekil|gibi|bicim|duzen))( ?(sekl|sekil|duzen|formasyon|bicim|yap|kur|al|gec|ol|diz|olustur|gibi|konum|vaziyet)\w*)*/g,'dizhilal'],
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
// eş anlamlı savaş sözleri tek söze indirilir
const ESAN=[[/ (duzen|nizam|sekl)(i|ine|e)? (gec|gir)\w*(?= )/g,' duzeni al'],[/ (hucum|savas|saldiri|taarruz) (boru)/g,' $2'],[/ muzig\w*/g,' muzik'],[/ (hucum|saldiri|taarruz)\w* (durdur|kes|birak|bitir|sonlandir)\w*/g,' durun , '],[/ (mars|mehter|davul|muzik)\w* sustur\w*/g,' marsi durdur'],[/ ates hatt\w*(dan|ndan)/g,' '],[/ (hatti?|hatlar\w*|saflarin\w*|ortadan|ortay\w*|merkez\w*|dusman\w*) (yar(in|sin|sinlar)?|yarip gec\w*)(?= )/g,' xyar'],[/ (duzen|saf|sira)\w* bozma\w*/g,' saf tutun'],[/ (saf\w* )?siklas\w*/g,' sikisin'],[/ (saflar\w*|kanatlar\w*|aralar\w*|arayi) (ac)\w*| yayil\w*/g,' dagilin'],
 [/ (yer\w*|mevzi\w*) (koru|terk etme|birakma|muhafaza et)\w*/g,' yerinizde kalin'],[/ nisan al\w*(?! .*ates)/g,' xnisan'],[/ hazir (ol|dur|bekle)\w*/g,' yerinizde bekleyin'],[/ herkes yerine(?= *$)/g,' herkes eski yerine donsun'],[/ (hucum|taarruz|saldiri)(y)?a (kalk|gec)\w*/g,' hucum'],[/ (topyekun|topyekin|genel|toplu) (hucum|taarruz|saldiri)\w*/g,' herkes hucum'],
 [/ (kopru|nehr|nehir|geci[td]|irma[kg]|dere)\w* (gec|as)\w*| su(yu|dan|yun)\w* gec\w*| karsi(ya|kiyiya| kiyiya)? gec\w*/g,' xkarsi'],[/ (ihtiyat|yedek)(?!\w* (bekle|kal|dur|cek|gec|ayril|ol))(ler|teki)?\w*( birlik\w*| kuvvet\w*)?/g,' arkadaki birlik'],[/ atese devam\w*( et\w*)?/g,' ates edin'],
 [/ (isaretimle|isaretim uzerine|isaret(im)?i? (verince|gorunce)|isaret verdigimde|komutumla|emrimle|ben (deyince|diyince|soyleyince|dediginde|dedigimde))/g,' xisaret'],[/ (onlerini|onunu|yollarini|yolunu) kes\w*| karsila(yin|sin|sinlar)?(?= )| gecit verme\w*| onlari durdur\w*/g,' xkarsila'],
 [/ (dusman\w* )?(iceri\w*|uzerini\w*|pesini\w*|tuzag\w*) (cek|tak|dusur)\w*/g,' xsahte'],[/ tuzak\w*( kur\w*)?/g,' pusu kurun'],[/ (dusman\w* )?oyala\w*/g,' xvurkac'],[/ (ele gecir|sustur|imha et|bertaraf et|yok et|temizle|darmadagin et|perisan et)\w*/g,' vurun'],[/ siper\w*(den|dan) cik\w*/g,' ayaga kalkin'],[/ siperlere( gir\w*)?/g,' sipere gir'],[/ yer\w* degis(tir)?\w*/g,' xdegis'],[/ (dayan|diren)(sin|sinlar|iyoruz)?(?= )/g,' yerinde kalsin'],
 [/ (son surat|tam gaz|var gucunuzle|dortnala|tam hiz|depar|dort nala)/g,' dortnala'],[/ (cullan|uzerlerine cok|tepelerine bin|giris(in|sin))\w*/g,' saldirin']];
function kalipla(s){if(/ (bomba|humbara|granat|comle[kg])/.test(s)){s=s.replace(/ (firlat|savur|salla|kullan|patlat)\w*/g,' ').replace(/ at(?= )/g,' ').replace(/ el (bomba)/g,' $1').replace(/ (ates|atesli|neft|yag) (comle)/g,' $2');if(/ (topcu\w*|toplar\w*)( \w+)* bombala/.test(s))s=s.replace(/ bombala\w*/g,' ates edin');else if(/ (ucak|pilot|tayyare|havadan)/.test(s)||/ bomba\w* birak/.test(s))s=s.replace(/ bomba\w*/g,' xucak')}for(const[r,k]of ESAN)s=s.replace(r,k);s=s.replace(/(^| )ateskes(?= |$)/g,'$1ates kes').replace(/ geri bas\w*/g,' geri cekilin').replace(/ (sag|sol) (kanat|cenah)(?= )/g,' $1daki birlik').replace(/ (merkez|orta)(?= (dur|ileri|geri|yerin|bekle|git|saldir|cekil|kal|ates)\w*)/g,' ortadaki birlik').replace(/ kanatlar(?= )/g,' kanatdaki birlik');for(const[r,k]of KALIP)s=s.replace(r,(m,...a)=>{const y=(m.match(/ (sag|sol)\w*/)||[])[1];return ' x'+k+(y&&k=='yak'?' '+y:'')});return s.replace(/\s+/g,' ')}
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
 const tipMi=t=>/^qbs/.test(t)||TIP.some(x=>x[1].test(t))&&!DATIF.test(t)&&!GEN.test(t);
 const fiil=t=>{if(t=='xisaret')return null;if(/^x/.test(t))return /^x(gizli|sessiz|comel|yat)$/.test(t)?null:t;const a=ACT.find(x=>x[1].test(t));return a&&['git','saldir','cekil','bekle','don','ates','pusu','takip','koru','kusat'].includes(a[0])&&!/(ip|up|arak|erek|mis|a|e|dan|ina|ine)$|^al/.test(t)?a[0]:null};
 const cl2=[];
 for(const p of s.split(/[.,;!?]/)){let cur=[],dolu=false,vb=null;const at=p.trim().split(' ').filter(Boolean);
  at.forEach((t,i)=>{const isl=cur.some(c=>YER.concat(ACT).some(x=>x[1].test(c)))&&!/^(sag|sol|orta|on|arka|kanat)(daki|deki)/.test(cur.at(-1)||'')&&!/^dusman/.test(cur.at(-1)||'');
   const tip=tipMi(t)&&!(AKUZ.test(t)&&/^(koru|destek|kolla|vur|ez|dagit|bic|dov)/.test(at[i+1]||'')),yar=/^(yariniz|yarisi|diger|oteki|kalanlar)/.test(t),sec=/^(sag|sol|orta|on|arka|kanat)(daki|deki)|^(birinci|ikinci|ucuncu|dorduncu)$/.test(t);
   const f=fiil(t);
   if(cur.length&&((tip||yar||sec)&&isl&&(dolu||vb)&&cur.length>1||t=='ve'&&isl||f&&vb&&f!=vb&&!(vb=='ates'&&f=='bekle'))){const son1=/^(\d+|birinci|ikinci|ucuncu|dorduncu)$/.test(cur.at(-1))?cur.pop():null;cl2.push(cur);cur=son1?[son1]:[];dolu=false;vb=null}
   if(t=='ve'&&!cur.length)return;cur.push(t);if(tip||yar||sec)dolu=true;if(f)vb=f});if(cur.length)cl2.push(cur)}
 let onceki=son||[],bekleyen=null,yonIpucu='';
 for(const c of cl2){const o={u:[],yer:''};let acts=[],hep=false,olm=false,sn=0,dusmanVar=false;
  const haber=c.some(t=>/(iyor|uyor)(lar)?$/.test(t))&&!c.some(t=>/^qbs/.test(t));const vurma=c.some(t=>/^(vur|ez|dagit|bic|dov|bombala|bas|oldur|kovala)/.test(t)),kor=c.some(t=>/^(koru|destek|kolla|yardim|eslik|katil|refakat)/.test(t));
  c.forEach((t,i)=>{top++;let k=false;const n1=c[i+1]||'',p1=c[i-1]||'',dus=c.slice(Math.max(0,i-2),i).some(x=>/^dusman/.test(x));
   const qb=t.match(/^qb([sdl])(\d+)([a-z]+)$/);if(qb){k=true;if(qb[1]=='s'){(o.idl=o.idl||[]).push(+qb[2]);if(!o.u.includes(qb[3]))o.u.push(qb[3])}else if(qb[1]=='l')o.es={id:+qb[2],type:qb[3]};else{o.dost=qb[3];o.dostId=+qb[2];if(/^(on|arka|ard|sag|sol|yan)/.test(n1))o.rel=/^on/.test(n1)?'on':/^(arka|ard)/.test(n1)?'arka':/^sag/.test(n1)?'sag':/^sol/.test(n1)?'sol':'yan'}}
   if(/^(dusman|ust(un|ler)|uzerlerin)/.test(t))dusmanVar=true;
   if(OLUMSUZ.test(t)){olm=true;k=true;o.ol=t}
   if(/^komutan(i|ini|ina|larina|larini|lari|in)$/.test(t)&&(dus||vurma||c.some(z=>/^(saldir|hucum|hedef|nisan)/.test(z)))){o.hedef='kom';k=true}
   const m=t.match(/^(sag|sol|orta|on|arka|kanat)(daki|deki)/);if(m){if(n1=='birlik'||m[1]=='kanat'||tipMi(n1)||/ler$/.test(t)||!n1)o.kon=m[1];else o.yer+=({on:'ileri',arka:'geri'}[m[1]]||m[1])+' ';k=true}
   const si=['birinci','ikinci','ucuncu','dorduncu'].indexOf(t);if(si>=0){o.sira=si+1;k=true}
   if(/^(diger|oteki|kalanlar)/.test(t)||t=='kalan'&&/^asker|^birlik/.test(n1)){o.diger=1;k=true}
   if(!k)for(const[n,r]of TIP)if(r.test(t)){k=true;
     if(!dus&&GEN.test(t)&&/^(on|arka|ard|sag|sol|yan)/.test(n1)){o.dost=n;o.rel=/^on/.test(n1)?'on':/^(arka|ard)/.test(n1)?'arka':/^sag/.test(n1)?'sag':/^sol/.test(n1)?'sol':'yan'}
     else if(!dus&&kor&&(DATIF.test(t)||AKUZ.test(t)))o.dost=n;
     else if(dus||n=='fil'||n=='mitralyoz'||DATIF.test(t)||(vurma&&AKUZ.test(t)))o.hedef=n;else{(o.duz=o.duz||[]).push(n);if(!o.u.includes(n))o.u.push(n)}}
   if(/^\d+$/.test(t)){k=true;if(/^(adim|metre)/.test(n1))o.adim=+t;else if(/^saniye/.test(n1))sn=+t;else if(!/^(kere|kez|defa|tur|sira)/.test(n1))o.adet=+t}
   if(!k&&/^(asker|kisi)/.test(t)&&/^\d+$/.test(p1)){if(!o.u.length)o.u.push('piyade');k=true}
   if(!k&&HEPSI.test(t)&&!(t=='hepsi'&&o.u.length)){hep=true;k=true}
   if(/^yari/.test(t)){o.part=.5;k=true}
   if(t=='biraz'||t=='azicik')o.olc=.45;if(t=='cok'||t=='iyice')o.olc=1.7;if(/^kana(t|d)/.test(t))o.kanat=1;
   const rel=o.dost&&!k&&/^(on|arka|ard|sag|sol|yan)/.test(t)&&(/^qbd/.test(p1)||TIP.some(x=>x[1].test(p1)));
   if(rel)k=true;
   if(!k||m===null)for(const[n,r]of YER)if(!rel&&r.test(t)&&!(n=='ileri'&&t=='on')){o.yer+=n+' ';k=true;if(/dan$/.test(t))o.dan=1}
   if(!rel&&!OLUMSUZ.test(t))for(const[n,r]of ACT)if(r.test(t)&&!/^(yaklas|carpis)(inca|irsa|tiginda|madan|ana|incaya)/.test(t)){if(n=='git'&&t=='al')break;acts.push(n);k=true;if(n=='kusat'&&/^arka/.test(t))o.yer+='arka ';if(n=='bicim'&&!/^duzen/.test(t))o.bic=/^kare/.test(t)?'kare':/^kama/.test(t)?'kama':/^dag(in|il)/.test(t)?'dagin':/^sik/.test(t)?'sik':/^(genisle|yayil|uzayin)/.test(t)?'genis':/^kol/.test(t)?'kol':/^(rastgele|karisik)/.test(t)?'serpme':o.bic||'hat';break}
   if(/^(yaklas|gelince|gelirse|menzil|yakina)/.test(t)&&/(inca|ince|irsa|irse|diginda|tiginda|madan|ana|incaya|menzil[a-z]*)$/.test(t)){o.ne='yakin';o.v=o.u.includes('okcu')?27:20;acts=acts.filter(a=>a!='git');k=true;if(/(madan|ana|incaya)$/.test(t))o.kadar=1}
   if(/^(carpisinca|tutusunca|temas|catisinca|baslayinca)/.test(t)){o.ne='temas';k=true}
   if(/^(kacinca|bozulunca|dagilinca|cozulunce)/.test(t)){o.ne='kacinca';k=true;acts=acts.filter(a=>a!='cekil')}
   if(t=='xisaret'){o.ne='isaret';k=true}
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
  const pr=['dalga','nobet','cekates','baski','mizrak','sancak','yedek','omuz','yar','nobetdegis','hilal','kiskac','cekic','marssus','mars','tahrik','duello','cagri','elci','aldat','yak','gozcu','bayrak','dua','yemin','sarki','yemek','gul','alkis','birak','kovala','alev','mesale','sondur','attanin','atabin','kalkanin','kalkan','siperkaz','kazik','yaylim','serbest','idareli','sacma','yarali','gelgit','vurkac','kalk','boru','nara','hava','bomba','sahte','ateskes','kovma','dizhilal','karsila','degis','nisan','geridon','don','iptal','devam','eslik','koru','birles','ayril','takip','yakin','pusu','kusat','cekil','saldir','bicim','ates','toparlan','bekle','git','dinlen','hizlan','yavasla'];
  if(!dusmanVar&&/cali|orman|tepe|kopru|ev|kaya/.test(o.yer)&&c.some(t=>/^arka(sin|larin)/.test(t))&&!acts.includes('saldir')&&!c.some(t=>/^(dolan|dolas|kusat)/.test(t))){acts=acts.filter(a=>a!='kusat').concat('git');o.rel='arka';o.yer=o.yer.replace(/arka ?/g,'')}
  const cift=acts.includes('sessiz')&&(acts.includes('yat'))&&!acts.includes('git');
  const giz=acts.includes('gizli')||acts.includes('comel')&&acts.includes('sessiz')?'gizli':acts.includes('sessiz')?'sessiz':acts.includes('comel')?'comel':acts.includes('yat')?'yat':null;
  if(giz)acts=acts.filter(a=>!['gizli','sessiz','comel','yat'].includes(a));
  const hizMod=acts.find(a=>a=='hizlan'||a=='yavasla');
  o.act=pr.find(a=>acts.includes(a));if(giz){if(o.act&&['git','saldir','kusat','bekle','cekil','geridon','pusu','takip','koru'].includes(o.act)&&!(o.act=='bekle'&&!o.yer))o.giz=giz=='gizli'?'gizli':giz;else if(!o.act&&o.yer){o.act='git';o.giz=giz}else if(!o.act||o.act=='bekle'){o.act=giz=='gizli'?'gizlen':giz;if(cift){out.push({u:o.u.length?o.u:onceki.length?onceki:['hepsi'],act:'sessiz',yer:''});o.act='yat'}}}
  if(haber){if(/sag|sol|arka/.test(o.yer))yonIpucu=o.yer.trim();if(!o.u.length&&!o.adet&&o.act&&(o.act=='saldir'||o.act=='git')&&/sag|sol/.test(o.yer)){o.act='karsila';o.haber=1}}
  else if(o.act=='karsila'&&!o.yer&&yonIpucu)o.yer=yonIpucu;
  if(o.act=='nisan'){out.push({u:o.u.length?o.u:onceki.length?onceki:['hepsi'],...(o.idl?{idl:o.idl}:{}),act:'ateskes',yer:''});o.act='don'}
  if(o.act=='ayril'||o.act=='degis')delete o.adet;if(o.act=='degis'&&o.es){o.dost=o.es.type;if(o.es.id)o.dostId=o.es.id;delete o.es}
  if(o.act&&['git','saldir','ates','cekil'].includes(acts.find(a=>a!='bicim'&&a!=hizMod))&&acts.includes('bicim')&&!olm){out.push({u:o.u.length?o.u:onceki.length?onceki:['hepsi'],...(o.idl?{idl:o.idl}:{}),act:'bicim',bic:o.bic||'hat',yer:''});o.act=pr.find(a=>a!='bicim'&&acts.includes(a));delete o.bic}
  if(o.es&&!o.act)o.act='eslik';
  if(o.act=='kalkanin'){o.act='kalkan';o.kapat=1}
  if(o.act=='nara'&&acts.includes('saldir')){out.push({u:o.u.length?o.u:['hepsi'],act:'nara',yer:''});o.act='saldir'}
  if(o.act=='mars'&&acts.includes('saldir')&&o.u.length){out.push({u:[],act:'mars',yer:''});o.act='saldir'}
  if(GEN_ACT.includes(o.act)){const g={u:o.u,act:o.act,yer:o.yer.trim(),...(o.idl?{idl:o.idl,duz:o.duz}:{})};if(o.ne){g.ne=o.ne;g.v=o.v}out.push(g);if(o.u.length)onceki=o.u;continue}
  if(o.act=='kiskac'&&o.idl){const q=o.idl.length>1?o.idl.map((id,i)=>({idl:[id],yer:i%2?'sol':'sag'})):[{idl:o.idl,yer:'sag',part:.5}];out.push(...q.map(z=>({u:o.u,act:'kusat',...z})));if(q.length<2)out.push({u:o.u,act:'kusat',yer:'sol',idl:o.idl});onceki=o.u;continue}
  if(['hilal','kiskac','cekic'].includes(o.act)){out.push(...{hilal:[{u:['piyade'],act:'sahte',yer:''},{u:['okcu'],act:'ates',yer:''},{u:['suvari'],act:'kusat',yer:'sag arka',part:.5,ne:'sn',v:3},{u:['suvari'],act:'kusat',yer:'sol arka',diger:1,ne:'sn',v:3}],kiskac:[{u:['suvari'],act:'kusat',yer:'sag',part:.5},{u:['suvari'],act:'kusat',yer:'sol',diger:1},{u:['piyade'],act:'saldir',yer:'',ne:'sn',v:5},{u:['okcu','topcu'],act:'ates',yer:''}],cekic:[{u:['piyade'],act:'saldir',yer:''},{u:['okcu','topcu'],act:'ates',yer:''},{u:['suvari'],act:'kusat',yer:'arka',ne:'temas'}]}[o.act].map(z=>({...z,makro:o.act})));continue}if(hizMod&&o.act!=hizMod)o.hizm=hizMod;
  if(hizMod&&o.act==hizMod&&(o.yer||o.dost)){o.hizm=hizMod;o.act='git'}
  if((o.act=='hizlan'||o.act=='yavasla'||!o.act)&&!olm&&/dusman\w* (ust|uzer)/.test(c.join(' '))){if(o.act)o.hizm=o.act;o.act='saldir'}
  if(o.act=='bomba'&&/hepsi|tumu|butun (bomba|humbara|comle)|ne varsa/.test(c.join(' ')))o.hepsi=1;
  if(o.act=='bicim'&&!o.bic)o.bic='hat';
  if(o.act=='bekle'&&sn){tasi=sn;o.sure=sn}
  if(o.act=='takip'&&/geri /.test(o.yer))o.yer='';
  if(o.act=='kusat')o.yer=o.yer.replace(/geri/g,'arka');
  if(o.act=='takip'&&dusmanVar)o.act='saldir';
  if(/^(xisaret )?her (iki|2) /.test(c.join(' ')))delete o.adet;
  if(o.dost&&(o.act=='takip'||/ (takip|pesi)/.test(c.join(' '))&&(!o.act||o.act=='git')))o.act='eslik';
  if(o.dost&&(!o.act||o.act=='bekle'||o.act=='kusat'||o.act=='takip'))o.act='git';
  if(!o.act&&o.yer)o.act=o.dan&&!(o.u.length==1&&(o.u[0]=='topcu'||o.u[0]=='okcu'))?'saldir':'git';
  if(o.act=='git'&&o.dan&&!o.u.includes('topcu')&&!/yanima/.test(o.yer)&&!o.dost&&!o.adim)o.act='saldir';
  if(o.act=='git'&&dusmanVar&&!o.yer)o.act='saldir';
  if(o.act=='git'&&/^(git|gel)/.test('')&&0)o.act='git';
  if(!o.act&&(o.sonra&&o.u.length||o.hedef))o.act='saldir';
  if(!o.act&&(o.part||o.diger)&&bekleyen==null)o.act='bekle';
  if(!o.act){if(o.u.length&&!c.some(t=>GAZ.test(t)||SOV.test(t))){if(bekleyen&&!bekleyen.adet&&!o.adet){o.u=[...new Set([...bekleyen.u,...o.u])];for(const k of['idl','duz'])if(bekleyen[k])o[k]=[...bekleyen[k],...(o[k]||[])]}bekleyen=o}continue}
  const ozne=o.u.length||o.kon||o.sira;
  if(ozne&&bekleyen){if(o.sonra)out.push({u:bekleyen.u,yer:bekleyen.yer||'',act:'saldir',...(bekleyen.adet?{adet:bekleyen.adet}:{}),...(bekleyen.part?{part:bekleyen.part}:{})});else if(!bekleyen.adet&&!o.adet){o.u=[...new Set([...bekleyen.u,...o.u])];for(const k of['idl','duz'])if(bekleyen[k])o[k]=[...new Set([...bekleyen[k],...(o[k]||[])])]}}
  if(!ozne){if(bekleyen){for(const k of['u','idl','duz','es','ne','v','part','adet','sira','kon','sonra'])if(bekleyen[k]!=null&&(o[k]==null||k=='u'))o[k]=bekleyen[k]}else{o.u=onceki.length?onceki:['hepsi'];o.ayni=1}}
  if(!o.u.length&&(o.kon||o.sira))o.u=onceki.length&&!onceki.includes('hepsi')?onceki:['hepsi'];
  // zincir: aynı birliğe ikinci hareket emri, ilki bitince
  if(tasi&&o.act!='bekle'){o.ne=o.ne||'sn';o.v=o.v||tasi;tasi=0}
  if(!o.ne&&o.sonra){if(o.ayni)o.ne='varinca';else{o.ne='sonra';o.v=o.sonra}}
  if(!o.ne&&o.ayni&&!o.part&&!o.diger&&out.length&&HAREKET.includes(out.at(-1).act)&&!ANLIK.includes(o.act))o.ne='varinca';
  if(ANLIK.includes(o.act)&&o.ayni&&o.ne=='varinca'&&!o.sonra)delete o.ne;
  if(o.es){const L=o.es;delete o.es;const{adet,part,duz,idl,kon,ayni,...oz}=o,on={...oz,u:[L.type],...(L.id?{idl:[L.id]}:{})};if(['git','takip','koru','bekle','cekil','geridon','eslik'].includes(o.act)){if(o.act!='eslik'&&(o.yer||o.adim||!['git','takip','koru'].includes(o.act))){delete on.ol;out.push(on)}for(const k of['yer','adim','olc','rel'])delete o[k];Object.assign(o,{act:'eslik',yer:'',dost:L.type,...(L.id?{dostId:L.id}:{})})}else out.push(on)}
  bekleyen=null;onceki=o.u;for(const k of['dan','kadar','sonra','ol'])delete o[k];o.yer=[...new Set(o.yer.trim().split(' '))].join(' ');out.push(o)}
 {const a=out.filter(z=>!z.haber);if(a.length&&a.length<out.length)out.splice(0,out.length,...a);out.forEach(z=>delete z.haber)}
 return{emir:out,guven:karisik?0:top?taninan/top:0,son:onceki,eksik:bekleyen&&!out.length?bekleyen.u[0]:null}}

// coşkuyla edilen küfür emri bozmaz: "saldırın amına koyayım" -> "saldırın". Geriye söz kalmıyorsa dokunulmaz, asker alınır.
function argoSil(t){const y=t.replace(/(^|[\s,])(am[ıi]na\s+(koy\S*|koduğum\S*|kodumun\S*)|amk|aq|mk|lan|ulan|ula|anas[ıi]n[ıi]\s+s\S+|s[ıi]kt[ıi]r\S*|hass?iktir\S*)(?=[\s,.!?]|$)/gi,'$1').replace(/orospu\s*çocuk?ğ?\S*lar[ıi]na/gi,'düşmana').replace(/orospu\s*çocu\S*/gi,'').replace(/\s+/g,' ').replace(/^[\s,.!]+/,'').trim();return /[a-zçğıöşü]{2}/i.test(y)?y:t}
// ---------- borazancı Çağrı'ya adıyla seslenme: "Çağrı, boruyu çal". Ad sözden çıkarılır, kalanı emirdir.
// "teslim çağrısı yapın", "çağrı yapın" gibi sözlerdeki çağrı ad değildir.
function cagriBul(ham){const W=ham.trim().split(/\s+/),k=W.map(t=>nor(t).replace(/[^a-z0-9]/g,'')),yok={ad:false,t:ham};let i=/^(hey|haydi|hadi|bak)$/.test(k[0])?1:0;
 if(/^cagri(ya)?$/.test(k[i]||'')&&!/^(yap|et|edin|gonder|yolla|cikar)/.test(k[i+1]||''))W.splice(i,/ya$/.test(k[i])&&/^(soyle|emret)/.test(k[i+1]||'')?2:1);
 else if(k.length>1&&k.at(-1)=='cagri'&&!k.some(t=>/^(teslim|bir$)/.test(t)))W.pop();else return yok;
 let t=W.join(' ').replace(/^[\s,;.!?]+/,'');const n=nor(t).replace(/[.,;!?]/g,'').trim();
 if(/^((hey|hadi|haydi|bak) ?)?$/.test(n))return{ad:true,t:''};
 if(/^((hadi|haydi) )?(cal|ufle|ottur)\w*$/.test(n))t='boruları çal';else if(/^(sus|kes|yeter)\w*$/.test(n))t='marşı durdur';else if(/teslim .*(seslen|bagir|haykir|soyle)$/.test(n))t='düşmana teslim olun diye seslenin';
 return{ad:true,t}}
// ---------- hangi birlik? "1. okçu", "ikinci süvari birliği", "okçu 2", "Boz Kurtlar" sözde bulunur ve kesin işarete (qbs12okcu) çevrilir.
// rol: s emri alan, d yanında/önünde durulan, l birlikte gidilen
const SIRA={birinci:1,ilk:1,ikinci:2,ucuncu:3,dorduncu:4,besinci:5,altinci:6,yedinci:7,sekizinci:8,dokuzuncu:9,onuncu:10};
const siraNo=t=>{if(!t)return null;const o=t.match(/^(birinci|ilk|ikinci|ucuncu|dorduncu|besinci|altinci|yedinci|sekizinci|dokuzuncu|onuncu)$/);if(o)return{n:SIRA[t],kesin:1};const m=t.match(/^(\d{1,2})(\.|inci|nci|uncu|ncu)?$/);if(m)return{n:+m[1],kesin:!!m[2]};if(t=='bir')return{n:1};return SAYI[t]&&SAYI[t]<=10?{n:SAYI[t]}:null};
const TIP2=[['piyade',/^(piyade|yaya|mizrakci)/],['okcu',/^(okcu|okucu|oksu|tufekci|nisanci)/],['suvari',/^(suvari|atli|sipahi)/],['topcu',/^(topcu|batarya)/]],tipi=t=>(TIP2.find(x=>x[1].test(t||''))||[])[0];
const BIR=/^(birli[kg](?!te)|boluk|bolug|takim|grup|grub|alay|tabur|mufreze|ekip)/,TIPAD={piyade:'piyade',okcu:'okçu',suvari:'süvari',topcu:'topçu'};
const SIRAAD=['','Birinci','İkinci','Üçüncü','Dördüncü','Beşinci','Altıncı','Yedinci','Sekizinci','Dokuzuncu','Onuncu'];
function birlikBul(metin,bl,sonIds=[]){
 let W=nor(metin).replace(/(^| )mizrak\w* (duvar|indir|uzat|one|dik|cevir|ileri)/g,'$1kargi $2').replace(/([,;!?])/g,' $1 ').replace(/(\d)\.(?=\S)/g,'$1. ').replace(/([a-z])\./g,'$1 . ').trim().split(/\s+/).map(t=>/^[a-z]{4,}$/.test(t)&&!tipi(t)&&!SIRA[t]?duzelt(t):t);
 const cik=[],ozne=[],dostlar=[],haric=[],diri=u=>u.n>0&&!u.kac;let hata=null;
 // birlik adları
 const adlar=bl.filter(u=>u.badi&&u.n>0).map(u=>[u,nor(u.badi).split(' ').map((x,i,z)=>i==z.length-1?x.replace(/(lar|ler|lari|leri|i)$/,''):x)]);
 const cekim=(t,sonra)=>/(yla|yle|larla|lerle)$/.test(t)?'l':/^(ile)$/.test(sonra||'')?'L':/(ya|ye|ine|lara|lere)$/.test(t)&&!/^yaya$/.test(t)?'d':/(nun|nin|larin|lerin)$/.test(t)?'g':/(yu|yi|ini|lari|leri)$/.test(t)?'a':'s';
 const yaz=(us,t,k)=>{ // us: birlikler, t: eki taşıyan sözcük, k: sonraki sözcüğün yeri
  let c=cekim(t,W[k]);if(c=='L'){c='l';k++}const kal=[];for(let j=k;j<W.length&&!/^[.,;!?]$/.test(W[j])&&!(tipi(W[j])&&siraNo(W[j-1]));j++)kal.push(W[j]);const n=kal[0]||'';
  if(/^(haric|disinda|haricinde)/.test(n)){haric.push(...us.map(u=>u.id));return k+1}
  if(c=='g')c=/^(on|arka|ard|sag|sol|yan|pes|etraf|cevre|dib)/.test(n)?'d':'s';
  else if(c=='d'){if(/^(soyle|emret|haber|bildir|ilet)/.test(n)){c='s';k++}else if(kal.some(x=>/^(saldir|vur|hucum|ates|dal|yuklen|carp)/.test(x))){cik.push(W[k-1]);return k}}
  else if(c=='a'){if(kal.some(x=>/^(koru|destek|kolla|takip|izle)/.test(x)))c='d';else if(kal.some(x=>/^(vur|ez|dagit|bic|dov|oldur|bas)/.test(x))){cik.push(W[k-1]);return k}else c='s'}
  for(const u of c=='s'?us:us.slice(0,1)){cik.push(`qb${c}${u.id}${u.type}`);if(c=='s'&&!ozne.includes(u.id))ozne.push(u.id);if(c!='s')dostlar.push(u.id)}return k};
 // "boş kurtlar" -> Boz Kurtlar; adın son sözü tek başına da yeter: "Kartallar ileri"
 const son_=x=>x.replace(/(lar|ler)?(i|u|a|e|in|un|ini|unu|ina|una|im|um|imiz|umuz)?$/,''),adBenzer=(w,i)=>{if(/^qb/.test(w[i]||'')||!/^[a-z]{3,}$/.test(w[i]||''))return null;let en=null,bd=.2;for(const[u,p]of adlar){if(p.length>1&&/^[a-z]{3,}$/.test(w[i+1]||'')&&!tipi(w[i+1])){const x=(w[i]+son_(w[i+1])),y=p.join(''),L=Math.max(y.length,6),d=sesUzak(x,y,.3*L)/L;if(d<bd){bd=d;en={u,k:2}}}
  const s=p.at(-1);if(p.length>1&&s.length>4&&(w[i].startsWith(s+'l')||w[i]==s)&&adlar.filter(z=>z[1].at(-1)==s).length==1&&!tipi(w[i])&&!YER.some(z=>z[1].test(w[i]))&&!ACT.some(z=>z[1].test(w[i]))){en={u,k:1};break}}return en};
 for(let i=0;i<W.length;){const dus=/^dusman/.test(W[i-1]||'')||/^dusman/.test(W[i-2]||'')&&siraNo(W[i-1]);
  // ad
  const a=!dus&&adlar.find(([u,p])=>p.every((x,j)=>j==p.length-1?(W[i+j]||'').startsWith(x):W[i+j]==x)||p.length>1&&(W[i]||'').startsWith(p.join('')));
  const b=!a&&!dus&&adBenzer(W,i);if(b){let k=i+b.k,t=W[k-1];if(BIR.test(W[k]||''))t=W[k++];i=yaz([b.u],t,k);continue}
  if(a){let k=i+((W[i]||'').startsWith(a[1].join(''))?1:a[1].length),t=W[k-1];if(BIR.test(W[k]||''))t=W[k++];i=yaz([a[0]],t,k);continue}
  // "diğer okçu"
  if(!dus&&/^(diger|oteki|obur)$/.test(W[i])&&tipi(W[i+1])){const p=tipi(W[i+1]),us=bl.filter(u=>u.type==p&&diri(u)&&!sonIds.includes(u.id)&&!ozne.includes(u.id));if(us.length){let k=i+2,t=W[i+1];if(BIR.test(W[k]||''))t=W[k++];i=yaz(us,t,k);continue}}
  // "1. ve 2. okçu birliği"
  let j=i;const ns=[];while(siraNo(W[j])){ns.push(siraNo(W[j++]));if(/^(ve|ile|,)$/.test(W[j]||'')&&siraNo(W[j+1]))j++}
  if(ns.length&&/^(nolu|numarali|numara)$/.test(W[j]||''))j++;
  const arBir=ns.length&&BIR.test(W[j]||'')&&tipi(W[j+1])?1:0,p=ns.length&&!dus&&!/^her$/.test(W[i-1]||'')?tipi(W[j+arBir]):null;
  if(p){let k=j+arBir+1,t=W[k-1];if(BIR.test(W[k]||''))t=W[k++];const hep=bl.filter(u=>u.type==p),us=[],kes=ns.some(x=>x.kesin)||ns.length>1;let yok=null;for(const{n}of ns){const u=hep.find(u=>u.no==n);if(u&&diri(u))us.push(u);else yok=yok||{n,oldu:!!u&&(u.n<=0||u.kac),kac:u?.kac&&u.n>0,u}}
   if(us.length){i=yaz(us,t,k);continue}
   if(kes||yok.oldu&&ns[0].n<=hep.length){if(yok.kac){i=yaz([yok.u],t,k);continue}hata=yok.oldu?`${SIRAAD[yok.n]||yok.n+'.'} ${TIPAD[p]} birliği dağıldı komutanım.`:`${SIRAAD[yok.n]||yok.n+'.'} ${TIPAD[p]} birliğimiz yok komutanım.`;const v=hep.filter(diri).map(u=>u.no).sort((a,b)=>a-b);if(v.length)hata+=` Elimizde ${v.map(n=>n+'.').join(', ')} ${TIPAD[p]} var.`;cik.push('qbs0'+p);i=k;continue}
   for(;i<k;i++)cik.push(W[i]);continue}
  // "okçu 1", "süvari iki"
  const q=!dus&&tipi(W[i]);
  if(q){let k=i+1;const tek=/^(okcu|suvari|piyade|topcu|atli|tufekci)$/.test(W[i])&&!/^\d+\.?$/.test(W[i-1]||'');if(BIR.test(W[k]||''))k++;const s=siraNo(W[k]);if(s&&(tek||k>i+1)&&!/^(adim|metre|saniye|dakika|kisi|asker|kez|kere|tane|adet|derece|az|kac|an)$/.test(W[k+1]||'')&&!tipi(W[k+1])&&!(BIR.test(W[k+1]||'')&&tipi(W[k+2]))){const u=bl.find(u=>u.type==q&&u.no==s.n);if(u&&diri(u)){i=yaz([u],W[k-1],k+1);continue}}
   if(/^(haric|disinda|haricinde)/.test(W[k]||'')){haric.push(...bl.filter(u=>u.type==q).map(u=>u.id));i=k+1;continue}
   if((/(yla|yle|larla|lerle)$/.test(W[k-1])||W[k]=='ile')&&W.slice(k).some(x=>/^(hareket|birlikte|beraber|yan)/.test(x))){cik.push('qbl0'+q);i=W[k]=='ile'?k+1:k;continue}}
  cik.push(W[i++])}
 let t=cik.join(' ');if(haric.length&&!/(^| )(herkes|hepi|hepsi|diger|kalan|ordu|butun|tum)/.test(t))t='herkes '+t;return{t,ozne,dostlar,haric,hata}}
// çözülen emirdeki işaretleri gerçek birlik numaralarına bağlar
function birlikBagla(em,bb,bl){return em.flatMap(e=>{const{idl:il,duz,...o}=e,idl=il?.filter(i=>i>0);if(il&&!idl.length&&!duz?.length)return[];let c=[o];if(idl?.length){const ek=(duz||[]).filter(t=>!idl.some(i=>bl.find(u=>u.id==i)?.type==t));o.ids=idl;if(ek.length&&(o.adet||o.part))c=[{...o,adet:undefined,part:undefined,u:['hepsi']},{...o,ids:undefined,u:ek}];else{o.ids=[...idl,...bl.filter(u=>ek.includes(u.type)).map(u=>u.id)];o.u=['hepsi']}delete o.ayni;delete o.sira}
 if(bb.haric.length)c.forEach(x=>{x.ids=(x.ids||bl.filter(u=>!x.u?.length||x.u.includes('hepsi')||x.u.includes(u.type)).map(u=>u.id)).filter(i=>!bb.haric.includes(i))});return c})}
// ---------- bozuk duyulan sözü onarma: harf harf değil, sese göre benzetir ("optular" -> okçular, "su var" -> süvari)
const SESG=[['aeiou',.38],['pb',.25],['td',.25],['kg',.25],['cszj',.35],['mn',.3],['vf',.3],['rl',.4],['yg',.4],['mb',.5],['vb',.5],['sctkp',.5],['hgy',.5],['ln',.6]];
const SESM={};for(const[g,m]of SESG)for(const a of g)for(const b of g)if(a!=b)SESM[a+b]=Math.min(SESM[a+b]??9,m);for(const[k,m]of[['ou',.2],['iu',.25],['ae',.3],['ei',.25],['oa',.35]]){SESM[k]=m;SESM[k[1]+k[0]]=m}
const SESD=c=>'aeiou'.includes(c)?.5:c=='h'||c=='y'?.4:.75;
function sesUzak(a,b,sinir=9){const n=b.length;let p=[0];for(let j=1;j<=n;j++)p[j]=p[j-1]+SESD(b[j-1]);for(let i=1;i<=a.length;i++){const q=[p[0]+SESD(a[i-1])];let en=q[0];for(let j=1;j<=n;j++){const x=a[i-1],y=b[j-1];q[j]=Math.min(p[j-1]+(x==y?0:SESM[x+y]??1),p[j]+(x==a[i-2]?.15:SESD(x)),q[j-1]+(y==b[j-2]?.15:SESD(y)));if(q[j]<en)en=q[j]}if(en>sinir)return 9;p=q}return p[n]}
const onbellek=new Map();
function benzet(t,ust=.31){if(t.length<3)return null;const k=t+ust;if(onbellek.has(k))return onbellek.get(k);let en=null,b=9;for(const s of SOZLUK){if(Math.abs(s.length-t.length)>3)continue;const L=Math.max(s.length,4),d=sesUzak(t,s,ust*L)/L;if(d<b&&d<(s.length<5?ust*.72:ust)){b=d;en=s}}const r=en&&{s:en,d:b};onbellek.set(k,r);return r}
const SOZK=new Set(typeof SOZLUK=='undefined'?[]:SOZLUK);
// bütün cümleyi bilinen emirlerle karşılaştırır; en yakın olan açık ara önde değilse karar vermez
let CUM=null;function cumleBul(s){const a=s.replace(/(\d)\.?/g,(m,d)=>['','birinci','ikinci','ucuncu','dorduncu'][d]||m).replace(/[^a-z]/g,'');if(a.length<6||a.length>60)return null;CUM=CUM||CUMLE.map(c=>[c,c.replace(/ /g,'')]);let b=9,i=9,en=null;for(const[c,k]of CUM){const L=Math.max(k.length,9);if(Math.abs(k.length-a.length)>L*.3)continue;const d=sesUzak(a,k,Math.min(i,.3)*L)/L;if(d<b){i=b;b=d;en=c}else if(d<i)i=d}return en&&b<.25?{t:en,d:b,ara:i-b}:null}
function onar(metin){let s=' '+nor(metin).replace(/(\d)\.5\d?(ca|cu|su|c)?(?= )/g,'$1. okcu').replace(/[,;!?]|(?<!\d)\.|\.(?=\s*$)/g,' ').replace(/ (bi(n|r)?ci|birenci|verinci)(?= )/g,' birinci').replace(/ soguk kanat/g,' sol kanat').replace(/ sogudan/g,' soldan').replace(/ kapi(yi|dan|ya|da)(?= )/g,(m,e)=>' kopru'+{yi:'yu',dan:'den',ya:'ye',da:'de'}[e]).replace(/ kere cekil/g,' geri cekil').replace(/(\d)\.(?=\S)/g,'$1. ')+' ';
 const T=s.trim().split(/\s+/),n=T.length,iyi=t=>/^\d+\.?$/.test(t)||SOZK.has(t)||SIRA[t]||t.length<3&&bilinen(t)||bilinen(t)&&!/^(su|var|ya|bir|asaka|kap)/.test(t)&&(TIP.some(x=>x[1].test(t))||YER.some(x=>x[1].test(t))||ACT.some(x=>x[1].test(t))||GAZ.test(t)||SAYI[t]!=null||HEPSI.test(t));
 const D=[{c:0,d:0,o:[]}];for(let i=1;i<=n;i++)D[i]={c:1e9};
 const koy=(j,c,d,o)=>{if(c<D[j].c)D[j]={c,d,o}};
 for(let i=0;i<n;i++){const q=D[i];if(q.c>1e8)continue;const t=T[i];koy(i+1,q.c+(iyi(t)?0:bilinen(t)?.32:.8),q.d,[...q.o,t]);
  if(!iyi(t)&&!/\d/.test(t)){const b=benzet(t,.36);if(b)koy(i+1,q.c+.08+b.d*1.6,Math.max(q.d,b.d),[...q.o,b.s]);
   // bitişik yazılmış iki söz: "saagit" -> saga git
   if(t.length>5)for(let k=3;k<=t.length-3;k++){const a=benzet(t.slice(0,k),.26),c=benzet(t.slice(k),.26);if(a&&c)koy(i+1,q.c+.24+(a.d+c.d)*1.5,Math.max(q.d,a.d,c.d),[...q.o,a.s,c.s])}}
  // bölünmüş söz: "su var ya" -> süvari
  for(let m=2;m<=3&&i+m<=n;m++){const g=T.slice(i,i+m);if(g.some(x=>/\d/.test(x))||g.every(iyi))continue;const b=benzet(g.join(''),.33);if(b&&b.s.length>4)koy(i+m,q.c+.14*(m-1)+b.d*1.8,Math.max(q.d,b.d),[...q.o,b.s])}}
 const cu=cumleBul(s.trim()),r=D[n];if(cu&&(cu.d<.13||cu.d<.2&&r.c/Math.max(1,n)>.07||r.c/Math.max(1,n)>.2))return{t:cu.t,c:cu.d,d:cu.d,cumle:1,ayni:false};return{t:r.o.join(' '),c:r.c/Math.max(1,n),d:r.d,ayni:r.o.join(' ')==T.join(' ')}}
// ---------- kameraya söylenen söz: "kamera yaklaş", "2. okçuyu göster", "herkesi görelim", "kuş bakışı"
function kameraSoz(metin,bl,sonIds=[]){const s=' '+nor(metin).replace(/[.,;!?](?!\s*(okcu|suvari|piyade|topcu|birli))/g,' ').replace(/\s+/g,' ').trim()+' ',ks=s.trim().split(' ').length;if(ks>9)return null;
 const kam=/ (kamera|kemara|goruntu|ekran|zoom|zum)\w*/.test(s),bak=/ (goster|gosterir misin|gostersene|gorelim|goreyim|gorebilir miyim|gormek istiyorum|goruntule|izleyelim|izleyeyim|seyredelim|odaklan|yakinlas|yakinlastir|yakindan bak\w*|bakalim|bakayim|bakiver|bak|zumla|zoomla)(?= )/.test(s),yak=/ (yaklas|yakinlas|yaklastir|yakinlastir|yakina gel|yakina git|daha yakin\w*|yakindan)(?= )/.test(s),uz=/ (uzaklas|uzaklastir|uzaktan|geri acil|geri cik|uzaga)(?= )/.test(s),gen=/ (kus ?bakisi\w*|yukaridan|yukardan|havadan|genel (gorunum|bakis|gorunus|plan)\w*|tepeden bak\w*|butun (meydan|alan|savas)\w*|tum (meydan|alan)\w*|eski (goruntu|aci|kamera)\w*|normal (goruntu|aci|kamera)\w*)/.test(s);
 if(!kam&&!bak&&!yak&&!uz&&!gen)return null;
 const kisa=s.replace(/ (kamera\w*|biraz|daha|hadi|simdi|lutfen|bir|kamerayi|goruntuyu|ekrani|oraya|zoom|yap|et|bana|tekrar|yine|da|de|iyice|cok|az)(?= )/g,' ').replace(/\s+/g,' ').trim();
 if(!kam&&!bak&&!gen&&/ (dusman\w*|ustune|uzerine|tepeye|ormana|evlere|kopruye|nehre|saga|sola|sessizce|gizlice)(?= )/.test(s))return null; // askere söylenmiş
 const b=birlikBul(s,bl,sonIds);if(b.hata&&!b.ozne.length)return{tip:'yok',hata:b.hata};const q=[...b.t.matchAll(/qb[sdl](\d+)/g)].map(m=>+m[1]).filter(i=>i>0);
 if(/ (yuz(u|un|une|unu|ler\w*)|surat\w*)(?= )/.test(s)&&(kam||bak||yak)){const tp=TIP2.filter(x=>s.split(' ').some(k=>x[1].test(k))).map(x=>x[0]);return{tip:'yuz',ids:q.length?q:bl.filter(u=>tp.includes(u.type)&&u.n>0&&!u.kac).map(u=>u.id)}}
 if(!kam&&!bak&&!gen&&!q.length&&!bl.some(u=>0)&&!/^(savasa|savas alanina|carpismaya|dovuse|kavgaya|catismaya|cepheye|on saflara) (yaklas|yakinlas)$/.test(kisa)&&!/^(yaklas|yakinlas|yaklastir|yakinlastir|yakina gel|yakindan|yakin|daha yakin\w*|uzaklas|uzaklastir|uzaktan|geri acil|geri cik)$/.test(kisa)&&!/^(okcu|suvari|piyade|topcu|atli)\w*(ya|ye|ra|re|a|e) (yaklas|yakinlas)$/.test(kisa))return null;
 if(gen||/ (herkesi|hepsini|hepinizi|orduyu|orduya|tumunu|meydani|meydana|herkese|savas alanini)(?= )/.test(s)&&!yak)return{tip:'genel'};
 if(/ dusman\w* komutan\w*| komutanlarini/.test(s))return{tip:'dkom'};
 if(/ dusman| karsi taraf| onlari(?= )/.test(s)){const t=TIP2.find(x=>s.split(' ').some(k=>x[1].test(k)));return{tip:'dusman',tur:t?t[0]:/ fil/.test(s)?'fil':null}}
 if(q.length)return{tip:'birlik',ids:q};
 if(/ (savas\w*|carpis\w*|dovus\w*|catisma\w*|kavga\w*|cephe\w*|on saf\w*)(?= )/.test(s))return{tip:'savas'};
 const tp=TIP2.filter(x=>s.split(' ').some(k=>x[1].test(k))).map(x=>x[0]);if(tp.length)return{tip:'birlik',ids:bl.filter(u=>tp.includes(u.type)&&u.n>0&&!u.kac).map(u=>u.id)};
 if(/ (beni|bana|komutani|kendimi)(?= )/.test(s)&&(bak||kam))return{tip:'kom'};
 const y=s.match(/ (tepe|orman|agac|ev|kerpic|kopru|nehir|nehr|kaya)\w*/);if(y)return{tip:'yer',yer:{agac:'orman',kerpic:'ev',nehir:'kopru',nehr:'kopru'}[y[1]]||y[1],yan:/ sag/.test(s)?'sag':/ sol/.test(s)?'sol':''};
 if(uz)return{tip:'uzak'};if(yak||/zoom|zum/.test(s))return{tip:'yakin'};
 if(kam&&/ (don|dondur|cevir|dolas|etrafinda)\w*/.test(s))return{tip:'don',yon:/ sol/.test(s)?-1:1};
 if((kam||bak)&&/ (sag|sol)\w*/.test(s))return kam||/ (sag|sol)(a|i|u|imiza|umuza|imi|umu) (bakalim|bakayim|gorelim|goster|goreyim)/.test(s)?{tip:'kaydir',yon:/ sag/.test(s)?1:-1}:null;
 if(kam&&/ (geri|normal|ac|cik|duzelt|ortala)\w*/.test(s))return{tip:'genel'};
 return kam?{tip:'yakin'}:null}
