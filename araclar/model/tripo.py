# Tripo ile üretilen askerler (kaynak: tripo/*.glb; tripo/ac.mjs ile src/tripo içine açılır) oyunun ortak iskeletine giydirilir,
# gerçek insandan alınma yürüyüş ve koşu da aynı iskelete aktarılır. Silah, kalkan ve bütün vuruşlar eskisi gibi çalışır.
import json,os,numpy as np
from PIL import Image
TK_=os.environ.get('TRIPO',os.path.join(os.path.dirname(os.path.abspath(__file__)),'src','tripo'))+'/'
E3=np.array([[0,0,-1.],[-1,0,0],[0,1,0]]);BOY=4.36  # y yukarı, yüz +x -> z yukarı, yüz -y
_b={};KOL={}
def oku(ad):
    if ad not in _b:_b[ad]=json.load(open(TK_+ad+'.json'))
    return _b[ad]
def esle(a):
    s='_'+a[0];g=a[2:]
    if a[1:2]!='_' or a[0] not in 'LR':
        return 'head' if a in('Head','FacialBone') else 'neck' if a.startswith('Neck') else 'chest' if a=='Spine02' else 'spine1' if a=='Spine01' else 'spine' if a=='Waist' else 'hip'
    if g=='Eye':return 'head'
    for k,v in(('Thigh','thigh'),('Calf','leg'),('Knee','leg'),('Foot','foot'),('Toe','foot'),('Clavicle','shoulder'),('Upperarm','arm'),('Forearm','forearm'),('Elbow','forearm'),('Hand','hand'),('Thumb','hand')):
        if g.startswith(k):return v+s
    return ('finger' if g.endswith('1') else 'fingertip')+s
def don(a,b):
    """a yönünü b yönüne getiren en küçük dönüş"""
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def cevir(a,d):
    a=a/np.linalg.norm(a);c,s=np.cos(np.radians(d)),np.sin(np.radians(d));K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);return np.eye(3)+s*K+(1-c)*K@K
def yumruk(yer,s,k=1.):
    """parmakları silah sapını kavrar gibi kapatır: kemik adı -> (dönüş, taşıma), T duruşunda"""
    d=yer[s+'_Mid1']-yer[s+'_Hand'];av=np.array([0,0,-1.]);av-=d*(av@d)/(d@d);ek=np.cross(d,av);T={}
    for f,ac in(('Index',(58,128,172)),('Mid',(64,136,182)),('Ring',(68,140,188)),('Pinky',(70,140,190))):
        j=[yer[f'{s}_{f}{i}'] for i in(1,2,3)];p=j[0]
        for i in range(3):
            R=cevir(ek,ac[i]*k)
            if i:p=p+cevir(ek,ac[i-1]*k)@(j[i]-j[i-1])
            T[f'{s}_{f}{i+1}']=(R,p-R@j[i])
    j=[yer[f'{s}_Thumb{i}'] for i in(1,2,3)];p=j[0];yon=1 if ek@(yer[s+'_Index1']-yer[s+'_Pinky1'])>0 else -1;R=np.eye(3)
    for i in range(3):
        if i:p=p+R@(j[i]-j[i-1])
        R=cevir(d,-yon*(38,52,60)[i]*k*(1 if s=='L' else 1)) @cevir(av,yon*(6,34,62)[i]*k) if 1 else R
        T[f'{s}_Thumb{i+1}']=(R,p-R@j[i])
    return T,(yer[s+'_Mid1']+T[f'{s}_Mid2'][0]@yer[s+'_Mid2']+T[f'{s}_Mid2'][1]+av/np.linalg.norm(av)*.02)/2
def agirlik(P0):
    """iskeletsiz beden ağırlığını aynı duruştaki iskeletli bedenden alır"""
    from scipy.spatial import cKDTree
    k=oku('piyade')['ag'][0];Q=np.array(k['P']).reshape(-1,3);J=np.array(k['J'],int).reshape(-1,4);G=np.array(k['W'],float).reshape(-1,4);G/=G.sum(1)[:,None];n=len(k['eklem']);T=np.zeros((len(Q),n));np.add.at(T,(np.arange(len(Q))[:,None],J),G)
    d,i=cKDTree(Q).query(P0,k=8);w=1/(d+.004)**2;w/=w.sum(1)[:,None];A=(T[i]*w[...,None]).sum(1);J=np.argsort(-A,1)[:,:4];G=np.take_along_axis(A,J,1);return J,G/G.sum(1)[:,None],k
