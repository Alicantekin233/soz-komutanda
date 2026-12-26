from hucum_a import *
Z[:]=[Z[i] for i in(0,1,2,3,4,8,9,13)]
KU=None
def bolum(ad,N,lider,koro,son,kuk=.3):
    """lider: [(an,sure,taban)], koro: (an, sure aralığı, taban aralığı, saçılma)"""
    n=int(son*FS);st=np.zeros((2,n))
    def f(i):
        a,s,t,sc=koro[i%len(koro)];return bir(R.uniform(*s),R.uniform(*t),R.uniform(.96,1.12),R.uniform(.8,1.05),R.uniform(.015,.04),R.uniform(.38,.44),R.integers(3)),a+abs(R.normal(0,sc))
    st+=K.kala(f,N,son,.010,9);st/=np.abs(st).max()
    for a,s,t in lider:
        y=bir(s,t,1.02,1.,.025,.45,0);k=int(a*FS);y=y[:n-k]*.62;st[0,k:k+len(y)]+=y*.9;st[1,k:k+len(y)]+=y
    if kuk:
        x,_=sf.read('ham/K_nara0.wav');x=x.T;x=x/np.abs(x).max()*kuk;k=int(min(q[0] for q in koro)*FS)+int(.35*FS);m=min(x.shape[1],n-k);st[:,k:k+m]+=x[:,:m]*np.linspace(.2,1,m)
    K.bitir(st,f'ham/{ad}.wav')
bolum('H_0',44,[(0,2.1,205)],[(1.25,(2.4,3.3),(165,250),.035)],5.6)
bolum('H_1',50,[],[(0,(2.8,3.8),(190,300),.04)],4.6)
bolum('H_2',46,[(0,1.5,250)],[(.9,(1.5,2.2),(150,215),.03),(2.7,(1.9,2.7),(210,310),.04)],6.2)
bolum('H_3',36,[],[(0,(3.2,4.4),(130,195),.045)],5.2,.2)
bolum('H_4',40,[(0,2.6,300)],[(.5,(2.2,3.0),(220,330),.06)],4.6)
for j,(s,t) in enumerate([(1.5,190),(2.1,240),(1.2,290),(2.6,170),(1.8,320),(1.1,215)]):
    y=bir(s,t,R.uniform(.98,1.1),1.,.03,.42,j);st=np.array([y,y]);K.bitir(st,f'ham/HT_{j}.wav',.7)
