import os
KOK=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'));CIK=KOK+'/cikti/';os.makedirs(CIK,exist_ok=True)
import asyncio,json,sys
from playwright.async_api import async_playwright
# kare.py seviye (ya da t0..t6: tarihî savaş) hazırlık "komut" "t1,t2" önek [m]  — kareler elle ilerletilir, yalnız bakılacak kare çizilir
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    mob=len(sys.argv)>6;kw=dict(viewport=dict(width=390,height=800),user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X)',device_scale_factor=2) if mob else dict(viewport=dict(width=960,height=540))
    pg=await b.new_page(**kw);pg.set_default_timeout(100000)
    pg.on('pageerror',lambda e:print('ERR',str(e.stack)[:600]));pg.on('console',lambda c:print('CON',c.text[:1500]) if c.type in('error','warning') and 'GPU stall' not in c.text and 'ERR_FAILED' not in c.text else None)
    async def h(r):
      u=r.request.url.split('?')[0]
      if 'fonts.g' in u or '/anla' in u:return await r.abort()
      f=u.replace('http://localhost/','') or 'index.html'
      await r.fulfill(path=KOK+'/'+f,content_type={'js':'text/javascript','css':'text/css','html':'text/html','webp':'image/webp','mp3':'audio/mpeg','bin':'application/octet-stream'}[f.split('.')[-1]])
    await pg.add_init_script("window.RAF=[];window.requestAnimationFrame=f=>{RAF.push(f);return 1};window.SAAT=1000;window.ilerle=(s,ciz)=>{const S=Sahne._?.();const r=S?.son?.render;let n=Math.round(s*30);for(let i=0;i<n;i++){SAAT+=33.3;if(S)S.son.render=(i==n-1&&ciz)?r:()=>{};const q=RAF.splice(0);q.forEach(f=>f(SAAT));if(S)S.son.render=r}}")
    await pg.route('**/*',h);await pg.goto('http://localhost/');await pg.wait_for_function('window.OYUN&&window.SahneHazir',polling=200);await pg.wait_for_timeout(500)
    if sys.argv[1][0]=='t':
      await pg.evaluate("i=>{OYUN.tarihEkrani(i);ilerle(.1)}",int(sys.argv[1][1:]));await pg.wait_for_timeout(2500);await pg.evaluate("document.getElementById('git').click()")
    else:
      lv=int(sys.argv[1]);await pg.evaluate(f"AY_=0;OYUN.S.ulke=OYUN.S.ulke||'turkiye';OYUN.S.lv={lv};OYUN.S.bolum=LV[{lv}].bolum;OYUN.S.olayLv={lv};OYUN.S.katLv={lv};OYUN.ordugah();document.getElementById('git').click()")
    await pg.evaluate('OYUN.planaGec()');await pg.evaluate("OYUN.baslat();document.getElementById('gorev').hidden=true;ilerle(.2)")
    s=float(sys.argv[2])
    if s>0:await pg.evaluate("s=>{OYUN.emirVer('herkes saldırsın')}",s);await pg.evaluate("s=>ilerle(s)",s)
    if sys.argv[3]:await pg.evaluate("t=>OYUN.emirVer(t)",sys.argv[3])
    son=0
    for i,t in enumerate(sys.argv[4].split(',')):
      await (pg.evaluate("s=>ilerle(s,1)",float(t)-son) if t[0]!='v' else pg.evaluate("s=>{let i=0;while(i++<900&&!(Sahne._().FILM.c?.tip=='vurus'&&Sahne._().FILM.c.t>=s))ilerle(.1);ilerle(.05,1)}",float(t[1:])));son=0 if t[0]=='v' else float(t);await pg.screenshot(path=CIK+f'{sys.argv[5]}{i}.png');print(t,await pg.evaluate("(()=>{const S=Sahne._(),F=S.FILM.c,K=S.KAM;return (F?F.tip+' '+F.t.toFixed(1):'-')+' d'+K.d.toFixed(0)+' yv'+Sahne.yavas.toFixed(2)+' '+JSON.stringify(S.ren.info.render)})()"))
asyncio.run(m())
