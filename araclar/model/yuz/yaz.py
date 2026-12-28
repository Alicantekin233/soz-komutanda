import numpy as np,json,gzip,cv2,struct
from PIL import Image
K='../../../model/';H=[];b=bytearray()
def ek(a):
    global b
    while len(b)%4:b+=b'\0'
    o=len(b);b+=a.tobytes();return [o,a.size]
q=lambda a,s:np.clip(np.round(a*s*32767),-32767,32767).astype(np.int16)
for a in('asker','kidemli','genc','cavus'):
    z=np.load('cik/'+a+'.npz');B=json.loads(str(z['bilgi']));n=len(z['P']);u8=lambda x:np.clip(np.round(x*255),0,255).astype(np.uint8)
    PT=np.c_[z['P']/1.0,z['tip']/8];NJ=np.c_[z['N'],np.clip(z['j'],0,1)];UV=np.c_[z['uv'],z['u2']];tm=float(max(1,z['t'].max()));TW=np.c_[z['t']/tm,z['w']]
    m=max(np.abs(z[k]).max() for k in 'bog');h=dict(ad=a,n=n,**B,tm=tm,mm=float(m),p=ek(q(PT,1)),nj=ek(np.clip(np.round(NJ*127),-127,127).astype(np.int8)),uv=ek(q(UV,.5) if (np.abs(z['uv'])>1).any() else q(UV,.5)),tw=ek(u8(TW)),b=ek(q(np.c_[z['b'],np.zeros(n)]/m,1)),o=ek(q(np.c_[z['o'],np.zeros(n)]/m,1)),g=ek(q(np.c_[z['g'],np.zeros(n)]/m,1)),i=ek(z['F'].astype(np.uint16)));H.append(h)
    im=Image.open(a+'.jpg');im.resize((1024,1024),Image.LANCZOS).save(K+f'yuz-{a}-b.webp',quality=86);im.resize((640,640),Image.LANCZOS).save(K+f'yuz-{a}-k.webp',quality=84)
Image.open('../../../araclar/model/src/tripo/bas.jpeg').convert('RGB').resize((1024,1024),Image.LANCZOS).save(K+'yuz-bas.webp',quality=82)
j=json.dumps(H,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(K+'yuz.bin','wb').write(gzip.compress(struct.pack('<I',len(j))+j+bytes(b),9))
