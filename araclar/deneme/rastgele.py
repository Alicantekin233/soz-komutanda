import os
KOK=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'));CIK=KOK+'/cikti/';os.makedirs(CIK,exist_ok=True)
import asyncio,json,random
from playwright.async_api import async_playwright
B=[l.split('|')[0] for l in open(KOK+'/test/emir.test.js').read().split('const B=`')[1].split('`')[0].split('\n')]
import sys
LV_=eval(sys.argv[1])
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport=dict(width=360,height=640));er=set()
    pg.on('pageerror',lambda e:er.add(str(e.stack)[:400]));pg.on('console',lambda c:er.add(c.text[:200]) if c.type=='error' and 'ERR_FAILED' not in c.text else None)
    async def h(r):
      u=r.request.url.split('?')[0]
      if 'fonts.g' in u:return await r.abort()
      if '/anla' in u:return await r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*','access-control-allow-headers':'*'},body=json.dumps({'emir':[{'u':['okcu'],'act':'git','yer':'sol'}],'kim':'Elif','cevap':'Tamam'}))
      f=u.replace('http://localhost/','') or 'index.html'
      await r.fulfill(path=KOK+'/'+f,content_type={'js':'text/javascript','css':'text/css','html':'text/html','webp':'image/webp','mp3':'audio/mpeg','bin':'application/octet-stream','glb':'model/gltf-binary'}[f.split('.')[-1]])
    await pg.add_init_script("window.RAF=[];window.requestAnimationFrame=f=>{RAF.push(f);return 1};window.SAAT=1e3;window.ilerle=n=>{const S=window.Sahne&&Sahne._?.(),r=S?.son?.render;for(let i=0;i<n;i++){SAAT+=40;if(r)S.son.render=i==n-1?r:()=>{};RAF.splice(0).forEach(f=>f(SAAT));if(r)S.son.render=r}}");await pg.route('**/*',h);await pg.goto('http://localhost/');await pg.wait_for_timeout(2000);await pg.evaluate("Muzik.ac()")
    for lv in LV_:
      await pg.evaluate(f"OYUN.S.lv={lv};OYUN.S.bolum=LV[{lv}].bolum;OYUN.meydan(LV[{lv}],['piyade','piyade','piyade','okcu','okcu','suvari','suvari','topcu'].map((tip,i)=>({{id:i+1,tip,n:[85,85,85,80,80,65,65,20][i],tal:1.1,ad:'Deneme '+i}})),{{}})");await pg.wait_for_timeout(300);await pg.evaluate("OYUN.planaGec()")
      for _ in range(3):await pg.evaluate("t=>OYUN.emirVer(t)",random.choice(B))
      await pg.evaluate("OYUN.baslat()")
      for _ in range(14):
        await pg.evaluate("t=>OYUN.emirVer(t)",random.choice(B));await pg.evaluate("ilerle(90);OYUN.adim(9);ilerle(10)")
      await pg.evaluate("OYUN.adim(480);ilerle(20)");await pg.wait_for_timeout(4200);print(lv,(await pg.inner_text('#ic'))[:60].replace('\n',' '),await pg.evaluate("document.documentElement.scrollWidth"))
    await pg.evaluate("OYUN.S.lv=12;OYUN.ordugah()");await pg.wait_for_timeout(300);print((await pg.inner_text('#ic'))[:60]);print('hata',er)
asyncio.run(m())
