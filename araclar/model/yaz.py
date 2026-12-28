import pickle,json,subprocess,gzip,numpy as np,os
from PIL import Image
from kur import boyla
M,HR,KE,TK=pickle.load(open('ara.pkl','rb'));buyuk={'suvari0','suvari1','kom','muhafiz1','suvT0','suvT1','suvN0','suvN1'}
json.dump({k:dict(X=m['X'].ravel().round(4).tolist(),A=np.c_[m['N'],m['UV']*[8,6.5]].ravel().round(3).tolist(),I=m['I'].ravel().tolist(),h=[3200,900] if k=='fil1' else [2000,520] if k in buyuk else [900,240]) for k,m in M.items()},open('lod_g.json','w'))
print(subprocess.run(['node','lod.mjs'],capture_output=True,text=True));L=json.load(open('lod_c.json'))
buf=bytearray();bas={'ag':{},'hr':{}}
def koy(a):
    while len(buf)%4:buf.append(0)
    o=len(buf);buf.extend(a.tobytes());return[o,a.size]
for k,m in M.items():
    l=[]
    for q,ix in enumerate([m['I'].ravel() if k=='fil1' else L[k][0],*L[k]]):  # insan ve atın ayrıntılısı artık model/tripo.bin içinde; buradakiler yedek
        ix=np.array(ix);u,te=np.unique(ix,return_inverse=True);X=m['X'][u];s=float(np.abs(X).max());G=m['G'][u].copy()
        g=np.floor(G*255+.5);g[:,0]+=255-g.sum(1)
        l.append(dict(s=s,p=koy((X/s*32767).round().astype('<i2')),n=koy((np.c_[m['N'][u],m['M'][u]]*127).round().astype('i1')),u=koy((np.clip(m['UV'][u],0,1)*65535).round().astype('<u2')),d=koy((m['D'][u]*65535).round().astype('<u2')),b=koy(m['S'][u].astype('u1')),w=koy(np.clip(g,0,255).astype('u1')),i=koy(te.ravel().astype('<u2'))))
    bas['ag'][k]=dict(is_=TK[k],l=l)
for k,(kar,kl) in HR.items():bas['hr'][k]=dict(k=kar.shape[1],f=kar.shape[0],v=koy(kar.reshape(-1).astype('<f2')),kl=kl)
h=json.dumps(bas,separators=(',',':')).encode();h+=b' '*(-len(h)%4);D=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))+'/model/';os.makedirs(D,exist_ok=True)
open(D+'asker.bin','wb').write(gzip.compress(np.array([len(h)],'<u4').tobytes()+h+bytes(buf),9));print('bin',os.path.getsize(D+'asker.bin')//1024,'KB ham',len(buf)//1024)
im=Image.open('atlas.png');print(im.size)
for ad,o in(('b',1),('k',.5)):
    t=boyla(im,int(im.width*o),int(im.height*o),24);t.save(D+f'asker-{ad}.webp',quality=80,alpha_quality=70,method=6,exact=True);print(ad,t.size,os.path.getsize(D+f'asker-{ad}.webp')//1024)
