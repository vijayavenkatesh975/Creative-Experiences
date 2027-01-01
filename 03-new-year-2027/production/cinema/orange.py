"""Run from project root. Two orange shells, rippled cut faces and tracked macro camera."""
import bpy as b, os, sys, math,random
from math import sin,cos,pi
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene;s.render.engine='CYCLES';s.cycles.samples=4;s.cycles.max_bounces=2;s.cycles.use_denoising=False;s.render.film_transparent=True;s.render.resolution_x=540;s.render.resolution_y=600
s.view_settings.view_transform='Standard';s.view_settings.exposure=-.42
s.world=b.data.worlds.new('Softbox');s.world.color=(.63,.51,.43)
def material(name,color,rough):
 m=b.data.materials.new(name);m.use_nodes=True;t=m.node_tree;p=t.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough
 n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=80;n.inputs['Detail'].default_value=4
 bump=t.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.48;bump.inputs['Distance'].default_value=.018
 t.links.new(n.outputs[0],bump.inputs['Height']);t.links.new(bump.outputs[0],p.inputs['Normal'])
 return m
peel=material('Zest',(1,.18,.002),.32);face=material('Juice sacs',(1,.3,.02),.29)
t=face.node_tree;tex=t.nodes.new('ShaderNodeTexImage');tex.image=b.data.images.load(os.path.abspath('public/f1.webp'));tex.image.pack()
t.links.new(tex.outputs[0],t.nodes['Principled BSDF'].inputs[0])
t.links.new(tex.outputs[0],t.nodes.get('Bump').inputs['Height'])
tree=peel.node_tree;noise=tree.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=7;mix=tree.nodes.new('ShaderNodeMixRGB');mix.inputs[1].default_value=(.85,.082,.002,1);mix.inputs[2].default_value=(1,.31,.002,1);tree.links.new(noise.outputs[0],mix.inputs[0]);tree.links.new(mix.outputs[0],tree.nodes['Principled BSDF'].inputs[0])
halves=[]
for sign in [-1,1]:
 vs=[];fs=[];N=144
 for j in range(90):
  for i in range(N):
   a=2*pi*i/N
   if j<=48:x=cos(j*pi/96);r=sin(j*pi/96)
   else:
    r=(89-j)/41;x=-.012*abs(sin(5*a))*(1-r**12)*sin(14*r)**2
   vs.append((sign*x,r*cos(a),r*sin(a)*.95))
   if j:
    k=j*N+i;l=j*N+(i+1)%N
    fs.append([k-N,k,l,l-N][::sign])
 mesh=b.data.meshes.new('Citrus');mesh.from_pydata(vs,[],fs);mesh.update()
 o=b.data.objects.new('Half',mesh);s.collection.objects.link(o);halves.append(o)
 mesh.materials.append(peel);mesh.materials.append(face);uv=mesh.uv_layers.new()
 for f in mesh.polygons:
  f.use_smooth=True;f.material_index=int(f.index>=48*N)
  for idx in f.loop_indices:
   x,y,z=vs[mesh.loops[idx].vertex_index];uv.data[idx].uv=(.456+.359*y+.217*z,.539+.359*y-.217*z)
leaf=material('Bergamot leaf',(.035,.188,.005),.34)
vs=[];fs=[]
for i in range(21):
 u=i/20
 for j in range(5):
  v=(j-2)/2
  vs.append((.026+u*.77,-.03+.12*v*sin(u*pi),.947+.31*u+.054*sin(u*5)+(.12*v-.062*v*v)*sin(u*pi)))
  if i*j:k=i*5+j;fs.append((k-6,k-1,k,k-5))
mesh=b.data.meshes.new('Blade');mesh.from_pydata(vs,[],fs);mesh.update()
o=b.data.objects.new('Leaf',mesh);s.collection.objects.link(o);o.parent=halves[1];o.data.materials.append(leaf)
for f in mesh.polygons:f.use_smooth=True
b.ops.mesh.primitive_cone_add(vertices=16,radius1=.065,radius2=.023,depth=.16,location=(.055,0,.98))
o=b.context.object;o.parent=halves[1];o.data.materials.append(leaf)
b.ops.object.camera_add(location=(0,-8,0));cam=s.camera=b.context.object;cam.data.lens=58
for x,y,z,power in [(-3,-4,4,490),(2,3,4,740),(4,-2,0,160)]:
 b.ops.object.light_add(type='AREA',location=(x,y,z));o=b.context.object;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler();o.data.size=3;o.data.energy=power
def ease(t):
 t=min(1,max(0,t));return t*t*(3-2*t)
s.frame_start=1;s.frame_end=32
for i in range(32):
 t=i/31;u=ease(t*1.9);v=ease((t-.44)*1.78)
 for sign,h in zip([-1,1],halves):
  h.location=(sign*u*1.05,0,sign*u*.26);h.rotation_euler=(sign*u*.13,0,sign*u*1.15)
  for prop in ('location','rotation_euler'):h.keyframe_insert(data_path=prop,frame=i+1)
 cam.location=(v*.44,-5.4-u*2.2+v*6.36,.6-.48*u+.02*v)
 from mathutils import Vector
 cam.rotation_euler=(Vector((v*.94,0,.24*v))-cam.location).to_track_quat('-Z','Y').to_euler()
 for prop in ('location','rotation_euler'):cam.keyframe_insert(data_path=prop,frame=i+1)
s.render.filepath=os.path.abspath('.qa/bake/fruit-')
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('production/cinema/citrus.blend'),compress=True)
for i in ([1,15,32] if 'preview' in sys.argv else range(1,33)):
 path=os.path.abspath('.qa/bake/fruit-%02d.png'%i)
 if not os.path.exists(path):
  s.frame_set(i);s.render.filepath=path;b.ops.render.render(write_still=True)
