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
b.context.preferences.filepaths.save_version=0
glass=mat('Crystal',(.96,.98,1),.97)
wall=surface('Glass',profile[:-1]+[(z*.97,r*.951) for z,r in reversed(profile[:-1])],glass)
ivory=mat('Ivory',(1,.89,.72))
cap=surface('Cap',[(2.17,0),(2.17,.65),(2.21,.68),(2.64,.68),(2.7,.63),(2.7,0)],ivory)
for i,v in enumerate(cap.data.vertices):
 if i%2:v.co.x*=1.024;v.co.y*=1.024
for j in range(3):
 b.ops.mesh.primitive_torus_add(major_radius=.612,minor_radius=.023,major_segments=48,minor_segments=6,location=(0,0,2.01+j*.074));b.context.object.data.materials.append(glass)
juice=mat('Nectar',(1,.23,.004),.22)
body=surface('Juice',[(z*.95,r*.939) for z,r in profile],juice)
mesh=body.data;uv=mesh.uv_layers.new()
for face in mesh.polygons:
 for k,l in enumerate(face.loop_indices):
  v=mesh.vertices[mesh.loops[l].vertex_index]
  uv.data[l].uv=((face.index%96+int(k in [1,2]))/96,(v.co.z+2.565)/5.13)
random.seed(21)
for i in range(130):
 a=random.random()*6.28;r=random.uniform(.006,.032)
 b.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=r,location=(sin(a),-cos(a),random.uniform(-2.4,1.35)))
 o=b.context.object;o.scale.z=1.3;o.select_set(True)
b.ops.object.select_all(action='DESELECT')
for o in list(s.objects):
 if 'Icosphere' in o.name:o.select_set(True)
b.ops.object.join();o=b.context.object;o.name='Dew';o.data.materials.append(b.data.materials['Crystal'])
b.ops.export_scene.gltf(filepath=os.path.abspath('production/blender/press.glb'))
for o in s.objects:o.hide_render=True
def cube(name,pos,dims,m,edge=.1):
 b.ops.mesh.primitive_cube_add(location=pos);o=b.context.object;o.name=name;o.dimensions=dims;b.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m);be=o.modifiers.new('Soft edge','BEVEL');be.width=edge;be.segments=6
red=mat('Enamel',(.91,.058,.012));dark=mat('Interior',(.037,.009,.005))
cube('Housing',(0,0,0),(6.5,2,7.2),red,.47)
cube('Window',(0,-1,.55),(5.88,.25,4.1),dark,.17)
cube('Bay',(0,-1,-2.48),(4.75,.25,1.34),dark,.12)
for x in range(-2,3):
 cube('Cradle',(x*1.08,-1.15,-.96),(.97,.15,.15),ivory,.06)
cube('Strip',(0,-1.15,2.28),(5.25,.15,.085),ivory,.03)
for x,y,z in [(-4,-6,5),(5,-4,2),(0,0,6)]:
 b.ops.object.light_add(type='AREA',location=(x,y,z));o=b.context.object;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler();o.data.energy=530;o.data.size=4
b.ops.object.camera_add(location=(0,-15,1),rotation=(1.504,0,0));s.camera=b.context.object;s.camera.data.type='ORTHO';s.camera.data.ortho_scale=7.6
s.render.engine='CYCLES';s.cycles.use_adaptive_sampling=True;s.cycles.use_denoising=False;s.cycles.samples=12;s.render.film_transparent=True;s.render.resolution_x=720;s.render.resolution_y=800
s.render.filepath=os.path.abspath('production/renders/desktop/cabinet.png')
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('production/blender/press.blend'),compress=True)
s.render.resolution_percentage=32;s.render.filepath=os.path.abspath('production/storyboards/cabinet.png')
b.ops.render.render(write_still=True)
import gzip;gzip.open("public/assets/models/press.bin","wb").write(open("production/blender/press.glb","rb").read())
