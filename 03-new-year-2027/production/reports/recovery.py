from playwright.sync_api import sync_playwright
import os
url=os.getenv('URL','http://127.0.0.1:4288')
with sync_playwright() as a:
 b=a.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu','--enable-unsafe-swiftshader'])
 for mode in ('normal','missing','slow'):
  p=b.new_page(viewport={'width':720,'height':960},reduced_motion='reduce')
  p.set_default_timeout(25000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(e.stack))
  if mode=='missing':p.route('**/press.bin',lambda r:r.abort())
  if mode=='slow':p.add_init_script("""let orig=window.fetch;window.fetch=async function(url,...more){if(String(url).includes('press.bin'))await new Promise(r=>setTimeout(r,1500));return orig.call(window,url,...more)}""")
  p.goto(url)
  p.click('#intro a')
  for j in range(10):
   p.evaluate("document.querySelectorAll('#dots button')["+str(j%5)+"].click()")
  assert p.text_content('#selector h3')=='Melon Wave'
  p.click('#view')
  if mode=='normal':
   p.wait_for_selector('article canvas')
   p.evaluate("""()=>{let c=document.querySelector('article canvas');let e=c.getContext('webgl2').getExtension('WEBGL_lose_context');e.loseContext();setTimeout(()=>e.restoreContext(),300)}""")
   p.wait_for_timeout(1150)
   assert p.evaluate("!document.querySelector('article canvas').getContext('webgl2').isContextLost()")
   p.click('[aria-label="Rotate right"]')
   p.keyboard.press('Escape')
   session=p.context.new_cdp_session(p)
   for n in range(10):
    p.click('#view');p.wait_for_selector('article canvas');p.keyboard.press('Escape')
    p.wait_for_timeout(200)
    session.send('HeapProfiler.collectGarbage')
    print('Viewer closed',n+1,session.send('Runtime.getHeapUsage')['usedSize'],flush=True)
  if mode=='missing':
   p.wait_for_function("document.querySelector('article p').textContent.includes('tilt')")
   p.keyboard.press('Escape')
  if mode=='slow':
   p.keyboard.press('Escape');p.click('#quiz');p.wait_for_timeout(2200)
   assert 'craving' in p.inner_text('article')
   p.keyboard.press('Escape')
   p.evaluate('document.querySelector("#vend").scrollIntoView()');p.click('#slots button');p.click('#action');p.reload()
   assert p.get_attribute('#vend','data-state')=='Idle'
  assert not errors,errors
  print(mode,'passed',flush=True);p.close()
