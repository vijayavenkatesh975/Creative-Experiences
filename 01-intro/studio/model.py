import bpy as b, math,os
from math import sin,cos,pi
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
def material(name,color,metal=0,r=.3):
 m=b.data.materials.new(name);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*color,1)
 p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=r
 return m
silver=material('Titanium',(.52,.52,.54),.95,.23)
dark=material('Anodized',(.046,.049,.055),.8,.26)
carbon=material('Leather',(.019,.017,.016),.12,.57)
optic=material('Optical',(.028,.068,.112),.65,.075)
copper=material('Vermilion',(.98,.082,.009),.71,.18)
light=material('Enamel',(.89,.86,.78),.15)
mirror=material('Quicksilver',(.92,.94,.99),1,.105)
def empty(name):
 o=b.data.objects.new(name,None);s.collection.objects.link(o);return o
def finish(o,mat,bevel=0):
 o.data.materials.append(mat);o.parent=root
 if bevel:
  m=o.modifiers.new('Edge','BEVEL');m.width=bevel;m.segments=4
  o.modifiers.new('Normal','WEIGHTED_NORMAL')
 return o
def box(x,y,z,w,h,d,m,r=.015):
 b.ops.mesh.primitive_cube_add(location=(x,y,z));o=b.context.object;o.dimensions=(w,h,d)
 b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 return finish(o,m,r)
def drum(x,y,z,r,d,m):
 b.ops.mesh.primitive_cylinder_add(vertices=96,radius=r,depth=d,location=(x,y,z))
 return finish(b.context.object,m,min(.01,d*.18))
def text(t,x,y,z,size,m):
 b.ops.object.text_add(location=(x,y,z));o=b.context.object;o.data.body=t;o.data.size=size;o.data.align_x='CENTER';o.data.align_y='CENTER';o.data.extrude=.001
 return finish(o,m)
def poly(pts,depth,m):
 mesh=b.data.meshes.new('Machined');mesh.from_pydata([(x,y,0) for x,y in pts],[],[list(range(len(pts)))])
 mesh.update();o=b.data.objects.new('Facet',mesh);s.collection.objects.link(o)
 mod=o.modifiers.new('Depth','SOLIDIFY');mod.thickness=depth
 return finish(o,m,.027)
root=empty('Monogram')
arc=lambda r:[((20+r*cos(i*pi/64)-31)/19,-r*sin(i*pi/64)/19) for i in range(32,97)]
v=lambda x,y:((x-31)/19,(20-y)/19)
poly([v(36,1)]+arc(19)[::-1]+[v(28,39),v(33,29)]+arc(9)+[v(31,11)],.36,silver)
for x,y in [(41,1),(34,15),(39,29)]:poly([v(x,y),v(x+21,y),v(x+16,y+10),v(x-5,y+10)],.36,copper)
root=empty('Housing')
box(0,0,-.21,3.65,2.12,1.04,dark,.19)
box(0,-.09,-.16,3.67,1.68,1.03,carbon,.13)
box(0,.88,-.17,3.68,.42,1.06,silver,.082)
box(0,-.97,-.18,3.64,.18,1.04,silver,.063)
box(-1.46,-.1,.28,.69,1.65,.59,carbon,.17)
box(1.36,.884,.37,.6,.29,.063,dark,.03)
box(1.36,.884,.41,.42,.19,.034,optic,.013)
text('F O R M A',-1.12,.89,.37,.158,dark)
text('35',1.41,-.67,.37,.15,light)
drum(1.41,.38,.368,.097,.025,copper)
for x in [-1.62,1.62]:
 for y in [-.965,.89]:
  drum(x,y,.373,.032,.011,dark)
root=empty('Dials')
for x,r in [(-1.29,.32),(-.48,.29),(1.25,.32)]:
 drum(x,1.176,-.13,r,.18,dark).rotation_euler.x=pi/2
 drum(x,1.269,-.13,r*.95,.02,silver).rotation_euler.x=pi/2
 for i in range(36):
  a=i*pi/18
  box(x+r*cos(a),1.17,-.13+r*sin(a),.018,.14,.018,silver,0)
drum(-1.29,1.31,-.13,.19,.07,copper).rotation_euler.x=pi/2
for j,(z,r,d,m) in enumerate([(.43,1,.16,silver),(.56,.96,.1,copper),(.77,.98,.34,dark),(1,.99,.12,silver),(1.13,.985,.18,dark)]):
 root=empty('Barrel'+str(j))
 drum(0,0,z,r,d,m)
 if j==2:
  for i in range(120):
   a=i*pi/60
   box(r*cos(a),r*sin(a),z,.023,.018,d*.91,dark,0).rotation_euler.z=a
 if j==4:
  for i in range(8):
   drum(0,0,1.226+i*.008,.825-i*.037,.012,silver if i==1 else dark)
  for i in range(11):
   a=i*2*pi/11
   box(.27*cos(a),.27*sin(a),1.31+i*.001,.47,.24,.009,carbon,.003).rotation_euler.z=a+.55
  for i,char in enumerate('F O R M A   •   3 5 M M    1 : 1 . 4'):
   if char==' ':continue
   a=pi*.87-i*.065
   text(char,.9*cos(a),.9*sin(a),1.226,.094,light).rotation_euler.z=a-pi/2
  for i in range(45):
   a=pi*1.15+i*.05
   box(.91*cos(a),.91*sin(a),1.225,.056 if i%5==0 else .023,.009,.003,light,0).rotation_euler.z=a
