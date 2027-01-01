"""Surface the offline SPH data and composite with the existing Citrus Rush studio plate."""
import sys,os
import numpy as np
from scipy.ndimage import gaussian_filter as blur, gaussian_filter1d
from PIL import Image, ImageDraw
from pathlib import Path
root=Path('.qa/bake')
def sat(a):return np.clip(a,0,1)
def ease(t):
 u=sat(t);return u*u*(3-2*u)
def layer(rgb,alpha):
 a=np.empty((*alpha.shape,4),'uint8');a[:,:,:3]=np.clip(rgb,0,255);a[:,:,3]=sat(alpha)*255
 return Image.fromarray(a)
# Display at 2x the simulation grid.
Y,X=np.indices((720,480),dtype='f')
x=X/2-120;y=360-Y/2
plate=Image.open('public/b0.webp').convert('RGBA').resize((212,556),Image.Resampling.LANCZOS)
arr=np.array(plate).astype('f')
cap=plate.crop((0,0,212,52))
arr[:52,:,3]=0
red,green,blue,alpha=arr.transpose(2,0,1)
u=np.linspace(-1,1,212,dtype='f')[None,:]
glint=np.exp(-((u+.72)/.062)**2)*.48+np.exp(-((u-.84)/.03)**2)*.6
sheen=.08+glint+sat((blue-30)/169)*.89+.17*u**8
glass=layer(244+blue[:,:,None]*.04,sheen*alpha/255)
rim=ImageDraw.Draw(glass)
rim.ellipse((39,48,173,58),fill=(130,51,5,80),outline=(255,251,221,211),width=2)
for j in (60,67,74):rim.arc((40,j-10,172,j+2),0,180,fill=(255,247,218,199),width=2)
rng=np.random.default_rng(12)
freckles=rng.uniform(-1,1,x.shape).astype('f')
def render(i):
 p=np.fromfile(root/('liquid-%02d.bin'%i),dtype='f').reshape(-1,5)
 iy,ix=np.round((360-p[:,1])*2).astype(int),np.round((120+p[:,0])*2).astype(int)
 mask=(iy>=0)&(iy<720)
 ids=(iy[mask],ix[mask]);field=np.zeros_like(x);dye=field.copy()
 np.add.at(field,ids,1);np.add.at(dye,ids,p[mask,4])
 d=blur(field,2.38);h=blur(field,6)
 tint=blur(dye,6)/(h+.0001)
 # Project finite sheet thickness. Integrating particle mass up each column
 # resolves the rear fluid surface behind entrained air in the front layer.
 body=(y<225)&(np.abs(x)<49)
 mass=gaussian_filter1d((field*body).sum(0)*2.3,43,mode='nearest')
 bulk=8+(mass+20*(field*body).sum()/31)/21
 back=sat((bulk[None,:]-y)/6)
 back*=sat((i-15)/6)
 tint=tint*(1-back*.68)+.5*back*.68
 d=np.maximum(d,.041*back)
 gy,gx=np.gradient(d)
 # Surface normal shading with a Fresnel rim, pulp noise and transported dye.
 light=sat(.44-(gx*.64+gy*.77)*64);edge=sat(np.hypot(gx,gy)*100)
 highlight=(light**5*edge*155+edge**4*58)
 cylindrical=np.sqrt(sat(1-(x/51)**2))
 volume=.6+.4*cylindrical+.04*freckles
 pigment=np.stack([248+0*tint,80+tint*108,3+19*tint],axis=-1)
 rgb=volume[:,:,None]*pigment+highlight[:,:,None]
 radius=np.clip(49-(y-207)*.62,27,49)
 wet=sat((d-.004)*210)*np.where(y>257,1,sat(radius-np.abs(x)+1))*sat(y-8)
 pic=Image.new('RGBA',(480,720))
 if i<86:
  rgb[:18]=rgb[18];wet[:18]=wet[18]
 pic.alpha_composite(layer(rgb,wet))
 draw=ImageDraw.Draw(pic)
 for k in range(0,len(ix),17):
  a,b=int(ix[k]),int(iy[k]);r=k%2+1
  if 0<=b<720 and wet[b,a]>.6:draw.ellipse((a-r,b-r,a+r,b+r),outline=(255,246,175,140),width=1)
 pic.alpha_composite(glass,(134,154))
 # Printed type and photographic condensation develop as the turbulent surface settles.
 cold=ease((i-109)/32)
 coat=layer(arr[:,:,:3],alpha/255*(.05+.84*cold)*wet[154:710,134:346])
 pic.alpha_composite(coat,(134,154))
 if i>131:
  f=ease((i-132)/16)
  top=cap.copy()
  band=np.array(top)
  band[7:39,:,0:3]=np.roll(band[7:39,:,0:3],round(f*26)%3,axis=1)
  pic.alpha_composite(Image.fromarray(band),(134,round(154-211*(1-f))))
 return pic
def save(im,i):
 # The dolly tracks the jets from the citrus flesh down to the base.
 u=ease(i/18);z=3.85-2.85*u;cx=240;cy=89+271*u
 frame=im.transform((440,660),Image.Transform.AFFINE,(480/(440*z),0,cx-240/z,0,720/(660*z),cy-360/z),Image.Resampling.BICUBIC)
 frame.save('public/press/j%03d.webp'%i,quality=82,method=3)
for i in ([0,5,12,18,28,46,67,89,96,108,130,152] if 'preview' in sys.argv else range(154)):
 if 'preview' in sys.argv or not Path('public/press/j%03d.webp'%i).exists():save(render(i),i)