def govde(ad,W,ham=False):
    """köşeler ortak iskeletin bağ duruşunda: X,N,U (üçgen çorbası), ağırlıklar, doku yolu"""
    o=oku(ad);g=o['ag'][0];P=(np.array(g['P']).reshape(-1,3)+[0,0 if g.get('J') else .499,0])@E3.T*BOY;N=np.array(g['N']).reshape(-1,3)@E3.T;U=np.array(g['U']).reshape(-1,2);kg=g
    if g.get('J'):J=np.array(g['J'],int).reshape(-1,4);G=np.array(g['W'],float).reshape(-1,4);G/=G.sum(1)[:,None]
    else:J,G,kg=agirlik(np.array(g['P']).reshape(-1,3)+[0,.499,0])
    isim=[(o if kg is g else oku('piyade'))['dugum'][i]['ad'] for i in kg['eklem']];yer={a:(np.linalg.inv(np.array(b).reshape(4,4).T)[:3,3])@E3.T*BOY for a,b in zip(isim,kg['ters'])};Z=lambda a:W[a][:3,3]
    d0=np.array([0,Z('neck')[1]*.5+Z('hip')[1]*.5-(yer['NeckTwist01'][1]*.5+yer['Hip'][1]*.5),.02]);T={}
    for s in 'LR':
        up,fo,ha,mi=(yer[s+'_'+k] for k in('Upperarm','Forearm','Hand','Mid1'));a,f,h,p=(Z(k+s) for k in('arm_','forearm_','hand_','finger_'))
        R1=don(fo-up,f-a);R2=don(R1@(ha-fo),h-f)@R1;R3=don(R2@(mi-ha),p-h)@R2
        T['arm_'+s]=(R1,up,a);T['forearm_'+s]=(R2,fo,a+(f-a)/np.linalg.norm(f-a)*np.linalg.norm(fo-up));h2=T['forearm_'+s][2]+(h-f)/np.linalg.norm(h-f)*np.linalg.norm(ha-fo)
        # el, silahı tutan noktada bitsin: ön kol gerekirse biraz uzar ya da kısalır
        T['hand_'+s]=(R3,ha,h2*.25+h*.75);T['finger_'+s]=T['fingertip_'+s]=T['hand_'+s];T['shoulder_'+s]=(np.eye(3),yer[s+'_Clavicle'],yer[s+'_Clavicle']+(d0+(a-up))*.5)
    KOL.update({k:v[0] for k,v in T.items()});YM={}
    for s in 'LR':
        t,m=yumruk(yer,s);R3,ha,q=T['hand_'+s];hd=Z('prop-weapon_'+s);kay=hd-(R3@(m-ha)+q);kay*=min(1,.2/(np.linalg.norm(kay)+1e-9));T['hand_'+s]=(R3,ha,q+kay)
        for k,(R,v) in t.items():YM[k]=(R3@R,R3@(v-ha)+q+kay)
    kem=[esle(a) for a in isim];M=np.zeros((len(kem),3,4))
    for i,k in enumerate(kem):R,p,q=T.get(k,(np.eye(3),np.zeros(3),d0));M[i,:,:3]=R;M[i,:,3]=q-R@p
    for i,a in enumerate(isim):
        if a in YM:M[i,:,:3],M[i,:,3]=YM[a]
    kem=[k.replace('fingertip','hand').replace('finger','hand') for k in kem]
    Q=(M[J]*G[...,None,None]).sum(1);X=np.einsum('nij,nj->ni',Q[:,:,:3],P)+Q[:,:,3];N=np.einsum('nij,nj->ni',Q[:,:,:3],N);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
    X[:,2]-=np.percentile(X[:,2],.2)
    I=np.array(g['I']);A=[]
    for v in range(len(P)):
        t={}
        for j,w in zip(J[v],G[v]):
            if w>.01:t[kem[j]]=t.get(kem[j],0)+w
        l=sorted(t.items(),key=lambda q:-q[1])[:4];s=sum(w for _,w in l);A.append([(k,w/s) for k,w in l])
    U=np.c_[U[:,0],1-U[:,1]];X,N,U,A=X[I],N[I],U[I],[A[i] for i in I]
    if ham:return X,N,U,A
    k=np.repeat(~eski_yuz(ad,X,U,A)[0],3);return X[k],N[k],U[k],[a for a,q in zip(A,k) if q]
def doku(ad):
    y=TK_+ad+'-renk.png'
    if os.path.exists(y):return y
    im=np.asarray(Image.open(TK_+ad+'.jpeg').convert('RGB').resize((1024,1024),Image.LANCZOS)).astype(np.float32)/255;r,g,b=im[...,0],im[...,1],im[...,2];mx=im.max(2);mn=im.min(2);sat=(mx-mn)/(mx+1e-4);l=(im@[.35,.5,.15]);a=np.ones_like(l)
    if ad in('at','bas'):a[:]=1
    elif ad=='siper':
        import cv2;k=np.clip((sat-.12)/.1,0,1)*np.clip((g/(r+1e-4)-.70)/.08,0,1);k=cv2.GaussianBlur(k.astype(np.float32),(0,0),5);k=np.clip((k-.25)/.4,0,1)*.62;t=np.clip(l*2.2,0,1);a=1-k;im=im*1.25*(1-k[...,None])+t[...,None]*k[...,None]
    else:
        import cv2;k=np.clip((.50-g/(r+1e-4))/.12,0,1)*np.clip((sat-.42)/.12,0,1)*(r>.07);k=cv2.GaussianBlur(k.astype(np.float32),(0,0),2.5);k=np.clip((k-.3)/.4,0,1);t=np.clip(r*1.55,0,1);a=1-k;im=im*(1-k[...,None])+t[...,None]*k[...,None]
        im=im*(1.12 if ad=='piyade' else 1)
    # boş kenarlar komşu renge taşmasın
    Image.fromarray((np.clip(np.dstack([im,a]),0,1)*255).round().astype(np.uint8),'RGBA').save(y);return y
