from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).parent/'store'
with sync_playwright() as api:
 b=api.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(reduced_motion='reduce',has_touch=True)
 errs=[]
 p.on('pageerror',lambda e:errs.append(e.stack))
 p.goto('http://127.0.0.1:4288')
 for w,h in [(320,568),(844,390),(568,320),(390,844),(1366,768),(768,1024)]:
  p.set_viewport_size(dict(width=w,height=h))
  p.evaluate("scrollTo({top:0,behavior:'instant'})")
  for i in range(5):
   p.evaluate("i=>document.querySelectorAll('#dots button')[i].click()",i)
   p.wait_for_timeout(180)
   issues=p.evaluate("""()=>{
    const checks=['#view','#shop','#seal','#shelf','#menu','#bag','#quiz','.bottle']
    const problems=checks.filter(q=>{let r=document.querySelector(q).getBoundingClientRect();return r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>Math.max(innerHeight,350)+1})
    if(document.documentElement.scrollWidth>innerWidth)problems.push('overflow')
    let h=document.querySelector('h1')
    if(h.scrollWidth>h.clientWidth*1.05)problems.push('title')
    return problems
   }""")
   if issues:print(w,i,issues,flush=True)
   if i==0 or w==390:
    p.screenshot(path=str(root/('home-'+str(w)+'.jpg' if not i else f'portrait-{i}.jpg')))
  p.evaluate("""()=>{let s=document.querySelector('#story');scrollTo({top:s.offsetTop+.565*(s.offsetHeight-innerHeight),behavior:'instant'})}""")
  p.wait_for_timeout(1000)
  p.screenshot(path=str(root/f'pour-{w}.jpg'))
  print(w,'finished',errs,flush=True)
