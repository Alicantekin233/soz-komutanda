# tohum.txt içindeki kök sözleri çekerek, birlik ve yer adı takarak, dolgu sözü ve yanlış duyma ekleyerek çoğaltır.
# kullanım: python3 uret.py ADET > ham.txt      satır: etiket<TAB>söz
import random,re,sys,collections
R=random.Random(1453);N=int(sys.argv[1]) if len(sys.argv)>1 else 400000
SES='aıoueiöü'
def son(s):
    for c in reversed(s):
        if c in SES:return c
    return 'e'
def i4(s):return{'a':'ı','ı':'ı','o':'u','u':'u','e':'i','i':'i','ö':'ü','ü':'ü'}[son(s)]
def a2(s):return'a' if son(s) in'aıou' else'e'
BIT={'hücumet':'hücum et','devamet':'devam et','yoket':'yok et','israfet':'israf et','terket':'terk et','farkedil':'fark edil','pataklayıver':'patakla'}
DUZ={'çıksın','gülsün','düşmesin','gidin','çark et','konuşlan ','derlen toparlan'}
def yum(s):return s[:-1]+'d' if re.search(r'(^| )(et|git|güt|tat)$',s) else s
def cek(f,k,neg):
    f=BIT.get(f,f)
    if f in DUZ:return f
    if neg:
        m=f+'m'+a2(f)
        i=i4(m)
        return{'sg':m,'pl':m+'y'+i+'n','plz':m+'y'+i+'n'+i+'z','u':m+'s'+i+'n','ul':m+'s'+i+'nl'+a2(m)+'r','biz':m+'y'+a2(m)+'l'+i+'m','ver':m+'y'+i+'n','ist':m+'m'+a2(m)+'n'+i+'z'+i+' istiyorum','laz':m+'m'+a2(m)+'n'+i+'z lazım','cak':m+'y'+a2(m)+'c'+a2(m)+'ks'+i+'n'+i+'z','sana':m+'s'+a2(m)+'n'+i+'z'+a2(m),'yor':f+'m'+i4(f)+'yoruz','mak':f+'m'+a2(f)+'k yok','ir':m+'z m'+i+'s'+i+'n'+i+'z'}[k]
    u=f[-1] in SES;b=f if u else yum(f);i=i4(f);a=a2(f);y='y' if u else''
    if f in('ye','de') and k in('pl','plz','biz','cak'):b={'ye':'yi','de':'de'}[f]
    d=b[:-1]+i4(b[:-1] if len(b)>2 else b) if u else b+i
    return{'sg':f,'pl':b+y+i+'n','plz':b+y+i+'n'+i+'z','u':f+'s'+i+'n','ul':f+'s'+i+'nl'+a+'r','biz':b+y+a+'l'+{'a':'ı','e':'i'}[a]+'m','ver':b+y+i+'verin','ist':f+'m'+a+'n'+{'a':'ı','e':'i'}[a]+'z'+{'a':'ı','e':'i'}[a]+' istiyorum','laz':f+'m'+a+'n'+{'a':'ı','e':'i'}[a]+'z lazım','cak':b+y+a+'c'+a+'ks'+{'a':'ı','e':'i'}[a]+'n'+{'a':'ı','e':'i'}[a]+'z','sana':f+'s'+a+'n'+{'a':'ı','e':'i'}[a]+'z'+a,'yor':d+'yoruz','mak':f+'m'+a+'k lazım','ir':f+'s'+a+'k mi'}[k]
KIP=[('pl',34),('sg',22),('u',11),('ul',9),('biz',4),('plz',3),('ver',4),('ist',3),('laz',2),('cak',3),('sana',4),('yor',2),('mak',1),('ir',1)]
KK=[k for k,w in KIP for _ in range(w)]
def ek(w,h):# h: E dat, A acc, N gen
    u=w[-1] in SES;i=i4(w);a=a2(w);return w+{'E':('y' if u else'')+a,'A':('y' if u else'')+i,'N':('n' if u else'')+i+'n'}[h]
