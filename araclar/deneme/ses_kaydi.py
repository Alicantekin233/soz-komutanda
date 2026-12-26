import os
KOK=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'));CIK=KOK+'/cikti/';os.makedirs(CIK,exist_ok=True)
import asyncio,base64
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport=dict(width=390,height=600));pg.set_default_timeout(120000);pg.on('pageerror',lambda e:print('ERR',str(e.stack)[:500]))
    async def h(r):
      u=r.request.url.split('?')[0]
      if 'fonts.g' in u or '/anla' in u:return await r.abort()
      f=u.replace('http://localhost/','') or 'index.html'
      await r.fulfill(path=KOK+'/'+f,content_type={'js':'text/javascript','css':'text/css','html':'text/html','webp':'image/webp','mp3':'audio/mpeg','bin':'application/octet-stream'}[f.split('.')[-1]])
    await pg.route('**/*',h);await pg.goto('http://localhost/');await pg.wait_for_function('window.OYUN&&window.SahneHazir')
    await pg.evaluate("Muzik.ac()");await pg.wait_for_function("Object.keys(Muzik._().tam).length>=3");print(await pg.evaluate("[Muzik._().c.state,Object.entries(Muzik._().tam).map(([k,b])=>k+b.duration.toFixed(2)).join()]"))
    await pg.evaluate("""()=>{const{c,ana}=Muzik._(),d=c.createMediaStreamDestination(),k=c.createDynamicsCompressor();ana.connect(d);const r=new MediaRecorder(d.stream);window.PR=[];r.ondataavailable=e=>PR.push(e.data);window.REC=r}""")
    async def kay(ad,js,sn):
      await pg.evaluate("()=>{PR.length=0;REC.start()}");await pg.evaluate(js);await pg.wait_for_timeout(int(sn*1000));d=await pg.evaluate("()=>new Promise(k=>{REC.onstop=async()=>{const b=new Blob(PR);const f=new FileReader();f.onload=()=>k(f.result.split(',')[1]);f.readAsDataURL(b)};REC.stop()})");open(CIK+f'{ad}.webm','wb').write(base64.b64decode(d))
    await pg.evaluate("OYUN.S.lv=0;OYUN.S.bolum=0;OYUN.ordugah();document.getElementById('git').click()");await pg.wait_for_function("OYUN.faz=='intikal'");await pg.evaluate("OYUN.baslat()");await pg.wait_for_timeout(5000)
    await kay('r_hucum',"OYUN.emirVer('hücum')",16);print(await pg.evaluate("[...document.querySelectorAll('#kayit p')].slice(-3).map(p=>p.textContent).join(' / ')"))
    await pg.evaluate("OYUN.emirVer('dur')");await pg.wait_for_timeout(300)
    await pg.evaluate("window.__c=1;const e=Muzik.carpisma;Muzik.carpisma=()=>{};e(.9)")
    await kay('r_carp',"1",10);await pg.evaluate("1")
    await pg.evaluate("Muzik.carpisma=()=>{}")
    for ad,js,sn in(('kilic',"(()=>{let i=0;const z=setInterval(()=>{Muzik.cal(['kilic','kalkan','et','kilic','iska'][i%5],{d:9+(i%4)*5,p:(i%5)/3-.6});if(++i>26)clearInterval(z)},170)})()",6),('topyak',"Muzik.cal('top',{d:14,p:.2})",5),('topuzak',"Muzik.cal('top',{d:100,p:.2})",5),('gulle',"Muzik.cal('patla',{d:20,p:-.2})",5),('oklar',"Muzik.cal('ok',{d:12,p:0});setTimeout(()=>Muzik.cal('okin',{d:15,p:0}),1500)",4),('kosu',"window.__y=setInterval(()=>Muzik.yuruyus(0,1,1),100)",5)):await kay('r_'+ad,js,sn)
asyncio.run(m())
