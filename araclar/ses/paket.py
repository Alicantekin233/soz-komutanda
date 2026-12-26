import subprocess,numpy as np,soundfile as sf,scipy.signal as sg,json,pickle,os
P=os.environ['OYUN_0AD']+'/binaries/data/mods/public/audio/';FS=44100;KOK=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'));D=KOK+'/ses/';os.makedirs(D,exist_ok=True)
def oku(f,mono=True):
    x,s=sf.read(f);x=x if x.ndim>1 else x[:,None]
    if s!=FS:x=sg.resample_poly(x,FS,s,axis=0)
    return x.mean(1) if mono else x
def kirp(x,mx=2.5,bas=.004):
    e=np.abs(x);k=np.where(e>e.max()*.02)[0];a=max(0,k[0]-int(bas*FS));b=min(len(x),k[-1]+int(.05*FS),a+int(mx*FS));y=x[a:b].copy();n=min(len(y)//4,int(.03*FS));y[-n:]*=np.linspace(1,0,n);return y
def denk(x,hedef=.16,tepe=.92):
    e=np.sqrt(np.convolve(x**2,np.ones(2205)/2205,'same').max());y=x*hedef/(e+1e-9);m=np.abs(y).max();return y*min(1,tepe/m)
W='attack/weapon/';I='attack/impact/'
G={'celik':[W+'swordhit_'+k for k in'10 11 12 12b 14 14a 15b 16 16b 17 17a 18a 13b 16a'.split()],'kalkan':[I+'shield_metal_%02d'%k for k in(1,3,5,6,8,10,11,12)],'tahta':[I+'shield_wood_%02d'%k for k in(1,3,5,7,9,11)],'savur':[W+'sword_attack_%02d'%k for k in(1,2,8,9,12,15)],'mizrak':[W+'spear_attack_%02d'%k for k in(1,4,7,10,13)],'et':[I+k for k in('fleshstab_01','fleshstab_02','fleshimp_10','fleshimp_11')],'yay':[W+'bow_attack_%02d'%k for k in(1,3,5,7,9,11)],'okuc':[W+'arrowfly_%02d'%k for k in(1,3,5,7,9)],'oksap':[I+k for k in('arrow_wood_03','arrow_wood_09','arrow_metal_04','arrow_metal_09')],'tufek':[W+'Musket_%d'%k for k in(1,2,3)],'yara':['actor/human/death/male_death_%02d'%k for k in(2,6,11,15,20,25,31,36,42,48,53,60)],'at':['actor/fauna/animal/horse_attack%d'%k for k in(1,2,3)]+['actor/fauna/animal/horse_death1'],'nal':['actor/mounted/movement/mstep11%d'%k for k in(0,1,3,4)],'fil':['actor/fauna/animal/elephant_attack%d'%k for k in(1,2,3)],'yikim':['attack/destruction/building_collapse_large_02'],'patlama':['attack/destruction/explode_debris_20'],'gulle':['attack/impact/siegeprojectilehit_0%d'%k for k in(1,2,3,4)],'atolu':['actor/mounted/death/death_horse_10','actor/mounted/death/death_horse_11'],'savur2':[W+'sword_attack_%02d'%k for k in(4,6,11,14)],'celik2':[W+'swordhit_'+k for k in('13a','14b','15a','16a','19a','11a')],'boru':['interface/alarm/alarmattackplayer_1'],'zafer':['interface/alarm/alarmvictory_1'],'bozgun':['interface/alarm/alarmalert2']}
B={};par=[];t=0
def ek(ad,x):
    global t
    par.append(np.zeros(int(.09*FS)));t+=.09;B.setdefault(ad,[]).append([round(t,3),round(len(x)/FS,3)]);par.append(x);t+=len(x)/FS
for g,l in G.items():
    for f in l:
        if not os.path.exists(P+f+'.ogg'):print('YOK',f);continue
        ek(g,denk(kirp(oku(P+f+'.ogg'),{'yikim':3.2,'patlama':4.2,'gulle':2.4,'boru':3.6,'zafer':3,'bozgun':4,'fil':3}.get(g,1.9)),{'celik':.12,'celik2':.13,'patlama':.2,'gulle':.18,'savur':.10,'okuc':.09,'yara':.15}.get(g,.16)))
import glob
for f in sorted(glob.glob('ham/T_*.wav')):ek('er',denk(kirp(oku(f),1.6),.15))
for f in sorted(glob.glob('ham/HT_*.wav')):ek('hucumt',denk(kirp(oku(f),3.),.15))
def yaz(ad,x,kb,ch):
    sf.write('gecici.wav',x,FS);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','gecici.wav','-ac',str(ch),'-codec:a','libmp3lame','-b:a',f'{kb}k',D+ad],check=True);print(ad,round(len(x)/FS,1),os.path.getsize(D+ad)//1024)
par.append(np.zeros(4000));yaz('efekt.mp3',np.concatenate(par),80,1)
N={};par=[];t=0
for ad,l in(('hucum',['H_0','H_1','H_2','H_3','H_4']),('nara',['K_nara0','K_nara1'])):
    for f in l:
        x=oku(f'ham/{f}.wav',False);x*=.9/np.abs(x).max();par.append(np.zeros((int(.09*FS),2)));t+=.09;N.setdefault(ad,[]).append([round(t,3),round(len(x)/FS,3)]);par.append(x);t+=len(x)/FS
yaz('nida.mp3',np.concatenate(par),112,2)
O={};par=[];t=0
def dongu(x,s0,s,c=1.2):
    a=int(s0*FS);n=int(s*FS);k=int(c*FS);y=x[a:a+n+k].copy();y[:k]=y[:k]*np.sqrt(np.linspace(0,1,k))+y[n:n+k]*np.sqrt(np.linspace(1,0,k));return y[:n]
for ad,f,s0,s in(('kus','ambient/dayscape/day_temperate_12',1,20),('ruzgar','ambient/weather/wind_11',20,16),('yagmur','ambient/weather/rain_11',30,14),('dere','ambient/water/river_med_21',1,9)):
    x=oku(P+f+'.ogg');
    if len(x)/FS<s0+s+1.3:s=len(x)/FS-s0-1.35
    x=dongu(x,s0,s);x=x/np.sqrt(np.mean(x**2))*.07;x=np.clip(x,-.9,.9);par.append(np.zeros(int(.12*FS)));t+=.12;O[ad]=[round(t+.06,3),round(len(x)/FS-.12,3)];par.append(x);t+=len(x)/FS;print(ad,s)
for ad,f,hz,KS,s in(('adim','Footstep_Grass_Walking',1.,26,6),('kosu','Footstep_Grass_Running',1.,30,6)):
    x=oku(f'ham/adim/{f}.ogg');rr=np.random.default_rng(3);L=int((s+1.3)*FS);y=np.zeros(L)
    for i in range(KS):
        h=rr.uniform(.88,1.14);z=sg.resample(x,int(len(x)/h));z=np.tile(z,int(np.ceil(L/len(z)))+1);k=rr.integers(0,len(x));g=rr.uniform(.4,1);b=sg.butter(2,rr.uniform(1800,6000),'low',fs=FS,output='sos');y+=sg.sosfilt(b,z[k:k+L])*g
    x=dongu(y,0,s);x=x/np.sqrt(np.mean(x**2))*.08;x=np.clip(x,-.9,.9);par.append(np.zeros(int(.12*FS)));t+=.12;O[ad]=[round(t+.06,3),round(len(x)/FS-.12,3)];par.append(x);t+=len(x)/FS;print(ad)
yaz('ortam.mp3',np.concatenate(par),64,1)
x=oku(P+'music/Taiko_1.ogg');print('taiko',len(x)/FS);e=np.sqrt(np.convolve(x**2,np.ones(FS)/FS,'same'))[::FS];print(np.round(20*np.log10(e+1e-5)).astype(int))
k=np.where(np.abs(x)>.03)[0][0];x=x[k:k+int(76*FS)];x*=.85/np.abs(x).max();x[-FS*2:]*=np.linspace(1,0,FS*2);yaz('davul.mp3',x,72,1)
json.dump({'efekt':B,'nida':N,'ortam':O},open('dizin.json','w'),separators=(',',':'))
# oyunun ses dizinini de yenile
import re
m=KOK+'/js/muzik.js';z=open(m,encoding='utf8').read();DZ=open('dizin.json').read();open(m,'w',encoding='utf8').write(re.sub(r'const DZ=\{.*?\};const YOL',lambda _:'const DZ='+DZ+';const YOL',z,flags=re.S))
if os.path.exists('gecici.wav'):os.remove('gecici.wav')
