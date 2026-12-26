import onnxruntime as ort,soundfile as sf,numpy as np,glob
def yuk(v):
    d=glob.glob(f'tts/{v}/*/')[0];s=ort.InferenceSession(glob.glob(d+'*.onnx')[0]);K={}
    for l in open(d+'tokens.txt',encoding='utf8'):
        l=l.rstrip('\n');a,b=l.rsplit(' ',1);K[a or ' ']=int(b)
    return s,K
def soyle(m,ph,L=1.,n=.8,w=.9):
    s,K=m;ids=[K['^'],K['_']]
    for c in ph:
        if c not in K:print('yok',repr(c));continue
        ids+=[K[c],K['_']]
    ids.append(K['$']);inp={'input':np.array([ids],np.int64),'input_lengths':np.array([len(ids)],np.int64),'scales':np.array([n,L,w],np.float32)}
    if any(i.name=='sid' for i in s.get_inputs()):inp['sid']=np.array([0],np.int64)
    return s.run(None,inp)[0].squeeze()
T={'allah':'aɫːˈaːh! aɫːˈaːh! aɫːˈaːh! aɫːˈaːh!','allahl':'alːˈaːh! alːˈaːh! alːˈaːh!','ya':'jaː aɫːˈaːh!','hucum':'hydʒˈuːm!','haydi':'hˈajdi asɫanɫˈaɾ!','vurun':'vuɾˈun!','ileri':'ileɾˈi!','ha':'hˈaːː! hˈaːː! hˈaːː!','ah':'ˈaːh! ˈaːh!'}
if __name__=='__main__':
    for v in('fahrettin','fettah'):
        m=yuk(v)
        for k,ph in T.items():
            for n in range(6):
                x=soyle(m,ph,[1.,1.2,1.4,1.1,1.3,1.6][n]);sf.write(f'ham/{v}_{k}_{n}.wav',x/np.abs(x).max()*.9,22050)
            print(v,k,len(x)/22050)
