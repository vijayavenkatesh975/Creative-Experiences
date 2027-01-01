import bpy as b,os
s=b.context.scene
# Limit indirect sampling noise in thick transparent walls on CPU.
m=b.data.materials['Crystal'];tree=m.node_tree
mix=tree.nodes.new('ShaderNodeMixShader');mix.inputs[0].default_value=.13
tree.links.new(tree.nodes.new('ShaderNodeBsdfTransparent').outputs[0],mix.inputs[1]);tree.links.new(tree.nodes.get('Principled BSDF').outputs[0],mix.inputs[2]);tree.links.new(mix.outputs[0],tree.nodes['Material Output'].inputs[0])
s.cycles.samples=12;s.cycles.use_adaptive_sampling=True;s.render.resolution_percentage=55;s.render.film_transparent=False
s.render.filepath=os.path.abspath('production/renders/desktop/range.png')
if not os.path.isfile(s.render.filepath):b.ops.render.render(write_still=True)
