import ctypes,subprocess,os,numpy as np
S='''#include <math.h>
void r(int n,const float*T,const float*U,int W,int H,float*Z,int*I,float*B){for(int t=0;t<n;t++){const float*p=T+9*t;float x0=p[0],y0=p[1],x1=p[3],y1=p[4],x2=p[6],y2=p[7],d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(fabsf(d)<1e-9)continue;
int a=fmaxf(0,floorf(fminf(x0,fminf(x1,x2)))),b=fminf(W-1,ceilf(fmaxf(x0,fmaxf(x1,x2)))),c=fmaxf(0,floorf(fminf(y0,fminf(y1,y2)))),e=fminf(H-1,ceilf(fmaxf(y0,fmaxf(y1,y2))));
for(int y=c;y<=e;y++)for(int x=a;x<=b;x++){float px=x+.5f,py=y+.5f,w1=((px-x0)*(y2-y0)-(x2-x0)*(py-y0))/d,w2=((x1-x0)*(py-y0)-(px-x0)*(y1-y0))/d,w0=1-w1-w2;if(w0<-1e-4||w1<-1e-4||w2<-1e-4)continue;float z=w0*p[2]+w1*p[5]+w2*p[8];int k=y*W+x;if(z>Z[k]){Z[k]=z;I[k]=t;B[k*3]=w0;B[k*3+1]=w1;B[k*3+2]=w2;}}}}'''
p='/tmp/_ras.so'
if not os.path.exists(p):open('/tmp/_ras.c','w').write(S);subprocess.run(['gcc','-O3','-march=native','-shared','-fPIC','-o',p,'/tmp/_ras.c','-lm'],check=True)
L=ctypes.CDLL(p)
def ras(T,W,H):
    """T: (n,3,3) ekran x,y ve z (büyük=yakın)"""
    T=np.ascontiguousarray(T,np.float32);Z=np.full(W*H,-1e9,np.float32);I=np.full(W*H,-1,np.int32);B=np.zeros(W*H*3,np.float32);f=lambda a:a.ctypes.data_as(ctypes.c_void_p);L.r(len(T),f(T),None,W,H,f(Z),f(I),f(B));return Z.reshape(H,W),I.reshape(H,W),B.reshape(H,W,3)
def ornek(im,u,v):
    import cv2;h,w=im.shape[:2];return cv2.remap(im,(u*w-.5).astype(np.float32),(v*h-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
