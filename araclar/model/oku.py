import subprocess,os,re,numpy as np
from lxml import etree
P='binaries/data/mods/public/art/';REPO=os.environ['OYUN_0AD'];C=os.path.dirname(os.path.abspath(__file__))+'/src/'
def dosya(f):
    y=C+f
    if not os.path.exists(y):
        r=subprocess.run(['git','show','HEAD:'+P+f],cwd=REPO,capture_output=True)
        if r.returncode:raise FileNotFoundError(f)
        os.makedirs(os.path.dirname(y),exist_ok=True);open(y,'wb').write(r.stdout)
    return y
NS='{http://www.collada.org/2005/11/COLLADASchema}'
def dizi(e):return np.array((e.text or '').split(),dtype=float)
class Dae:
    def __init__(s,f):
        s.r=etree.parse(dosya(f),etree.XMLParser(huge_tree=True)).getroot();s.id={e.get('id'):e for e in s.r.iter() if e.get('id')}
        s.dug={};s.anne={};s.yer={};s.bul=[];s.adlar=[]
        vs=s.r.find(f'.//{NS}visual_scene')
        def gez(n,anne):
            k=n.get('id') or n.get('name');M=np.eye(4)
            for c in n:
                t=c.tag.replace(NS,'')
                if t=='matrix':M=M@dizi(c).reshape(4,4)
                elif t=='translate':T=np.eye(4);T[:3,3]=dizi(c);M=M@T
                elif t=='rotate':
                    v=dizi(c);a=np.radians(v[3]);x=v[:3]/(np.linalg.norm(v[:3])or 1);K=np.array([[0,-x[2],x[1]],[x[2],0,-x[0]],[-x[1],x[0],0]]);T=np.eye(4);T[:3,:3]=np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K;M=M@T
                elif t=='scale':M=M@np.diag([*dizi(c),1])
            s.dug[k]=M;s.anne[k]=anne;s.yer[k]=n.get('name') or k;s.adlar.append(k)
            for c in n:
                t=c.tag.replace(NS,'')
                if t in('instance_geometry','instance_controller'):s.bul.append((k,t,c.get('url')[1:]))
                if t=='node':gez(c,k)
        for n in vs.findall(NS+'node'):gez(n,None)
        s.kan={}
        for ch in s.r.iter(NS+'channel'):
            h=ch.get('target').split('/')
            if len(h)<2 or h[1] not in('transform','matrix') or h[0] not in s.dug:continue
            sm=s.id[ch.get('source')[1:]];g={i.get('semantic'):i.get('source')[1:] for i in sm.findall(NS+'input')}
            t=dizi(s.id[g['INPUT']].find(NS+'float_array'));m=dizi(s.id[g['OUTPUT']].find(NS+'float_array')).reshape(-1,4,4);s.kan[h[0]]=(t,m)
        s.son=max([k[0][-1] for k in s.kan.values()],default=0);s.bas=min([k[0][0] for k in s.kan.values()],default=0)
    def yerel(s,k,t):
        if t is None or k not in s.kan:return s.dug[k]
        T,m=s.kan[k];i=np.searchsorted(T,t);
        if i<=0:return m[0]
        if i>=len(T):return m[-1]
        a=(t-T[i-1])/(T[i]-T[i-1]);return m[i-1]*(1-a)+m[i]*a
    def dunya(s,t=None):
        W={}
        for k in s.adlar:
            M=s.yerel(k,t);W[k]=W[s.anne[k]]@M if s.anne[k] else M
        return{s.yer[k]:W[k] for k in s.adlar}
    def ag(s):
        """üçgenler: konum, normal, uv, kemik adları+ağırlık (yoksa None); dünya (Z yukarı)"""
        o=[];W={k:None for k in s.adlar}
        for k in s.adlar:W[k]=W[s.anne[k]]@s.dug[k] if s.anne[k] else s.dug[k]
        for k,t,u in s.bul:
            e=s.id[u];der=None
            if t=='instance_controller':
                sk=e.find(NS+'skin');gm=s.id[sk.get('source')[1:]];bs=dizi(sk.find(NS+'bind_shape_matrix')).reshape(4,4);vw=sk.find(NS+'vertex_weights');J=sk.find(NS+'joints');q={i.get('semantic'):i.get('source')[1:] for i in J.findall(NS+'input')}
                na=s.id[q['JOINT']];ad=(na.find(NS+'Name_array') if na.find(NS+'Name_array') is not None else na.find(NS+'IDREF_array')).text.split();ib=dizi(s.id[q['INV_BIND_MATRIX']].find(NS+'float_array')).reshape(-1,4,4)
                sid={}
                for n in s.r.iter(NS+'node'):
                    if n.get('sid'):sid[n.get('sid')]=n.get('name')
                    if n.get('id'):sid.setdefault(n.get('id'),n.get('name'))
                ad=[sid.get(a,a) for a in ad];iw={i.get('semantic'):(i.get('source')[1:],int(i.get('offset'))) for i in vw.findall(NS+'input')};wt=dizi(s.id[iw['WEIGHT'][0]].find(NS+'float_array'));vc=dizi(vw.find(NS+'vcount')).astype(int);v=dizi(vw.find(NS+'v')).astype(int).reshape(-1,2);der=[];p=0
                for n in vc:
                    l=sorted([(wt[b],a) for a,b in v[p:p+n]],reverse=True)[:4];p+=n;top=sum(x[0] for x in l) or 1;der.append([(ad[a],x/top) for x,a in l if x/top>.02])
                bilgi=(ad,ib@bs)
            else:gm=e;bilgi=None
            m=gm.find(NS+'mesh')
            if m is None:continue
            def kay(i):
                f=s.id[i];a=f.find(NS+'float_array');st=int(f.find(f'.//{NS}accessor').get('stride',3));return dizi(a).reshape(-1,st)
            vx=m.find(NS+'vertices');pos=kay([i for i in vx.findall(NS+'input') if i.get('semantic')=='POSITION'][0].get('source')[1:])
            for pr in m:
                tg=pr.tag.replace(NS,'')
                if tg not in('triangles','polylist'):continue
                ins=[(i.get('semantic'),i.get('source')[1:],int(i.get('offset')),i.get('set','0')) for i in pr.findall(NS+'input')];ns=max(i[2] for i in ins)+1;ix=dizi(pr.find(NS+'p')).astype(int).reshape(-1,ns)
                if tg=='polylist':
                    vc=dizi(pr.find(NS+'vcount')).astype(int);l=[];p=0
                    for n in vc:
                        for j in range(1,n-1):l+=[p,p+j,p+j+1]
                        p+=n
                    ix=ix[l]
                vi=ix[:,[i[2] for i in ins if i[0]=='VERTEX'][0]];nn=[i for i in ins if i[0]=='NORMAL'];uu=sorted([i for i in ins if i[0]=='TEXCOORD'],key=lambda i:i[3]);X=pos[vi];N=kay(nn[0][1])[ix[:,nn[0][2]]] if nn else None;U=kay(uu[0][1])[ix[:,uu[0][2]]][:,:2] if uu else np.zeros((len(ix),2))
                if N is None:
                    f=np.cross(X[1::3]-X[::3],X[2::3]-X[::3]);N=np.repeat(f/(np.linalg.norm(f,axis=1)[:,None]+1e-9),3,0)
                if der is None:M=W[k];X=X@M[:3,:3].T+M[:3,3];R=np.linalg.inv(M[:3,:3]).T;N=N@R.T;N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
                o.append(dict(X=X,N=N,U=U,D=[der[i] for i in vi] if der else None,bag=bilgi))
        return o
