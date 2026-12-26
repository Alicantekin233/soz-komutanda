# Ülke kıyafetleri: her ülkenin askeri ayrı dosyaya yazılır (model/ulke-*.bin, *.webp). İskelet ve hareketler asker.bin ile ortaktır.
import pisir as P,numpy as np,json,subprocess,gzip,os,sys
from pisir import silindir,noise,PIRINC,CELIK,R,G,Q,M_,KAF,TA,TK,MB,CEKET,AT,dort,yap_yaya,yap_atli,IB,IA,IF,K
from kur import Atlas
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
    P.A=Atlas(2048);k={}
    if u.get('han'):
        k['piyade0']=yap_yaya(H_+'infantry_spearman_e.xml');k['kilic0']=yap_yaya(H_+'infantry_swordsman_e.xml');k['okcu0']=yap_yaya(H_+'infantry_archer_e.xml')
        k['suvari0']=yap_atli(H_+'cavalry_swordsman_e_m.xml',[('rider',H_+'cavalry_swordsman_e_r.xml',dict(atla=('sheath',)))],at_doku=AT);k['kom']=yap_atli(H_+'hero_cavalry_swordsman_liu_bang_m.xml',[('rider',H_+'hero_cavalry_swordsman_liu_bang_r.xml',{})]);u=dict(s='kasa',d=C2((1,2,3,5)));er=None
    else:
        y=dict(atla=BAS+('feather','manipula'),mesh=MB,bed_doku=u['d'],sap=u['s'],taraf=0)
        k['piyade0']=yap_yaya(G+'infantry_spearman_e.xml',**y);k['kilic0']=yap_yaya(Q+'infantry_spearman_e.xml' if 0 else R+'infantry_swordsman_e.xml',**{**y,'yeni':{'shield':'props/units/shields/scutum_rome_isp_08.xml'} if 0 else None})
        k['okcu0']=yap_yaya(Q+'infantry_archer_e.xml',**{**y,'atla':y['atla']+('pelta','pelte')})
        b=dict(atla=BAS+('manipula','feather'),mesh=MB,bed_doku=u['d'],sap=(u['s'],0))
        k['suvari0']=yap_atli(R+'cavalry_spearman_e_m.xml',[('rider',G+'cavalry_swordsman_e_r.xml',dict(b))],at_doku=AT);k['kom']=yap_atli(R+'hero_cavalry_swordsman_scipio_m.xml',[('rider',R+'hero_cavalry_swordsman_scipio_r.xml',dict(b,atla=('helmet','hair','greave')))])
    k['er0']=yap_yaya(R+'infantry_swordsman_e.xml',**{**KAF,'mesh':'skeletal/new/m_pants_tunic_short.dae','bed_doku':GOM},sap=u['s'],taraf=0)
    k['tufek0']=yap_yaya(R+'infantry_swordsman_e.xml',tuf=1,sap=u['s'],taraf=0,**{**KAF,'bed_doku':u['d']})
    k['suvT0']=yap_atli(R+'cavalry_spearman_e_m.xml',[('rider',G+'cavalry_swordsman_e_r.xml',dict(atla=TA,mesh=MB,bed_doku=u['d'],sap=(u['s'],0)))],at_doku=AT)
    # temel dosyada olmayan kemik kalçaya bağlanır, iskelet büyümez
    for p in k.values():
        n=n0[0] if p.isk is IB else n0[1];h=p.isk.ad.index('hip' if p.isk is IB else 'B0:hip');p.S=[[h if q>=n else q for q in l] for l in p.S]
    del IB.ad[n0[0]:],IA.ad[n0[1]:]
    return k
if __name__=='__main__':
    RB=K['piyade0'].bag;[RB.setdefault(a,p.bag[a]) for p in K.values() if p.isk is IB for a in p.bag]
    RA=K['suvari0'].bag;[RA.setdefault(a,p.bag[a]) for p in K.values() if p.isk is IA for a in p.bag]
    D=os.path.abspath('../../model')+'/'
    for ad in sys.argv[1:] or U:
        k=yap(ad,U[ad]);A=P.A;y=A.yerles();A.yuk2=y+(-y)%256;A.H=A.yuk2;print(ad,'atlas',A.W,A.yuk2,'kemik',n0,(len(IB.ad),len(IA.ad)),IB.ad[n0[0]:],IA.ad[n0[1]:])
        M={}
        for q,p in k.items():m,f=P.bitir(p,{id(IB):RB,id(IA):RA}[id(p.isk)]);M[q]=m;print(' ',q,len(m['I']),'fark',f.round(2))
        at={'suvari0','suvT0','kom'};oran=A.yuk2/A.W
        json.dump({q:dict(X=m['X'].ravel().round(4).tolist(),A=np.c_[m['N'],m['UV']*[4,4*oran]].ravel().round(3).tolist(),I=m['I'].ravel().tolist(),h=[2000,520] if q in at else [900,240]) for q,m in M.items()},open('lod_g.json','w'))
        c=subprocess.run(['node','lod.mjs'],capture_output=True,text=True);c.returncode and print(c.stderr);L=json.load(open('lod_c.json'));buf=bytearray();ag={}
        def koy(a):
            while len(buf)%4:buf.append(0)
            o=len(buf);buf.extend(a.tobytes());return[o,a.size]
        for q,m in M.items():
            l=[]
            for ix in [m['I'].ravel(),*L[q]]:
                ix=np.array(ix);v,te=np.unique(ix,return_inverse=True);X=m['X'][v];s=float(np.abs(X).max());g=np.floor(m['G'][v]*255+.5);g[:,0]+=255-g.sum(1)
                l.append(dict(s=s,p=koy((X/s*32767).round().astype('<i2')),n=koy((np.c_[m['N'][v],m['M'][v]]*127).round().astype('i1')),u=koy((np.clip(m['UV'][v],0,1)*65535).round().astype('<u2')),d=koy((m['D'][v]*65535).round().astype('<u2')),b=koy(m['S'][v].astype('u1')),w=koy(np.clip(g,0,255).astype('u1')),i=koy(te.ravel().astype('<u2'))))
            ag[q]=dict(is_='a' if q in at else 'b',l=l)
        h=json.dumps(dict(ag=ag),separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(D+f'ulke-{ad}.bin','wb').write(gzip.compress(np.array([len(h)],'<u4').tobytes()+h+bytes(buf),9))
        im=A.ciz()
        for e,o in(('b',1),('k',.5)):im.resize((int(im.width*o),int(im.height*o)),3).save(D+f'ulke-{ad}-{e}.webp',quality=80,alpha_quality=70,method=6,exact=True)
        print('  KB',[os.path.getsize(D+f'ulke-{ad}{e}')//1024 for e in('.bin','-b.webp','-k.webp')],flush=True)
