# Ülke kıyafetleri: her ülkenin askeri ayrı dosyaya yazılır (model/ulke-*.bin, *.webp). İskelet ve hareketler asker.bin ile ortaktır.
import pisir as P,numpy as np,json,subprocess,gzip,os,sys
from pisir import silindir,noise,PIRINC,CELIK,R,G,Q,M_,KAF,TA,TK,MB,CEKET,AT,dort,yap_yaya,yap_atli,IB,IA,IF,K
from kur import Atlas,boyla
eski=P.sapka;n0=(len(IB.ad),len(IA.ad))
BEYAZ=noise('#e9e4d8',7);SIYAH=noise('#1b1a1c',5);TUY=noise('#15130f',10,1.4);ALTIN=noise('#d0a43a',10,.4);PARLAK=noise('#a9afb5',9,.4);KIRMIZI=noise('#a3202a',8);HASIR=noise('#b79a5c',12);KOYU=noise('#2c2321',6);YESIL=noise('#33472a',6)
def sapka(p,tip,taraf,kemik,M):
    if tip in('sako','migfer'):return eski(p,tip,taraf,kemik,M)
    M=M@np.array([[1,0,0,0],[0,0,-1,0],[0,1,0,0],[0,0,0,1.]]);s=lambda r0,r1,y0,y1,x,z,t,n=10,sx=1,metal=0:silindir(p,0,r0,r1,y0,y1,x,z,t,kemik,M,n,sx=sx,metal=metal)
    if tip=='bork':  # yeniçeri börkü: beyaz, uzun, arkaya düşen
        s(.27,.27,.2,.34,0,.02,ALTIN,metal=.7);s(.265,.29,.34,.85,0,.0,BEYAZ);s(.29,.2,.85,.98,0,-.05,BEYAZ);s(.2,.16,.3,.9,0,-.26,BEYAZ,6,1.4);s(.03,.05,.3,.75,0,.28,ALTIN,5,metal=.7)
    elif tip=='cicak':  # sivri çelik miğfer, kızıl sarık
        s(.31,.3,.17,.33,0,.02,KIRMIZI);s(.275,.2,.33,.55,0,.02,PARLAK,metal=.8);s(.2,.03,.55,.88,0,.02,PARLAK,metal=.8);s(.02,.02,.86,1.05,0,.02,ALTIN,5,metal=.8);s(.06,.06,.98,1.02,0,.02,ALTIN,6,metal=.8)
    elif tip=='sisak':  # Rus miğferi: soğan biçimli, uzun uçlu
        s(.29,.28,.16,.28,0,.02,ALTIN,metal=.8);s(.28,.29,.28,.42,0,.02,PARLAK,metal=.85);s(.29,.1,.42,.68,0,.02,PARLAK,metal=.85);s(.1,.015,.68,1.08,0,.02,PARLAK,6,metal=.85);s(.3,.33,-.12,.18,0,-.05,CELIK,8,metal=.5)
    elif tip=='civili':  # sivri tepeli Alman miğferi
        s(.36,.28,.19,.24,0,.04,SIYAH);s(.28,.26,.24,.42,0,.02,SIYAH);s(.26,.1,.42,.54,0,.02,SIYAH);s(.09,.06,.53,.58,0,.02,ALTIN,8,metal=.9);s(.035,.008,.58,.86,0,.02,ALTIN,6,metal=.9);s(.1,.1,.28,.42,0,.24,ALTIN,6,metal=.9)
    elif tip=='ayi':  # İngiliz muhafız kalpağı
        s(.29,.34,.18,.45,0,.02,TUY);s(.34,.33,.45,.8,0,.01,TUY);s(.33,.18,.8,.97,0,.01,TUY)
    elif tip=='ucgen':  # üç köşeli şapka
        s(.26,.24,.2,.44,0,.02,SIYAH);s(.24,.12,.44,.5,0,.02,SIYAH);s(.5,.56,.2,.24,0,.04,SIYAH,3);s(.56,.5,.24,.44,0,.04,SIYAH,3);s(.57,.57,.42,.46,0,.04,BEYAZ,3)
    elif tip=='bizans':  # altın çemberli miğfer, mor sorguç
        s(.29,.28,.16,.27,0,.02,ALTIN,metal=.85);s(.28,.22,.27,.46,0,.02,PARLAK,metal=.8);s(.22,.05,.46,.62,0,.02,ALTIN,metal=.85);s(.03,.1,.6,.95,0,.0,noise('#5b2378',12),6);s(.29,.31,-.12,.18,0,-.06,CELIK,8,metal=.5)
    elif tip=='kasa':  # geniş konik Japon şapkası
        s(.58,.3,.24,.38,0,.02,KOYU,12);s(.3,.03,.38,.54,0,.02,KOYU,12);s(.6,.58,.22,.25,0,.02,KIRMIZI,12)