# ---------- yürüyüş ve koşu
def q2m(q):
    x,y,z,w=np.array(q)/np.linalg.norm(q);return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def poz(h,t):
    D=oku('piyade')['dugum'];T=[d['t'] for d in D];R=[d['r'] for d in D];S=[d['s'] for d in D]
    if h:
        for k in h['k']:
            i=np.interp(t,k['T'],range(len(k['T'])));a=int(i);b=min(a+1,len(k['T'])-1);f=i-a;u,v=np.array(k['V'][a]),np.array(k['V'][b])
            if k['y']=='rotation' and u@v<0:v=-v
            {'rotation':R,'translation':T,'scale':S}[k['y']][k['d']]=u*(1-f)+v*f
    M={}
    def w(i):
        if i not in M:
            L=np.eye(4);L[:3,:3]=q2m(R[i])*np.array(S[i]);L[:3,3]=T[i];M[i]=w(D[i]['ust'])@L if D[i]['ust']>=0 else L
        return M[i]
    return {d['ad']:w(i) for i,d in enumerate(D)}
DEV={'yur':('walk',0.,7/6),'kos':('run',0.,19/30)}
def adim(tur,q,W):
    """çevrimin q anında (0-1): gövde ve bacak kemiklerinin bağ duruşuna göre dönüşümü (4x4), köke göre yerinde"""
    ad,t0,p=DEV[tur];h=next(h for h in oku('piyade')['hareket'] if h['ad']==ad);A0=poz(None,0);Z=lambda a:W[a][:3,3]
    def ham(t):
        A=poz(h,t);B={}
        for a in('Hip','Waist','Spine01','Spine02','L_Thigh','L_Calf','L_Foot','R_Thigh','R_Calf','R_Foot'):
            u,_,v=np.linalg.svd(A[a][:3,:3]@np.linalg.inv(A0[a][:3,:3]));B[a]=E3@(u@v)@E3.T
        return B,(A['Hip'][:3,3]-A0['Hip'][:3,3])@E3.T*BOY
    B,c=ham(t0+q*p)
    if q>.8:  # çevrimin sonu başına bağlanır
        B2,c2=ham(t0+(q-1)*p+p*1.0 if 0 else max(0,t0+(q-1)*p));k=0
    yol=(poz(h,t0+p)['Hip'][:3,3]-poz(h,t0)['Hip'][:3,3])@E3.T*BOY;c=c-yol*q-np.array([0,((poz(h,t0)['Hip'][:3,3]-A0['Hip'][:3,3])@E3.T*BOY)[1],0]);c[0]*=.8
    # koşuda leğen alçalır: bacak boyu farkı kadar düzeltilir (ayak yerde kalsın diye sonradan ölçülür)
    S={};kur=lambda R,p0,p1:np.block([[R,(p1-R@p0)[:,None]],[np.zeros((1,3)),np.ones((1,1))]])
    ph=Z('hip')+c;S['hip']=kur(B['Hip'],Z('hip'),ph);uy=lambda k,a:(S[k]@np.r_[Z(a),1])[:3]
    for a,u,k in(('spine','hip','Waist'),('spine1','spine','Spine01'),('chest','spine1','Spine02')):S[a]=kur(B[k],Z(a),uy(u,a))
    for s in 'LR':
        for a,u,k in(('thigh_','hip','_Thigh'),('leg_','thigh_'+s,'_Calf'),('foot_','leg_'+s,'_Foot')):S[a+s]=kur(B[s+k],Z(a+s),uy(u,a+s))
    return S,float(-yol[1]),p
def tasiyan(a):
    for s in 'LR':
        if a.endswith('_'+s):
            if 'foot' in a:return 'foot_'+s
            if a.startswith('leg') or 'prop_leg' in a or 'greave' in a:return 'leg_'+s
            if a.startswith('thigh') or 'cuisse' in a or 'chaff' in a:return 'thigh_'+s
    if a in('hip','spine','spine1','chest'):return a
    if any(q in a for q in('sheath','quiver_R','quiver_L','fauld','seax')):return 'hip'
    return None
