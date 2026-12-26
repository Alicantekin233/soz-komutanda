import numpy as np,pyworld as pw,soundfile as sf,scipy.signal as sg
from tts import yuk,soyle
FS=22050;R=np.random.default_rng(7)
M={v:yuk(v) for v in('fahrettin','fettah')}
def coz(x):
    x=np.concatenate([np.zeros(800),x.astype(np.float64),np.zeros(800)]);f0,t=pw.harvest(x,FS,f0_floor=60,f0_ceil=400);sp=pw.cheaptrick(x,f0,t,FS);ap=pw.d4c(x,f0,t,FS);e=np.sqrt(np.array([np.mean(x[max(0,int(k*FS)-160):int(k*FS)+160]**2) for k in t]));return f0,sp,ap,e
def birim(ph,v,L,n=.75):
    "tek bir haykırış: sesli kısmın çevresini kes"
    f0,sp,ap,e=coz(soyle(M[v],ph,L,n));k=np.where(e>e.max()*.06)[0];a,b=max(0,k[0]-2),k[-1]+4;return f0[a:b],sp[a:b],ap[a:b],e[a:b]
def bagir(u,sure,kon,taban,form=1.1,guc=1.,bol=None,titr=.025,tutma=0.):
    """u: çözümlenmiş birim; sure sn; kon: ses yüksekliği eğrisi [(0..1,çarpan)]"""
    f0,sp,ap,e=u;n=len(f0);N=int(sure/.005);q=np.linspace(0,1,N)
    # son ünlüyü uzat: zamanın ilk kısmı normal, kalanı ünlünün ortasında
    if bol:g,h=bol;s=np.where(q<h,q/h*g,g+(q-h)/(1-h)*(1-g))
    else:s=q
    i=np.clip(s*(n-1),0,n-1);a=i.astype(int);b=np.minimum(a+1,n-1);w=(i-a)[:,None];S=np.exp((1-w)*np.log(sp[a]+1e-12)+w*np.log(sp[b]+1e-12));A=(1-w)*ap[a]+w*ap[b];v=f0[a]>0
    F=np.fft.rfftfreq((S.shape[1]-1)*2,1/FS);bins=np.arange(S.shape[1]);form*=1
    S=np.array([np.interp(bins/form,bins,r) for r in S])
    # bağırma: üst harmonikler güçlenir, dip azalır
    tilt=np.interp(F,[0,250,700,1600,3200,5000,11025],[-9,-5,3,10,12,5,-2])*guc;S*=10**(tilt/10)
    A=np.clip(A+np.interp(F,[0,1500,4000,11025],[0,.02,.10,.22])[None],0,1)
    kc=np.interp(q,[k[0] for k in kon],[k[1] for k in kon]);jit=sg.lfilter([.25],[1,-.75],R.normal(0,titr,N));vib=1+.012*np.sin(2*np.pi*(5.2+R.random())*q*sure+R.random()*6)
    f=np.where(v|((q>.15)&(q<.9)),taban*kc*(1+jit)*vib,0.);y=pw.synthesize(f.astype(np.float64),np.ascontiguousarray(S),np.ascontiguousarray(A),FS)
    y/=np.sqrt(np.mean(y**2))*5+1e-9;y=np.tanh(y*1.9)*.6
    k=int(.012*FS);y[:k]*=np.linspace(0,1,k);y[-3*k:]*=np.linspace(1,0,3*k);return y
def fz(x,lo,hi):
    b=sg.butter(2,[lo,hi],'band',fs=FS,output='sos');return sg.sosfilt(b,x)
def alan(st,islak=.18,rt=.8):
    n=int(rt*1.5*FS);t=np.arange(n)/FS;o=[]
    for c in(0,1):
        ir=R.normal(0,1,n)*np.exp(-t*6.9/rt);ir=fz(ir,180,3600);ir/=np.sqrt((ir**2).sum());w=sg.fftconvolve(st[c],ir)[:len(st[c])+n];o.append(np.pad(st[c],(0,len(w)-len(st[c])))+w*islak)
    return np.array(o)