root=empty('Crystal')
b.ops.mesh.primitive_uv_sphere_add(segments=80,ring_count=32,location=(0,0,1.32))
o=finish(b.context.object,optic);o.scale=(.527,.527,.135)
for p in o.data.polygons:p.use_smooth=True
for phone in [False,True]:
 root=empty('Phone' if phone else 'Display')
 w,h=(1.12,2.28) if phone else (3.95,2.35)
 box(0,0,0,w,h,.155,silver,.073)
 box(0,0,.065,w-.018,h-.018,.075,dark,.035)
 b.ops.mesh.primitive_plane_add(size=1,location=(0,0,.105));o=finish(b.context.object,optic);o.scale=(w-.112,h-.128,1);o.name='MobileUI' if phone else 'WebUI'
 if phone:box(0,1,.11,.27,.07,.02,carbon,.01)
 else:
  box(0,-1.41,-.12,.55,.76,.12,silver)
  box(0,-1.78,0,1.63,.08,.87,silver,.028)
root=empty('Mercury')
def shape(t,heart):
 if heart:return Vector((1.34*sin(t)**3,(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))/12+.2,.22*sin(3*t)))
 return Vector(((sin(t)+2*sin(2*t))*.49,(cos(t)-2*cos(2*t))*.49,-.51*sin(3*t)))
def tube(heart):
 out=[]
 for i in range(240):
  t=2*pi*i/240;p=shape(t,heart);n=(shape(t+.01,heart)-shape(t-.01,heart)).normalized()
  a=n.cross(Vector((0,0,1))).normalized();d=n.cross(a)
  for j in range(32):
   q=j*pi/16;r=.285+.05*sin(t*4+q*2)+.016*sin(6*t-q*3)
   out.append(p+(a*cos(q)+d*sin(q))*r)
 return out
idx=lambda i,j:(i%240)*32+j%32
mesh=b.data.meshes.new('Continuous loop');mesh.from_pydata(tube(False),[],[(idx(i,j),idx(i+1,j),idx(i+1,j+1),idx(i,j+1)) for i in range(240) for j in range(32)])
mesh.update();o=b.data.objects.new('Pulse',mesh);s.collection.objects.link(o);finish(o,mirror)
for p in mesh.polygons:p.use_smooth=True
o.shape_key_add(name='Basis');key=o.shape_key_add(name='Heart')
for p,co in zip(key.data,tube(True)):p.co=co
key.value=0;key.keyframe_insert('value',frame=1);key.value=1;key.keyframe_insert('value',frame=61);s.frame_set(1)
for obj in list(s.objects):
 if obj.type=='FONT':
  b.ops.object.select_all(action='DESELECT');obj.select_set(True);b.context.view_layer.objects.active=obj;b.ops.object.convert(target='MESH')
b.ops.export_scene.gltf(filepath=os.path.abspath('public/studio/forma.glb'),export_yup=False,export_apply=True,export_animations=False)
for name in ['Monogram','Display','Phone','Mercury']:
 for obj in b.data.objects[name].children:obj.hide_render=True
b.ops.object.camera_add(location=(-3,2.1,9.5));cam=b.context.object;cam.rotation_euler=(Vector((0,0,.3))-cam.location).to_track_quat('-Z','Y').to_euler();from mathutils import Matrix;z=(cam.location-Vector((0,0,.3))).normalized();x=Vector((0,1,0)).cross(z).normalized();cam.rotation_euler=Matrix((x,z.cross(x),z)).transposed().to_euler();cam.data.lens=55;s.camera=cam
for x,y,z,w,h,p,c in [(-4,4,3,5,1,760,(1,.94,.85)),(4,1,0,1,6,520,(1,.2,.04)),(0,5,-2,3,2,700,(1,1,1)),(-2,-2,4,1,4,110,(.5,.7,1))]:
 b.ops.object.light_add(type='AREA',location=(x,y,z));l=b.context.object;l.data.shape='RECTANGLE';l.data.size=w;l.data.size_y=h;l.data.energy=p;l.data.color=c;l.rotation_euler=(-l.location).to_track_quat('-Z','Y').to_euler()
s.render.engine='CYCLES';s.cycles.samples=8;s.cycles.use_denoising=True;s.render.film_transparent=True
s.render.resolution_x=1000;s.render.resolution_y=800;s.render.resolution_percentage=100
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('studio/Forma.blend'))
s.render.filepath=os.path.abspath('.qa/proofs/product.png');b.ops.render.render(write_still=True)


