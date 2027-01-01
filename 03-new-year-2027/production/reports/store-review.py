from playwright.sync_api import sync_playwright
from pathlib import Path
import os
root=Path(__file__).parent/'store'
root.mkdir(exist_ok=True)
with sync_playwright() as a:
 b=a.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu','--enable-unsafe-swiftshader'])
 for w,h in [(1366,768),(390,844),(320,568),(768,1024),(844,390),(1920,1080),(360,800),(430,932)]:
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=w<=844,reduced_motion='reduce')
  p.set_default_timeout(13000)
  p.on('pageerror',lambda e:print('ERROR',e.stack,flush=True))
  p.goto('http://127.0.0.1:4288')
  for section in ['home','story','flavours','lab','studio','packs','vend','end']:
   p.evaluate('id=>document.getElementById(id).scrollIntoView({behavior:"instant"})',section)
   p.wait_for_timeout(650 if section in ['home','story','studio'] else 220)
   if section=="home":p.wait_for_function("document.fonts.status==='loaded'")
   print(w,section,p.evaluate('[scrollY,document.documentElement.scrollWidth,document.querySelector("h1").getBoundingClientRect().right]'),flush=True)
   p.screenshot(path=str(root/f'{section}-{w}.jpg'))
  p.close()
