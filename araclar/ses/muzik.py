# Oyunun özgün müziği: gerilim (savaş boyunca hafif), mars (hücum marşı), boru (hücum borusu). ses/muzik.mp3 içine art arda yazılır.
# SF=FluidR3_GM.sf2 python3 muzik.py   Gerekenler: pyfluidsynth, numpy, scipy, ffmpeg
import fluidsynth,numpy as np,os,subprocess,scipy.signal as sg
FS=44100;R=np.random.default_rng(7);K=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../..');SF=os.environ['SF']
N=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def n(s):return 12*(int(s[-1])+1)+N[s[0]]+(s.count('#')-s[1:].count('b'))
def cal(olay,son,kan):
    """olay: (sn, süre, kanal, nota, şiddet); kan: kanal -> (program, pan, ses)"""
    f=fluidsynth.Synth(gain=.35,samplerate=float(FS));f.setting('synth.reverb.active',0);f.setting('synth.chorus.active',0);s=f.sfload(SF)
    for c,(p,pan,v) in kan.items():f.program_select(c,s,0,p);f.cc(c,10,pan);f.cc(c,7,v)
    E=[]
    for t,d,c,k,v in olay:t=max(0,t+R.normal(0,.007));E+=[(t,1,c,k,int(np.clip(v+R.normal(0,4),1,127))),(t+d,0,c,k,0)]
    E.sort(key=lambda e:(e[0],e[1]));o=[];t=0
    for z,a,c,k,v in E:
        g=int(z*FS)-t
        if g>0:o.append(f.get_samples(g));t+=g
        f.noteon(c,k,v) if a else f.noteoff(c,k)
    g=int(son*FS)-t
    if g>0:o.append(f.get_samples(g))
    f.delete();return np.concatenate(o).reshape(-1,2).T.astype(float)[:,:int(son*FS)]/32768
def davul(guc=1.,f=62,s=1.4):
    t=np.arange(int(s*FS))/FS;y=np.sin(2*np.pi*(f*t+f*1.1*.05*(1-np.exp(-t/.05))))*np.exp(-t*3.6)+.5*np.sin(2*np.pi*(f*1.6*t+3*(1-np.exp(-t/.02))))*np.exp(-t*8)
    z=sg.sosfilt(sg.butter(2,[180,2600],'bp',fs=FS,output='sos'),R.normal(0,1,len(t)))*np.exp(-t*34)*.55;return (y+z)*guc
def vur(st,t,y,pan=0):
    i=int(max(0,t+R.normal(0,.006))*FS);y=y[:max(0,st.shape[1]-i)];st[0,i:i+len(y)]+=y*np.sqrt((1-pan)/2);st[1,i:i+len(y)]+=y*np.sqrt((1+pan)/2)
def salon(x,s=2.8,kar=.32): # büyük taş salon yankısı
    m=int(s*FS);t=np.arange(m)/FS;o=[]
    for c in(0,1):
        h=sg.sosfilt(sg.butter(1,[140,4200],'bp',fs=FS,output='sos'),R.normal(0,1,m)*np.exp(-t*2.4/s*1.15*2)*np.clip(t/.03,0,1));h/=np.sqrt((h**2).sum());o.append(x[c]*(1-kar*.4)+sg.fftconvolve(x[c],h)[:x.shape[1]]*kar*1.5)
    return np.array(o)
AK=lambda s:[n(q) for q in s.split()]
def gerilim():
    B=4.;A=['D2 A2 D3 F3','Bb1 F2 D3 F3','G1 D2 Bb2 D3','D2 A2 D3 E3','D2 A2 D3 F3','F1 C2 A2 F3','Eb2 Bb2 G3 D3','A1 E2 A2 C#3'];son=B*len(A);O=[]
    for g in(0,1): # iki tur çalınır, ikincisi alınır: döngü dikişsiz olur
        for i,a in enumerate(A):
            t=(g*len(A)+i)*B
            for j,k in enumerate(AK(a)):O.append((t+j*.05,B*1.06,0,k,52));O.append((t,B*1.03,1,k+(12 if j>1 else 0),34));O.append((t+.1,B*1.05,2,k+12,30)) if j else None
            for q in range(8):O.append((t+q*.5,.34,3,AK(a)[0]+(12 if q%8 in(3,6) else 0),46 if q%4 else 60)) # tedirgin yaylı nabzı
        z=g*son
        for t,d,k in((8.2,1.3,'A3'),(9.6,.8,'D4'),(10.5,2.6,'C4'),(24.2,1.2,'D4'),(25.5,.9,'F4'),(26.5,2.9,'Eb4')):O.append((z+t,d,4,n(k),50))
    x=cal(O,2*son+1,{0:(48,64,96),1:(44,50,84),2:(52,78,80),3:(43,60,92),4:(60,86,70)});dv=np.zeros_like(x)
    for g in(0,1):
        for i in range(8):
            t=(g*8+i)*B;vur(dv,t,davul(.30,50,1.9),-.2)
            if i%2:vur(dv,t+3.0,davul(.17,58),.3);vur(dv,t+3.5,davul(.22,55),.2)
    y=salon(x+dv,3.4,.42);return y[:,int(son*FS):int(2*son*FS)]
