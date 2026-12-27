# js/sozluk.js dosyasını yeniden üretir. Proje kökünden: python3 araclar/deneme/sozluk.py
import re,subprocess
P=open('test/emir.test.js').read().split('const B=`')[1].split('`')[0].split('\n');L=[l.split('|')[0] for l in P]
L+=[l.split('|')[0] for l in open('test/birlik.test.js').read().split('const B=`')[1].split('`')[0].split('\n')]
for f in('komut1','komut2','komut3','komut4'):L+=open(f'araclar/deneme/{f}.txt').read().split('\n')
v=open('js/veri.js').read();e=v.split('const EMIRLER=')[1].split('];\n')[0];L+=re.findall(r"'([^']+)'",e)
tr=str.maketrans('ıîİğşçöôüûâ','iiigscoouua');n=lambda s:re.sub(r'[^a-z ]',' ',s.lower().replace('i̇','i').translate(tr))
W=set()
for l in L:W|={w for w in n(l.replace("'",'')).split() if len(w)>2}
# yaygın çekimler
ty='okcu suvari piyade topcu'.split()
for t in ty:
    for s in ['','ler' if t in('suvari','piyade') else 'lar']:
        b=t+s;W.add(b)
    y='e' if t in('suvari','piyade') else 'a';u={'okcu':'u','topcu':'u','suvari':'i','piyade':'i'}[t];lr='ler' if y=='e' else 'lar'
    W|={t+'y'+y,t+'y'+u,t+'n'+u+'n',t+'yl'+y,t+lr+y,t+lr+('i' if y=='e' else 'i'),t+lr+'in',t+lr+'l'+y,t+'d'+('en' if y=='e' else 'an')}
fi='git gel dur saldir ilerle yaklas uzaklas cekil bekle don gec cik gir kos vur at kal dolan dagil toplan birles sikis kalk yat comel sus yuru hizlan yavasla savun koru tut kusat don'.split()
for f in fi:
    v=[c for c in f if c in'aeiou'][-1];i={'a':'i','i':'i','e':'i','o':'u','u':'u'}[v];y=f[-1] in'aeiou';f2={'git':'gid'}.get(f,f)
    W|={f,f2+('y' if y else '')+i+'n',f+'s'+i+'n',f+'s'+i+'nl'+('ar' if v in'aou' else 'er')}
W|=set('bomba bombasi bombalari humbara comlek firlat firlatin firlatsin birinci ikinci ucuncu dorduncu besinci birligi birligine birligiyle birligini hucum taarruz kamera kamerayi yaklas yakinlas uzaklas goster gorelim goreyim bakalim kusbakisi kus bakisi yukaridan tepeden herkesi dusmani savasi carpismayi genel daha biraz sonra once hemen simdi etsin edin ates atis komutani komutanlarini sagdan soldan sagdaki soldaki ortadan ortadaki arkadan arkasina arkalarina onune yanina uzerine ustlerine kanat kanattan merkez ormana ormanda ormandan agaclarin kayalarin kayalara evlere evlerin tepeye tepeyi tepede kopruyu koprude kopruden kopruye nehre nehrin nehri kenarinda burada burayi orada oraya kalkan mizrak kilic marsi davul hilal seklini'.split())
W-=set('icin gibi bir ile ben sen siz biz onu ona ama ise oyle boyle degil gecince'.split())
open('js/sozluk.js','w').write('// Emirlerde geçen sözcükler: bozuk duyulan söz bunlara benzetilir.\nconst SOZLUK="'+' '.join(sorted(W))+'".split(" ");\n');print(len(W))
# bütün cümle kitaplığı: çok bozuk duyulan söz tamamıyla bunlara benzetilir
C=set()
T=[('okcu','okcular'),('suvari','suvariler'),('piyade','piyadeler'),('topcu','topcular')];SI=['birinci','ikinci','ucuncu','dorduncu']
V='saga git|sola git|ileri|ileri git|geri cekil|geri gel|dur|bekle|saldir|hucum|kosarak saldir|ates et|ates|sagdan dolan|soldan dolan|sagdan saldir|soldan saldir|arkaya dolan|ormana gir|tepeye cik|yanima gel|yere yat|comel|sagdan dolan arkalarina gec'.split('|')
Vl='saga gitsin|sola gitsin|ileri|ilerlesin|geri cekilsin|geri gelsin|dursun|beklesin|saldirsin|hucum|kosarak saldirsin|ates etsin|ates|arkadan dolansin|sagdan dolansin|soldan dolansin|sagdan saldirsin|soldan saldirsin|one gecsin|arkaya gecsin|ormana girsin|tepeye ciksin|yanima gelsin|attan insin|atesli ok atsin|burada kalsin|ayaga kalksin|comelsin|evlerin arkasina gecsin|kopruyu tutsun|dusman yaklasinca ates etsin|dusman yaklasinca saldirsin'.split('|')
for t,c in T:
    for v in Vl:
        C.add(f'{c} {v}')
        for s in SI:C.add(f'{s} {t} {v}');C.add(f'{s} {t} birligi {v}')
    for s in SI:
        for v in V:C.add(f'{s} {t} {v}');C.add(f'{s} {t} birligi {v}')
C={x for x in C if not('attan' in x and 'suvari' not in x or 'ok atsin' in x and 'okcu' not in x)}
for l in open('araclar/deneme/komut4.txt').read().split('\n')+'herkes saldirsin|herkes dursun|herkes geri cekilsin|herkes ileri|butun ordu ileri|butun ordu hucum|butun ordu dursun|saga cekilin|sola cekilin|geri cekilin|sol kanat dursun|sol kanat saldirsin|sag kanat saldirsin|sag kanat ilerlesin|sol kanat geri cekilsin|soldan dolanin|sagdan dolanin|dusmana saldirin|ates serbest|siper alin|pusu kurun|toparlanin|devam edin'.split('|'):
    l=' '.join(n(l).split())
    if l:C.add(l)
# yalnız öneki/soneki ayrı tut: dosya küçük kalsın
open('js/sozluk.js','a').write('const CUMLE="'+'|'.join(sorted(C))+'".split("|");\n');print(len(C))
