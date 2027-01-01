from playwright.sync_api import sync_playwright
from pathlib import Path
out=Path(__file__).parent/'store'
with sync_playwright() as a:
 b=a.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu','--enable-unsafe-swiftshader'])
 for w,h in [(390,844),(1366,768),(768,1024)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce',has_touch=w<1000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(e.stack))
  p.set_default_timeout(12000)
  p.goto('http://127.0.0.1:4288')
  def click(s):p.locator(s).first.click()
  def close():p.keyboard.press('Escape')
  def snap(name):p.screenshot(path=str(out/f'{name}-{w}.jpg'))
  click('#shop');click('#heart');assert p.get_attribute('#heart','aria-pressed')=='true';click('.sizes button:last-child');snap('detail')
  click('#rotate');p.wait_for_selector('article canvas');click('text=Back to juice')
  assert '500' in p.inner_text('.sizes [aria-pressed=true]')
  click('#add');click('.qty button:last-child');assert '$11.50' in p.inner_text('.summary')
  click('.qty button');close();p.reload();click('#bag');assert '$5.75' in p.inner_text('.summary')
  click('text=Remove');close()
  for i in range(5):
   p.locator('.tile').nth(i).click()
   assert p.locator('.sizes button').count()==3
   close()
  for j,n in enumerate([4,6,12]):
   p.locator('#capacities button').nth(j).click()
   for k in range(n):p.locator('#pickList button:last-child').nth(k%5).click()
   assert p.locator('#box img').count()==n
   if n==6:p.locator('#box').scroll_into_view_if_needed();snap('case')
   click('#packBuy');close()
  click('#bag');assert '22 bottles' in p.inner_text('.summary')
  snap('cart');click('text=Edit pack');click('#box button');assert p.is_disabled('#packBuy')
  click('#pickList button:last-child');click('#packBuy')
  assert p.locator('.line').count()==3
  for k in range(3):click('text=Remove')
  assert 'empty' in p.inner_text('.summary')
  close();click('#quiz');click('article button');click('article button');click('article button');p.wait_for_selector('#add');close()
  assert not errors,errors
  print(w,'PASS viewer, sizes, totals, persistence, catalogue, 4/6/12, pack editing, removal, quiz',flush=True)
  p.close()