P.sapka=sapka
C2=lambda i:['skeletal/pers/tunic_coat_01_0%d.png'%q for q in i]
GOM=dort(['skeletal/gaul/tunic_01_0%d.png'%i for i in(1,2,3,4)])
U={'turkiye':dict(s='cicak',d=C2((1,2,3,5))),'osmanli':dict(s='bork',d=C2((1,2,3,5))),'bizans':dict(s='bizans',d=C2((1,2,3,5))),'almanya':dict(s='civili',d=C2((1,2,3,5))),'ingiltere':dict(s='ayi',d=C2((1,2,3,5))),'amerika':dict(s='ucgen',d=C2((1,2,3,5))),'rusya':dict(s='sisak',d=C2((1,2,3,5))),'japonya':dict(s='kasa',d=C2((1,2,3,5))),'cin':dict(han=1)}
BAS=tuple(x for x in TK if x in('helmet','hair','cape','greave'))  # silah ve kalkan kalır, başlık gider
H_='units/han/'
def yap(ad,u):
    P.A=Atlas(3072);k={}
    if u.get('han'):
        k['piyade0']=yap_yaya(H_+'infantry_spearman_e.xml',atla=BAS,tri='pullu');k['kilic0']=yap_yaya(H_+'infantry_swordsman_e.xml',atla=BAS,tri='pullu');k['okcu0']=yap_yaya(H_+'infantry_archer_e.xml',atla=BAS,tri='okcu',sap='kasa',taraf=0)
        k['suvari0']=yap_atli(H_+'cavalry_swordsman_e_m.xml',[('rider',H_+'cavalry_swordsman_e_r.xml',dict(atla=('sheath',)+BAS,tri='pullu'))],tri_at=True);k['kom']=yap_atli(H_+'hero_cavalry_swordsman_liu_bang_m.xml',[('rider',H_+'hero_cavalry_swordsman_liu_bang_r.xml',dict(atla=('hair','greave','helmet'),tri='pullu'))],tri_at=True);u=dict(s='kasa',d=C2((1,2,3,5)));er=None
    else:
        y=dict(atla=BAS+('feather','manipula'),mesh=MB,bed_doku=u['d'],sap=u['s'],taraf=0)
        T3=dict(tri='piyade');k['piyade0']=yap_yaya(G+'infantry_spearman_e.xml',**y,**T3);k['kilic0']=yap_yaya(Q+'infantry_spearman_e.xml' if 0 else R+'infantry_swordsman_e.xml',**{**y,'tri':'pullu','yeni':{'shield':'props/units/shields/scutum_rome_isp_08.xml'} if 0 else None})
        k['okcu0']=yap_yaya(Q+'infantry_archer_e.xml',**{**y,'atla':y['atla']+('pelta','pelte'),'tri':'okcu'})
        b=dict(atla=BAS+('manipula','feather'),mesh=MB,bed_doku=u['d'],sap=(u['s'],0))
        k['suvari0']=yap_atli(R+'cavalry_spearman_e_m.xml',[('rider',G+'cavalry_swordsman_e_r.xml',dict(b,tri='pullu'))],tri_at=True);k['kom']=yap_atli(R+'hero_cavalry_swordsman_scipio_m.xml',[('rider',R+'hero_cavalry_swordsman_scipio_r.xml',dict(b,tri='pullu',atla=('helmet','hair','greave')))],tri_at=True)
    k['er0']=yap_yaya(R+'infantry_swordsman_e.xml',**KAF,tri='okcu',sap=u['s'],taraf=0)
    k['tufek0']=yap_yaya(R+'infantry_swordsman_e.xml',tuf=1,tri='tufekli',sap=u['s'],taraf=0,**{**KAF,'bed_doku':u['d']})
    k['suvT0']=yap_atli(R+'cavalry_spearman_e_m.xml',[('rider',G+'cavalry_swordsman_e_r.xml',dict(atla=TA,mesh=MB,tri='tufekli',sap=(u['s'],0)))],tri_at=True)
    # temel dosyada olmayan kemik kalçaya bağlanır, iskelet büyümez
    for p in k.values():
        n=n0[0] if p.isk is IB else n0[1];h=p.isk.ad.index('hip' if p.isk is IB else 'B0:hip');p.S=[[h if q>=n else q for q in l] for l in p.S]
    del IB.ad[n0[0]:],IA.ad[n0[1]:]
    return k