def aktar(kareler,adlar,ref,ad,ust):
    """ad: yurK, kosM...; kareler: eski hareketin kareleri (n,kemik,4,4). Bacak ve gövde yeni, kollar eskisi gibi silahı tutar, adımla eş."""
    tur=ad[:3];p=DEV[tur][2];n=round(p*30);ix={a:i for i,a in enumerate(adlar)};W=ref;eski=np.array(kareler);m=len(eski)
    if ad.startswith(ust):pass
    F=[adim(tur,i/n,W) for i in range(n)];yol=F[0][1]
    # adım eşlemesi: sol ayağın en önde olduğu an
    on=lambda M:(M@np.r_[W['foot_L'][:3,3],1])[1]
    e0=int(np.argmin([on(k[ix['foot_L']]) for k in eski]));y0=int(np.argmin([on(f[0]['foot_L']) for f in F]))
    taban=[min((f[0]['foot_'+s]@np.r_[W['foot_'+s][:3,3]*[1,1,0]+np.array([0,dy,0]),1])[2] for s in 'LR' for dy in(-.42,.05)) for f in F];in_=np.percentile(taban,45 if tur=='yur' else 12)
    c=ix['chest'];BAC=('hip','thigh_','leg_','foot_','spine','chest','prop_foot','prop_leg','prop_cuisse','prop_chaff','prop_greave')
    R=[];iz=[]
    for i,(S,_,_) in enumerate(F):
        S={k:np.array(v) for k,v in S.items()}
        for v in S.values():v[2,3]-=in_
        if tur=='kos':  # elinde silahla koşan asker o kadar eğilmez
            z=S['chest'][:3,:3]@np.array([0,0,1.]);eg0=np.degrees(np.arctan2(-z[1],z[2]))
            for a,k in(('spine','hip'),('spine1','spine'),('chest','spine1')):
                pb=(S[k]@np.r_[W[a][:3,3],1])[:3] if a=='spine' else pb
            hp=(S['hip']@np.r_[W['spine'][:3,3],1])[:3]
            for a,o in(('spine',.5),('spine1',.8),('chest',1.)):S[a]=etraf(cevir(np.array([1.,0,0]),-eg0*.42*o),hp)@S[a]
        q=((i-y0)/n*m+e0)%m;a=int(q);b=(a+1)%m;f=q-a;K=eski[a]*(1-f)+eski[b]*f;K=K.copy()
        for j in range(len(K)):u,_,v=np.linalg.svd(K[j,:3,:3]);K[j,:3,:3]=u@v
        D=S['chest']@np.linalg.inv(K[c]);R_=S['chest'][:3,:3];eg=np.degrees(np.arctan2(-(R_@np.array([0,0,1.]))[1],(R_@np.array([0,0,1.]))[2]))
        bo=(D@K[ix['neck']]@np.r_[W['neck'][:3,3],1])[:3];BG=etraf(cevir(np.array([1.,0,0]),-eg*.55),bo)  # öne eğilse de başını kaldırır, ileri bakar
        # göğüs dönüşünün yarısı silahlı kollara geçer: kalkan ve mızrak sağa sola savrulmaz
        Y=[]
        for j,a_ in enumerate(adlar):t=tasiyan(a_);Y.append(S[t] if t else BG@D@K[j] if any(q in a_ for q in('head','helmet','bevor')) else D@K[j])
        R.append(Y)
    return np.array(R),n,round(p,3),round(yol*2.62/4.5,3)

# ---------- silah hareketleri: gerilme yavaş, darbe hızlı, çarpınca kısa duruş; bütün gövde döner, öne hamle yapılır, ayaklar yere basar
def tasi(v):M=np.eye(4);M[:3,3]=v;return M
def etraf(R,p):M=np.eye(4);M[:3,:3]=R;M[:3,3]=p-R@p;return M
def egri(t,*n):
    x=[a for a,_ in n];y=[b for _,b in n];i=int(np.clip(np.searchsorted(x,t)-1,0,len(x)-2));f=np.clip((t-x[i])/(x[i+1]-x[i]),0,1);return y[i]+(y[i+1]-y[i])*f*f*(3-2*f)
