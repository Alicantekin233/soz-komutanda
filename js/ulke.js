// Oyuncunun ülkesi: ad, asker rengi, bayrak. Kıyafetler model/ulke-*.bin içindedir (araclar/model/ulke.py), Roma temel dosyadadır.
// Mavi düşmanın rengidir, hiçbir ülkenin askeri mavi giymez.
const ULKE={
 turkiye:{ad:'Türkiye',renk:'#cf2027'},
 osmanli:{ad:'Osmanlı',renk:'#1f7a4a'},
 roma:{ad:'Roma',renk:'#b3272d',yok:1},
 bizans:{ad:'Bizans',renk:'#7a2a8c'},
 almanya:{ad:'Almanya',renk:'#4a4d4f',sifat:'Alman'},
 ingiltere:{ad:'İngiltere',renk:'#d4231f',sifat:'İngiliz'},
 amerika:{ad:'Amerika',renk:'#c8a165',sifat:'Amerikan'},
 rusya:{ad:'Rusya',renk:'#4f6b35',sifat:'Rus'},
 cin:{ad:'Çin',renk:'#d9a21b'},
 japonya:{ad:'Japonya',renk:'#e0dccf',sifat:'Japon'}};
const hikaye=u=>`Mavi Taht ${ULKE[u]?(ULKE[u].sifat||ULKE[u].ad)+' topraklarını':'toprağını'} aldı. On iki savaşta geri al.`;
// bayrak 3:2 çizilir; hem menüde hem meydandaki sancakta kullanılır
function bayrakCiz(c,k,x0,y0,W,H){const D=(r,x,y,w,h)=>{c.fillStyle=r;c.fillRect(x0+x*W,y0+y*H,w*W,h*H)},Y=(r,x,y,q)=>{c.fillStyle=r;c.beginPath();c.arc(x0+x*W,y0+y*H,q*H,0,7);c.fill()},
 S=(r,x,y,q,n=5,ic=.382,a=-Math.PI/2)=>{c.fillStyle=r;c.beginPath();for(let i=0;i<n*2;i++){const t=a+i*Math.PI/n,z=(i%2?ic:1)*q*H;c.lineTo(x0+x*W+Math.cos(t)*z,y0+y*H+Math.sin(t)*z)}c.fill()},
 Z=(t,x,y,q,r)=>{c.fillStyle=r;c.font=`800 ${q*H}px Georgia,serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x0+x*W,y0+y*H)};
 c.save();c.beginPath();c.rect(x0,y0,W,H);c.clip();
 if(k=='turkiye'){D('#e30a17',0,0,1,1);Y('#fff',.333,.5,.25);Y('#e30a17',.375,.5,.2);S('#fff',.555,.5,.125,5,.382,Math.PI)}
 else if(k=='osmanli'){D('#c3171f',0,0,1,1);Y('#14693c',.5,.5,.4);for(const[x,y]of[[.42,.38],[.58,.38],[.5,.64]]){Y('#f2c33c',x,y,.125);Y('#14693c',x+.022,y,.1)}}
 else if(k=='roma'){D('#8c1520',0,0,1,1);D('#d9a63a',0,0,1,.07);D('#d9a63a',0,.93,1,.07);Z('SPQR',.5,.53,.42,'#f0c14b')}
 else if(k=='bizans'){D('#a01525',0,0,1,1);D('#f0c14b',.46,0,.08,1);D('#f0c14b',0,.44,1,.12);for(const[x,y,q]of[[.23,.23,'B'],[.77,.23,'B'],[.23,.8,'B'],[.77,.8,'B']])Z(q,x,y,.34,'#f0c14b')}
 else if(k=='almanya'){D('#161616',0,0,1,.334);D('#dd0000',0,.333,1,.334);D('#ffce00',0,.666,1,.334)}
 else if(k=='ingiltere'){D('#fff',0,0,1,1);D('#ce1124',.433,0,.134,1);D('#ce1124',0,.4,1,.2)}
 else if(k=='amerika'){for(let i=0;i<13;i++)D(i%2?'#fff':'#b22234',0,i/13,1,1/13+.004);D('#3c3b6e',0,0,.44,7/13);for(let j=0;j<5;j++)for(let i=0;i<6-j%2;i++)S('#fff',.045+i*.07+(j%2)*.035,.06+j*.105,.036)}
 else if(k=='rusya'){D('#fff',0,0,1,.334);D('#0039a6',0,.333,1,.334);D('#d52b1e',0,.666,1,.334)}
 else if(k=='cin'){D('#de2910',0,0,1,1);S('#ffde00',.167,.25,.15);for(const[x,y]of[[.333,.1],[.4,.2],[.4,.35],[.333,.45]])S('#ffde00',x,y,.05,5,.382,Math.atan2(.25-y,(.167-x)*1.5))}
 else if(k=='japonya'){D('#fff',0,0,1,1);Y('#bc002d',.5,.5,.3)}
 c.restore()}
