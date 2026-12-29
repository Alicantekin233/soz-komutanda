// Söz beynini eğitir. gcc -O3 -march=native -ffast-math egit.c -o egit -lm ; ./egit ozet.txt cikti.bin [tur]
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
#define M 32768
#define D 32
#define MF 700
static float E[M][D],O[200][D],B[200];static char et[200][24];static int ne=0;
static uint32_t rs=88172645;static inline uint32_t rn(){rs^=rs<<13;rs^=rs>>17;rs^=rs<<5;return rs;}static inline float ru(){return rn()/4294967296.0f;}
static int H(char on,const char*a,int na,const char*b,int nb){uint32_t h=2166136261u;h^=(unsigned char)on;h*=16777619u;for(int i=0;i<na;i++){h^=(unsigned char)a[i];h*=16777619u;}if(b){h^='_';h*=16777619u;for(int i=0;i<nb;i++){h^=(unsigned char)b[i];h*=16777619u;}}return h%M;}
#define mn(a,b) ((a)<(b)?(a):(b))
static int oz(char*s,int*f){char*T[64];int L[64],n=0,k=0;for(char*p=s;*p&&n<64;){char*q=p;while(*q&&*q!=' ')q++;T[n]=p;L[n++]=q-p;if(!*q)break;p=q+1;}
 for(int i=0;i<n&&k<MF-60;i++){char*t=T[i];int l=L[i];f[k++]=H('w',t,l,0,0);f[k++]=H('p',t,mn(l,4),0,0);if(l>5)f[k++]=H('q',t,6,0,0);char x[40];x[0]='<';memcpy(x+1,t,l);x[l+1]='>';for(int j=0;j+3<=l+2;j++)f[k++]=H('3',x+j,3,0,0);for(int j=0;j+4<=l+2;j++)f[k++]=H('4',x+j,4,0,0);
  if(i+1<n){f[k++]=H('b',t,mn(l,4),T[i+1],mn(L[i+1],4));f[k++]=H('c',t,l,T[i+1],L[i+1]);}if(i+2<n)f[k++]=H('s',t,mn(l,4),T[i+2],mn(L[i+2],4));}
 if(n==1)f[k++]=H('t',"ek",2,0,0);return k;}
static float ileri(int*f,int k,float*v,float*p){memset(v,0,D*4);for(int i=0;i<k;i++)for(int j=0;j<D;j++)v[j]+=E[f[i]][j];for(int j=0;j<D;j++)v[j]/=k;float mx=-1e9,t=0;for(int e=0;e<ne;e++){float x=B[e];for(int j=0;j<D;j++)x+=v[j]*O[e][j];p[e]=x;if(x>mx)mx=x;}for(int e=0;e<ne;e++)t+=p[e]=expf(p[e]-mx);for(int e=0;e<ne;e++)p[e]/=t;return t;}
int main(int c,char**a){FILE*F=fopen(a[1],"r");char*bf=0;size_t bn=0;int N=0,kap=1<<22;char**S=malloc(kap*8);int*Y=malloc(kap*4);while(getline(&bf,&bn,F)>0){bf[strcspn(bf,"\n")]=0;char*t=strchr(bf,'\t');if(!t)continue;*t=0;int e=0;while(e<ne&&strcmp(et[e],bf))e++;if(e==ne)strcpy(et[ne++],bf);S[N]=strdup(t+1);Y[N++]=e;}
 for(int i=N-1;i>0;i--){int j=rn()%(i+1);char*s=S[i];S[i]=S[j];S[j]=s;int y=Y[i];Y[i]=Y[j];Y[j]=y;}
 int V=N/50,TUR=c>3?atoi(a[3]):4;for(int i=0;i<M;i++)for(int j=0;j<D;j++)E[i][j]=(ru()-.5f)/D;int f[MF],g[MF];float v[D],p[200],gr[D];long ad=0,top=(long)(N-V)*TUR;
 for(int t=0;t<TUR;t++){double ky=0;for(int i=V;i<N;i++,ad++){float h=.45f*(1-(float)ad/top)+1e-4f;int k0=oz(S[i],g),k=0;/* özellik düşürme: ağ tek sözcüğe bel bağlamasın */for(int j=0;j<k0;j++)if(rn()%100>=22)f[k++]=g[j];if(!k)continue;ileri(f,k,v,p);ky-=logf(p[Y[i]]+1e-9);memset(gr,0,sizeof gr);for(int e=0;e<ne;e++){/* yumuşak hedef: aşırı eminlik önlenir */float hd=e==Y[i]?.94f:.06f/(ne-1),d=(hd-p[e])*h;for(int j=0;j<D;j++){gr[j]+=d*O[e][j];O[e][j]+=d*v[j];}B[e]+=d*.05f;}for(int q=0;q<k;q++)for(int j=0;j<D;j++)E[f[q]][j]+=gr[j]/k;}
  int ok=0;for(int i=0;i<V;i++){int k=oz(S[i],f);ileri(f,k,v,p);int b=0;for(int e=1;e<ne;e++)if(p[e]>p[b])b=e;ok+=b==Y[i];}printf("tur %d kayıp %.3f ayrılan örnekte doğruluk %.2f%%\n",t+1,ky/(N-V),100.0*ok/V);fflush(stdout);}
 float me=0,mo=0;for(int i=0;i<M;i++)for(int j=0;j<D;j++)me=fmaxf(me,fabsf(E[i][j]));/* uçlar kırpılır, küçükler ezilmesin */{float s=0;for(int i=0;i<M;i++)for(int j=0;j<D;j++)s+=E[i][j]*E[i][j];s=sqrtf(s/(M*D))*7;if(s<me)me=s;}for(int e=0;e<ne;e++)for(int j=0;j<D;j++)mo=fmaxf(mo,fabsf(O[e][j]));
 FILE*G=fopen(a[2],"wb");char*bs=malloc(20000);int n=sprintf(bs,"{\"m\":%d,\"d\":%d,\"se\":%.8g,\"so\":%.8g,\"et\":[",M,D,me/127,mo/127);for(int e=0;e<ne;e++)n+=sprintf(bs+n,"%s\"%s\"",e?",":"",et[e]);n+=sprintf(bs+n,"],\"bi\":[");for(int e=0;e<ne;e++)n+=sprintf(bs+n,"%s%.4f",e?",":"",B[e]);n+=sprintf(bs+n,"]}");uint32_t u=n;fwrite(&u,4,1,G);fwrite(bs,1,n,G);
 for(int i=0;i<M;i++)for(int j=0;j<D;j++){float x=roundf(E[i][j]/me*127);int8_t q=x>127?127:x<-127?-127:x;fwrite(&q,1,1,G);}for(int e=0;e<ne;e++)for(int j=0;j<D;j++){int8_t q=roundf(O[e][j]/mo*127);fwrite(&q,1,1,G);}fclose(G);}