COGUL=['okçular','atlılar','süvariler','piyadeler','topçular','yayalar','tüfekçiler','mızrakçılar','nişancılar','sipahiler','mancınıklar']
TEKIL=['okçu','süvari','piyade','topçu','atlı','tüfekçi','birinci okçu','ikinci okçu','birinci süvari','ikinci piyade','üçüncü piyade','1. okçu','2. süvari','okçu birliği','süvari birliği','birinci piyade birliği','2. piyade birliği','topçu birliği']
AD=['Demir','Elif','Boran','Kâzım usta','Demir usta','topçu dayı','Boz Kurtlar','Kara Kartallar']
HEP=['herkes','hepiniz','hepsi','bütün ordu','bütün birlikler','ordu','askerler','bütün askerler','tüm birlikler','cümleten']
SES_=['çocuklar','arkadaşlar','beyler','aslanlarım','yiğitlerim','aslanlar','koçlarım','evlatlar','kardeşlerim','ağalar','millet','yavrularım','kahramanlar','gençler','baylar','asker']
ON=['hadi','haydi','hadi bakalım','haydi bakalım','şimdi','hemen','derhal','çabuk','lan','ulan','ya','yahu','bak','bakın','tamam','peki','evet','işte','size diyorum','duydunuz mu','emrediyorum','emrim şu','dinleyin','beni dinleyin','lütfen','bir zahmet','hele','artık','önce','eee','şey','ee','hey','hop','siz','sizler','hepsi tamam','yeter artık','gün bugün','koş koş','oğlum','kızım','abi','be','e hadi','ne olursa olsun','dikkat','aman','sakın ha']
ARD=['hadi','haydi','artık','bakalım','lan','ulan','be','ya','yahu','şimdi','hemen','derhal','çabuk','lütfen','dedim','dedim size','emrediyorum','aslanlarım','çocuklar','arkadaşlar','beyler','yiğitler','işte','tamam mı','oldu mu','duydunuz mu','anlaşıldı mı','bir an önce','vakit yok','vakit kaybetmeyin','oyalanmadan','gözünüzü seveyim','allah aşkına','emrimdir','abi','kardeşim','hadi bakalım','iyice','biraz','hep beraber','tekrar','yine']
ORTA=['biraz','hemen','şimdi','iyice','bir','şöyle','hep beraber','artık','bir güzel','hızlıca','çabucak','güzelce','hafif','azıcık','adamakıllı','bir an önce']
DUS=['düşman','düşmanlar','onlar','şunlar','bunlar','herifler','şu herifler','itler','şu itler','alçaklar','mavililer','şu mavililer','keferelerin hepsi','haydutlar','şerefsizler','düşman askerleri','düşman atlıları','düşman okçuları','düşman piyadesi','şu atlılar','şu okçular','karşıdakiler','öndekiler','gelenler','düşman topçusu','bu adamlar','zalimler','hainler','namussuzlar','it sürüsü']
def dus(h):
    w=R.choice(DUS)
    if w=='keferelerin hepsi':w='kâfirler'
    if w.endswith(('askerleri','atlıları','okçuları','piyadesi','topçusu','sürüsü')):return w+{'E':'n'+a2(w),'A':'n'+i4(w),'N':'n'+i4(w)+'n'}[h]
    return ek(w,h)
EX={'E':['üstlerine','üzerlerine','onlara','şunlara','düşmana'],'A':['onları','şunları','bunları','hepsini','düşmanı','alayını','topunu'],'N':['onların','şunların','bunların','düşmanın','heriflerin']}
YON=[('sağ',),('sol',)]
def yon(h):
    s=R.choice(['sağ','sol']);k=R.random()
    if h=='E' and R.random()<.12:return R.choice(['ortaya','merkeze','orta tarafa'])
    if h=='D' and R.random()<.08:return R.choice(['ortadan','merkezden'])
    if h=='A' and R.random()<.1:return R.choice(['ortayı','merkezi'])
    a='a' if s=='sağ' else'a'
    if k<.5:return{'E':s+'a','D':s+'dan','A':s+(('ı') if s=='sağ' else 'u')}[h]
    if k<.75:return s+{'E':' tarafa','D':' taraftan','A':' tarafı'}[h]
    if k<.9:return s+{'E':' kanada','D':' kanattan','A':' kanadı'}[h]
    return s+{'E':' yana','D':' yandan','A':' yanı'}[h]
YER=['tepe','orman','köprü','ev','evler','köy','kayalar','kayalıklar','kaya','çalılar','çalılık','geçit','yamaç','sırt','ağaçlar','ağaçlık','koru','tarla','dere','nehir','kerpiç evler','binalar','kulübeler','ekinler','buğday tarlası','yıkıntı','bayır']
def yum2(w):
    if w=='nehir':return'nehr'
    for x,y in(('çalılık','çalılığ'),('ağaçlık','ağaçlığ'),('geçit','geçid'),('yamaç','yamac')):
        if w==x:return y
    return w
def yer(h):
    w=R.choice(YER)
    if w=='buğday tarlası':return w+{'E':'na','A':'nı','L':'nda','N':'nın'}[h]
    if h=='L':
        t='t' if w[-1] in'fstkçşhp' else'd';return w+t+a2(w)
    return ek(yum2(w),h)
def bir(h=None):
    w=R.choice(COGUL if R.random()<.7 else TEKIL[:6])
    if h:return ek(w,h)
    k=R.random();return w if k<.5 else R.choice(TEKIL) if k<.75 else R.choice(AD) if k<.85 else R.choice(HEP)
def doldur(t):
    def f(m):
        k=m.group(1)
        if k[0]=='D':h={'':'A','E':'E','N':'N'}[k[1:]];return dus(h) if R.random()<.55 else R.choice(EX[h])
        if k[0]=='Y':return yon({'':'E','D':'D','N':'A'}[k[1:]])
        if k[0]=='P':return yer({'':'E','L':'L','I':'A','N':'N'}[k[1:]])
        if k[0]=='B':return bir({'':'A','E':'E','N':'N'}[k[1:]])
    return re.sub(r'\[(\w+)\]',f,t)
