# Meydandaki asker sözleri: araclar/ses/meydan/<ses>*.mp3 kayıtlarını sozler.py sırasına göre böler, ses/meydan.bin ve js/meydan-veri.js yazar.
# Kayıtlar ElevenLabs v4 ile üretildi; sözlerin arasında [long pause] vardır. Bölme sessizlikten yapılır, metne uygunluğu whisper ile denetlenir.
# Gerekenler: ffmpeg, numpy, sherpa-onnx ve WHISPER ortam değişkeninde sherpa-onnx-whisper-base klasörü.
import os,re,sys,json,glob,hashlib,difflib,subprocess,numpy as np
K=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../..');D=K+'/araclar/ses/meydan/';sys.path.insert(0,D)
from sozler import SOZ
import sherpa_onnx
W=os.environ['WHISPER']+'/base-';asr=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=W+'encoder.onnx',decoder=W+'decoder.onnx',tokens=W+'tokens.txt',language='tr',num_threads=2)
FS=44100;h=441
sade=lambda t:re.sub(r'[^a-zçğıöşü ]','',re.sub(r'\[[^]]*\]','',t).replace('I','ı').replace('İ','i').lower()).strip()
def pcm(f,sr):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar',str(sr),'-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').astype(float)
def duy(x):
    s=asr.create_stream();s.accept_waveform(16000,np.interp(np.arange(0,len(x),FS/16000),np.arange(len(x)),x).astype('f4'));asr.decode_stream(s);return sade(s.result.text)
def bol(x,N):
    E=np.array([np.sqrt(np.mean(x[i:i+h]**2)) for i in range(0,len(x)-h,h)]);es=max(E.max()*.012,np.percentile(E,8)*2.5);on=E>es;P=[];i=0
    while i<len(on): # .22 sn'den kısa sessizlik aynı parçadır
        if on[i]:
            j=i
            while j<len(on) and on[j:j+22].any():j+=1
            if j-i>=8:P.append([i,j])
            i=j
        i+=1
    return P,E
V={};b=bytearray();sn=0;kotu=[]
for ses,L in SOZ.items():
    for f in sorted(glob.glob(D+ses+'*.mp3')):
        x=pcm(f,FS);P,E=bol(x,len(L));N=len(L);M=len(P);T=[sade(t) for _,t in L];on={}
        def met(a,c):
            if (a,c) not in on:on[a,c]=duy(x[max(0,P[a][0]-8)*h:(P[c-1][1]+12)*h])
            return on[a,c]
        # parçaları sırayla sözlere dağıt: benzerlik + sözler arasındaki sessizliğin uzunluğu
        C=np.full((N+1,M+1),-1e9);G={};C[0,0]=0
        for i in range(1,N+1):
            for c in range(i,M-(N-i)+1):
                for a in range(max(i-1,c-6),c):
                    if C[i-1,a]<-1e8:continue
                    ic=max([P[k+1][0]-P[k][1] for k in range(a,c-1)],default=0)/100
                    if ic>2.2:continue
                    u=(P[c-1][1]-P[a][0])/100;bek=.25+len(T[i-1])*.065;s=C[i-1,a]-abs(np.log(u/bek))*.35+min(1.2,(P[a][0]-P[a-1][1])/100 if a else .8)*.5-ic*.35
                    if abs(c/M-i/N)<.3:s+=1.6*difflib.SequenceMatcher(None,met(a,c),T[i-1]).ratio()
                    if s>C[i,c]:C[i,c]=s;G[i,c]=a
        c=M
        for i in range(N,0,-1):
            a=G[i,c];ben=difflib.SequenceMatcher(None,met(a,c),T[i-1]).ratio();tur,t=L[i-1]
            if ben<.34 and tur.strip('!') not in('aci','son'):kotu.append((os.path.basename(f),t,met(a,c)));c=a;continue
            y=x[max(0,P[a][0]-3)*h:(P[c-1][1]+9)*h].copy();c=a
            y*=.17/np.sqrt(np.mean(y[np.abs(y)>np.abs(y).max()*.05]**2));y=np.tanh(y*1.15)/1.15;n=int(.012*FS);y[:n//3]*=np.linspace(0,1,n//3);y[-4*n:]*=np.linspace(1,0,4*n)
            m=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(FS),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','56k','-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=y.astype('<f4').tobytes(),capture_output=True,check=True).stdout
            V.setdefault(tur,[]).append([ses,re.sub(r'\[[^]]*\]\s*','',t),len(b),len(m)]);b+=m;sn+=len(y)/FS
        print(os.path.basename(f),M,'parça')
open(K+'/ses/meydan.bin','wb').write(b);open(K+'/js/meydan-veri.js','w').write('// araclar/ses/meydan.py üretir, elle değiştirme: tür > [ses, söz, başlangıç, uzunluk]\nconst MEYDAN='+json.dumps(V,ensure_ascii=False,separators=(',',':'))+',MEYDAN_S="'+hashlib.sha1(b).hexdigest()[:8]+'";\n')
print({a:len(z) for a,z in V.items()},round(sn),'sn',len(b)//1024,'KB');print('ATILAN',*kotu,sep='\n ')
