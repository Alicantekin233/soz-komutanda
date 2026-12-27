# Oyunun simgesi: savaş miğferi ve ondan yayılan ses dalgaları. Özgün çizimdir. Proje kökünden: python3 araclar/simge/simge.py
import cairocffi as c,math,random
N=1024
def renk(h,a=1):return tuple(int(h[i:i+2],16)/255 for i in(1,3,5))+(a,)
def gec(x0,y0,x1,y1,*d):
    g=c.LinearGradient(x0,y0,x1,y1)
    for o,h in d:g.add_color_stop_rgba(o,*(renk(h) if isinstance(h,str) else h))
    return g
def isik(x,y,r,*d):
    g=c.RadialGradient(x,y,0,x,y,r)
    for o,h in d:g.add_color_stop_rgba(o,*h)
    return g
def ciz(olcek=1.,yuvarlak=False):
    s=c.ImageSurface(c.FORMAT_ARGB32,N,N);k=c.Context(s);r=random.Random(4)
    if yuvarlak:
        q=180;k.arc(q,q,q,math.pi,1.5*math.pi);k.arc(N-q,q,q,1.5*math.pi,0);k.arc(N-q,N-q,q,0,.5*math.pi);k.arc(q,N-q,q,.5*math.pi,math.pi);k.close_path();k.clip()
    k.set_source(gec(0,0,0,N,(0,'#1a0a0c'),(.45,'#5e1410'),(.72,'#b8431a'),(1,'#2a0d0b')));k.paint()
    k.set_source(isik(512,610,560,(0,(1,.72,.30,.85)),(.35,(.95,.42,.14,.45)),(1,(.3,.05,.03,0))));k.paint()
    # ışık huzmeleri
    for i in range(26):
        a=i/26*math.tau+.1;w=.035+.03*r.random();k.move_to(512,600);k.line_to(512+900*math.cos(a-w),600+900*math.sin(a-w));k.line_to(512+900*math.cos(a+w),600+900*math.sin(a+w));k.close_path();k.set_source(isik(512,600,800,(0,(1,.7,.3,.0)),(.3,(1,.7,.3,.10)),(1,(1,.6,.2,0))));k.fill()
    # arkada ordunun mızrakları
    for kat,(taban,boy,col) in enumerate(((760,230,'#4a130e'),(850,250,'#210a09'))):
        for i in range(24):
            x=-20+i*46+r.uniform(-9,9)+kat*20;u=taban-boy+r.uniform(-34,34);e=r.uniform(-14,14);k.set_source_rgba(*renk(col));k.set_line_width(7);k.move_to(x,N);k.line_to(x+e,u);k.stroke()
            k.move_to(x+e,u-46);k.line_to(x+e+13,u-6);k.line_to(x+e,u+10);k.line_to(x+e-13,u-6);k.close_path();k.fill()
        k.move_to(0,N)
        for i in range(24):
            x=i*46-8+kat*20;k.arc(x,taban+34+r.uniform(-8,8),25,math.pi,0)
        k.line_to(N,N);k.close_path();k.fill()
    k.translate(512,540);k.scale(olcek,olcek);k.translate(-512,-540)
    # ses dalgaları
    k.set_line_cap(c.LINE_CAP_ROUND)
    for y in(-1,1):
        for i,(R,w,a) in enumerate(((330,34,1),(408,30,.86),(484,26,.62))):
            for gol in(1,0):
                k.save();k.translate(512,560);k.scale(y,1);k.arc(0,0,R,-.42-.05*i,.42+.05*i);k.restore();k.set_line_width(w+(12 if gol else 0));k.set_source_rgba(*((.10,.02,.02,.55*a) if gol else (1,.80,.40,a)));k.stroke()
    # sorguç
    def sor():
        k.move_to(512,120);k.curve_to(640,96,752,176,764,330);k.curve_to(690,250,610,236,560,262);k.line_to(464,262);k.curve_to(414,236,334,250,260,330);k.curve_to(272,176,384,96,512,120);k.close_path()
    sor();k.set_source(gec(260,120,764,330,(0,'#7d0f12'),(.3,'#c7221f'),(.5,'#f04a33'),(.7,'#b81c1b'),(1,'#5c0b0e')));k.fill_preserve();k.save();k.clip()
    for i in range(60):
        a=math.pi*(1.02+i/60*.96);k.move_to(512+80*math.cos(a),330+90*math.sin(a));k.line_to(512+300*math.cos(a),350+290*math.sin(a));k.set_line_width(3.2);k.set_source_rgba(.18,.01,.02,.42 if i%2 else .16);k.stroke()
    k.restore();sor();k.set_line_width(9);k.set_source_rgba(*renk('#2b0607'));k.stroke()
    # miğfer
    def mig():
        k.move_to(512,226);k.curve_to(660,226,738,330,738,470);k.curve_to(738,560,728,640,700,716);k.curve_to(676,790,632,846,574,880);k.line_to(552,640);k.line_to(472,640);k.line_to(450,880);k.curve_to(392,846,348,790,324,716);k.curve_to(296,640,286,560,286,470);k.curve_to(286,330,364,226,512,226);k.close_path()
    mig();k.set_source_rgba(.05,.01,.01,.6);k.set_line_width(44);k.set_line_join(c.LINE_JOIN_ROUND);k.stroke()
    k.rectangle(440,600,144,250);k.set_source(gec(0,600,0,850,(0,'#120505'),(1,'#3a0d08')));k.fill()
    mig();k.set_source(gec(286,0,738,0,(0,'#6b3d10'),(.16,'#d99a35'),(.36,'#ffe6a0'),(.5,'#f3bf55'),(.66,'#c07f25'),(.86,'#8a5216'),(1,'#e0983a')));k.fill()
    mig();k.save();k.clip();k.set_source(gec(0,226,0,880,(0,(1,.95,.75,.45)),(.25,(1,.9,.6,.0)),(.7,(.2,.05,.0,.10)),(1,(.15,.02,.0,.62))));k.paint()
    r2=random.Random(9)
    for i in range(70):
        x=r2.uniform(290,740);y=r2.uniform(240,870);k.move_to(x,y);k.line_to(x+r2.uniform(-26,26),y+r2.uniform(-26,26));k.set_line_width(r2.uniform(1,2.6));k.set_source_rgba(*((.3,.13,.02,.25) if i%2 else (1,.95,.75,.28)));k.stroke()
    k.restore()
    # göz ve ağız açıklığı
    def goz(y):
        k.save();k.translate(512,0);k.scale(y,1);k.move_to(34,520);k.curve_to(74,474,150,462,190,488);k.curve_to(186,540,140,580,84,584);k.curve_to(58,584,40,570,34,556);k.close_path();k.restore()
    for y in(-1,1):
        goz(y);k.set_source(gec(0,470,0,590,(0,'#080202'),(1,'#2c0a06')));k.fill_preserve();k.set_line_width(12);k.set_source_rgba(*renk('#6b3a0e'));k.stroke()
        k.save();k.translate(512,0);k.scale(y,1);k.arc(112,528,15,0,math.tau);k.set_source(isik(112,528,34,(0,(1,.9,.6,1)),(.5,(1,.6,.2,.8)),(1,(1,.4,.1,0))));k.arc(112,528,34,0,math.tau);k.fill();k.restore()
    # kaş bandı, burun, orta sırt
    k.move_to(296,440);k.curve_to(380,404,460,420,512,452);k.curve_to(564,420,644,404,728,440);k.line_to(732,474);k.curve_to(650,440,570,452,540,490);k.line_to(534,650);k.line_to(512,676);k.line_to(490,650);k.line_to(484,490);k.curve_to(454,452,374,440,292,474);k.close_path();k.set_source(gec(0,410,0,680,(0,'#fff0b8'),(.35,'#eab04a'),(1,'#9c5f1a')));k.fill_preserve();k.set_line_width(7);k.set_source_rgba(*renk('#5a2f0b'));k.stroke()
    k.move_to(496,228);k.line_to(528,228);k.line_to(526,440);k.line_to(498,440);k.close_path();k.set_source(gec(496,0,528,0,(0,'#fff3c4'),(1,'#a4661c')));k.fill()
    mig();k.set_line_width(8);k.set_source_rgba(*renk('#4a240a'));k.stroke()
    for i in range(7):
        for y in(-1,1):
            t=i/6;x=512+y*(212-60*t**2);yy=560+t*230;k.arc(x-y*14,yy,7,0,math.tau);k.set_source(isik(x-y*14-2,yy-2,9,(0,(1,.96,.78,1)),(1,(.5,.27,.06,1))));k.fill()
    # kıvılcımlar
    k.identity_matrix()
    for i in range(46):
        x=r.uniform(20,1004);y=r.uniform(40,980);q=r.uniform(2,6.5);k.arc(x,y,q*3,0,math.tau);k.set_source(isik(x,y,q*3,(0,(1,.85,.5,.9)),(.3,(1,.55,.15,.5)),(1,(1,.3,.05,0))));k.fill()
    k.set_source(isik(512,540,760,(0,(0,0,0,0)),(.62,(0,0,0,0)),(1,(.03,0,0,.72))));k.paint()
    return s
from PIL import Image
import io
def kaydet(s,ad,n):
    b=io.BytesIO();s.write_to_png(b);Image.open(b).resize((n,n),Image.LANCZOS).save(ad)
t=ciz(.98);kaydet(t,'simge/512.png',512);kaydet(t,'simge/192.png',192);kaydet(t,'simge/180.png',180);kaydet(ciz(.8),'simge/512-dolu.png',512);kaydet(t,'simge/64.png',64);kaydet(t,'simge/1024.png',1024)
