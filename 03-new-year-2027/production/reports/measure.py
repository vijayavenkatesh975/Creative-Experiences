from playwright.sync_api import sync_playwright
import sys,json,pathlib
out=pathlib.Path(__file__).parent/'store'
with sync_playwright() as a:
 b=a.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(390,844),(1366,768)]:
  p=b.new_page(viewport=dict(width=w,height=h))
  c=p.context.new_cdp_session(p)
  c.send('Network.enable');c.send('Network.emulateNetworkConditions',dict(offline=False,latency=40,downloadThroughput=1500000,uploadThroughput=500000))
  p.add_init_script("""window.m={cls:0};for(let type of ['largest-contentful-paint','layout-shift','event'])new PerformanceObserver(l=>{for(let e of l.getEntries()){if(type=='layout-shift'){if(!e.hadRecentInput)m.cls+=e.value}else if(type=='event')m.event=Math.max(m.event||0,e.duration);else m.lcp=e.startTime}}).observe({type,buffered:true,durationThreshold:16})""")
  p.goto('http://127.0.0.1:4288');p.wait_for_timeout(1200)
  prefix=str(out/f'{sys.argv[1]}-{w}')
  p.screenshot(path=prefix+'.jpg')
  p.evaluate("m.bytes=performance.getEntriesByType('resource').reduce((s,e)=>s+e.transferSize,0);m.start=performance.memory.usedJSHeapSize")
  p.click('.stepper button:last-child');assert p.get_attribute('#hero','data-flavour')=='1'
  p.evaluate("""async()=>{let a=[],t=performance.now();for(let i=0;i<50;i++){scrollTo({top:innerHeight*(i<25?i:50-i)*.16,behavior:'instant'});await new Promise(requestAnimationFrame);let u=performance.now();a.push(u-t);t=u}a.sort((a,b)=>a-b);m.median=a[25];m.p95=a[47];m.end=performance.memory.usedJSHeapSize}""")
  p.evaluate("scrollTo({top:innerHeight*3,behavior:'instant'})");p.wait_for_timeout(650);p.screenshot(path=prefix+'-fill.jpg')
  p.evaluate("document.getElementById('lab').scrollIntoView({block:'start',behavior:'instant'})");p.click('#pour',delay=970);p.screenshot(path=prefix+'-lab.jpg')
  print(w,p.evaluate('m'),flush=True)
  p.close()
