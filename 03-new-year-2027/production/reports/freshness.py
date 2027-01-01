from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(__file__).parent/'store'
with sync_playwright() as api:
 b=api.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-webgl'])
 for w,h in [(390,844),(768,1024),(1366,768)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce')
  p.set_default_timeout(14000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(e.stack))
  p.goto('http://127.0.0.1:4288')
  p.click('#view')
  p.wait_for_selector('text=Image preview',state='visible')
  p.keyboard.press('Escape')
  p.evaluate("document.querySelector('#lab').scrollIntoView()")
  p.click('#shuffle')
  p.click('#stir')
  p.click('summary')
  p.select_option('[data-recipe=pulp]','0')
  p.select_option('[data-recipe=ice]','3')
  p.locator('[data-recipe=sweet]').press('End')
  p.click('#save')
  assert p.evaluate("JSON.parse(localStorage['pulp.blends'])[0].sweet===100")
  p.click('summary')
  with p.expect_download() as d:p.click('#recipeCard')
  assert not d.value.failure()
  p.click('#tabs button:last-child')
  signatures=[]
  for value in [0,50,100]:
   p.locator('#slice input').fill(str(value))
   p.wait_for_timeout(850)
   signatures.append(p.evaluate("document.querySelector('#orange canvas').toDataURL().length"))
   if value==50:p.screenshot(path=str(out/f'fresh-{w}.jpg'))
  assert len(set(signatures))==3 and min(signatures)>15000,signatures
  p.click('#tabs button:first-child');assert p.is_visible('#glass')
  assert not errors,errors
  print(w,'PASS WebGL fallback, shuffle, sweetness, texture, ice, recipe card, whole, slice and bottle',signatures,flush=True)
  p.close()