def uzuv(K,ix,ref,ust,alt,uc,h,f,D=None):
    """iki kemikli uzuv: kök h'ye, uç f'ye gelir; büküm yönü eskisi gibi kalır"""
    J=lambda a:(K[ix[a]]@np.r_[ref[a][:3,3],1])[:3];h0,k0,f0=J(ust),J(alt),J(uc);L1=np.linalg.norm(k0-h0);L2=np.linalg.norm(f0-k0);d=f-h;L=np.linalg.norm(d);m=(L1+L2)*.998
    if L>m:f=h+d/L*m;d=f-h;L=m
    e=d/L;b=(k0-h0)-(f0-h0)*((k0-h0)@(f0-h0))/((f0-h0)@(f0-h0));b=don(f0-h0,d)@b;b-=e*(b@e);nb=np.linalg.norm(b)
    b=b/nb if nb>1e-3 else np.array([0,-1.,0]);c=np.clip((L1*L1+L*L-L2*L2)/(2*L1*L),-1,1);k=h+e*(L1*c)+b*(L1*np.sqrt(1-c*c));Y={}
    R=don(k0-h0,k-h);M=np.eye(4);M[:3,:3]=R;M[:3,3]=h-R@h0;Y[ust]=M@K[ix[ust]]
    R=don(f0-k0,f-k);M=np.eye(4);M[:3,:3]=R;M[:3,3]=k-R@k0;Y[alt]=M@K[ix[alt]];Y[uc]=tasi(f-f0)@K[ix[uc]];return Y
def silah(kare,adlar,ref,ad,on=''):
    """kare(q): eski hareketin q anındaki kemik matrisleri. Yeni kareleri döndürür."""
    ix={a:i for i,a in enumerate(adlar)};Z=lambda a:ref[a][:3,3];atli=bool(on);ta=np.array([kare(q) for q in np.linspace(0,1,81)]);el=on+'hand_R';y=(ta[:,ix[el]]@np.r_[Z(el),1])[:,:3]
    hz=np.linalg.norm(np.diff(y,axis=0),axis=1);hz=np.convolve(hz,np.ones(5)/5,'same');p=(np.argmax(hz)+.5)/80;SR={}
    sungu=ad=='vurT';dip=ad=='vurT2';A=max(.02,p-.13);B=min(.95,p+.07)
    zam=lambda t:egri(t,(0,0),(.30,A)) if t<.30 else A+(B-A)*((t-.30)/.13)**1.7 if t<.43 else egri(t,(.43,B),(.54,B+.035),(1,1))
    n=40 if not dip else 48;G=.55 if atli else 1.;H=[]
    for i in range(n):
        t=i/n;K=kare(0. if sungu else zam(t)).copy()
        don_=egri(t,(0,0),(.28,-19),(.43,25),(.55,21),(1,0))*G;yat=egri(t,(0,0),(.28,-5),(.43,12),(.55,10),(1,0))*G;ham=egri(t,(0,0),(.27,-.07),(.43,.27),(.56,.25),(1,0));cok=egri(t,(0,0),(.27,.05),(.43,.13),(.56,.11),(1,0));sars=np.sin((t-.43)*95)*np.exp(-(t-.43)*22)*2.2 if t>.43 else 0
        kal=(K[ix[on+'hip']]@np.r_[Z(on+'hip'),1])[:3];c=tasi([0,0 if atli else -ham,0 if atli else -cok]);Y={}
        def ust(w,bas=1.):return c@etraf(cevir(np.array([0,0,1.]),don_*w*bas)@cevir(np.array([1.,0,0]),(yat*bas+sars)*w),kal)
        for a in adlar:
            if not a.startswith(on):continue
            b=a[len(on):]
            if on and ':' in b:continue
            t_=tasiyan(b);w=.22 if t_=='hip' else .45 if t_=='spine' else .75 if t_=='spine1' else 1.;Y[a]=ust(w)@K[ix[a]]
        # baş hedefe bakar
        bo=(Y[on+'neck']@np.r_[Z(on+'neck'),1])[:3];g=etraf(cevir(np.array([0,0,1.]),-don_*.72)@cevir(np.array([1.,0,0]),-yat*.6),bo)
        for a in adlar:
            if a.startswith(on) and any(q in a[len(on):] for q in('head','helmet','bevor')):Y[a]=g@Y[a]
        if not atli:
            J=lambda a:(K[ix[a]]@np.r_[Z(a),1])[:3];ony='L' if J('foot_L')[1]<J('foot_R')[1] else 'R'
            for s in 'LR':
                h=(Y['hip']@np.linalg.inv(K[ix['hip']])@np.r_[J('thigh_'+s),1])[:3];f=J('foot_'+s).copy()
                if s==ony:f+= [0,-egri(t,(0,0),(.27,.0),(.42,.34),(.60,.34),(.92,0),(1,0)),egri(t,(.27,0),(.35,.13),(.42,0),(.62,0),(.77,.10),(.92,0))]
                Q=uzuv(K,ix,ref,'thigh_'+s,'leg_'+s,'foot_'+s,h,f)
                for a in adlar:
                    b=tasiyan(a)
                    if b in Q:Y[a]=Q[b]@np.linalg.inv(K[ix[b]])@K[ix[a]]
            if sungu:  # süngü: iki el tüfeği geri çeker, sonra bütün ağırlıkla öne sürer
                it=egri(t,(0,0),(.28,-.34),(.42,.62),(.55,.56),(1,0));yk=egri(t,(0,0),(.28,.10),(.42,.34),(.55,.32),(1,0));Kx=np.array([Y[a] for a in adlar]);T_=tasi([egri(t,(0,0),(.42,.12),(1,0)),-it,yk]);ger=np.linalg.inv(ust(1.))
                for s in 'LR':
                    J2=lambda a:(Kx[ix[a]]@np.r_[Z(a),1])[:3];hd=(T_@c@etraf(cevir(np.array([1.,0,0]),-egri(t,(0,0),(.42,7),(1,0))),kal)@ger@np.r_[J2('hand_'+s),1])[:3];Q=uzuv(Kx,ix,ref,'arm_'+s,'forearm_'+s,'hand_'+s,J2('arm_'+s),hd)
                    SR[s]=Q
                    for a in('arm_'+s,'forearm_'+s,'hand_'+s):Y[a]=Q[a]
                R_=T_@c@etraf(cevir(np.array([1.,0,0]),-egri(t,(0,0),(.42,7),(1,0))),kal)@ger
                # tüfek sağ elle gider; eller tüfeğin üstünde kalır
                sap=(SR['R']['hand_R']@np.r_[Z('hand_R'),1])[:3]-(R_@np.r_[J2('hand_R'),1])[:3]
                for s in 'LR':
                    M=tasi(sap if s=='R' else (SR['L']['hand_L']@np.r_[Z('hand_L'),1])[:3]-(R_@np.r_[J2('hand_L'),1])[:3])@R_
                    for a in adlar:
                        if a.endswith('_'+s) and any(q in a for q in('hand','finger','weapon','glove','projectile')) :Y[a]=M@Kx[ix[a]]
        H.append([Y[a] if a in Y else K[ix[a]] for a in adlar])
    return np.array(H),n
