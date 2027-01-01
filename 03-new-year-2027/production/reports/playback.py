"""Check reversible film seeks and record the live page via Chrome DevTools."""
from playwright.sync_api import sync_playwright
import pathlib,base64,subprocess
out=pathlib.Path(__file__).parent/'store'
with sync_playwright() as api:
 b=api.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(1366,768),(390,844),(768,1024)]:
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=w<1024)
  errors=[]
  p.on('pageerror',lambda e:errors.append(e.stack))
  p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
  p.set_default_timeout(12000)
  p.goto('http://127.0.0.1:4288')
  def go(t):p.evaluate("""t=>{let s=document.querySelector('#story');scrollTo({top:s.offsetTop+t*(s.offsetHeight-innerHeight),behavior:'instant'})}""",t)
  go(0);p.wait_for_timeout(800)
  if w!=768:
   c=p.context.new_cdp_session(p)
   frames=[]
   def frame(e):
    frames.append((e['metadata']['timestamp'],base64.b64decode(e['data'])))
    c.send('Page.screencastFrameAck',dict(sessionId=e['sessionId']))
   c.on('Page.screencastFrame',frame)
   c.send('Page.startScreencast',dict(format='jpeg',quality=82,maxWidth=960,maxHeight=860))
  p.click('#play');p.wait_for_timeout(1300);p.click('#play')
  pos=p.evaluate('scrollY');p.wait_for_timeout(430);assert abs(p.evaluate('scrollY')-pos)<5
  p.click('#play');p.wait_for_function("document.querySelector('#story').style.getPropertyValue('--p')>.99",timeout=20000)
  p.wait_for_timeout(400)
  if w!=768:
   c.send('Page.stopScreencast')
   dst=out/f'press-{w}.webm'
   ff=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','18','-vcodec','mjpeg','-i','-','-vf','scale=trunc(iw/2)*2:trunc(ih/2)*2','-pix_fmt','yuv420p','-c:v','libvpx-vp9','-deadline','realtime','-cpu-used','7','-an',str(dst)],stdin=subprocess.PIPE)
   prev=0
   for i,(t,im) in enumerate(frames):
    n=round(((frames[i+1][0] if i+1<len(frames) else t+.4)-frames[0][0])*18)
    for x in range(prev,n):ff.stdin.write(im)
    prev=n
   ff.stdin.close();assert ff.wait()==0
  for j,t in enumerate([1,.78,.55,.39,.27,.14,0,.7,.25,.55]):
   go(t);p.wait_for_timeout(520)
   assert p.evaluate("""()=>{let c=document.querySelector('.screen canvas');let r=c.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&c.getContext('2d').getImageData(0,0,440,660).data.some(x=>x)}"""),(w,t)
   if j<6:p.screenshot(path=str(out/f'film-{w}-{j}.jpg'))
  assert not errors,errors
  print(w,'PASS play, pause, resume, reverse, fast seek and nonempty frame checks',flush=True)
  p.close()
