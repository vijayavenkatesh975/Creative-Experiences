import bpy as b, math, random, os
from math import sin,cos,pi
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
def mat(name,color,t=0):
 m=b.data.materials.new(name);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 for k,v in [('Base Color',(*color,1)),('Transmission Weight',t),('Roughness',.16),('IOR',1.36)]:p.inputs[k].default_value=v
 return m
def surface(name,rows,material):
 n=96
 vertices=[(r*sin(a*2*pi/n),-r*cos(a*2*pi/n),z) for z,r in rows for a in range(n)]
 faces=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(rows)-1) for i in range(n)]
 mesh=b.data.meshes.new(name);mesh.from_pydata(vertices,[],faces);mesh.update()
 o=b.data.objects.new(name,mesh);s.collection.objects.link(o);mesh.materials.append(material)
 for p in mesh.polygons:p.use_smooth=True
 return o
profile=[(-2.7,0),(-2.7,.87),(-2.68,.95),(-2.59,1),(1.36,1),(1.5,.98),(1.63,.92),(1.93,.64),(2,.6),(2.23,.6),(2.23,0)]
surface('Glass',profile,mat('Crystal',(.96,.98,1),.97))
surface('Cap',[(2.17,0),(2.17,.65),(2.21,.68),(2.64,.68),(2.7,.63),(2.7,0)],mat('Ivory',(1,.89,.72)))
juice=mat('Nectar',(1,.23,.004),.29)
surface('Juice',[(z*.956,r*.955) for z,r in profile],juice)
random.seed(21)
for i in range(130):
 a=random.random()*6.28;r=random.uniform(.006,.032)
 b.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=r,location=(sin(a),-cos(a),random.uniform(-2.4,1.35)))
 o=b.context.object;o.scale.z=1.3;o.select_set(True)
b.ops.object.select_all(action='DESELECT')
for o in list(s.objects):
 if 'Icosphere' in o.name:o.select_set(True)
b.ops.object.join();o=b.context.object;o.name='Dew';o.data.materials.append(b.data.materials['Crystal'])
b.ops.export_scene.gltf(filepath=os.path.abspath('public/pulp.glb'))
for o in s.objects:o.hide_render=True
for i in range(3):
 c=b.data.curves.new('Swirl','CURVE');c.dimensions='3D';c.bevel_depth=.17;c.bevel_resolution=5
 l=c.splines.new('POLY');l.points.add(159)
 for j,p in enumerate(l.points):
  u=j/159;a=u*11+i*2.094;r=.16+u**2*2.55+.07*sin(a*5)
  p.co=(r*cos(a),r*sin(a),u*4-2+.14*sin(a*3),1);p.radius=(.8+.4*sin(a*4))*sin(pi*u)**.45
  if random.random()<.24:
   b.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=random.uniform(.018,.09),location=(1.18*r*cos(a),1.18*r*sin(a),u*4-2+random.random()*.42));b.context.object.data.materials.append(juice)
 o=b.data.objects.new('Vortex',c);s.collection.objects.link(o);c.materials.append(juice)
b.ops.object.camera_add(location=(0,-12,3),rotation=(1.326,0,0));s.camera=b.context.object;s.camera.data.type='ORTHO';s.camera.data.ortho_scale=6
s.world=b.data.worlds.new('Warm');s.world.color=(.64,.5,.3)
for x,y,z in [(-4,-4,5),(3,2,3)]:
 b.ops.object.light_add(type='AREA',location=(x,y,z));o=b.context.object;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler();o.data.energy=950;o.data.size=4
s.render.engine='CYCLES';s.cycles.use_denoising=False;s.cycles.samples=12;s.render.resolution_x=s.render.resolution_y=800;s.render.film_transparent=True;s.render.filepath='/tmp/swirl.png'
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('pulp.blend'),compress=True)
b.ops.render.render(write_still=True)
