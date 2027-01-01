from playwright.sync_api import sync_playwright
from pathlib import Path
out=Path(__file__).parent
with sync_playwright() as a:
 b=a.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=1366,height=768))
 p.on("pageerror",lambda e:print(e.stack))
 p.goto('http://127.0.0.1:4288')
 for n in [1.55,1.95,2.2,2.7,3,3.53,4]:
  p.evaluate("n=>scrollTo({top:innerHeight*n,behavior:'instant'})",n)
  p.wait_for_timeout(750)
  p.screenshot(path=str(out/f'frame{n}.jpg'))
 p.evaluate('document.querySelector("#studio").scrollIntoView({behavior:"instant"})')
 p.wait_for_timeout(1900);p.screenshot(path=str(out/'bottle.jpg'))