kaba=lambda m:len(m['I'])>5000
def uzak(m,h,ince=False):
    """uzak beden: aynı yerdeki köşeler birleşir, h üçgene iner; her üçgen durduğu yerin tek rengini alır.
    Normal üçgenden de pay alır: ince kalkanda ön ve arka birbirini götürüp sıfırlamasın (sıfır normal ekranda beyaz patlar)."""
    import fast_simplification as F;from scipy.spatial import cKDTree as KD
    X=m['X']+m['C'];I=m['I'];k=np.round(X/.02).astype(int);_,ilk,te=np.unique(k,axis=0,return_index=True,return_inverse=True);J=te.ravel()[I];J=J[(J[:,0]!=J[:,1])&(J[:,1]!=J[:,2])&(J[:,0]!=J[:,2])]
    P,T=F.simplify(X[ilk].astype(np.float32),J.astype(np.int32),target_count=h,agg=5);print('   uzak',len(I),len(J),'->',len(T))
    A=np.linalg.norm(np.cross(X[I[:,1]]-X[I[:,0]],X[I[:,2]]-X[I[:,0]]),axis=1);iyi=np.where(A>np.percentile(A,25))[0];Z=X[I[iyi]].mean(1);yn_=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);yn_/=np.linalg.norm(yn_,axis=1)[:,None]+1e-12;io=np.cross(X[I[iyi][:,1]]-X[I[iyi][:,0]],X[I[iyi][:,2]]-X[I[iyi][:,0]]);io/=np.linalg.norm(io,axis=1)[:,None]+1e-12;kd,ki=KD(Z).query(P[T].mean(1),k=8);pu=kd/(.02+kd[:,:1])+1.6*(1-np.einsum('ij,ikj->ik',yn_,io[ki]))-np.minimum(A[iyi][ki]/(np.median(A[iyi])*4),1)*.6;e=iyi[ki[np.arange(len(T)),pu.argmin(1)]];v=KD(X).query(P[T.ravel()])[1]
    n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);vn=np.zeros_like(P);[np.add.at(vn,T[:,c],n) for c in range(3)];vn/=np.linalg.norm(vn,axis=1)[:,None]+1e-9
    y={k:w[v] for k,w in m.items() if k!='I'};y['X']=P[T.ravel()].astype(float);yn=np.repeat(n/(np.linalg.norm(n,axis=1)[:,None]+1e-12),3,0);yn[np.abs(yn).sum(1)<.5]=[0,1,0];q=yn*.65+vn[T.ravel()]*.35;y['N']=q/np.linalg.norm(q,axis=1)[:,None];y['UV']=np.repeat(m['UV'][I[e]].mean(1),3,0);y['M']=np.repeat(np.minimum(m['M'][I[e]].max(1),0),3);y['D']=np.repeat(m['D'][I[e]].max(1),3);
    if ince:  # orta uzaklık: üçgenin köşeleri, durduğu asıl üçgenin doku düzlemine izdüşürülür; maden ve parlama korunur
        a,b,c=(X[I[e][:,j]] for j in range(3));U=[m['UV'][I[e][:,j]] for j in range(3)];u=b-a;w=c-a;uu=(u*u).sum(1);ww=(w*w).sum(1);uw=(u*w).sum(1);dt=uu*ww-uw*uw+1e-12;C=P[T];uv=[]
        for j in range(3):
            d=C[:,j]-a;du=(d*u).sum(1);dw=(d*w).sum(1);s=np.clip((ww*du-uw*dw)/dt,-1.2,2.2);t=np.clip((uu*dw-uw*du)/dt,-1.2,2.2);uv.append(U[0]+(U[1]-U[0])*s[:,None]+(U[2]-U[0])*t[:,None])
        y['UV']=np.clip(np.stack(uv,1).reshape(-1,2),0,1);y['M']=np.repeat(m['M'][I[e]].max(1),3);y['N']=q/np.linalg.norm(q,axis=1)[:,None] if 0 else (lambda g:g/np.linalg.norm(g,axis=1)[:,None])(yn*.25+vn[T.ravel()]*.75+1e-6)
    return y,np.arange(3*len(T))
