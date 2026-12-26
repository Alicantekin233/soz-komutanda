# Askerlerin sesli cevapları: araclar/ses/gercek/ içindeki uzun kayıtları sözlere böler, ses/konus.bin ve js/konusma-veri.js yazar.
# Her <ad>.mp3 yanında <ad>.json: {"ses":"Demir","sozler":[["söz",başlangıç,bitiş],...]} (saniye). Kayıtlar ElevenLabs ile üretildi.
import json,glob,hashlib,os,re,subprocess,numpy as np
K=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../..');D=K+'/araclar/ses/gercek/';FS=44100
anahtar=lambda t:re.sub(r'\s+',' ',re.sub(r'[^a-zçğıöşüâîû0-9 ]','',t.replace('I','ı').replace('İ','i').lower())).strip()
V={};b=bytearray();sn=0
for f in sorted(glob.glob(D+'*.json')):
    j=json.load(open(f));x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f[:-4]+'mp3','-ar',str(FS),'-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').astype(float)
    S=j['sozler'];h=int(.01*FS);E=np.array([np.sqrt(np.mean(x[i:i+h]**2)) for i in range(0,len(x)-h,h)]);es=E.max()*.025
    # sözler arasındaki en sessiz ana göre kes, sonra baştaki ve sondaki sessizliği at
    ara=lambda a,c:(int(a*100)+int(np.argmin(E[int(a*100):max(int(a*100)+1,int(c*100))])))
    for i,(t,a,c) in enumerate(S):
        i0=ara(max(0,S[i-1][2]-.12),a+.1) if i else 0;i1=ara(c-.12,S[i+1][1]+.1) if i+1<len(S) else len(E)
        on=np.flatnonzero(E[i0:i1]>es);i0,i1=max(i0,i0+on[0]-2),min(i1,i0+on[-1]+8)
        y=x[i0*h:i1*h].copy();y*=.16/np.sqrt(np.mean(y[np.abs(y)>np.abs(y).max()*.05]**2));y=np.tanh(y*1.1)/1.1;n=int(.012*FS);y[:n//3]*=np.linspace(0,1,n//3);y[-3*n:]*=np.linspace(1,0,3*n)
        m=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(FS),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','72k','-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=y.astype('<f4').tobytes(),capture_output=True,check=True).stdout
        for ad in j['ses'] if isinstance(j['ses'],list) else [j['ses']]:V.setdefault(ad,{})[anahtar(t)]=[len(b),len(m)]
        b+=m;sn+=len(y)/FS
open(K+'/ses/konus.bin','wb').write(b);open(K+'/js/konusma-veri.js','w').write('// araclar/ses/konusma.py üretir, elle değiştirme: konuşan > söz > [başlangıç, uzunluk]\nconst KONUS='+json.dumps(V,ensure_ascii=False,separators=(',',':'))+',KONUS_S="'+hashlib.sha1(b).hexdigest()[:8]+'"; // dosyanın özeti: değişince telefonlar yenisini indirir\n')
print({a:len(z) for a,z in V.items()},round(sn),'sn',len(b)//1024,'KB')
