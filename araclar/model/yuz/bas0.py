import json,numpy as np,cv2
from cizim import *
K='../../../araclar/model/src/tripo/'
g=json.load(open(K+'bas.json'))['ag'][0];P=np.array(g['P']).reshape(-1,3);U=np.array(g['U']).reshape(-1,2);I=np.array(g['I']).reshape(-1,3);N=np.array(g['N']).reshape(-1,3)
print(P.shape,I.shape,P.min(0),P.max(0));im=cv2.imread(K+'bas.jpeg');print(im.shape)
E3=np.array([[0,0,-1.],[-1,0,0],[0,1,0]])
Q=P@E3.T # z yukarı, yüz -y
def gor(R,ad,s=820):
    q=Q@R.T;T=np.stack([512+q[:,0]*s,512-q[:,2]*s,-q[:,1]*s],1)[I];Z,t,b=ras(T,1024,1024);uv=(U[I][t.clip(0)]*b[...,None]).sum(2);o=ornek(im,uv[...,0],uv[...,1]);o[t<0]=200;cv2.imwrite(ad,o);return Z
c=lambda a:np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]])
Z=gor(np.eye(3),'bas_on.png');gor(c(np.pi/2),'bas_yan.png');np.save('bas_z.npy',Z)