def yaz(yap,U,on='ulke-',liste=()):
    RB=K['piyade0'].bag;[RB.setdefault(a,p.bag[a]) for p in K.values() if p.isk is IB for a in p.bag]
    RA=K['suvari0'].bag;[RA.setdefault(a,p.bag[a]) for p in K.values() if p.isk is IA for a in p.bag]
    D=os.path.abspath('../../model')+'/'
    for ad in list(liste) or U:
        k=yap(ad,U[ad]);A=P.A;y=A.yerles();A.yuk2=y+(-y)%256;A.H=A.yuk2;print(ad,'atlas',A.W,A.yuk2,'kemik',n0,(len(IB.ad),len(IA.ad)),IB.ad[n0[0]:],IA.ad[n0[1]:])
        M={}
        for q,p in k.items():m,f=P.bitir(p,{id(IB):RB,id(IA):RA}[id(p.isk)]);M[q]=m;print(' ',q,len(m['I']),'fark',f.round(2))
        at={'suvari0','suvT0','kom','suvT1','suvN0','suvN1','suvari1','muhafiz1'};oran=A.yuk2/A.W
        json.dump({q:dict(X=m['X'].ravel().round(4).tolist(),A=np.c_[m['N'],m['UV']*[4,4*oran]].ravel().round(3).tolist(),I=m['I'].ravel().tolist(),h=[2000,520] if q in at else [900,240]) for q,m in M.items()},open('lod_g.json','w'))
        c=subprocess.run(['node','lod.mjs'],capture_output=True,text=True);c.returncode and print(c.stderr);L=json.load(open('lod_c.json'));buf=bytearray();ag={}
        def koy(a):
            while len(buf)%4:buf.append(0)
            o=len(buf);buf.extend(a.tobytes());return[o,a.size]
        for q,m in M.items():
            l=[]
            m0=m
            for no,ix in enumerate([m['I'].ravel(),*L[q]]):
                m=m0;ix=np.array(ix)
                if no==2 and kaba(m0):m,ix=uzak(m0,340 if q in at else 230)
                if no==1 and kaba(m0):m,ix=uzak(m0,2300 if q in at else 1500,True)
                v,te=np.unique(ix,return_inverse=True);X=m['X'][v];s=float(np.abs(X).max());g=np.floor(m['G'][v]*255+.5);g[:,0]+=255-g.sum(1)
                l.append(dict(**(dict(y=koy((np.clip(m['Y'][v],-8,8)/8*32767).round().astype('<i2')),**(dict(c=koy((np.clip(np.c_[m['C'][v],np.zeros(len(v))],-.13,.13)/.13*127).round().astype('i1'))) if no==0 else {})) if (no==0 or q in at) and np.abs(m['Y']).max()>0 else {}),s=s,p=koy((X/s*32767).round().astype('<i2')),n=koy((np.c_[m['N'][v],m['M'][v]]*127).round().astype('i1')),u=koy((np.clip(m['UV'][v],0,1)*65535).round().astype('<u2')),d=koy((m['D'][v]*65535).round().astype('<u2')),b=koy(m['S'][v].astype('u1')),w=koy(np.clip(g,0,255).astype('u1')),i=koy(te.ravel().astype('<u2'))))
            ag[q]=dict(is_='a' if q in at else 'b',l=l)
        if not on:ag['tufek1']=ag['tufek0'];ag['nefer1']=ag['nefer0'];ag['er1']=ag['er0'];ag['suvT1']=ag['suvT0'];ag['suvN1']=ag['suvN0']
        h=json.dumps(dict(ag=ag),separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(D+f'{on}{ad}.bin','wb').write(gzip.compress(np.array([len(h)],'<u4').tobytes()+h+bytes(buf),9))
        im=A.ciz()
        for e,o in(('b',1),('k',.5)):boyla(im,int(im.width*o),int(im.height*o),24).save(D+f'{on}{ad}-{e}.webp',quality=80,alpha_quality=70,method=6,exact=True)
        print('  KB',[os.path.getsize(D+f'{on}{ad}{e}')//1024 for e in('.bin','-b.webp','-k.webp')],flush=True)
if __name__=='__main__':yaz(yap,U,liste=sys.argv[1:])
