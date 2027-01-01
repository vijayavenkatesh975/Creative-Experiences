import sys,subprocess,types
sys.modules["brotli"]=types.SimpleNamespace(decompress=lambda raw:subprocess.check_output(["node","-e","process.stdout.write(require('zlib').brotliDecompressSync(require('fs').readFileSync(0)))"],input=raw))
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
from pathlib import Path
import random
out=Path('production/blender')
font=TTFont('node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2')
font.flavor=None
font.save('/tmp/pulp-anton.ttf')
def lettering(size):return ImageFont.truetype('/tmp/pulp-anton.ttf',size)
random.seed(77)
for i,(name,color) in enumerate(zip(['Citrus Rush','Mango Magic','Berry Bliss','Kiwi Kick','Melon Wave'],['#ff7712','#ffaf16','#f84765','#89bc29','#fa4346'])):
 im=Image.new('RGB',(2048,1600),color)
 d=ImageDraw.Draw(im,'RGBA')
 for k in range(22000):
  x=random.randrange(2048);y=random.randrange(1600)
  d.ellipse((x,y,x+random.random()*3,y+random.random()*6),fill=(255,238,189,65) if k%3 else (96,35,4,42))
 mark=Image.new('RGBA',(900,390))
 ImageDraw.Draw(mark).text((450,195),'PULP.',font=lettering(338),anchor='mm',fill='#fff5de')
 mark=mark.rotate(90,expand=True)
 im.paste(mark,(829,292),mark)
 d.text((1024,1260),name.upper(),font=lettering(72),anchor='mm',fill='#fff5de')
 d.text((1024,1350),'330 ML',font=lettering(48),anchor='mm',fill='#fff5de')
 for x in [0,2048]:
  for y,text,size in [(605,'PULP.',176),(800,name,68),(946,'FRESHNESS IN EVERY SCROLL.',36)]:
   d.text((x,y),text,font=lettering(size),anchor='mm',fill='#fff5de')
 for x in [512,1536]:d.rounded_rectangle((x,540,x+6,1080),3,fill='#fff5de')
 im.save(out/f'label{i}.png')
 im.thumbnail((768,600));im.save('public/assets/textures/label%d.webp'%i,quality=86)
