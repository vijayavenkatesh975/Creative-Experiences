from playwright.sync_api import sync_playwright
import os
with sync_playwright() as api:
 b=api.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu','--enable-unsafe-swiftshader'])
 for w,h in [(360,800),(1366,768),(390,844),(768,1024),(1920,1080),(320,568),(430,932)]:
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=w<1024,reduced_motion='reduce')
  p.set_default_timeout(12000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(e.stack))
  p.goto(os.getenv('URL','http://127.0.0.1:4195'))
  p.on('console',lambda m:print(m.text) if m.type=='error' else None)
  if w==360:
   c=p.context.new_cdp_session(p)
   for event,x in [('Start',180),('Move',100),('End',0)]:
    c.send('Input.dispatchTouchEvent',dict(type='touch'+event,touchPoints=[] if not x else [dict(x=x,y=310)]))
  else:p.keyboard.press('ArrowRight')
  p.wait_for_function("document.querySelector('#selector h3').textContent==='Mango Magic'")
  if w<1024:
   p.tap('#menu');p.tap('.links button')
  else:p.click('#compare')
  p.select_option('.duo select >> nth=1','4')
  p.click('article button')
  assert 'Watermelon' in p.inner_text('#mix h3')
  p.focus('#ratio');p.keyboard.press('End');p.click('#save')
  p.click('#pour',delay=520)
  print(w,p.inner_text('#amount'),errors,flush=True)
  assert not p.inner_text('#amount').startswith('0 ')
  amount=p.inner_text('#amount')
  p.focus('#ratio');p.keyboard.press('Home')
  assert p.inner_text('#amount')==amount
  p.screenshot(path=f'/tmp/lab{w}.png')
  assert p.evaluate('document.documentElement.scrollWidth===innerWidth')
  p.reload();p.click('#saved');p.click('[data-load]')
  assert p.input_value('#ratio')=='90'
  p.click('#saved');p.click('[data-remove]');p.keyboard.press('Escape')
  p.click('#reset');p.click('#tabs button:last-child');p.focus('#slice input');p.keyboard.press('End')
  assert p.input_value('#slice input')=='100'
  p.click('.logo');p.click('#intro a')
  if w in [360,1366]:
   p.click('#view');p.wait_for_selector('article canvas');p.focus('.magnify input');p.keyboard.press('End')
   p.click('article button:nth-last-child(2)');assert p.input_value('.magnify input')=='1'
  assert not errors,errors
  assert p.evaluate('document.documentElement.scrollWidth===innerWidth')
  p.close()
 print('Passed all viewport checks')
