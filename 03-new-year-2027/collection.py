"""Build the social still from the studio bottle and projected product artwork."""
import bpy as b,os,math
s=b.context.scene
base=os.getcwd()
for o in list(s.objects):o.hide_render=True
def project(o,file):
 m=b.data.materials.new(file);m.use_nodes=True
 t=m.node_tree;nodes=t.nodes;p=nodes.get('Principled BSDF')
 uv=nodes.new('ShaderNodeTexCoord');split=nodes.new('ShaderNodeSeparateXYZ');join=nodes.new('ShaderNodeCombineXYZ')
 tex=nodes.new('ShaderNodeTexImage');tex.image=b.data.images.load(base+'/public/'+file+'.webp');tex.image.pack()
 t.links.new(uv.outputs['Generated'],split.inputs[0]);t.links.new(split.outputs[0],join.inputs[0]);t.links.new(split.outputs[2],join.inputs[1]);t.links.new(join.outputs[0],tex.inputs[0]);t.links.new(tex.outputs[0],p.inputs['Base Color']);p.inputs['Roughness'].default_value=.32
 bump=nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.02
 t.links.new(tex.outputs[0],bump.inputs['Height']);t.links.new(bump.outputs[0],p.inputs['Normal'])
 mix=nodes.new('ShaderNodeMixRGB');mix.inputs[1].default_value=(1,.28,.022,1);t.links.new(tex.outputs[1],mix.inputs[0]);t.links.new(tex.outputs[0],mix.inputs[2]);t.links.new(mix.outputs[0],p.inputs['Base Color'])
 o.data.materials.clear();o.data.materials.append(m)
for i,f in enumerate([0,4,6,8,10]):
 x=(i-2)*2.3
 for name in ['Juice','Cap','Dew']:
  src=b.data.objects[name];o=src.copy();o.data=src.data.copy();s.collection.objects.link(o);o.hide_render=False;o.location.x+=x;o.location.y+=(i-2)**2*.42
  if name=='Juice':project(o,'b'+str(i))
 b.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,location=(x-.6,-1.4+(i-2)**2*.42,-1.94))
 o=b.context.object;o.scale=(.79,.69,.76);o.rotation_euler.y=.31
 if i==2:
  for v in o.data.vertices:v.co.x*=1+.37*v.co.z
 if i==4:
  for v in o.data.vertices:
   v.co.x*=1-.63*v.co.z
   v.co.z=max(-.65,v.co.z)
  o.location.z=-2.16
 project(o,'f'+str(f))
 b.ops.object.shade_smooth()
b.ops.mesh.primitive_plane_add(size=200,location=(0,0,-2.71))
m=b.data.materials.new('Tangerine');m.diffuse_color=(1,.24,.028,1);b.context.object.data.materials.append(m)
s.camera.location=(0,-15,3.2);s.camera.rotation_euler=(1.38,0,0);s.camera.data.ortho_scale=13.8
s.render.resolution_x=1200;s.render.resolution_y=630;s.view_settings.exposure=1.1;s.cycles.samples=16;s.cycles.max_bounces=3
s.render.filepath='/tmp/social.png'
b.ops.wm.save_as_mainfile(filepath=base+'/collection.blend',compress=True)
b.ops.render.render(write_still=True)
