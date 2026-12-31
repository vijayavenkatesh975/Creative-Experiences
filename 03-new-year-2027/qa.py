"""Run with python qa.py against a running production preview."""
import os,struct,time
from playwright.sync_api import sync_playwright
url=os.getenv('URL','http://localhost:4173/')
p=sync_playwright().start()
b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
errors=[]
for w,h in [(390,844),(1366,768),(360,800),(1920,1080)]:
 t=b.new_page(viewport=dict(width=w,height=h),has_touch=w<500)
 t.set_default_timeout(15000)
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
 if w!=390:t.add_init_script("const old=HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext=function(k,...a){return k.startsWith('webgl')?null:old.call(this,k,...a)}")
 if w==1920:t.route('**/clock.webp',lambda r:(time.sleep(1),r.continue_()))
 t.clock.set_fixed_time('2026-12-31T18:29:57Z')
 t.goto(url)
 def click(s):t.get_by_text(s,exact=True).first.click()
 def nextscene():t.locator('.primary').click()
 def shot(n):
  t.wait_for_timeout(780)
  assert t.locator('.s'+str(n)).count()
  if w==390:t.screenshot(path='/tmp/sc%d.jpg'%n)
 shot(0)
 assert t.locator('.count div').last.inner_text().startswith('03')
 print(w,'FPS',t.evaluate('''()=>new Promise(r=>{let i=0,s=performance.now();function tick(now){if(now-s>1100)r(Math.round(i*1000/(now-s)));else{i++;requestAnimationFrame(tick)}}requestAnimationFrame(tick)})'''),flush=True)
 if w<500:
  session=t.context.new_cdp_session(t)
  for k,y in [('touchStart',500),('touchMove',350),('touchEnd',0)]:session.send('Input.dispatchTouchEvent',dict(type=k,touchPoints=[dict(x=100,y=y)] if y else []))
 else:t.mouse.wheel(0,200)
 shot(1)
 t.locator('[type=file]').set_input_files(['public/sun.webp','public/clock.webp'])
 assert t.locator('.p0 img').get_attribute('src').startswith('blob:')
 nextscene();shot(2);click('Fear');click('Release');nextscene();shot(3);t.locator('.cards button').nth(4).click()
 assert t.locator('[aria-live]').inner_text()
 nextscene();shot(4);t.locator('textarea').fill('PrivateWish');click('Release lantern');shot(4)
 nextscene();shot(5);t.locator('textarea').fill('PrivateLetter');click('Seal letter')
 with t.expect_download() as d:click('Download letter')
 assert 'PrivateLetter' in d.value.path().read_text()
 nextscene();shot(6);t.locator('input').fill('Maya');nextscene();shot(7)
 assert 'Maya' in t.locator('h2').inner_text()
 click('Replay celebration');nextscene();t.locator('input').fill('Sam');t.locator('select').select_option('Family');t.locator('textarea').fill('Hello 2027!')
 for label,height in [('Story',1920),('Square',1080)]:
  with t.expect_download() as d:t.get_by_text(label+' PNG').click()
  assert struct.unpack('>II',d.value.path().read_bytes()[16:24])==(1080,height)
 from urllib.parse import parse_qs,urlparse
 text=parse_qs(urlparse(t.get_by_text('WhatsApp').get_attribute('href')).query)['text'][0]
 assert 'Private' not in text and 'Maya' not in text
 t.goto(text.split(' ')[-1]);t.reload();t.get_by_text('Hello 2027!',exact=True).wait_for()
 click('Restart');shot(0);t.clock.set_fixed_time('2026-12-31T18:30:00Z');shot(7)
 assert not t.locator('.count').count()
 t.close();print('PASS',w,errors,flush=True)
b.close()
assert not errors