def kala(uretici,N,son,sac=.045,yakin=5):
    n=int(son*FS);st=np.zeros((2,n))
    for i in range(N):
        y,t0=uretici(i);t0=max(0,t0+R.normal(0,sac));d=0 if i<yakin+2 else R.random()**.6;g=(1-.72*d)*(.8+.4*R.random());p=R.uniform(-.85,.85)*(.5+.5*d);y=fz(y,140+60*d,8200-5600*d)
        a=int(t0*FS);y=y[:max(0,n-a)]
        for c,s in((0,-1),(1,1)):
            k=int(R.integers(0,14));st[c,a:a+len(y)-k]+=y[:len(y)-k]*g*np.sqrt((1+s*p)/2)
    return st
def bitir(st,ad,tepe=.89):
    st=alan(st);st/=np.sqrt(np.mean(st**2))*4.2;st=np.tanh(st*1.15);st*=tepe/np.abs(st).max();e=np.where(np.abs(st).max(0)>.006)[0];st=st[:,:e[-1]];k=int(.15*FS);st[:,-k:]*=np.linspace(1,0,k);sf.write(ad,st.T,FS);print(ad,round(st.shape[1]/FS,2))
if __name__=='__main__':
    import pickle;U=pickle.load(open('birim.pkl','rb'));print(len(U))
    KON=[(0,.80),(.22,.90),(.34,1.12),(.6,1.10),(1,.86)]
    for no in range(3):
        PER=[.88,.82,.88][no];TK=8
        def asker(i):
            T=R.uniform(165,255);fo=R.uniform(.96,1.15);y=np.zeros(int((TK*PER+1.1)*FS));kay=R.normal(0,.016)
            for k in range(TK):
                if i>5 and R.random()<.08:continue
                b=bagir(U[R.integers(len(U))],(.74 if k<TK-1 else 1.0)*R.uniform(.96,1.04),[(a,c*(1+.05*(k%2))) for a,c in KON],T*R.uniform(.98,1.02),fo,R.uniform(.7,.95),bol=(.55,.40),titr=R.uniform(.015,.035));a=max(0,int((k*PER+.05+kay+R.normal(0,.014))*FS));b=b[:len(y)-a];y[a:a+len(b)]+=b
            return y,0
        bitir(kala(asker,40,TK*PER+1.0,.008,7),f'ham/K_allah{no}.wav')
    H=pickle.load(open('hucum.pkl','rb'))
    def hc(i):T=R.uniform(170,250);return bagir(H[R.integers(len(H))],R.uniform(1.1,1.3),[(0,.85),(.3,1.12),(.75,1.15),(1,.8)],T,R.uniform(.98,1.14),.85,bol=(.5,.34),titr=.025),.05
    bitir(kala(hc,24,2.2,.02,7),'ham/K_hucum.wav')
    A=[birim(ph,v,L) for v in M for ph in('hˈaːː!','jˈaːː!') for L in(1.3,1.7)]
    def nr(i):T=R.uniform(180,340);return bagir(A[R.integers(len(A))],R.uniform(1.4,2.5),[(0,.75),(.18,1.15),(.7,1.08),(1,.7)],T,R.uniform(1,1.22),1.15,bol=(.45,.15),titr=.06),R.random()*.22
    for k in(0,1):bitir(kala(nr,46,3.2,.09),f'ham/K_nara{k}.wav')
    # tek askerler
    raise SystemExit
    for ph,s,bl in(('vuɾˈun!',.62,None),('hˈajdi!',.6,None),('jaː aɫːˈaːh!',1.3,(.6,.5)),('hˈaːː!',.6,(.45,.2)),('vuɾˈun!',.7,None),('hˈaːː!',.45,(.45,.2)),('aɫːˈaːh!',.8,(.55,.38)),('jyɾyjˈyn!',.8,None)):
        for v in M:
            y=bagir(birim(ph,v,1.15),s,[(0,.9),(.4,1.15),(1,.85)],R.uniform(190,290),R.uniform(1.02,1.18),1.1,bol=bl,titr=.035);st=np.array([y,y]);bitir(st,f'ham/T_{j}.wav',.7);j+=1
