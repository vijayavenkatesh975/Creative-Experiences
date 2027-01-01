"""Studio crown. Swept sheets with thinning rims, gravity and spray breakup."""
import bpy as b,os,math,random
from math import sin,cos,pi
b.ops.wm.read_factory_settings(use_empty=True)
random.seed(7)
s=b.context.scene
m=b.data.materials.new('Pressed citrus');m.use_nodes=True
p=m.node_tree.nodes['Principled BSDF']
for k,v in [('Base Color',(1,.245,.006,1)),('Roughness',.09),('Transmission Weight',.36),('Coat Weight',.43),('IOR',1.35)]:p.inputs[k].default_value=v
t=m.node_tree;n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=13
bump=t.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.2;bump.inputs['Distance'].default_value=.025;t.links.new(n.outputs[0],bump.inputs['Height']);t.links.new(bump.outputs[0],p.inputs['Normal'])
for side in [-1,1]:
 vertices=[];faces=[];drops=[]
 for i in range(261):
  u=i/260;phase=side*.87;z=-.48+.44*u+1.3*u**3+.22*sin(u*7+phase)+.04*sin(u*32)
  x=side*(.35+3.45*u-.25*u**5)
  ripples=.07*sin(35*u+phase)+.05*sin(51*u)+.025*cos(132*u-phase)
  strength=(.29+max(0,sin(17*u+phase))**12*.33+max(0,cos(32*u-phase))**16*.18+ripples)*(1-u**2)**.62
  for j in range(20):
   a=2*pi*j/20
   r=strength*(1+.15*sin(7*a+u*22))
   vertices.append((x-sin(a)*u*strength*side,.28*cos(9*u+side)+r*cos(a)*.47+.13*sin(18*u+a),z+sin(a)*r))
   if i:
    k=i*20+j;l=i*20+(j+1)%20;faces.append((k-20,l-20,l,k))
  if random.random()<.15:
   h=random.uniform(.05,.58);drops.append((x+side*random.random()*.46,random.random()*.5,z+(strength+h)*random.choice([-1,1])))
 mesh=b.data.meshes.new('Sheet');mesh.from_pydata(vertices,[],faces);mesh.update()
 o=b.data.objects.new('Crown',mesh);s.collection.objects.link(o);o.data.materials.append(m);o.modifiers.new('Surface','SUBSURF').render_levels=1
 for face in mesh.polygons:face.use_smooth=True
 for loc in drops:
  b.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=random.uniform(.012,.06),location=loc)
  o=b.context.object;o.data.materials.append(m);o.scale.z=random.uniform(1,2);o.rotation_euler.y=side*.68
s.world=b.data.worlds.new('Sun');s.world.color=(.82,.78,.6)
for x,y,z in [(-4,-3,4),(3,2,3),(0,-4,0)]:
 b.ops.object.light_add(type='AREA',location=(x,y,z));o=b.context.object;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler();o.data.energy=450;o.data.shape='RECTANGLE';o.data.size=4;o.data.size_y=1
b.ops.object.camera_add(location=(0,-10,.22),rotation=(pi/2,0,0));s.camera=b.context.object;s.camera.data.type='ORTHO';s.camera.data.ortho_scale=8.8
s.render.engine='CYCLES';s.cycles.use_denoising=False;s.cycles.use_adaptive_sampling=True;s.cycles.samples=10;s.render.film_transparent=True;s.render.resolution_x=1100;s.render.resolution_y=525;s.render.filepath=os.path.abspath('production/renders/desktop/splash.png')
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('production/blender/splash.blend'),compress=True)
s.render.resolution_percentage=40;s.cycles.samples=4;s.render.filepath=os.path.abspath('production/storyboards/splash.png')
b.ops.render.render(write_still=True)
