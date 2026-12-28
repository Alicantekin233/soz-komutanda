import json,sys,numpy as np,cv2,trimesh
from scipy.interpolate import RBFInterpolator
from scipy.sparse import coo_matrix,diags
from scipy.sparse.linalg import spsolve
from scipy.spatial import cKDTree
from shapely.geometry import Polygon,Point
from cizim import *
K='../../../araclar/model/src/tripo/'
g=json.load(open(K+'bas.json'))['ag'][0];P0=np.array(g['P']).reshape(-1,3);U0=np.array(g['U']).reshape(-1,2);I0=np.array(g['I']).reshape(-1,3);E3=np.array([[0,0,-1.],[-1,0,0],[0,1,0]]);Q0=P0@E3.T;bim=cv2.imread(K+'bas.jpeg')
bag=json.load(open('bag.json'));S0=820
def dongu(e):
    n={};[ (n.setdefault(a,[]).append(b),n.setdefault(b,[]).append(a)) for a,b in e];s=[min(n)]
    while True:
        c=[x for x in n[s[-1]] if x not in s]
        if not c:return s
        s.append(c[0])
OVAL=dongu(bag['FACEMESH_FACE_OVAL'])
def halka(kenar):  # dudak ve göz: tesselasyonun delik sınırı
    pass
# üçgenler: komşuluk çizgisinden
E={tuple(sorted(e)) for e in bag['FACEMESH_TESSELATION']};n={}
for a,b in E:n.setdefault(a,set()).add(b);n.setdefault(b,set()).add(a)
T=sorted({tuple(sorted((a,b,c))) for a,b in E for c in n[a]&n[b]})
def sinir(T):
    c={}
    for t in T:
        for a,b in((t[0],t[1]),(t[1],t[2]),(t[2],t[0])):c.setdefault(tuple(sorted((a,b))),[]).append(1)
    e=[k for k,v in c.items() if len(v)==1];L=[];m={}
    for a,b in e:m.setdefault(a,[]).append(b);m.setdefault(b,[]).append(a)
    gor=set()
    for s in m:
        if s in gor:continue
        l=[s];gor.add(s)
        while True:
            q=[x for x in m[l[-1]] if x not in gor]
            if not q:break
            l.append(q[0]);gor.add(q[0])
        L.append(l)
    return sorted(L,key=len),max(map(len,c.values()))
if __name__=='__main__':
    L,mx=sinir(T);print(len(T),mx,[len(l) for l in L]);print(L)
    m=sum((np.load(a+'.npy') for a in('asker','genc')));
    print('oval',OVAL)
