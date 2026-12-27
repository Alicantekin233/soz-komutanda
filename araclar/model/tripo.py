# Tripo ile üretilen askerler (kaynak: tripo/*.glb; tripo/ac.mjs ile src/tripo içine açılır) oyunun ortak iskeletine giydirilir,
# gerçek insandan alınma yürüyüş ve koşu da aynı iskelete aktarılır. Silah, kalkan ve bütün vuruşlar eskisi gibi çalışır.
import json,os,numpy as np
from PIL import Image
TK_=os.environ.get('TRIPO',os.path.join(os.path.dirname(os.path.abspath(__file__)),'src','tripo'))+'/'
E3=np.array([[0,0,-1.],[-1,0,0],[0,1,0]]);BOY=4.36  # y yukarı, yüz +x -> z yukarı, yüz -y
_b={}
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
def govde(ad,W):
    """köşeler ortak iskeletin bağ duruşunda: X,N,U (üçgen çorbası), ağırlıklar, doku yolu"""
    o=oku(ad);g=o['ag'][0];P=np.array(g['P']).reshape(-1,3)@E3.T*BOY;N=np.array(g['N']).reshape(-1,3)@E3.T;U=np.array(g['U']).reshape(-1,2);J=np.array(g['J'],int).reshape(-1,4);G=np.array(g['W'],float).reshape(-1,4);G/=G.sum(1)[:,None]
    isim=[o['dugum'][i]['ad'] for i in g['eklem']];yer={a:(np.linalg.inv(np.array(b).reshape(4,4).T)[:3,3])@E3.T*BOY for a,b in zip(isim,g['ters'])};Z=lambda a:W[a][:3,3]
    d0=np.array([0,Z('neck')[1]*.5+Z('hip')[1]*.5-(yer['NeckTwist01'][1]*.5+yer['Hip'][1]*.5),.02]);T={}
    for s in 'LR':
        up,fo,ha,mi=(yer[s+'_'+k] for k in('Upperarm','Forearm','Hand','Mid1'));a,f,h,p=(Z(k+s) for k in('arm_','forearm_','hand_','finger_'))
        R1=don(fo-up,f-a);R2=don(R1@(ha-fo),h-f)@R1;R3=don(R2@(mi-ha),p-h)@R2
        T['arm_'+s]=(R1,up,a);T['forearm_'+s]=(R2,fo,a+(f-a)/np.linalg.norm(f-a)*np.linalg.norm(fo-up));h2=T['forearm_'+s][2]+(h-f)/np.linalg.norm(h-f)*np.linalg.norm(ha-fo)
        # el, silahı tutan noktada bitsin: ön kol gerekirse biraz uzar ya da kısalır
        T['hand_'+s]=(R3,ha,h2*.25+h*.75);T['finger_'+s]=T['fingertip_'+s]=T['hand_'+s];T['shoulder_'+s]=(np.eye(3),yer[s+'_Clavicle'],yer[s+'_Clavicle']+(d0+(a-up))*.5)
    kem=[esle(a) for a in isim];M=np.zeros((len(kem),3,4))
    for i,k in enumerate(kem):R,p,q=T.get(k,(np.eye(3),np.zeros(3),d0));M[i,:,:3]=R;M[i,:,3]=q-R@p
    Q=(M[J]*G[...,None,None]).sum(1);X=np.einsum('nij,nj->ni',Q[:,:,:3],P)+Q[:,:,3];N=np.einsum('nij,nj->ni',Q[:,:,:3],N);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
    X[:,2]-=np.percentile(X[:,2],.2)
    I=np.array(g['I']);A=[]
    for v in range(len(P)):
        t={}
        for j,w in zip(J[v],G[v]):
            if w>.01:t[kem[j]]=t.get(kem[j],0)+w
        l=sorted(t.items(),key=lambda q:-q[1])[:4];s=sum(w for _,w in l);A.append([(k,w/s) for k,w in l])
    U=np.c_[U[:,0],1-U[:,1]];return X[I],N[I],U[I],[A[i] for i in I]
def doku(ad):
    y=TK_+ad+'-renk.png'
    if os.path.exists(y):return y
    im=np.asarray(Image.open(TK_+ad+'.jpeg').convert('RGB').resize((1024,1024),Image.LANCZOS)).astype(np.float32)/255;r,g,b=im[...,0],im[...,1],im[...,2];mx=im.max(2);mn=im.min(2);sat=(mx-mn)/(mx+1e-4);l=(im@[.35,.5,.15]);a=np.ones_like(l)
    if ad=='siper':
        import cv2;k=np.clip((sat-.12)/.1,0,1)*np.clip((g/(r+1e-4)-.70)/.08,0,1);k=cv2.GaussianBlur(k.astype(np.float32),(0,0),5);k=np.clip((k-.25)/.4,0,1)*.62;t=np.clip(l*2.2,0,1);a=1-k;im=im*1.25*(1-k[...,None])+t[...,None]*k[...,None]
    else:
        k=np.clip((.42-g/(r+1e-4))/.12,0,1)*np.clip((sat-.55)/.12,0,1)*(r>.1);t=np.clip(r*1.55,0,1);a=1-k;im=im*(1-k[...,None])+t[...,None]*k[...,None]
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
    def tasiyan(a):
        for s in 'LR':
            if a.endswith('_'+s):
                if 'foot' in a:return 'foot_'+s
                if a.startswith('leg') or 'prop_leg' in a or 'greave' in a:return 'leg_'+s
                if a.startswith('thigh') or 'cuisse' in a or 'chaff' in a:return 'thigh_'+s
        if a in('hip','spine','spine1','chest'):return a
        if any(q in a for q in('sheath','quiver_R','quiver_L','fauld','seax')):return 'hip'
        return None
    R=[];iz=[]
    for i,(S,_,_) in enumerate(F):
        S={k:np.array(v) for k,v in S.items()}
        for v in S.values():v[2,3]-=in_
        q=((i-y0)/n*m+e0)%m;a=int(q);b=(a+1)%m;f=q-a;K=eski[a]*(1-f)+eski[b]*f;K=K.copy()
        for j in range(len(K)):u,_,v=np.linalg.svd(K[j,:3,:3]);K[j,:3,:3]=u@v
        D=S['chest']@np.linalg.inv(K[c]);
        # göğüs dönüşünün yarısı silahlı kollara geçer: kalkan ve mızrak sağa sola savrulmaz
        Y=[]
        for j,a_ in enumerate(adlar):t=tasiyan(a_);Y.append(S[t] if t else D@K[j])
        R.append(Y)
    return np.array(R),n,round(p,3),round(yol*2.62/4.5,3)