def mars():
    v=60/92;B=4*v;A=['D','Bb','G','A','D','F','C','D']*2;kok=dict(D='D2 A2 D3 F3',Bb='Bb1 F2 D3 F3',G='G1 D2 Bb2 G3',A='A1 E2 A2 C#3',F='F1 C2 A2 F3',C='C2 G2 C3 E3');son=B*16;O=[]
    T=[('D4',1.5),('E4',.5),('F4',1),('A4',1),('G4',2),('F4',1),('D4',1),('Bb3',1.5),('C4',.5),('D4',2),('C#4',2),('E4',2),('D4',1.5),('F4',.5),('A4',2),('C5',1.5),('Bb4',.5),('A4',1),('F4',1),('G4',1.5),('F4',.5),('E4',2),('D4',4)]
    for g in(0,1):
        z=g*son
        for i,a in enumerate(A):
            t=z+i*B;q=AK(kok[a]);ust=i>=8
            for j,k in enumerate(q):O.append((t,B*.98,0,k+12,70 if ust else 58));O.append((t,B*.97,5,k+12,74 if ust else 52)) if j else None
            for e in range(8):
                k=q[0] if e%8 not in(3,6) else q[1];s=(104,70,84,92,100,70,92,84)[e];O.append((t+e*v/2,v*.4,1,k+12,s));O.append((t+e*v/2,v*.4,2,k,s-4))
        for ok in(0,1):
            t=z+ok*8*B
            for k,d in T:
                O.append((t,d*v*.94,3,n(k)-12*(1-ok),92+ok*14));O.append((t,d*v*.94,4,n(k)-12,88+ok*12))
                if ok:O.append((t,d*v*.92,6,n(k),86));O.append((t,d*v*.96,7,n(k)+12,70))
                t+=d*v
    x=cal(O,2*son+1,{0:(48,64,92),1:(43,54,112),2:(57,74,96),3:(60,46,118),4:(57,84,100),5:(52,64,104),6:(56,60,84),7:(48,40,90)});dv=np.zeros_like(x)
    for i in range(32):
        t=i*B;ust=i%16>=8
        for e,g,f,p in((0,1.,54,0),(1.5,.55,62,.3),(2,.9,56,-.1),(3,.6,64,.35),(3.5,.75,60,-.3)):vur(dv,t+e*v,davul(g*(.42 if ust else .36),f),p)
        if ust:
            for e in(.5,1,2.5,2.75):vur(dv,t+e*v,davul(.15,96,.5),.5-e*.3)
        if i%8==7:
            for e in range(8):vur(dv,t+(2+e*.25)*v,davul(.10+.035*e,70,.8),(-1)**e*.35)
    y=salon(x+dv,2.6,.34);return y[:,int(son*FS):int(2*son*FS)]
def boru():
    O=[];son=8.4
    for t,d,k in((.05,.62,'D3'),(.70,2.35,'A3'),(3.45,.5,'D3'),(3.98,.5,'A3'),(4.5,2.7,'D4')):
        for c,o in((0,0),(1,0),(2,-12),(3,-12),(4,0)):O.append((t+R.random()*.02,d,c,n(k)+o,118))
    x=cal(O,son,{0:(60,40,122),1:(60,88,122),2:(57,64,112),3:(58,64,112),4:(61,64,86)});y=salon(x,3.6,.45);y[:,-FS:]*=np.linspace(1,0,FS);return y
def bitir(y,rms):
    y=sg.sosfilt(sg.butter(2,32,'hp',fs=FS,output='sos'),y);y*=rms/np.sqrt(np.mean(y**2));return np.tanh(y*1.05)/1.05
if __name__=='__main__':
    P=[('gerilim',bitir(gerilim(),.10)),('mars',bitir(mars(),.17)),('boru',bitir(boru(),.19))];bos=np.zeros((2,int(.25*FS)));L=[bos];t=bos.shape[1];D={}
    for ad,y in P:
        # döngülü parçaların başı sonuna eklenir: sıkıştırma dikişte iz bırakmasın
        ek=y[:,:int(.2*FS)] if ad!='boru' else y[:,:0];D[ad]=[round(t/FS,3),round(y.shape[1]/FS,3)];L+=[y,ek,bos];t+=y.shape[1]+ek.shape[1]+bos.shape[1]
    x=np.concatenate(L,1);subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(FS),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k',K+'/ses/muzik.mp3'],input=x.T.astype('<f4').tobytes(),check=True)
    import json;print(json.dumps(D,separators=(',',':')),os.path.getsize(K+'/ses/muzik.mp3')//1024,'KB','tepe',np.abs(x).max().round(2))