def ates_et(K,adlar,ref,q,ad):
    """tüfek ateşlenince omuz geri teper, namlu kalkar"""
    if ad!='atT' or not .90<q<1.01:return K
    u=(q-.905)/.095;g=np.sin(min(1,u*3.2)*np.pi/2)*(1-u)**1.2 if u>0 else 0;ix={a:i for i,a in enumerate(adlar)};kal=(K[ix['hip']]@np.r_[ref['hip'][:3,3],1])[:3];M=tasi([0,.05*g,0])@etraf(cevir(np.array([1.,0,0]),-7*g),kal);Y=K.copy()
    for a in adlar:
        t=tasiyan(a)
        if t is None or t=='chest':Y[ix[a]]=M@K[ix[a]]
    return Y
def dusus(adlar,ref,fps=20):
    """gerçek düşüş: vurulan asker geriye savrulup sırtüstü yıkılır (Tripo hareketi, kollar dahil)"""
    h=next(h for h in oku('piyade')['hareket'] if h['ad']=='fall');A0=poz(None,0);Z=lambda a:ref[a][:3,3];n=round(2.05*fps);kur=lambda R,p0,p1:np.block([[R,(p1-R@p0)[:,None]],[np.zeros((1,3)),np.ones((1,1))]]);H=[];B0=None
    ZIN=(('spine','hip','Waist'),('spine1','spine','Spine01'),('chest','spine1','Spine02'),('neck','chest','NeckTwist01'),('head','neck','Head'))+tuple((a+s,(u+s if u.endswith('_') else u),s+'_'+k) for s in 'LR' for a,u,k in(('thigh_','hip','Thigh'),('leg_','thigh_','Calf'),('foot_','leg_','Foot'),('shoulder_','chest','Clavicle'),('arm_','shoulder_','Upperarm'),('forearm_','arm_','Forearm'),('hand_','forearm_','Hand')))
    for i in range(n+1):
        A=poz(h,.25+i/fps)
        def dn(a):u,_,v=np.linalg.svd(A[a][:3,:3]@np.linalg.inv(A0[a][:3,:3]));return E3@(u@v)@E3.T
        c=(A['Hip'][:3,3]-A0['Hip'][:3,3])@E3.T*BOY
        if B0 is None:B0=c*[1,1,0]
        S={'hip':kur(dn('Hip'),Z('hip'),Z('hip')+c-B0)}
        for a,u,k in ZIN:S[a]=kur(dn(k)@(KOL[a].T if a in KOL else np.eye(3)),Z(a),(S[u]@np.r_[Z(a),1])[:3])
        Y=[]
        for a in adlar:
            t=tasiyan(a)
            if not t:
                s=a[-2:] if a[-2:] in('_L','_R') else '';t=a if a in S else 'hand'+s if s and any(q in a for q in('hand','finger','weapon','shield','glove','projectile','wrist','ammo','bow')) else 'forearm'+s if s and ('brace' in a or 'couter' in a) else 'arm'+s if s and('arm' in a or 'should' in a) else 'head' if any(q in a for q in('head','helmet','bevor')) else 'hand_L' if a in('shield','prop-shield','ammo','prop-ammo','weapon_bow','prop-weapon_bow') else 'chest'
            Y.append(S[t])
        H.append(Y)
    return np.array(H),n+1,n/fps

