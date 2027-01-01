set -e
file=production/renders/desktop/cabinet.png
test -f "$file" || blender -b production/blender/press.blend -t 2 --python-expr "import bpy;s=bpy.context.scene;s.cycles.samples=32;bpy.ops.render.render(write_still=True)"
convert "$file" -blur 0x0.65 -quality 89 public/assets/posters/cabinet.webp
convert "$file" -resize 432x480 production/renders/mobile/cabinet.webp
cp production/renders/mobile/cabinet.webp public/assets/posters/compact.webp
