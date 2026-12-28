from oku import *
import json,gzip,sys,re
from PIL import Image
Zy=np.array([[1,0,0],[0,0,1],[0,-1,0.]])  # z yukarı, yüz -y  ->  y yukarı, yüz +z
OLC=2.62/4.5
class Atlas:
    def __init__(s,W=4096,H=2048):s.W=W;s.H=H;s.k={};s.is_=[]
    def ekle(s,dos,kn,bas=None):
        a=(tuple(dos),kn)
        if a not in s.k:s.k[a]=len(s.is_);s.is_.append((dos,kn))
        return s.k[a]
    def yerles(s):
        sir=sorted(range(len(s.is_)),key=lambda i:(-s.is_[i][1],-len(s.is_[i][0])));x=y=0;h=0;s.yer={}
        for i in sir:
            d,k=s.is_[i];w=k*len(d)
            if x+w>s.W:x=0;y+=h;h=0
            if h==0:h=k
            s.yer[i]=(x,y);x+=w
        s.yuk=y+h;return s.yuk
    def ciz(s):
        im=Image.new('RGBA',(s.W,s.H),(128,128,128,255))
        for i,(d,k) in enumerate(s.is_):
            for j,f in enumerate(d):
                t=boyla(resim(f),k,k) if not callable(f) else f(k);im.paste(t,(s.yer[i][0]+j*k,s.yer[i][1]))
        return im
# Kanallar ayrı küçülür: PIL saydam yerin rengini siyaha düşürür, oysa saydamlık burada takım rengi maskesidir
def boyla(im,w,h,taban=0):
    k=[c.resize((w,h),Image.LANCZOS) for c in im.convert('RGBA').split()]
    if taban:k[3]=k[3].point(lambda v:max(v,taban))
    return Image.merge('RGBA',k)
def resim(f):
    if f.startswith('/'):return Image.open(f).convert('RGBA')
    im=Image.open(dosya('textures/skins/'+f)).convert('RGBA');r=np.array(im);
    a=Image.fromarray(r[...,3]);rgb=Image.fromarray(r[...,:3]);return Image.merge('RGBA',(*rgb.split(),a))
class Iskelet: # kemik adı -> sıra
    def __init__(s):s.ad=[]
    def no(s,a):
        if a not in s.ad:s.ad.append(a)
        return s.ad.index(a)
class Parca:
    """birleştirilmiş model: köşe listesi (üçgen çorbası, sonra kaynaklanır)"""
    def __init__(s,isk,atl):s.isk=isk;s.atl=atl;s.X=[];s.N=[];s.U=[];s.T=[];s.S=[];s.G=[];s.K=[];s.M=[];s.Y=[];s.C=[];s.bag={}
    def ekle(s,X,N,U,doku,kn,kemik,renk=0,metal=0,yuz=None,kap=None):
        # kemik: her köşe için [(ad,ağırlık)] ya da tek ad
        n=len(X);U=U.copy();tr=U.reshape(-1,3,2);tr-=np.floor(tr.min(1)+1e-4)[:,None];U=np.clip(tr.reshape(-1,2),0,1);t=s.atl.ekle(doku,kn);s.X.append(X);s.N.append(N);s.U.append(U);s.T+= [t]*n;s.M+=[metal]*n;s.Y.append(np.zeros((n,4)) if yuz is None else yuz);s.C.append(np.zeros((n,3)) if kap is None else kap)
        for i in range(n):
            l=[(kemik,1.)] if isinstance(kemik,str) else kemik[i];l=[(s.isk.no(a),w) for a,w in l]+[(0,0.)]*4;s.S.append([a for a,_ in l[:4]]);s.G.append([w for _,w in l[:4]])
METAL=re.compile('helmet|weapons/(gladius|spatha|csword)|weap_csword|blade|boss|greave|crest_b|cuirass')
def taktir(p,f,on,nok,dunya,kn,on_ek='',sec=0,atla=(),dokular=None,iskAd=None,der=0):
    """aktör f'yi nok (4x4, bağ duruşunda) noktasına, on kemiğine tak"""
    a=aktor(f,sec)
    if a['ag'] is None:print('   ağ yok',f)
    M=nok
    if a['ag']:
        d=Dae('meshes/'+a['ag']);W=d.dunya();k=kn(f,a)
        tex=dokular(f,a) if dokular and dokular(f,a) else [a['doku']]
        for m in d.ag():
            if m['D'] and iskAd and 'capes' in f and re.match('B\\d',on_ek):
                # pelerin kemikleri olmayan binici: pelerin omuza ve göğse bağlanır, eyerin üstünde biter
                X,N=bagla(m,d);a_=np.clip(3.35-X[:,2],0,None);X=X.copy();X[:,2]+=a_*.45;X[:,1]+=a_*.16
                X=X@M[:3,:3].T+M[:3,3];N=N@M[:3,:3].T;N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
                p.ekle(X,N,m['U'],tex,k,[[(on_ek+('chest' if q.startswith('cape') else q),w) for q,w in l] for l in m['D']],metal=-1 if a['mal'].startswith('basic_trans') else 0);continue
            if m['D'] and iskAd and all(x in iskAd for x in set(q for l in m['D'] for q,_ in l)):
                # aynı iskelete giydirilmiş (pelerin, eyer örtüsü): bağ duruşu matrisleri mesh'in kendi iskeletinden
                p.ekle(*bagla(m,d),m['U'],tex,k,[[(on_ek+q,w) for q,w in l] for l in m['D']],metal=-1 if a['mal'].startswith('basic_trans') else 0);continue
            X=m['X'] if not m['D'] else bagla(m,d)[0];N=m['N'] if not m['D'] else bagla(m,d)[1]
            X=X@M[:3,:3].T+M[:3,3];R=np.linalg.inv(M[:3,:3]).T;N=N@R.T;N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
            p.ekle(X,N,m['U'],tex,k,on,metal=-1 if a['mal'].startswith('basic_trans') else 1 if METAL.search(f+a['ag']) else 0)
        for (ap,_),g in a['taki'].items():
            if any(x in g for x in atla) or der>3:continue
            q=np.eye(4) if ap=='root' else W.get('prop-'+ap,W.get('prop_'+ap))
            if q is None:print('   nokta yok',ap,g);continue
            taktir(p,g,on,M@q,dunya,kn,on_ek,sec,atla,dokular,iskAd,der+1)
def bagla(m,d):
    """deri konumlarını bağ duruşunda (kemik dünya matrisi × ters bağ) hesapla"""
    ad,B=m['bag'];W=d.dunya();F=[W[a]@b if a in W else b for a,b in zip(ad,B)];ix={a:i for i,a in enumerate(ad)};X=np.c_[m['X'],np.ones(len(m['X']))];Y=np.zeros((len(X),3));Q=np.zeros_like(Y)
    for i,l in enumerate(m['D']):
        for a,w in l:G=F[ix[a]];Y[i]+=w*(G@X[i])[:3];Q[i]+=w*(G[:3,:3]@m['N'][i])
    return Y,Q/(np.linalg.norm(Q,axis=1)[:,None]+1e-9)
