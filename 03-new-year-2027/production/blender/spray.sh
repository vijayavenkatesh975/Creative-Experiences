set -e
blender -b production/blender/splash.blend -t 1 --python-expr "import bpy as b;s=b.context.scene;s.cycles.samples=20;s.view_settings.view_transform='Standard';s.view_settings.exposure=-.6;b.ops.render.render(write_still=True)"
convert production/renders/desktop/splash.png -blur 0x0.6 -quality 89 public/assets/posters/spray.webp
convert production/renders/desktop/splash.png -resize 590x -quality 86 public/assets/posters/mist.webp
