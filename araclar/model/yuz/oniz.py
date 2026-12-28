import sys,json
from cizim import *
import cv2
def kare(a,jaw=0,bl=0,of=0,gr=0,yaw=0,s=900,W=560):
    z=np.load('cik/'+a+'.npz');P=z['P'].copy();b=json.loads(str(z['bilgi']));P=P+z['b']*bl+z['o']*of+z['g']*gr;m=np.array(b['mens']);t=jaw*z['j'];d=P-m;c,s_=np.cos(t),np.sin(t);y=d[:,1]*c+d[:,2]*-s_*-1*0+d[:,1]*0;
    # çene x ekseni çevresinde döner: aşağı ve geri
    y=d[:,1]*c-d[:,2]*s_;zz=d[:,1]*s_+d[:,2]*c;P=np.c_[P[:,0],m[1]+y,m[2]+zz]
    N=z['N'];F=z['F'];ca,sa=np.cos(yaw),np.sin(yaw);R=np.array([[ca,-sa,0],[sa,ca,0],[0,0,1]]);q=P@R.T;n=N@R.T
    T=np.stack([W/2+q[:,0]*s,W*.5-q[:,2]*s,-q[:,1]*s],1)[F];Z,t,B=ras(T,W,W);I=F[t.clip(0)];g=lambda A:(A[I]*B[...,None]).sum(2)
    uv=g(z['uv']);nn=g(n);nn/=np.linalg.norm(nn,axis=2)[...,None]+1e-9;tip=z['tip'][I[...,0]];foto=cv2.imread(a+'.jpg');bas=cv2.imread('../../../araclar/model/src/tripo/bas.jpeg')
    lin=lambda c:(c/255.)**2.2;A=lin(ornek(foto,uv[...,0],uv[...,1]));Bk=lin(ornek(bas,uv[...,0],uv[...,1]))*g(z['t'])[...,::-1]
    u2=g(z['u2']);w_=g(z['w'][:,None]);Bk=Bk*(1-w_)+lin(ornek(foto,u2[...,0],u2[...,1]))*w_;c=np.where((tip==1)[...,None],Bk,A);c=np.where((tip==4)[...,None],A*g(z['t']),c)
    rr=np.hypot(uv[...,0],uv[...,1]);ir=np.array(b['iris'])[::-1]**2.2;go=np.where((rr<.18)[...,None],.005,np.where((rr<.45)[...,None],ir,np.array([.62,.66,.72])));c=np.where((tip==2)[...,None],go,c);c=np.where((tip==3)[...,None],np.array([.45,.6,.68]),c)
    L=np.array([.5,-.75,.55]);L/=np.linalg.norm(L);l=(nn@L).clip(0,1)*.75+.45*(nn[...,2]*.5+.5)+.12;c=c*l[...,None];c[t<0]=.3;return ((c.clip(0,1)**(1/2.2))*255).astype(np.uint8)
if __name__=='__main__':
    a=sys.argv[1];cv2.imwrite('/tmp/r.png',np.vstack([np.hstack([kare(a),kare(a,yaw=.6),kare(a,yaw=1.3)]),np.hstack([kare(a,bl=1),kare(a,jaw=.38,of=1,gr=.8,yaw=.3),kare(a,of=1,gr=.5)])]))
