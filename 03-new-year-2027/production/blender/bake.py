"""Bake two impinging jets using ballistic particles, impact deflection and drag."""
import os,bpy as b,random,math,json
random.seed(42)
jets=[];frames=[]
for frame in range(48):
 for side in [-1,1]:
  if frame<36:
   for j in range(5):jets.append([side*(125+random.uniform(-9,9)),0,-side*random.uniform(5,6),random.random()*2,side,False])
 points=[]
 for p in jets:
  x,y,v,w,k,hit=p
  if not hit and x*k<6:
   hit=True;v=random.uniform(-8,8);w=random.uniform(-6,9)
  v*=.995;w+=.68
  p[:]=x+v,y+w,v,w,k,hit
  if y<460:points.extend([round(x),round(y),k])
 frames.append(points)
with open('public/assets/sequences/jets.json','w') as f:json.dump(frames,f,separators=(',',':'))
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene;s.frame_end=len(frames)
for i,frame in enumerate(frames):
 mesh=b.data.meshes.new('Spray')
 mesh.from_pydata([(x*.01,0,-y*.01) for x,y in zip(frame[::3],frame[1::3])],[],[])
 o=b.data.objects.new('Frame %02d'%i,mesh);s.collection.objects.link(o)
 for t,h in [(i,True),(i+1,False),(i+2,True)]:
  o.hide_viewport=h;o.keyframe_insert(data_path='hide_viewport',frame=t)
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('production/blender/jets.blend'),compress=True)
