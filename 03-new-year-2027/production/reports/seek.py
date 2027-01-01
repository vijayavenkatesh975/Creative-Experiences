"""Hold the final cut frame back during a reverse seek and verify continuity."""
from playwright.sync_api import sync_playwright
with sync_playwright() as api:
 b=api.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width,height in [(390,844),(1366,768)]:
  page=b.new_page(viewport=dict(width=width,height=height))
  page.set_default_timeout(14000)
  errors=[]
  page.on('pageerror',lambda e:errors.append(e.stack))
  page.add_init_script("""const fetchFrame=window.fetch;window.fetch=async (url,opts)=>{
     if(String(url).includes('/press/') && String(url).includes('/o'))await new Promise(resolve=>setTimeout(resolve,700));
     return fetchFrame(url,opts)
  }""")
  page.goto('http://127.0.0.1:4288')
  assert page.evaluate("performance.getEntriesByType('resource').filter(r=>r.name.endsWith('/b0.webp')).length")==1
  def seek(t):page.evaluate("""t=>{const s=document.querySelector('#story');scrollTo({top:s.offsetTop+t*(s.offsetHeight-innerHeight),behavior:'instant'})}""",t)
  sample="document.querySelector('#story canvas').toDataURL().length"
  seek(.9)
  page.wait_for_function(sample+'>10000')
  seek(.31)
  page.wait_for_timeout(300)
  assert page.evaluate(sample)>10000
  for t in [.98,.09,.55,.25,.99,.18]:seek(t);page.wait_for_timeout(75)
  page.wait_for_timeout(1500)
  assert page.evaluate(sample)>10000
  assert not errors,errors
  print(width,'PASS single bottle request, delayed reverse cut and rapid seek',flush=True)
  page.close()
