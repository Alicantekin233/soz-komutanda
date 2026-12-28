import sys
from kur import *
def yuv(T,L):
    """fazla üçgenleri at, yönleri öne (-y) çevir"""
    T=[t for t in T];al=lambda t:np.linalg.norm(np.cross((L[t[1]]-L[t[0]])*[1,1,0],(L[t[2]]-L[t[0]])*[1,1,0]))
    while True:
        c={}
        for t in T:
            for a,b in((t[0],t[1]),(t[1],t[2]),(t[0],t[2])):c.setdefault((a,b),[]).append(t)
        k=[v for v in c.values() if len(v)>2]
        if not k:break
        T.remove(max(k[0],key=al))
    m=trimesh.Trimesh(L*[1,-1,-1],np.array(T),process=False);trimesh.repair.fix_winding(m);F=np.array(m.faces);A=np.cross((L[F[:,1]]-L[F[:,0]]),(L[F[:,2]]-L[F[:,0]]))[:,2]
    return F if A.sum()<0 else F[:,::-1]
def loop(P,F):
    """Loop bölmesi: (yeni üçgenler, M matrisi)"""
    n=len(P);e={};kom=[set() for _ in range(n)]
    for t in F:
        for i in range(3):
            a,b,c=t[i],t[(i+1)%3],t[(i+2)%3];e.setdefault((min(a,b),max(a,b)),[]).append(c);kom[a]|={b,c}
    r=[];s=[];v=[];ix={};sb={}
    for i,((a,b),o) in enumerate(e.items()):
        ix[a,b]=n+i
        if len(o)==2:w=[(a,.375),(b,.375),(o[0],.125),(o[1],.125)]
        else:w=[(a,.5),(b,.5)];sb.setdefault(a,[]).append(b);sb.setdefault(b,[]).append(a)
        for q,k in w:r.append(n+i);s.append(q);v.append(k)
    for a in range(n):
        if a in sb:w=[(a,.75)]+[(b,.125) for b in sb[a]]
        elif kom[a]:k=len(kom[a]);be=(.625-(.375+.25*np.cos(2*np.pi/k))**2)/k;w=[(a,1-k*be)]+[(b,be) for b in kom[a]]
        else:w=[(a,1.)]
        for q,k in w:r.append(a);s.append(q);v.append(k)
    g=lambda a,b:ix[min(a,b),max(a,b)];Y=[]
    for a,b,c in F:ab,bc,ca=g(a,b),g(b,c),g(c,a);Y+=[(a,ab,ca),(ab,b,bc),(ca,bc,c),(ab,bc,ca)]
    return np.array(Y),coo_matrix((v,(r,s)),shape=(n+len(e),n)).tocsr()
def nor(P,F):
    N=np.zeros_like(P);f=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
    for i in range(3):np.add.at(N,F[:,i],f)
    return N/(np.linalg.norm(N,axis=1)[:,None]+1e-12)
def yay(F,n,sab):
    """sabit noktalardan bütün yüze yumuşak dağıtım (çift Laplace)"""
    A=coo_matrix((np.ones(len(F)*6),(np.r_[F[:,0],F[:,1],F[:,1],F[:,2],F[:,2],F[:,0]],np.r_[F[:,1],F[:,0],F[:,2],F[:,1],F[:,0],F[:,2]])),shape=(n,n)).tocsr();A.data[:]=1;d=np.maximum(1,np.asarray(A.sum(1)).ravel());Lp=diags(np.ones(n))-diags(1/d)@A;M=(Lp.T@Lp+Lp*.08).tolil();k=sorted(sab);B=np.zeros((n,len(np.atleast_1d(sab[k[0]]))))
    M=M.tocsr();mask=np.ones(n);mask[k]=0;M=diags(mask)@M+diags(1-mask)
    for i in k:B[i]=sab[i]
    return np.stack([spsolve(M.tocsc(),B[:,j]) for j in range(B.shape[1])],1)
UST=[191,80,81,82,13,312,311,310,415];ALT_=[95,88,178,87,14,317,402,318,324];AG=[78]+UST+[308]+ALT_[::-1]
SGU=[246,161,160,159,158,157,173];SGA=[7,163,144,145,153,154,155];SLU=[466,388,387,386,385,384,398];SLA=[249,390,373,374,380,381,382]
Lb=np.load('bas.npy');Zb=np.load('bas_z.npy')
def basn():
    xi=Lb[:468,0].clip(0,1023).astype(int);yi=Lb[:468,1].clip(0,1023).astype(int);z=np.array([Zb[max(0,b-2):b+3,max(0,a-2):a+3].max() for a,b in zip(xi,yi)]);return np.c_[(Lb[:468,0]-512)/S0,-z/S0,(512-Lb[:468,1])/S0]
