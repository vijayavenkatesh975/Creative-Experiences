import bpy as b,os,math
b.ops.wm.read_factory_settings(use_empty=True)
def material(name,color,metal=0):
 m=b.data.materials.new(name);m.diffuse_color=(*color,1);m.metallic=metal;m.roughness=.26;return m
gold=material('Champagne',(1,.57,.17),.84)
blue=material('Enamel',(.024,.03,.095),.42)
paper=material('Paper',(1,.87,.66))
amber=material('Silk',(1,.26,.03))
def box(x,y,z,w,h,d,m):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y));o=b.context.object;o.dimensions=(w,d,h);b.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
 a=o.modifiers.new('Round','BEVEL');a.width=min(.04,d*.28,w*.28);a.segments=4
def save(name):
 b.ops.export_scene.gltf(filepath=os.path.abspath('public/'+name+'.glb'),export_apply=True)
 b.ops.object.select_all(action='SELECT');b.ops.object.delete()
b.ops.object.text_add(rotation=(math.pi/2,0,0));o=b.context.object;o.data.body='2027';o.data.font=b.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf');o.data.align_x='CENTER';o.data.align_y='CENTER';o.data.extrude=.06;o.data.bevel_depth=.012;o.data.materials.append(gold);save('year')
for y in [-.63,.63]:
 for r,m in [(.41,gold),(.35,blue)]:
  b.ops.mesh.primitive_cylinder_add(vertices=64,radius=r,depth=.08 if m==gold else .1,location=(0,0,y));b.context.object.data.materials.append(m)
b.ops.mesh.primitive_cylinder_add(vertices=64,radius=.4,depth=1.22);b.context.object.data.materials.append(amber);save('lantern')
for i in range(2):
 box(0,i*.45,0,2,.44,1,blue);box(0,.18+i*.09,0,2.03,.055,1.03,gold)
box(0,.22,.55,.28,.32,.09,gold);save('capsule')
box(0,0,0,1.6,4,.2,blue)
for y in [-1,1]:
 for x in [-.66,.66]:box(x,y,.12,.045,1.72,.05,gold)
 for v in [-.86,.86]:box(0,y+v,.12,1.36,.04,.05,gold)
save('door')
