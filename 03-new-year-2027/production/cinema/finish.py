from pathlib import Path
from PIL import Image
import numpy as np
for i in range(32):
 src=Image.open('.qa/bake/fruit-%02d.png'%(i+1)).convert('RGBA')
 src.save('public/press/o%02d.webp'%i,quality=87,method=4)
for f in Path('public/press').glob('*.webp'):
 dest=Path('public/press/small')/f.name;dest.parent.mkdir(exist_ok=True)
 im=Image.open(f);im.thumbnail((295,432));im.save(dest,quality=78)
