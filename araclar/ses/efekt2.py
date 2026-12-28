# İkinci efekt paketi: ses/efekt2.mp3 ve js/efekt2-veri.js. Kaynak 0 A.D. ses kayıtları (CC BY-SA 3.0).
import os,subprocess,json,glob,numpy as np,soundfile as sf,scipy.signal as sg
P=os.environ['OYUN_0AD']+'/binaries/data/mods/public/audio/';FS=44100;K=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../..')
KULLANILAN={'male_death_%02d'%k for k in(2,6,11,15,20,25,31,36,42,48,53,60)} # efekt.mp3 içinde olanlar
def oku(f):
    x,s=sf.read(f);x=x.mean(1) if x.ndim>1 else x
    return sg.resample_poly(x,FS,s) if s!=FS else x
def kirp(x,mx):
    e=np.abs(x);k=np.flatnonzero(e>e.max()*.025);a=max(0,k[0]-150);y=x[a:min(k[-1]+3000,a+int(mx*FS))].copy();n=min(len(y)//4,int(.05*FS));y[-n:]*=np.linspace(1,0,n);return y
def denk(x,h,tepe=.92):
    e=np.sqrt(np.convolve(x**2,np.ones(2205)/2205,'same').max());y=x*h/(e+1e-9);return y*min(1,tepe/np.abs(y).max())
G=[('aci','actor/human/death/male_death_*',2.2,.16,40),('aci','actor/human/death/death_*',2.2,.16,9),('acik','actor/human/death/female_death_*',2.,.15,8),('toprak','attack/impact/arrow_dirt_*',.6,.13,9),('okkalkan','attack/impact/arrow_wood_*',.5,.14,8),('mancinik','attack/siege/onager_shooting*',2.6,.17,2),('mancinik','attack/siege/ballist*attack*',2.4,.17,3),('ates','attack/fire/*',2.2,.1,6),('at2','actor/fauna/animal/horse_[is]*',1.8,.14,6),('atolu2','actor/fauna/death/death_horse*',2.,.15,3),('mizrak2','attack/weapon/pike_attack_*',.8,.12,8),('tahta2','attack/impact/shield_wood_*',.5,.16,9),('cirit','attack/weapon/jav_attack_*',.9,.12,5)]
B={};par=[];t=0
for ad,yol,mx,h,cok in G:
    n=0
    for f in sorted(glob.glob(P+yol+'.ogg')):
        if n>=cok or os.path.basename(f)[:-4] in KULLANILAN:continue
        x=kirp(oku(f),mx)
        if len(x)<.07*FS:continue
        y=denk(x,h);par.append(np.zeros(int(.09*FS)));t+=.09;B.setdefault(ad,[]).append([round(t,3),round(len(y)/FS,3)]);par.append(y);t+=len(y)/FS;n+=1
par.append(np.zeros(4000));sf.write('/tmp/_e2.wav',np.concatenate(par),FS)
subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/_e2.wav','-ac','1','-codec:a','libmp3lame','-b:a','72k',K+'/ses/efekt2.mp3'],check=True)
open(K+'/js/efekt2-veri.js','w').write('// araclar/ses/efekt2.py üretir, elle değiştirme\nconst EFEKT2='+json.dumps(B,separators=(',',':'))+';\n')
print({k:(len(v),round(sum(s for _,s in v),1)) for k,v in B.items()},round(t),'sn',os.path.getsize(K+'/ses/efekt2.mp3')//1024,'KB')
