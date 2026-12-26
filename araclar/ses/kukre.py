import os
# gerçek insan haykırışlarından kalabalık kükremesi
import kalabalik as K,numpy as np,soundfile as sf,scipy.signal as sg
R=K.R;FS=K.FS;P=os.environ['OYUN_0AD']+'/binaries/data/mods/public/audio/actor/human/death/male_death_%02d.ogg';U=[]
for n in(10,13,14,15,16,20,26,34,39,42,45,46,48,53,54,57):
    x,s=sf.read(P%n);x=x if x.ndim==1 else x.mean(1);x=sg.resample_poly(x,FS,s);x/=np.abs(x).max();f0,sp,ap,e=K.coz(x);v=(f0>200)&(e>e.max()*.18);b=None;i=0
    while i<len(v):
        if v[i]:
            j=i
            while j<len(v) and v[j]:j+=1
            if b is None or j-i>b[1]-b[0]:b=(i,j)
            i=j
        else:i+=1
    if b and b[1]-b[0]>30:a,c=max(0,b[0]-6),b[1]+3;U.append((f0[a:c],sp[a:c],ap[a:c],e[a:c]));print(n,(c-a)*5,'ms',int(np.median(f0[b[0]:b[1]])))
def ses(sure,taban):
    u=U[R.integers(len(U))];return K.bagir(u,sure,[(0,.72),(.14,1.02),(.55,1.1),(.8,1.02),(1,.74)],taban,R.uniform(.88,1.06),.28,bol=(.22,.12),titr=R.uniform(.03,.06))
def yap(ad,N,dalga,son):
    def f(i):
        t,ka=dalga[i%len(dalga)];return ses(R.uniform(*ka),R.uniform(215,345)),t+abs(R.normal(0,.16))
    K.bitir(K.kala(f,N,son,.03,6),f'ham/{ad}.wav')
yap('K_huc0',90,[(.0,(1.3,2.2)),(.25,(1.6,2.6)),(1.5,(1.3,2.2)),(2.7,(1.2,1.9))],5.4)
yap('K_huc1',90,[(.0,(1.6,2.6)),(1.2,(1.3,2.3)),(2.3,(1.4,2.2))],5.2)
yap('K_nara0',60,[(0,(1.3,2.3))],3.2);yap('K_nara1',60,[(0,(1.,1.8)),(.5,(1.2,2.))],3.3)
