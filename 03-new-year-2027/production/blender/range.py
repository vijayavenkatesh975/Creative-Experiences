"""Run against press.blend. Build the UV lineup and separate prop collection."""
import bpy as b,math,os
s=b.context.scene
b.context.preferences.filepaths.save_version=0
for o in list(s.objects):
 if o.type=='MESH':o.hide_render=True
for i in range(5):
 x=(i-2)*2.35
 for name in ['Glass','Juice','Cap','Dew']:
  src=b.data.objects[name];o=src.copy();o.data=src.data.copy();s.collection.objects.link(o)
  o.hide_render=False;o.location.x+=x;o.location.y+=abs(i-2)*.27
  if name!='Juice':continue
  o.rotation_euler.z=math.pi
  m=src.data.materials[0].copy();o.data.materials[0]=m
  t=m.node_tree;p=t.nodes.get('Principled BSDF')
  tex=t.nodes.new('ShaderNodeTexImage');tex.image=b.data.images.load(os.path.abspath('production/blender/label%d.png'%i));tex.image.pack()
  t.links.new(tex.outputs[0],p.inputs['Base Color'])
  p.inputs['Subsurface Weight'].default_value=[.08,.12,.11,.05,.03][i]
  noise=t.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=150
  bump=t.nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.008
  t.links.new(noise.outputs[0],bump.inputs['Height']);t.links.new(bump.outputs[0],p.inputs['Normal'])
glass=b.data.materials['Crystal']
for i in range(4):
 b.ops.mesh.primitive_cube_add(size=.75,location=(-5+i*3.2,-1.2,-2.26),rotation=(.12,.18,i*.6))
 o=b.context.object;o.data.materials.append(glass);mod=o.modifiers.new('Melt','BEVEL');mod.width=.1;mod.segments=6
for i in range(2):
 b.ops.mesh.primitive_cone_add(vertices=64,radius1=.77,radius2=.95,depth=2.1,location=(8+2*i,0,0),end_fill_type='NOTHING')
 o=b.context.object;o.name=['Mixing chamber','Tumbler'][i];o.hide_render=True;o.data.materials.append(glass);o.modifiers.new('Rim','SOLIDIFY').thickness=.048
b.ops.mesh.primitive_plane_add(size=100,location=(0,0,-2.72));b.context.object.data.materials.append(b.data.materials['Ivory'])
s.world=b.data.worlds.new('Softbox');s.world.color=(.77,.7,.6)
s.camera.location=(0,-18,1.3);s.camera.rotation_euler=(1.498,0,0);s.camera.data.ortho_scale=13.2
s.render.resolution_x=1440;s.render.resolution_y=810;s.render.resolution_percentage=100;s.cycles.samples=20;s.cycles.max_bounces=7
s.render.filepath=os.path.abspath('production/renders/desktop/range.png')
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('production/blender/range.blend'),compress=True)
s.render.resolution_percentage=30;s.cycles.samples=4;s.render.filepath=os.path.abspath('production/storyboards/range.png')
b.ops.render.render(write_still=True)
