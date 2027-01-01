from playwright.sync_api import sync_playwright
import os,json,time,pathlib,base64,subprocess
out=pathlib.Path(__file__).parent
url=os.getenv('URL','http://127.0.0.1:4288')
with sync_playwright() as api:
 b=api.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-gpu'])
 for w,h in [(390,844),(1366,768)]:
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=w<700)
  errors=[]
  p.on('pageerror',lambda e:errors.append(e.stack))
  p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
  p.set_default_timeout(20000)
  p.goto(url)
  p.evaluate("localStorage.setItem('pulp.blends','[[1,3,65]]')")
  p.reload()
  def go(id):
   p.evaluate('id=>document.getElementById(id).scrollIntoView({behavior:"instant"})',id)
   p.wait_for_timeout(440)
  def snap(id):p.screenshot(path=str(out/f'{id}-{w}.jpg'))
  go('lab');p.click('#saved');p.click('[data-load]')
  assert p.input_value('#ratio')=='65'
  p.check('#advanced')
  for j in range(3):
   p.locator('#balances input').nth(j).press('End')
   assert sum(p.eval_on_selector_all('#balances input','els=>els.map(e=>+e.value)'))==100
  p.click('summary');p.fill('[data-recipe=name]','<b>Test</b>');assert not p.locator('#mix h3 b').count()
  p.select_option('[data-recipe=size]','500')
  p.select_option('[data-recipe=jar]','1')
  p.select_option('[data-recipe=ice]','2')
  p.click('#save');assert p.evaluate("JSON.parse(localStorage['pulp.blends'])[0].v")==2
  p.click('summary')
  p.click('#pour',delay=500);p.wait_for_timeout(200)
  first=p.inner_text('#amount');p.wait_for_timeout(240);assert p.inner_text('#amount')==first
  p.click('#pour',delay=600);p.wait_for_timeout(300);assert int(p.inner_text('#amount').split()[0])>int(first.split()[0])
  p.click('#reset');p.wait_for_timeout(200);assert p.inner_text('#amount')=='0 / 500 ml'
  p.fill('#label','Juice');go('lab')
  print(w,'migration, ratios, pause, resume, reset passed',flush=True)
  p.fill('#label','');go('lab');p.click('summary');p.fill('[data-recipe=name]','Sunrise');p.click('summary')
  c=p.context.new_cdp_session(p)
  frames=[]
  def frame(e):
   frames.append((e['metadata']['timestamp'],base64.b64decode(e['data'])))
   c.send('Page.screencastFrameAck',dict(sessionId=e['sessionId']))
  c.on('Page.screencastFrame',frame)
  c.send('Page.startScreencast',dict(format='jpeg',quality=78,maxWidth=900,maxHeight=860))
  p.click('#stir');p.wait_for_timeout(900);p.click('#pour',delay=900)
  p.click('#toStudio');p.wait_for_timeout(1400)
  p.wait_for_function("document.querySelector('#model canvas').getContext('webgl2')!=null")
  assert p.input_value('#flavour')=='5'
  p.fill('#label','Sunrise');p.select_option('#cap','#388048');p.click('#spin');p.click('#designer button[type=reset]');p.fill('#label','Citrus Club')
  with p.expect_download() as d:p.click('#productCard')
  d.value.save_as(str(out/f'product-{w}.png'))
  go('studio');snap('custom')
  go('vend');p.click('#slots button:nth-child(2)');p.click('#action');assert p.is_disabled('#action');p.click('#cancel')
  assert p.get_attribute('#vend','data-state')=='Idle'
  p.click('#slots button:nth-child(4)');p.click('#action');p.wait_for_selector('[data-state=Ready]');p.click('#action');p.wait_for_timeout(600);snap('collected')
  p.click('#action');p.wait_for_selector('[data-state=Ready]');p.click('#action');p.click('#custom')
  assert p.input_value('#flavour')=='3'
  c.send('Page.stopScreencast')
  if frames:
   dst=out/f'interaction-{w}.webm'
   ff=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','12','-vcodec','mjpeg','-i','-','-vf','scale=trunc(iw/2)*2:trunc(ih/2)*2','-pix_fmt','yuv420p','-c:v','libvpx-vp9','-deadline','realtime','-cpu-used','7','-an',str(dst)],stdin=subprocess.PIPE)
   prev=0
   for i,(t,im) in enumerate(frames):
    n=round(((frames[i+1][0] if i+1<len(frames) else t+.4)-frames[0][0])*12)
    for x in range(prev,n):ff.stdin.write(im)
    prev=n
   ff.stdin.close();assert ff.wait()==0
  print(w,'studio, download, vending and cancellation passed',errors,flush=True)
  go('end');p.click('#pack')
  for j in range(6):p.locator('article .index button').nth(j%5).click()
  assert p.locator('.pack img').count()==6
  p.keyboard.press('Escape');p.click('#library');p.click('article button');p.locator('article button').nth(1).click();assert p.evaluate("localStorage['pulp.favourites']")=='[0]'
  p.keyboard.press('Escape')
  if w==390:
   p.set_viewport_size({'width':844,'height':390});p.wait_for_timeout(600);assert p.evaluate('document.documentElement.scrollWidth==innerWidth')
  assert not errors,errors
  print(w,'pack, favourites passed',flush=True);p.close()