def yap(ad):
    L=np.load(ad+'.npy');foto=cv2.imread(ad+'.jpg');F=yuv(T,L[:468]);Bn=basn()
    # ölçek ve yer: göz, kaş, burun noktaları üst üste
    ust=[i for i in range(468) if Lb[i,1]<Lb[2,1]+5 and i not in OVAL];A=np.c_[L[:,0]-512,L[:,2]*1.0,-(L[:,1])];a=A[ust];b=Bn[ust];s=np.sqrt(((b-b.mean(0))[:,[0,2]]**2).sum()/((a-a.mean(0))[:,[0,2]]**2).sum())
    H=(A-a.mean(0))*s+b.mean(0);cev=lambda p:(p-b.mean(0))/s+a.mean(0)
    # yana ve arkaya: kulak genişliği fotoğraftan, ense ve tepe olduğu gibi
    sec=[i for i in range(468) if i in OVAL or (Lb[i,1]<Lb[2,1]+5)]
    yan=Q0[:,1]>-.02;kn=[]
    for y in(-1,1):
        k=np.argmax(Q0[:,0]*y);bg=foto[30:60,20:60].mean((0,1));gk=np.abs(foto[int(L[133,1]):int(L[2,1])].astype(float)-bg).sum(2).max(0)>60;xs=np.flatnonzero(gk);xe=(xs.min() if y<0 else xs.max());p=Q0[k].copy();p[0]=((xe-512)-a.mean(0)[0])*s+b.mean(0)[0];kn.append((Q0[k],p))
    ard=trimesh.points.PointCloud(Q0[(Q0[:,1]>.12)]).vertices;ard=ard[np.random.default_rng(1).choice(len(ard),60,False)]
    ks=np.r_[Bn[sec],[p for p,_ in kn],ard];kd=np.r_[H[sec],[p for _,p in kn],ard];_,ix=np.unique(ks.round(4),axis=0,return_index=True)
    f=RBFInterpolator(ks[ix],(kd-ks)[ix],kernel='thin_plate_spline',smoothing=2e-4);W=Q0+f(Q0)
    W[:,2]=np.where(Q0[:,2]<-.40,np.minimum(W[:,2],W[:,2]),W[:,2])
    # yüz çıkıntısı: medyapayp derinliği basıktır, burun biraz öne alınır
    V=H[:468].copy()
    # ---- duyguların dayanak noktaları
    ag=V[AG].mean(0);mw=np.linalg.norm(V[78]-V[308])/2;goz=np.linalg.norm(V[468-435] - V[263])
    sab={i:[0.] for i in range(468) if V[i,2]>V[2,2]-.0};sab.update({i:[0.] for i in UST+[0,37,39,40,185,267,269,270,409,2,97,326,98,327,164,167,393]});sab.update({i:[1.] for i in ALT_+[17,84,181,91,314,405,321,152,148,377,175,199,200,18]});sab[78]=sab[308]=[.42];sab[61]=sab[291]=[.40]
    for l,q in((93,0),(323,0),(132,.05),(361,.05),(58,.18),(288,.18),(172,.42),(397,.42),(136,.68),(365,.68),(150,.85),(379,.85),(149,.95),(378,.95),(176,1),(400,1)):sab[l]=[q]
    J=yay(F,468,sab).clip(0,1)
    r=.142*goz;gz_=[]
    for u,al,ic,dis in((SGU,SGA,133,33),(SLU,SLA,362,263)):
        c=V[u+al+[ic,dis]].mean(0);yy=V[u[2:5]+al[2:5]][:,1].min();gz_.append(np.array([c[0],yy+r*.985,c[2]]))
    d={i:[0,0,0.] for i in OVAL+AG+[1,4,5,6,8,9,105,334,66,296,107,336,70,300,63,293,205,425,50,280,117,346,118,347]}
    for u,al,c in((SGU,SGA,gz_[0]),(SLU,SLA,gz_[1])):
        al2=sorted(al,key=lambda i:V[i,0]);u2=sorted(u,key=lambda i:V[i,0])
        for i,j in zip(u2,al2):
            h=V[j]*.86+V[i]*.14;q=h-c;q=q/np.linalg.norm(q)*r*1.045;h2=c+q;h2[1]=min(h2[1],V[i,1]);d[i]=h2-V[i];d[j]=(V[i]-V[j])*.14
    for i in(33,133,263,362):d[i]=[0,0,0.]
    B=yay(F,468,d)
    g=goz;o={i:[0,0,0.] for i in OVAL+ALT_+[13,14,17,152,1,4,5]}
    for i,x,z in((107,.045,-.075),(55,.04,-.075),(66,.02,-.05),(65,.02,-.05),(105,.0,-.02),(63,0,.012),(70,0,.02)):o[i]=[x*g,-.012*g,z*g];o[{107:336,55:285,66:296,65:295,105:334,63:293,70:300}[i]]=[-x*g,-.012*g,z*g]
    for i in(9,8):o[i]=[0,-.018*g,-.05*g]
    for i in(129,358,98,327):o[i]=[0,-.008*g,.03*g]
    for i in(50,280,205,425):o[i]=[0,-.018*g,.03*g]
    for i in SGA+SLA:o[i]=[0,0,.018*g]
    for i in SGU+SLU:o[i]=[0,0,-.012*g]
    O=yay(F,468,o)
    m={i:[0,0,0.] for i in OVAL+SGU+SGA+SLU+SLA+[33,133,263,362,1,4,5,6,8,9,105,334]}
    for i in UST+[0,37,39,40,185,267,269,270,409]:
        t=1-abs(V[i,0]-ag[0])/mw*.35;m[i]=[(V[i,0]-ag[0])*.10,.0,.085*mw*2*t]
    for i in ALT_+[17,84,181,91,314,405,321]:t=1-abs(V[i,0]-ag[0])/mw*.35;m[i]=[(V[i,0]-ag[0])*.10,0,-.05*mw*2*t]
    for i,y in((78,-1),(61,-1),(308,1),(291,1)):m[i]=[y*.16*mw,.05*mw,.01*mw]
    for i,y in((205,-1),(425,1),(50,-1),(280,1)):m[i]=[y*.02*g,-.022*g,.03*g]
    G=yay(F,468,m)
    # ---- iki kez böl
    M=None;F2=F;P_=V;u=L[:468,:2]/1024
    for _ in range(2):F2,m_=loop(P_,F2);P_=m_@P_;M=m_ if M is None else m_@M
    # bölme yüzü biraz çöker; noktalara geri yaklaştır
    c=V-(M[:468]@V);P_=M@(V+c*.8);J,B,O,G=(M@q for q in(J,B,O,G));uv=M@u;n1=nor(P_,F2)
    if n1[:,1].mean()>0:F2=F2[:,::-1];n1=-n1
    # ---- kafatası: yüzün altına giren üçgenler atılır
    o2=[];l=OVAL;oy=Polygon(V[OVAL][:,[0,2]]);ic=oy.buffer(-.030);in_=np.array([p[1]<.10 and ic.contains(Point(p[0],p[2])) for p in W])
    kal=~in_[I0].all(1);cm=W[I0].mean(1);icd=oy.buffer(-.004);dc=np.array([p[1]<.12 and icd.contains(Point(p[0],p[2])) for p in W]);kal&=~(dc[I0].all(1)&(cm[:,1]<-.02));I1=I0[kal];kul=np.unique(I1);es=-np.ones(len(W),int);es[kul]=range(len(kul));W1=W[kul].copy();U1=U0[kul];I1=es[I1]
    t=cKDTree(P_);ds,yk=t.query(W1);al=np.array([oy.buffer(.0).contains(Point(p[0],p[2])) and p[1]<.12 for p in W1]);
    ka=np.array([oy.exterior.distance(Point(p[0],p[2])) for p in W1]);W1[al]-=n1[yk[al]]*(ka[al]*.55+.001)[:,None]
    n2=nor(W1,I1);_,ay=np.unique(W1.round(5),axis=0,return_inverse=True);ay=ay.ravel();sN=np.zeros((ay.max()+1,3));np.add.at(sN,ay,n2);n2=sN[ay];n2/=np.linalg.norm(n2,axis=1)[:,None]+1e-9
    if n2[W1[:,1]<-.2][:,1].mean()>0:I1=I1[:,::-1];n2=-n2
    # sınırda yönler birbirine geçer
    ob=np.array([i for i in range(len(P_)) if False]) if 0 else None
    dO=np.array([oy.exterior.distance(Point(p[0],p[2])) for p in P_]);w=np.clip(1-dO/.045,0,1)[:,None];tk=cKDTree(W1);_,yb=tk.query(P_);n1=n1*(1-w*.5)+n2[yb]*w*.5;n1/=np.linalg.norm(n1,axis=1)[:,None]
    # ---- renk uyumu
    ps=cv2.GaussianBlur(foto,(0,0),9).astype(float)/255;bs=cv2.GaussianBlur(bim,(0,0),14).astype(float)/255;kn_=dO<.02;pc=ornek(ps.astype(np.float32),uv[None,:,0],uv[None,:,1])[0];bc=ornek(bs.astype(np.float32),U1[None,:,0],U1[None,:,1])[0];lin=lambda c:np.clip(c,.01,1)**2.2
    pc,bc=lin(pc),lin(bc);Q1=Q0[kul];sac=((bc@[.1,.6,.3])<.028)|((Q1[:,2]>.08)&(Q1[:,1]>-.07))|((Q1[:,1]>.08)&(Q1[:,2]>-.12)&~((Q1[:,2]<.09)&(Q1[:,2]>-.13)&(Q1[:,1]<.17)));sp=np.median(pc[(P_[:,2]>V[9,2]-.05)&(dO>.03)],0);tk2=cKDTree(P_[kn_]);dd,yk=tk2.query(W1,k=12);wk=np.exp(-(dd/.10)**2)+1e-6;hed=(pc[kn_][yk]*wk[...,None]).sum(1)/wk.sum(1)[:,None]
    ten=np.median(pc[(np.abs(P_[:,0]-V[1,0])<.12)&(dO>.05)&(P_[:,2]<V[9,2])&(P_[:,2]>V[2,2])],0);yk_=np.exp(-dd[:,0]/.16)[:,None];hed=hed*yk_+ten*.80*(1-yk_);tint=hed/bc
    hs=foto[8:70,440:580].astype(float).reshape(-1,3)/255;hs=lin(np.percentile(hs,45,0)) ;ht=np.median(bc[sac],0);tint[sac]=(hs/ht)*.5+.5*(hs.mean()/ht.mean())
    pg=cev(W1+0.);uv2=np.c_[(pg[:,0]+512)/1024,-pg[:,2]/1024];kul_=(np.abs(W1[:,0]-V[1,0])>np.abs(V[454,0]-V[1,0])*1.0)&(W1[:,1]>V[454,1]-.05);agr=np.clip((-n2[:,1]-.12)/.35,0,1)*(~kul_)*(W1[:,1]<.12);zm=foto[30:60,20:60].mean((0,1));fd=cv2.erode((np.abs(cv2.GaussianBlur(foto,(0,0),2).astype(float)-zm).sum(2)>70).astype(np.uint8),np.ones((25,25)));fd=cv2.GaussianBlur(fd.astype(np.float32),(0,0),6);agr=agr*ornek(fd,uv2[None,:,0],uv2[None,:,1])[0]
    agr=np.where((uv2[:,1]>.985)|(uv2[:,1]<.012),0,agr)
    # yumuşat
    A=coo_matrix((np.ones(len(I1)*3),(I1.ravel(),I1[:,[1,2,0]].ravel())),shape=(len(W1),)*2).tocsr();A=A+A.T;A.data[:]=1;dg=np.asarray(A.sum(1)).ravel()+1e-9
    for _ in range(6):
        y=diags(1/dg)@(A@tint);tint=np.where(sac[:,None],tint,tint*.4+y*.6);sm=np.zeros((ay.max()+1,3));cn=np.bincount(ay)[:,None];np.add.at(sm,ay,tint);tint=(sm/cn)[ay]
    tint=np.clip(tint[:,::-1],.15,3.5)
    # kafatasının çene payı ve öteki hareketleri: en yakın sınır noktasından söner
    sn=np.exp(-(dd[:,0]/.10)**2);J1=J[kn_][yk[:,0]][:,0]*sn;Bz=np.zeros((len(W1),3));O1=O[kn_][yk[:,0]]*sn[:,None];G1=G[kn_][yk[:,0]]*sn[:,None]
    # ---- ağız içi, dişler, gözler
    par=[]
    def ek(P,F,N,uv,tip,j=0,b=None,o=None,g=None,t=None,u2=None,w=1.):
        n=len(P);z=np.zeros((n,3));par.append(dict(P=P,F=np.array(F),N=N,uv=uv,tip=np.full(n,tip),j=np.broadcast_to(j,n).astype(float) if np.ndim(j)<1 else np.asarray(j),b=z if b is None else b,o=z if o is None else o,g=z if g is None else g,t=np.ones((n,3)) if t is None else t,u2=uv if u2 is None else u2,w=np.broadcast_to(w,n).astype(float)))
    ek(P_,F2,n1,uv,0,J[:,0],B,O,G,None,None,np.clip(-n1[:,1],0,1));ek(W1,I1,n2,U1,1,J1,Bz,O1,G1,tint,uv2,agr)
    # dudağın iç yüzü: bölünmüş sınır halkası içeri kıvrılır
    Ls,_=sinir([tuple(q) for q in F2]);ah=min((l for l in Ls if len(l)<150),key=lambda l:np.linalg.norm(P_[l].mean(0)-ag));n=len(ah);hal=[(0,1.),(.022,1.),(.05,.92),(.16,.75)]
    R_=[];Rj=[];Rg=[];Ru=[];Rt=[]
    for k,(dy,sc) in enumerate(hal):
        p=P_[ah].copy();p[:,0]=ag[0]+(p[:,0]-ag[0])*sc;p[:,1]+=dy;ustm=J[ah,0]<.45
        if k>=1:p[:,2]+=np.where(ustm,1,-1)*(.012 if k==1 else .06*(k-1))*(1-np.abs(p[:,0]-ag[0])/mw).clip(0,1)
        R_.append(p);Rj.append(J[ah,0]);Rg.append(G[ah]);Ru.append(uv[ah]);Rt.append(np.full((n,3),(1.,.62,.14,.03)[k]))
    f=[]
    for k in range(len(hal)-1):
        for i in range(n):a,b_=k*n+i,k*n+(i+1)%n;f+=[(a,b_,a+n),(b_,b_+n,a+n)]
    R_=np.concatenate(R_);f+=[(3*n,3*n+i,3*n+i+1) for i in range(1,n-1)];ek(R_,np.array(f),np.tile([0,-1.,0],(len(R_),1)),np.concatenate(Ru),4,np.concatenate(Rj),None,None,np.concatenate(Rg),np.concatenate(Rt))
    for alt in(0,1):  # diş dizileri
        m=17;x=np.linspace(-1,1,m);pp=[];uu=[]
        for q in(0,1,2):
            zb=ag[2]+(-.010 if not alt else -.012);h=(.085 if not alt else -.075)*mw/.125;pp.append(np.c_[ag[0]+x*mw*.80,V[13,1]+.020+.20*mw/.125*.55*x*x+(.0 if q<2 else .02),np.full(m,zb+h*(q/2.)*1.)]);uu.append(np.c_[x*.5+.5,np.full(m,q/2.)])
        pp=np.concatenate(pp);f=[]
        for q in(0,1):
            for i in range(m-1):a=q*m+i;f+=[(a,a+1,a+m),(a+1,a+m+1,a+m)]
        nn=np.c_[np.tile(x*.7,3),np.full(3*m,-1.),np.zeros(3*m)];ek(pp,np.array(f),nn/np.linalg.norm(nn,axis=1)[:,None],np.concatenate(uu),3,1. if alt else 0.)
    ir=[]
    for c,k in zip(gz_,(468,473)):
        sph=trimesh.creation.uv_sphere(radius=1,count=[14,20]);v=sph.vertices@np.array([[1,0,0],[0,0,1],[0,-1.,0]]).T;kk=v[:,1]<.25;fv=sph.faces[kk[sph.faces].all(1)];ek(c+v*r,fv,v,np.c_[v[:,0],v[:,2]],2)
        p=foto[int(L[k,1])-3:int(L[k,1])+22,int(L[k,0])-22:int(L[k,0])+22].astype(float);ir.append(np.percentile(p.reshape(-1,3),55,0)[::-1]/255)
    out={k:np.concatenate([q[k] for q in par]) for k in('P','N','uv','tip','j','b','o','g','t','u2','w')};of=0;FF=[]
    for q in par:FF.append(q['F']+of);of+=len(q['P'])
    out['F']=np.concatenate(FF);mens=np.array([(V[127,0]+V[356,0])/2,(V[234,1]+V[454,1])/2+.0,V[2,2]+.02])
    # üçgen yönleri: normalle aynı
    fn=np.cross(out['P'][out['F'][:,1]]-out['P'][out['F'][:,0]],out['P'][out['F'][:,2]]-out['P'][out['F'][:,0]]);te=(fn*out['N'][out['F']].sum(1)).sum(1)<0;out['F'][te]=out['F'][te][:,::-1]
    out['bilgi']=dict(goz=[c.tolist() for c in gz_],r=float(r),iris=np.mean(ir,0).round(3).tolist(),mens=mens.tolist(),gozz=float((gz_[0][2]+gz_[1][2])/2),agz=float(ag[2]),burun=V[:,1].min().item(),x0=float(V[1,0]),yan=float(np.abs(W1[:,0]).max()))
    return out
if __name__=='__main__':
    for a in sys.argv[1:] or('asker','kidemli','genc','cavus'):
        o=yap(a);print(a,len(o['P']),len(o['F']),o['bilgi']);np.savez('cik/'+a+'.npz',**{k:v for k,v in o.items() if k!='bilgi'},bilgi=json.dumps(o['bilgi']))
