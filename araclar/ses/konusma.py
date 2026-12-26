# Askerlerin sesli cevaplarını üretir: ses/konus.bin (art arda mp3 parçaları) ve js/konusma-veri.js (yerleri).
# python3 konusma.py [yalnız deneme için adet]   Sesler: tts/fahrettin, tts/fettah (Piper, veri kümesi CC0)
import json,subprocess,sys,os,re,numpy as np,pyworld as pw,scipy.signal as sg
from concurrent.futures import ProcessPoolExecutor
KOK=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../..');TTS=os.environ.get('TTS',KOK+'/araclar/ses/tts');FS=22050
# ses: model, perde (Hz), gövde (1'den büyük: daha ince/genç), hız, vurgu
KIS={'Demir':('fahrettin',118,.95,1.08,1.25),'Elif':('fettah',222,1.17,1.10,1.15),'Boran':('fettah',158,1.01,1.20,1.45),'Kâzım Usta':('fahrettin',98,.89,.93,1.1),'Yaver Can':('fettah',138,1.03,1.12,1.2),'Çağrı':('fettah',186,1.09,1.16,1.4),'Gözcü':('fahrettin',140,1.0,1.14,1.3),'Pilot Sare':('fahrettin',212,1.18,1.12,1.15)}
KORO=[('fahrettin',138,.98,1.05,1.3,0,1.),('fahrettin',168,1.05,1.05,1.3,.015,.36),('fahrettin',116,.92,1.05,1.3,.022,.36),('fahrettin',190,1.09,1.05,1.3,.03,.25)] # öndeki ses belirgin, arkası bölük
M={}
from piper_tts import SynthesisConfig as AYAR
def model(ad):
    from piper_tts import PiperVoice
    if ad not in M:M[ad]=PiperVoice.load(f'{TTS}/{ad}/tr_TR-{ad}-medium.onnx')
    return M[ad]
def ses(t,m,hz,form,hiz,vur,fis):
    x=np.concatenate([c.audio_float_array for c in model(m).synthesize(t,AYAR(length_scale=1/hiz,noise_scale=.55,noise_w_scale=.7))]).astype(np.float64);f0,q=pw.harvest(x,FS,70,420);f0=pw.stonemask(x,f0,q,FS);S=pw.cheaptrick(x,f0,q,FS);A=pw.d4c(x,f0,q,FS)
    v=f0>0;md=np.median(f0[v]) if v.any() else 120;f=np.where(v,hz*np.exp(np.log(np.maximum(f0,1)/md)*vur),0.)
    b=np.arange(S.shape[1]);S=np.exp(np.array([np.interp(b/form,b,r) for r in np.log(S+1e-14)]));A=np.array([np.interp(b/form,b,r) for r in A])
    F=np.linspace(0,FS/2,S.shape[1])
    if fis:f=np.zeros_like(f);A[:]=1;S*=10**(np.interp(F,[0,500,1500,4000,11025],[-22,-10,0,3,0])/10)
    else:S*=10**(np.interp(F,[0,300,900,2000,4000,7000,11025],[-1,0,1.5,3.5,3,0,-2])/10) # meydanda seslenir gibi
    return pw.synthesize(f,np.ascontiguousarray(S),np.ascontiguousarray(A),FS)
def uret(r):
    ad,k,t,fis=r;t=t.replace('...',',').replace('…',',')
    if ad=='Askerler':
        P=[(ses(t,m,h,g,s,v,fis),of,kz) for m,h,g,s,v,of,kz in KORO];n=max(len(p) for p,_,_ in P)+1000;y=np.zeros(n)
        for p,of,kz in P:i=int(of*FS);p=p/(np.sqrt(np.mean(p**2))+1e-9);y[i:i+len(p)]+=p[:n-i]*kz
    else:y=ses(t,*KIS[ad],fis)
    y=sg.sosfilt(sg.butter(2,120,'hp',fs=FS,output='sos'),y);e=np.abs(y)>np.abs(y).max()*.02;i=np.flatnonzero(e);y=y[max(0,i[0]-300):i[-1]+1500]
    e=sg.sosfiltfilt(sg.butter(1,12,'lp',fs=FS,output='sos'),np.abs(y));y=y/np.maximum(e,e.max()*.25)**.35 # hafif sıkıştırma
    y=np.tanh(y/np.sqrt(np.mean(y[np.abs(y)>np.abs(y).max()*.05]**2))*.2*(.5 if fis else 1)*1.2)*.9;y[-600:]*=np.linspace(1,0,600);y[:80]*=np.linspace(0,1,80)
    mp=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(FS),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','40k','-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=y.astype('<f4').tobytes(),capture_output=True,check=True).stdout
    return ad,k,mp,len(y)/FS
if __name__=='__main__':
    R=json.loads(subprocess.run(['node',KOK+'/araclar/ses/replik.js'],capture_output=True,check=True,text=True).stdout);R=R[:int(sys.argv[1])] if len(sys.argv)>1 else R
    V={};b=bytearray();sn=0
    with ProcessPoolExecutor(2) as p:
        for i,(ad,k,mp,s) in enumerate(p.map(uret,R,chunksize=4)):
            V.setdefault(ad,{})[k]=[len(b),len(mp)];b+=mp;sn+=s
            if i%60==0:print(i,'/',len(R),flush=True)
    open(KOK+'/ses/konus.bin','wb').write(b);open(KOK+'/js/konusma-veri.js','w').write('// araclar/ses/konusma.py üretir, elle değiştirme: konuşan > söz > [başlangıç, uzunluk]\nconst KONUS='+json.dumps(V,ensure_ascii=False,separators=(',',':'))+';\n')
    print(len(R),'söz',round(sn),'saniye',len(b)//1024,'KB')
