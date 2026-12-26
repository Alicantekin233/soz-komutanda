# farklı uzunluk ve tonlarda "Hücuuum!" haykırışları: önce bir ses, ardından bölük
import kalabalik as K,numpy as np,soundfile as sf,sys
R=K.R;FS=K.FS
TILT=[-5,1,4,3,0,1,0,-4];PUR=.10;DOY=1.35
U=[K.birim(ph,v,L,n) for v in K.M for ph in('hydʒˈuːːm!','hydʒˈuːm!','hydːʒˈuːːm!') for L,n in((1.5,.5),(1.9,.6),(2.3,.6))]
Z=[]
for f0,sp,ap,e in U:
    n=len(f0);v=np.where(f0>0)[0]
    # uzun "u" bölgesi: enerjisi yüksek son sesli kısım
    k=v[(v>n*.42)&(e[v]>e.max()*.3)]
    if len(k)<12:continue
    Z.append(((f0,sp,ap,e),k[len(k)//4]/n,k[int(len(k)*.72)]/n))
print(len(Z))
def bir(sure,taban,form=1.05,guc=1.,titr=.03,hiz=.42,tip=0):
    """hü-cu- kısmı doğal hızda, 'u' uzatılır, sonda 'm' ile kapanır"""
    (f0,sp,ap,e),a,b=Z[R.integers(len(Z))];n=len(f0);N=int(sure/.005);q=np.arange(N)*.005;t1=min(hiz,sure*.4);t2=sure-.16
    s=np.where(q<t1,q/t1*a,np.where(q<t2,a+(b-a)*(q-t1)/(t2-t1),b+(1-b)*(q-t2)/(sure-t2)))
    # titreşen ünlü: aynı kareye takılıp kalmasın
    s=s+np.where((q>t1)&(q<t2),.012*np.sin(2*np.pi*1.7*q+R.random()*6),0);i=np.clip(s*(n-1),0,n-1)
    ix=i.astype(int);jx=np.minimum(ix+1,n-1);w=(i-ix)[:,None];S=np.exp((1-w)*np.log(sp[ix]+1e-12)+w*np.log(sp[jx]+1e-12));A=(1-w)*ap[ix]+w*ap[jx]
    F=np.fft.rfftfreq((S.shape[1]-1)*2,1/FS);bn=np.arange(S.shape[1]);S=np.array([np.interp(bn/form,bn,r) for r in S])
    tilt=np.interp(F,[0,200,500,900,1800,3200,5000,11025],TILT)*guc;S*=10**(tilt/10)
    A=np.clip(A+np.interp(F,[0,1200,3500,11025],[0,.04,.16,.3])[None],0,1)
    x=q/sure;kon=[np.interp(x,[0,.16,.3,.75,1],[.78,1.0,1.22,1.16,.82]),np.interp(x,[0,.15,.5,.85,1],[.85,1.05,1.15,1.3,1.0]),np.interp(x,[0,.2,.4,1],[.8,1.25,1.1,.7])][tip%3]
    import scipy.signal as sg
    jit=sg.lfilter([.25],[1,-.75],R.normal(0,titr,N));vib=1+.016*np.sin(2*np.pi*(5+R.random()*1.4)*q+R.random()*6)*np.clip((q-t1)/.5,0,1)
    v=(f0[ix]>0)|((q>t1*.5)&(q<sure-.04));f=np.where(v,taban*kon*(1+jit)*vib,0.)
    import pyworld as pw
    y=pw.synthesize(f.astype(np.float64),np.ascontiguousarray(S),np.ascontiguousarray(A),FS);en=np.interp(np.arange(len(y))/FS,[0,t1,sure*.55,t2,sure],[.75,1,1.05,.9,.5]);y*=en
    # boğazdan gelen pürüz: alt harmonik
    t=np.arange(len(y))/FS;y*=1+PUR*np.sin(2*np.pi*np.cumsum(np.interp(t,q,np.maximum(f,1)))/FS/2)
    y/=np.sqrt(np.mean(y**2))*5+1e-9;y=np.tanh(y*DOY)*.6;k=int(.01*FS);y[:k]*=np.linspace(0,1,k);y[-4*k:]*=np.linspace(1,0,4*k);return y