# ---------- baş: ayrıntılı, çenesi oynayan yüz. Kaynak bağırırken üretildi; kapalı ağız, çeneyi eklemi çevresinde döndürerek bulunur.
YUZ={'siper':(4.0,.172),'piyade':(3.935,.142),'tufekli':(4.0,.19),'okcu':(4.045,9),'pullu':(3.915,.15)}  # göz yüksekliği, başın yana sığacağı yer
BOL=.60;CENE=np.array([0,.05,-.03])
def eski_yuz(ad,X,U,A):
    """yeni başın yerine geçeceği eski yüzün üçgenleri; ayrıca yüzün orta x'i ve burun ucu"""
    zg,_=YUZ[ad];im=np.asarray(Image.open(TK_+ad+'.jpeg').convert('RGB')).astype(float)/255;h,w=im.shape[:2];T=U.reshape(-1,3,2);c=T.mean(1);P=np.stack([T[:,0]*.6+c*.4,T[:,1]*.6+c*.4,T[:,2]*.6+c*.4,c],1);q=im[np.clip(((1-P[...,1])*(h-1)).astype(int),0,h-1),np.clip((P[...,0]*(w-1)).astype(int),0,w-1)].mean(1);r,g,b=q.T
    ten=(r>.2)&(g/(r+1e-3)>.40)&(g/(r+1e-3)<.88)&(b<g*1.04)&(r-b>.07);Z=X.reshape(-1,3,3);bas=np.array([sum(v for k,v in l if k in('head','neck')) for l in A[::3]])>.4;m=Z.mean(1);on=bas&ten&(m[:,1]<-.05)&(np.abs(m[:,2]-zg)<.16)
    x0=np.median(m[on][:,0]);ny=np.percentile(Z[on][...,1],1.5);yan=np.abs(m[:,0]-x0)<.21
    sil=bas&yan&(m[:,2]>3.60)&(m[:,1]<.30) if ad=='okcu' else bas&ten&yan&(m[:,2]>zg-.42)&(m[:,2]<zg+.17)&(m[:,1]<.28)
    if ad=='okcu':sil|=bas&(np.abs(m[:,0]-x0)<.30)&(m[:,2]>3.66)
    if ad=='tufekli':sil|=bas&(np.abs(m[:,0]-x0)<.27)&(m[:,2]>3.70)&(m[:,2]<4.055)&(ten|(r<.34)&(g/(r+1e-3)>.5))
    if ad=='pullu':x0=.0;sil=bas&ten&(r>.33)&(np.abs(m[:,0])<.135)&(m[:,1]<-.02)&(m[:,2]>3.55)&(m[:,2]<4.02)
    if ad=='piyade':sil|=(Z[...,1].min(1)<-.27)&(np.abs(m[:,0])<.075)&(m[:,2]<4.05)&(m[:,2]>3.3)  # yüzü örten burun demiri
    return sil,x0,ny
def bas(p,ad,W,on='',ust=np.eye(4)):
    X0,N0,U0,A0=govde(ad,W,ham=True);sil,x0,ny=eski_yuz(ad,X0,U0,A0);zg,yan=YUZ[ad];g=oku('bas')['ag'][0];P=np.array(g['P']).reshape(-1,3)@E3.T;N=np.array(g['N']).reshape(-1,3)@E3.T;U=np.array(g['U']).reshape(-1,2);I=np.array(g['I'])
    d=P-CENE;ac=np.degrees(np.arctan2(d[:,2],-d[:,1]));sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
    ic=np.abs(P[:,0])<.105;w=np.where(ic,sm(-15,-23,ac),sm(-6,-33,ac))*sm(.02,-.15,P[:,1]);w=np.where((P[:,2]<-.44),w*sm(-.499,-.44,P[:,2]),w)
    R=cevir(np.array([1.,0,0]),-25.5);kapali=P+(((P-CENE)@R.T+CENE)-P)*w[:,None]
    # dudaklar kapanınca buluşur: ağız köşeleri içeri gelmez, alt dudak üst dudağın altında durur
    boyun=np.clip((-.36-P[:,2])/.14,0,1);kaf=np.clip((P[:,2]-.24)/.2,0,1)
    def yerlestir(Q):
        Q=Q*BOL;x=Q[:,0];
        if yan<1:x=np.sign(x)*np.where(np.abs(x)>yan*.8,yan*.8+(np.abs(x)-yan*.8)*.25,np.abs(x))
        y=Q[:,1]+(ny-.012+.442*BOL);y=np.where(y>.13,.13+(y-.13)*(.45 if ad!='okcu' else .8),y);z=Q[:,2]-.134*BOL+zg-boyun*.16;z=np.where(z>zg+.10,zg+.10+(z-zg-.10)*(.55 if ad!='okcu' else .95),z);return np.c_[x*(1+boyun*.12)+x0,y+boyun*.03,z]
    X=yerlestir(P);K=yerlestir(kapali);C=(K-X)@ust[:3,:3].T;X=X@ust[:3,:3].T+ust[:3,3];N=N@ust[:3,:3].T
    im=np.asarray(Image.open(TK_+'bas.jpeg').convert('RGB')).astype(float)/255;h,wd=im.shape[:2];q=im[np.clip((U[:,1]*(h-1)).astype(int),0,h-1),np.clip((U[:,0]*(wd-1)).astype(int),0,wd-1)];r,gr,b=q.T
    agiz=ic&(ac<-6)&(ac>-37)&(P[:,1]>-.335)&(P[:,2]<-.05)&(P[:,2]>-.30);sac=(r<.30)&(P[:,2]>-.12)&((P[:,2]>.2)|(P[:,1]>-.1))
    Y=np.zeros((len(P),4));Y[:,0]=kapali[:,0]/.125;Y[:,1]=(kapali[:,2]+.075)/.209;Y[:,2]=np.where(agiz,0,np.where(sac,.5,1.));Y[:,3]=sm(.0,-.18,P[:,1])*~agiz
    A=[[('head',1-t),('neck',t)] if t>.01 else [('head',1.)] for t in boyun*.85]
    p.ekle(X[I],N[I],np.c_[U[:,0],1-U[:,1]][I],[TK_+'bas.jpeg'],1024,[[(on+k,v) for k,v in A[i]] for i in I],yuz=Y[I],kap=C[I])
