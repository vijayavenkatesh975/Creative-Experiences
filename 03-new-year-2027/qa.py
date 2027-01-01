from playwright.sync_api import sync_playwright
import os
url=os.getenv('URL','http://localhost:4173')
with sync_playwright() as api:
 b=api.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-gpu'])
 for w,h in [(1366,768),(390,844),(360,800),(768,1024),(1920,1080)]:
  if os.getenv("WIDTH") and str(w)!=os.getenv("WIDTH"):continue
  p=b.new_page(viewport={'width':w,'height':h},has_touch=w<1024)
  errors=[]
  p.on('pageerror',lambda e:errors.append(e.stack))
  p.on('console',lambda m:errors.append(m.text[:160]) if m.type=='error' else None)
  if w==360:p.add_init_script("const get=HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl2'?null:get.call(this,t,...a)}")
  p.set_default_timeout(20000)
  p.goto(url);p.wait_for_timeout(500)
  def snap(s):p.screenshot(path=f'/tmp/{w}{s}.png')
  def go(y):
   p.evaluate("y=>scrollTo({top:y*innerHeight,behavior:'instant'})",y);p.wait_for_timeout(380)
   assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
  snap('')
  print(w,p.evaluate("performance.getEntriesByType('paint').map(x=>x.startTime)"),flush=True)
  p.click('.row>button:last-child');assert p.text_content('#selector h3')=='Mango Magic'
  p.click('.layer:last-child .fruit');p.keyboard.press('Escape')
  for y in [1,1.45,2,3,4,5,6,7,8,9,6,4]:
   go(y)

   if w==1366 and y<4:snap(str(y))
   if y in range(4,9):
    name=['Citrus Rush','Mango Magic','Berry Bliss','Kiwi Kick','Melon Wave'][y-4]
    p.wait_for_function('name=>document.querySelector("#selector h3").textContent===name',arg=name)
  p.wait_for_timeout(550);snap('fl')
  p.click('#view');p.wait_for_timeout(1200);snap('view')
  print(p.inner_text('article p'),p.locator('article canvas').count(),errors,flush=True)
  if w<1024:
   c=p.context.new_cdp_session(p)
   def touch(kind,x,y):
    c.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=[] if kind=='End' else [dict(x=x,y=y)]))
   touch('Start',w/2,h/2);touch('Move',w/2+75,h/2);touch('End',0,0)
  p.mouse.move(w/2,h/2);p.mouse.down();p.mouse.move(w/2+90,h/2,steps=5);p.mouse.up();p.click('article button:nth-last-child(2)');p.keyboard.press('Escape')
  p.click('#quiz');p.click('article button');p.click('article button');p.click('article button');go(10);snap('lab')
  p.click('#choices button:last-child');assert 'Watermelon' in p.inner_text('#mix h3')
  hold=p.locator('#pour');hold.hover()
  if w<1024:
   r=hold.bounding_box();touch('Start',r['x']+20,r['y']+20);p.wait_for_timeout(450);touch('End',0,0)
  else:
   p.mouse.down();p.wait_for_timeout(450);p.mouse.up()
  assert not p.inner_text('#amount').startswith('0 ')
  p.click('#reset');p.click('#tabs button:last-child');p.focus('#slice input');p.keyboard.press('End');assert p.input_value('#slice input')=='100'
  p.evaluate('document.querySelector("#end").scrollIntoView({behavior:"instant"})');snap('end');p.click('#range button:nth-child(2)');p.wait_for_timeout(300)
  assert p.text_content('#selector h3')=='Mango Magic'
  print(p.evaluate("""async()=>{let f=[],t=performance.now();for(let i=0;i<60;i++){await new Promise(requestAnimationFrame);scrollTo({top:(5-i*.08)*innerHeight,behavior:'instant'});let n=performance.now();f.push(n-t);t=n}return [performance.memory.usedJSHeapSize,f.sort((a,b)=>a-b)[30],f[56]]}"""),errors,flush=True)
  assert not errors
  p.close()