def aktor(f,sec=0,derin=0):
    """aktör xml'i çöz: ağ, doku, takılar. sec: seçenek sırası"""
    r=dict(mal=(etree.parse(dosya('actors/'+f)).getroot().findtext('material') or '').strip(),ag=None,doku=None,dokular=[],taki={},anim={})
    def isle(v):
        if v.get('file'):
            try:isle_ic(etree.parse(dosya('variants/'+v.get('file'))).getroot())
            except FileNotFoundError:pass
        isle_ic(v)
    def isle_ic(v):
        if v.get('file') and v.getparent() is None:
            isle_ic(etree.parse(dosya('variants/'+v.get('file'))).getroot())
        for e in v:
            if e.tag=='mesh':r['ag']=e.text.strip()
            elif e.tag=='textures':
                for t in e:
                    if t.get('name')=='baseTex':r['doku']=t.get('file')
            elif e.tag=='props':
                for p in e:
                    a=p.get('attachpoint')
                    r['taki'].pop((a,p.get('actor')),None) if 0 else None
                    if a!='root':[r['taki'].pop(k) for k in list(r['taki']) if k[0]==a]
                    if p.get('actor'):r['taki'][(a,p.get('actor'))]=p.get('actor')
            elif e.tag=='animations':
                for a in e:r['anim'].setdefault(a.get('name'),[]).append(a.get('file'))
    for g in etree.parse(dosya('actors/'+f)).getroot().iter('group'):
        vs=[v for v in g.findall('variant') if (v.get('name')or'').lower() not in('death','lightdamage','mediumdamage','heavydamage') and v.get('frequency','1')!='0']
        if not vs:continue
        isle(vs[sec%len(vs)])
        for v in vs:
            for t in v.iter('texture'):
                if t.get('name')=='baseTex' and t.get('file') not in r['dokular']:r['dokular'].append(t.get('file'))
    return r
