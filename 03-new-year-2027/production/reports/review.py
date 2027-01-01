from playwright.sync_api import sync_playwright
import os,pathlib
out=pathlib.Path(__file__).parent
with sync_playwright() as api:
 b=api.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-gpu'])
 for w,h in [(390,844),(1366,768),(320,568),(360,800),(430,932),(768,1024),(1920,1080),(844,390)]:
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=w<=844,reduced_motion='reduce')
  p.set_default_timeout(15000)
  p.on('pageerror',lambda e:print('ERROR',e.stack,flush=True))
  p.goto('http://127.0.0.1:4288')
  p.wait_for_timeout(500)
  for section in ['home','lab','studio','vend','end']:
   p.evaluate('id=>document.getElementById(id).scrollIntoView()',section)
   if section=='studio':p.wait_for_timeout(1400)
   if section=='vend':p.click('#slots button:nth-child(3)')
   p.wait_for_timeout(300)
   print(w,section,p.evaluate('[scrollY,document.documentElement.scrollWidth]'),flush=True)
   p.screenshot(path=str(out/f'{section}-{w}.jpg'))
  p.close()