def at(p,d):
    """savaş atı: Tripo gövdesi, ortak at iskeletine en yakın köşelerin ağırlığıyla bağlanır"""
    from scipy.spatial import cKDTree
    from kur import bagla
    m=d.ag()[0];E,_=bagla(m,d);D_=m['D'];g=oku('at')['ag'][0];P=np.array(g['P']).reshape(-1,3)@E3.T;N=np.array(g['N']).reshape(-1,3)@E3.T;U=np.array(g['U']).reshape(-1,2);I=np.array(g['I']);X=np.c_[P[:,0]*6.1,P[:,1]*6.63-.1,(P[:,2]+.448)*6.1]
    # kuyruk: iskeletin kuyruk kemikleri üstüne indirilir, inceltilir, sırayla iki kemiğe bağlanır; yoksa koşarken halka gibi açılır
    W=d.dunya();kb=['Horse_Tail_%d'%i for i in range(3,11)];kp=np.array([W[k][:3,3] for k in kb]);kt=np.clip((X[:,1]-2.2)/.4,0,1)*(np.abs(X[:,0])<.5);kt=kt*kt*(3-2*kt);zz=np.interp(X[:,2],[.4,3.65],[.75,3.62])
    kz=np.r_[.7,kp[::-1,2]];ky=np.r_[2.72,kp[::-1,1]];t_=np.clip((3.62-zz)/2.9,0,1);orta=np.interp(X[:,2],[.4,1.5,2.5,3.2,3.65],[2.95,2.92,2.88,2.72,2.4])
    ince=np.interp(t_,[0,.25,.6,.85,1],[.62,.62,.7,.52,.2]);Z_=np.c_[X[:,0]*ince,np.interp(zz,kz,ky)+(X[:,1]-orta)*ince,zz];X=X*(1-kt[:,None])+Z_*kt[:,None]
    e,ix=np.unique(E.round(3),axis=0,return_index=True);t=cKDTree(e);ds,yk=t.query(X,k=6);A=[]
    for v in range(len(X)):
        q={}
        for a,b in zip(ds[v],yk[v]):
            if X[v,2]<2.6 and abs(X[v,0])>.1 and e[b,0]*X[v,0]<0:continue
            w=1/(a+.03)**2
            for k,z in D_[ix[b]]:q[k]=q.get(k,0)+w*z
        if kt[v]>0:
            s=sum(q.values());q={k:z/s*(1-kt[v]) for k,z in q.items()};r=np.interp(-X[v,2],-kp[:,2],np.arange(len(kb)));i=min(int(r),len(kb)-2)
            for k,z in((kb[i],1-r+i),(kb[i+1],r-i)):q[k]=q.get(k,0)+z*kt[v]
        l=sorted(q.items(),key=lambda z:-z[1])[:4];s=sum(z for _,z in l);A.append([('A:'+k,z/s) for k,z in l])
    N=N/[6.1,6.63,6.1];N/=np.linalg.norm(N,axis=1)[:,None]+1e-9;Y=np.zeros((len(X),4));Y[:,3]=-1
    p.ekle(X[I],N[I],np.c_[U[:,0],1-U[:,1]][I],[TK_+'at.jpeg'],1024,[A[i] for i in I],yuz=Y[I])