BENZ=['aeı','ei','ıi','oö','uü','ou','pb','td','kg','cç','sşz','mn','vf','rl','yg']
def boz(t):
    w=t.split(' ');j=R.randrange(len(w));x=w[j]
    if len(x)<4:return t
    k=R.random();i=R.randrange(1,len(x))
    if k<.55:
        g=[b for b in BENZ if x[i] in b]
        if g:c=R.choice([q for q in R.choice(g) if q!=x[i]]);x=x[:i]+c+x[i+1:]
    elif k<.75:x=x[:i]+x[i+1:]
    elif k<.85:x=x[:i]+x[i]+x[i:]
    elif j+1<len(w):w[j]=x+w.pop(j+1);return' '.join(w)
    w[j]=x;return' '.join(w)
def halk(t):
    for a,b in(('yorlar','yolar'),('yorsunuz','yosunuz'),('bir ','bi '),('şuraya','şurya'),('oraya','orya'),('buraya','burya'),('değil','diil'),('koş','goş'),('gelin','gelin hele'),('yapın','yapın gari'),('hepsini','hepisini'),('üzerlerine','üstlerine')):
        if a in t and R.random()<.4:t=t.replace(a,b)
    return t
# günlük konuşma: emir olmayan söz de tanınsın diye rastgele kurulur
GO=['annem','babam','kardeşim','komşu','öğretmen','patron','müdür','kedi','köpek','çocuk','arkadaşım','ayşe','mehmet','doktor','şoför','dedem','teyzem','biz','ben','sen','o adam','kimse']
GN=['çayı','kahveyi','ekmeği','telefonu','bilgisayarı','arabayı','kitabı','ödevi','faturayı','yemeği','bardağı','anahtarı','cüzdanı','filmi','diziyi','maçı','şarkıyı','kapıyı','pencereyi','çantayı','bileti','mesajı','fotoğrafı','masayı','okula','işe','eve erkenden','markete','pazara','sinemaya','tatile','istanbula','hastaneye','derse','toplantıya','okulda','işte bugün','evde','dün akşam','yarın sabah','geçen hafta','bu sene','saat beşte']
GF=['aldı','almış','almadım','sevmiyorum','çok seviyor','izledik','izlemedim','unuttum','unutmuş','bitirdi','kırdı','kırılmış','kaybettim','buldum','bekliyormuş','gelmiş','gitti dün','gidecekmiş','aradı','aramadı','yıkadı','pişirdi','sattı','satın aldık','bozulmuş','tamir ettirdim','açıkmış','kapalıymış','pahalıymış','güzel olmuş','bitmiş','başlamış','istemiyor','bilmiyorum ki','okudun mu','gördün mü','duydun mu','var mı','yok mu','kaç para','ne zaman','nerede acaba','iyiydi','kötüydü','olur mu öyle','sanırım','galiba']
def gunluk():
    k=[R.choice(GO)] if R.random()<.6 else[]
    k+=R.sample(GN,R.choice([1,1,2]));k.append(R.choice(GF));return' '.join(k)
def soz(t,et):
    kisi=R.choice(KK);var='{' in t
    def f(m):
        x=m.group(1);n=x[0]=='-';return cek(x[1:] if n else x,kisi,n)
    s=re.sub(r'\{([^}]+)\}(?!acak)',f,doldur(t));s=s.replace('{','').replace('}','')
    if et in('soru','yok','ovgu','kotu'):
        if R.random()<.35:s=R.choice(ON[:30]+SES_)+' '+s
        if R.random()<.2:s=s+' '+R.choice(ARD)
        if et!='yok' and R.random()<.15:s=halk(s)
        if R.random()<.12:s=boz(s)
        return s
    k=R.random()
    if k<.42:s=(bir() if R.random()<.8 else R.choice(SES_))+' '+s
    if R.random()<.30:s=R.choice(ON+SES_)+' '+s
    if R.random()<.26:s=s+' '+R.choice(ARD)
    elif R.random()<.10:s=s+' '+bir()
    if R.random()<.14:
        w=s.split(' ');w.insert(R.randrange(1,len(w)+1),R.choice(ORTA));s=' '.join(w)
    if R.random()<.10:# devrik
        w=s.split(' ')
        if 2<=len(w)<=4:w=w[-1:]+w[:-1];s=' '.join(w)
    if R.random()<.18:s=halk(s)
    if R.random()<.20:s=boz(s)
    return s
T={}
for l in open('tohum.txt',encoding='utf8'):
    l=l.strip()
    if not l or l[0]=='#':continue
    e,p=l.split(':',1);T.setdefault(e,[]).extend(x.strip() for x in p.split(';') if x.strip())
E=sorted(T);agr=[max(18,len(T[e]))**.62 for e in E];gor=set();nn=0
while nn<N:
    e=R.choices(E,agr)[0];s=gunluk() if e=='yok' and R.random()<.7 else soz(R.choice(T[e]),e);s=re.sub(r'\s+',' ',s).strip()
    a=e+'\t'+s
    if a in gor and R.random()<.7:continue
    gor.add(a);nn+=1;print(a)
print(len(E),'etiket',sum(map(len,T.values())),'kök',len(gor),'ayrı söz',file=sys.stderr)
