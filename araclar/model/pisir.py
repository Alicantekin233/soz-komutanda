from kur import *
import tripo as TR
A=Atlas()
def noise(c,s=10,kalin=1):
    c=tuple(int(c[i:i+2],16) for i in(1,3,5))
    def f(k):
        r=np.random.default_rng(sum(c));n=r.normal(0,1,(k,k));n+=np.repeat(np.repeat(r.normal(0,1,(k//8,k//8)),8,0),8,1)*.8*kalin;n+=r.normal(0,1,(k,1))*.6*kalin;a=np.clip(np.array(c)[None,None]+n[...,None]*s,0,255).astype(np.uint8);return Image.fromarray(np.dstack([a,np.full((k,k),255,np.uint8)]),'RGBA')
    f.ad=str(c);return f
AHSAP=noise('#5a3a22',9);NAM=noise('#3b3e42',6,.3);KECE=noise('#26242a',5);CELIK=noise('#59604f',5,.4);CELIK2=noise('#565d63',5,.4);PIRINC=noise('#b08a3c',10,.4)
def silindir(p,yer,r0,r1,y0,y1,x,z,tex,kemik,M,n=8,sx=1,metal=0,kap=True):
    """yerel uzayda y ekseni boyunca silindir"""
    X=[];N=[];U=[]
    for i in range(n):
        a,b=2*np.pi*i/n,2*np.pi*(i+1)/n;P=lambda t,r,y:np.array([x+np.cos(t)*r*sx,y,z+np.sin(t)*r]);q=[P(a,r0,y0),P(b,r0,y0),P(b,r1,y1),P(a,r1,y1)];w=[np.array([np.cos(t),0,np.sin(t)]) for t in(a,b,b,a)]
        for j in(0,1,2,0,2,3):X.append(q[j]);N.append(w[j]);U.append([(i+(j in(1,2)))/n,(j>1)*1.])
        if kap:
            for y,r,s in((y0,r0,-1),(y1,r1,1)):
                for c in([0,0],None,None):pass
                X+= [np.array([x,y,z]),P(a,r,y),P(b,r,y)];N+=[np.array([0,s,0.])]*3;U+=[[.5,.5],[.1,.1],[.9,.1]]
    X=np.array(X,float);N=np.array(N,float);U=np.array(U,float)
    # yön düzelt
    t=X.reshape(-1,3,3);f=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);d=(f*N.reshape(-1,3,3).sum(1)).sum(1)<0;ix=np.arange(len(X)).reshape(-1,3);ix[d]=ix[d][:,::-1];ix=ix.ravel();X=X[ix];N=N[ix];U=U[ix]
    X=X@M[:3,:3].T+M[:3,3];N=N@np.linalg.inv(M[:3,:3]);N/=np.linalg.norm(N,axis=1)[:,None];p.ekle(X,N,U,[tex],64,kemik,metal=metal)
def tufek(p,kemik,M,kisa=False):
    b=-2.75 if not kisa else -2.2
    silindir(p,0,.055,.085,-1.3,.15,0,.02,AHSAP,kemik,M);silindir(p,0,.085,.16,.15,1.05,0,-.1,AHSAP,kemik,M,sx=.45);silindir(p,0,.04,.05,b,-1.2,0,.03,AHSAP,kemik,M,6);silindir(p,0,.032,.042,b-.12,.05,0,.085,NAM,kemik,M,6,metal=1);silindir(p,0,.06,.06,-.12,.12,.05,.1,NAM,kemik,M,6,metal=1)
    silindir(p,0,.004,.03,b-1.05,b-.1,.0,.13,noise('#aab2ba',6,.2),kemik,M,4,metal=1)
def sapka(p,tip,taraf,kemik,M):
    R=np.array([[1,0,0,0],[0,0,-1,0],[0,1,0,0],[0,0,0,1.]]);M=M@R@np.diag([1,1,1,1.])  # yerel y -> yukarı (z)
    if tip=='sako':
        silindir(p,0,.235,.27,.26,.82,0,.03,KECE,kemik,M,10);silindir(p,0,.245,.245,.26,.32,0,.03,PIRINC,kemik,M,10,metal=.85);silindir(p,0,.02,.075,.8,1.12,0,.24,noise('#e8e2d4',8),kemik,M,6);silindir(p,0,.075,.075,.5,.52,0,.29,PIRINC,kemik,M@np.eye(4),6,metal=.85);silindir(p,0,.30,.25,.245,.275,0,.12,KECE,kemik,M,10)
    else:
        t=CELIK if taraf==0 else CELIK2
        if taraf==0:silindir(p,0,.43,.26,.20,.27,0,.03,t,kemik,M,12,metal=.6);silindir(p,0,.27,.13,.26,.46,0,.03,t,kemik,M,12,metal=.6)
        else:silindir(p,0,.33,.27,.10,.24,0,.02,t,kemik,M,12,metal=.6);silindir(p,0,.27,.13,.24,.48,0,.03,t,kemik,M,12,metal=.6)
BOY=lambda f,a:512 if 'skeletal' in(a['doku']or'') else 256 if re.search('head|helmet|shield|cape|blanket',f) else 128
IB=Iskelet();IA=Iskelet();IF=Iskelet()
def insan(p,f,bed,on='',ust=np.eye(4),ek=(),atla=(),bed_doku=None,kafa=None,sec=0,mesh=None,bas=None,noktaS=None,yeni=None,tri=None):
    a=aktor(f,sec)
    for y,g in(yeni or {}).items():
        for q in [q for q in a['taki'] if q[0]==y]:del a['taki'][q]
        a['taki'][(y,g)]=g
    me=mesh or a['ag'];d=Dae('meshes/'+me);W=d.dunya();p.bag.update({on+q:ust@w for q,w in W.items()})
    if tri:
        X,N,U,w_=TR.govde(tri,W);X=X@ust[:3,:3].T+ust[:3,3];N=N@ust[:3,:3].T;N/=np.linalg.norm(N,axis=1)[:,None];p.ekle(X,N,U,[TR.doku(tri)],1024,[[(on+q,w) for q,w in l] for l in w_]);TR.bas(p,tri,W,on,ust)
    for m in d.ag() if not tri else ():
        X,N=bagla(m,d);X=X@ust[:3,:3].T+ust[:3,3];N=N@ust[:3,:3].T;N/=np.linalg.norm(N,axis=1)[:,None]
        p.ekle(X,N,m['U'],bed_doku or dort(a['dokular'] or [a['doku']]),384,[[(on+q,w) for q,w in l] for l in m['D']])
    adlar=set(W)
    if tri:atla=tuple(atla)+('heads/',)  # yeni bedenin kendi başı var
    for (ap,_),g in a['taki'].items():
        if any(x in g for x in atla) or ap in('ammo','projectile','rider','rider1'):continue
        q=np.eye(4) if ap=='root' else W.get('prop-'+ap,W.get('prop_'+ap))
        k=on+(['prop-'+ap,'prop_'+ap]['prop_'+ap in W]) if ap!='root' else on+'hip'
        if q is None:print('nokta yok',ap);continue
        taktir(p,g,k,ust@q,W,BOY,on,sec,(),cesit,adlar)
    return W
def dort(l):l=list(l);return(l*4)[:4] if len(l)>1 else l
def cesit(f,a):
    if 'heads/' in f:return dort([x for x in a['dokular'] if not re.search('hair_|hair-',x)][:4])
    if 'shields/' in f and 'props/' not in f.split('shields/')[1]:return [a['doku']]
    if 'capes' in f:return dort(a['dokular'][:4])
    return None
SAP_Y={'tufekli':.17,'piyade':.12,'pullu':.10,'okcu':.22}  # yeni bedenlerin gözü daha yukarıda, başlık gözü örtmesin
def yap_yaya(f,**k):
    p=Parca(IB,A);W=insan(p,f,None,**{q:v for q,v in k.items() if q not in('tuf','sap','taraf')})
    if k.get('tuf'):tufek(p,'prop-weapon_R',W['prop-weapon_R'],k['tuf']==2)
    if k.get('sap'):sapka(p,k['sap'],k['taraf'],'prop-head' if 'prop-head' in W else 'prop_head',TR.tasi([0,0,SAP_Y.get(k.get('tri'),0)])@W.get('prop-head'))
    return p
def yap_atli(m,r,atla=(),isk=IA,surucu=None,at_doku=None,tri_at=False,**k):
    p=Parca(isk,A);a=aktor(m);d=Dae('meshes/'+a['ag']);W=d.dunya();p.bag.update({'A:'+q:w for q,w in W.items()})
    if tri_at:TR.at(p,d)
    for g in d.ag() if not tri_at else ():
        X,N=bagla(g,d);p.ekle(X,N,g['U'],at_doku or [a['doku']],512,[[('A:'+q,w) for q,w in l] for l in g['D']])
    for (ap,_),g in a['taki'].items():
        if 'units/' in g and '/props/' not in g and 'props/units' not in g:continue
        if any(x in g for x in atla) or tri_at and 'horse_hair' in g:continue  # Tripo atının yelesi ve kuyruğu kendinde
        q=np.eye(4) if ap in('root','hair') else W.get('prop_'+ap,W.get('prop-'+ap))
        if q is None:print('nokta yok',ap);continue
        taktir(p,g,'A:prop_'+ap,q,W,BOY,'A:',0,(),lambda f,a:None,set(W))
    for i,(nk,f,kk) in enumerate(r):
        M=W.get('prop_'+nk,W.get('prop-'+nk));sp=kk.pop('sap',None);w=insan(p,f,None,on=f'B{i}:',ust=M,**kk);sp and sapka(p,sp[0],sp[1],f'B{i}:prop-head',M@TR.tasi([0,0,SAP_Y.get(kk.get('tri'),0)])@w['prop-head'])
    return p
R='units/romans/';G='units/gauls/';Q='units/persians/';M_='units/macedonians/'
AT=['skeletal/horse_brown.png','skeletal/horse_cherrybay.png','skeletal/horse_black.png','skeletal/horse_gray.png']
CEKET=['skeletal/pers/tunic_coat_01_0%d.png'%i for i in(1,2,3,5)]
K={}
K['piyade0']=yap_yaya(R+'infantry_spearman_e.xml',atla=('gladius.xml','feather'))
K['kilic0']=yap_yaya(R+'infantry_swordsman_e.xml',atla=('feather',),yeni={'shield':'props/units/shields/scutum_rome_isp_08.xml'})
K['piyade1']=yap_yaya(G+'infantry_spearman_e.xml',atla=('manipula',))
K['kilic1']=yap_yaya(G+'infantry_swordsman_e.xml',atla=('manipula',))
K['okcu0']=yap_yaya(M_+'infantry_archer_e.xml',atla=('pelte',))
K['okcu1']=yap_yaya(Q+'infantry_archer_e.xml',atla=('pelta',))
K['suvari0']=yap_atli(R+'cavalry_spearman_e_m.xml',[('rider',R+'cavalry_spearman_e_r.xml',{'atla':()})],at_doku=AT)
K['suvari1']=yap_atli(G+'cavalry_swordsman_e_m.xml',[('rider',G+'cavalry_swordsman_e_r.xml',{'atla':('manipula',)})],at_doku=AT)
K['kom']=yap_atli(R+'hero_cavalry_swordsman_scipio_m.xml',[('rider',R+'hero_cavalry_swordsman_scipio_r.xml',{})])
K['muhafiz1']=yap_atli(G+'hero_cavalry_swordsman_brennus_m.xml',[('rider',G+'hero_cavalry_swordsman_brennus_r.xml',{'atla':('manipula',)})])
MB='skeletal/new/m_armor_pants_tunic_long.dae'
TK=('weapon','sheath','bow','quiver','arrow','helmet','pelta','hair','cape','shield','scutum','greave','pelte')
KAF=dict(atla=TK,mesh=MB,bed_doku=CEKET)
for s in(0,1):
    b=(R+'infantry_swordsman_e.xml') if s==0 else(M_+'infantry_archer_e.xml')
    K[f'tufek{s}']=yap_yaya(b,tuf=1,sap='sako',taraf=s,**KAF);K[f'nefer{s}']=yap_yaya(b,tuf=1,sap='migfer',taraf=s,**KAF)
    K[f'er{s}']=yap_yaya(b,**{**KAF,'mesh':'skeletal/new/m_pants_tunic_short.dae','bed_doku':dort(['skeletal/gaul/tunic_01_0%d.png'%i for i in(1,2,3,4)])})
TA=tuple(x for x in TK if x not in('weapon','sheath'))+('shield',)
for s in(0,1):
    for ad,sp in(('suvT','sako'),('suvN','migfer')):K[f'{ad}{s}']=yap_atli([R+'cavalry_spearman_e_m.xml',G+'cavalry_swordsman_e_m.xml'][s],[('rider',G+'cavalry_swordsman_e_r.xml',dict(atla=TA,mesh=MB,bed_doku=CEKET,sap=(sp,s)))],at_doku=AT)
K['fil1']=yap_atli('units/mauryas/elephantry_archer_e_m.xml',[('rider','units/mauryas/elephantry_archer_d.xml',{}),('rider1','units/mauryas/elephantry_archer_r1.xml',{}),('rider2','units/mauryas/elephantry_archer_r2.xml',{})],isk=IF)
print(len(IB.ad),len(IA.ad),len(IF.ad))

I='biped/infantry/';C='biped/rider/cavalry/';H='quadraped/horse_'
YAYA={'rahatK':I+'swordsman/idle_relax_shield_01','hazirK':I+'swordsman/idle_ready_shield_01','yurK':I+'swordsman/walk_relax_shield','kosK':I+'swordsman/run_ready_shield','vurK1':I+'swordsman/attack_melee_shield_01','vurK2':I+'swordsman/attack_melee_shield_03','vurK3':I+'swordsman/attack_melee_shield_05',
'rahatM':I+'spearman/idle_relax_shield_01','hazirM':I+'spearman/idle_ready_shield','yurM':I+'spearman/walk_relax_shield','kosM':I+'spearman/run_ready_shield','vurM1':I+'spearman/attack_melee_01','vurM2':I+'spearman/attack_melee_smallshield',
'rahatO':I+'archer/idle_relax_01','hazirO':I+'archer/idle_ready','yurO':I+'archer/walk_relax','kosO':I+'archer/run_ready','atO':I+'archer/attack_ranged',
'rahatT':I+'crossbowman/idle_relax_01','hazirT':I+'crossbowman/idle_ready_01','yurT':I+'crossbowman/jog_relax','kosT':I+'crossbowman/run_ready','atT':I+'crossbowman/attack_ranged','vurT':I+'swordsman/attack_melee_2h_01','vurT2':I+'swordsman/attack_melee_2h_01',
'cok':'biped/formations/testudo/front_idle','cokYur':'biped/formations/testudo/front_walk','olA':I+'death_a','olB':I+'death_b','sevin':I+'promotion','rahatE':'biped/citizen/idle_relax_m','yurE':'biped/citizen/walk_relax_m'}
at=lambda h,*r:(H+h,)+tuple(C+x for x in r)
ATLI={'rahatM':at('idle_01','generic/idle_shield_ready_01'),'yurM':at('pace','generic/pace_shield_ready'),'kosM':at('gallop','spearman/gallop_shield_ready'),'vurM1':at('attack_01','spearman/attack_melee_shield_01'),'vurM2':at('attack_02','spearman/attack_melee_shield_02'),
'rahatK':at('idle_02','generic/idle_shield_ready_02'),'kosK':at('gallop','generic/gallop_shield_ready'),'vurK1':at('attack_01','generic/attack_melee_shield_01'),'vurK2':at('attack_02','generic/attack_melee_shield_03'),'olA':at('death_01','generic/death_shield_01'),'olB':at('death_02','generic/death_shield_02')}
E_='quadraped/elephant_asian_';D_='biped/rider/elephantry/'
FIL={'rahat':(E_+'idle_01',D_+'driver/idle_relax',D_+'archer/r1_idle_ready',D_+'archer/r2_idle_ready'),'yur':(E_+'walk',D_+'driver/walk_relax',D_+'archer/r1_walk_ready',D_+'archer/r2_walk_ready'),'kos':(E_+'run',D_+'driver/walk_relax',D_+'archer/r1_walk_ready',D_+'archer/r2_walk_ready'),'vur1':(E_+'attack_melee_01',D_+'driver/idle_relax',D_+'archer/r1_idle_ready',D_+'archer/r2_idle_ready'),'vur2':(E_+'attack_melee_02',D_+'driver/idle_relax',D_+'archer/r1_idle_ready',D_+'archer/r2_idle_ready'),'ol':(E_+'death',D_+'driver/death',D_+'archer/r1_death_archer',D_+'archer/r2_death_archer')}
def klip(isk,ref,L,nok=None,ayak=()):
    KOK=''if nok is None else 'B0:'
    kar=[];kl={}
    for ad,f in L.items():
        f=(f,) if isinstance(f,str) else f
        try:D=[Dae('animation/'+x+'.dae') for x in f]
        except FileNotFoundError as e:print('HAREKET YOK',ad,e);continue
        d=D[0];sure=d.son-d.bas;son=ad.startswith('ol');fps=10 if ad.startswith(('rahat','hazir','cok')) and ad!='cokYur' else 20 if not ad.startswith('kos') else 30;n=max(2,round(sure*fps));kl[ad]=dict(b=len(kar),n=n+(1 if son else 0),s=round(float(sure),3));iz=[]
        if re.match('vur[KMT]',ad) and len(D)<3:
            def kare(q,D=D):
                w0=D[0].dunya(D[0].bas+q*sure)
                if nok is None:W=w0
                else:
                    W={'A:'+k:v for k,v in w0.items()};M=w0.get('prop_'+nok[0],w0.get('prop-'+nok[0]));r=D[1].dunya(D[1].bas+q*(D[1].son-D[1].bas));W.update({'B0:'+k:M@v for k,v in r.items()})
                return np.array([W[b]@np.linalg.inv(ref[b]) if b in W else np.eye(4) for b in isk.ad])
            if nok is None:H,n_=TR.silah(kare,isk.ad,ref,ad)
            else:H,n_=TR.silah(kare,isk.ad,ref,ad,'B0:')
            kar.extend(list(H));kl[ad].update(n=n_,yol=0.);print('  silah hareketi',ad,n_);continue
        for i in range(n+(1 if son else 0)):
            q=i/n;W={}
            w0=D[0].dunya(D[0].bas+q*sure)
            if nok is None:W=w0
            else:
                W={'A:'+k:v for k,v in w0.items()}
                for j,(pn,x) in enumerate(zip(nok,D[1:])):
                    M=w0.get('prop_'+pn,w0.get('prop-'+pn));r=x.dunya(x.bas+q*(x.son-x.bas));W.update({f'B{j}:'+k:M@v for k,v in r.items()})
            S=[]
            for b in isk.ad:
                if b not in W and i==0 and ad==list(L)[0]:print('kemik yok',b)
                S.append(W[b]@np.linalg.inv(ref[b]) if b in W else np.eye(4))
            if ad=='atT':S=list(TR.ates_et(np.array(S),isk.ad,ref,q,ad))
            kar.append(S);iz.append([W[a][:3,3] for a in ayak])
        if nok is None and re.match('yur[KMOTE]$|kos[KMOT]$',ad):
            Y,n_,s_,y_=TR.aktar(kar[kl[ad]['b']:],isk.ad,ref,ad,());del kar[kl[ad]['b']:];kar.extend(list(Y));kl[ad].update(n=n_,s=s_,yol=y_);print('  yeni adım',ad,n_,s_,y_);continue
        iz=np.array(iz);v=[]
        for i in range(len(iz)):
            j=(i+1)%len(iz);a=np.argmin(iz[i][:,2]);v.append((iz[j][a]-iz[i][a])[1])
        kl[ad]['yol']=round(float(max(0,np.percentile(v,70))*len(iz)*OLC),3)
    if nok is None:H,n_,s_=TR.dusus(isk.ad,ref);kl['olC']=dict(b=len(kar),n=n_,s=s_,yol=0.);kar.extend(list(H))
    kar=np.array(kar);R=Zy@kar[...,:3,:3]@Zy.T;t=(kar[...,:3,3]@Zy.T)*OLC;return np.concatenate([R,t[...,None]],-1).astype(np.float32),kl
def bitir(p,ref):
    X=np.concatenate(p.X);N=np.concatenate(p.N);U=np.concatenate(p.U);S=np.array(p.S);G=np.array(p.G);
    isk=p.isk.ad;DZ=[ref[a]@np.linalg.inv(p.bag[a]) if a in p.bag else np.eye(4) for a in isk];DZ=np.array(DZ)
    M=(DZ[S]*G[...,None,None]).sum(1);fark=np.abs(M-np.eye(4)).max();X=np.einsum('nij,nj->ni',M,np.c_[X,np.ones(len(X))])[:,:3];N=np.einsum('nij,nj->ni',M[:,:3,:3],N)
    C=np.einsum('nij,nj->ni',M[:,:3,:3],np.concatenate(p.C))@Zy.T*OLC;X=X@Zy.T*OLC;N=N@Zy.T;N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
    T=np.array(p.T);UV=np.zeros((len(X),2));dv=np.zeros(len(X))
    for i,(d,k) in enumerate(A.is_):
        m=T==i
        if m.any():x,y=A.yer[i];e=.75;UV[m]=np.c_[x+e+U[m,0]*(k-2*e),y+e+(1-U[m,1])*(k-2*e)]/[A.W,A.yuk2];dv[m]=k/A.W if len(d)>1 else 0
    an=np.c_[X.round(3),N.round(1),UV.round(4),S*(G>0),T];_,ix,te=np.unique(an,axis=0,return_index=True,return_inverse=True);te=te.ravel()
    return dict(X=X[ix],N=N[ix],UV=UV[ix],S=S[ix],G=G[ix],D=dv[ix],M=np.array(p.M,float)[ix],Y=np.concatenate(p.Y)[ix],C=C[ix],I=te.reshape(-1,3)),fark
if __name__=='__main__':
    y=A.yerles();A.yuk2=y+(-y)%256;A.H=A.yuk2;print('atlas',A.W,y,A.yuk2)
    RB=K['piyade0'].bag;[RB.setdefault(a,p.bag[a]) for p in K.values() if p.isk is IB for a in p.bag]
    RA=K['suvari0'].bag;[RA.setdefault(a,p.bag[a]) for p in K.values() if p.isk is IA for a in p.bag];RF=K['fil1'].bag
    M={}
    for k,p in K.items():
        m,f=bitir(p,{id(IB):RB,id(IA):RA,id(IF):RF}[id(p.isk)]);M[k]=m;print(k,len(m['X']),'köşe',len(m['I']),'üçgen','duruş farkı',f.round(3))
    HR={}
    for ad,isk,ref,L,nok,ay in(('b',IB,RB,YAYA,None,('foot_L','foot_R')),('a',IA,RA,ATLI,('rider',),('A:Horse_Hoof_L','A:Horse_Hoof_R','A:Horse_Hoof_back_L','A:Horse_Hoof_back_R')),('f',IF,RF,FIL,('rider','rider1','rider2'),())):
        if ad=='f':ay=[b for b in Dae('animation/'+FIL['yur'][0]+'.dae').dunya() if re.search('foot|hoof|Foot',b)][:4];ay=['A:'+x for x in ay];print(ay)
        kar,kl=klip(isk,ref,L,nok,ay);HR[ad]=(kar,kl);print(ad,kar.shape,{k:(v['n'],v['s'],v['yol']) for k,v in kl.items()})
    import pickle;pickle.dump((M,HR,{'b':IB.ad,'a':IA.ad,'f':IF.ad},{k:{id(IB):'b',id(IA):'a',id(IF):'f'}[id(p.isk)] for k,p in K.items()}),open('ara.pkl','wb'))
    A.ciz().save('atlas.png')
