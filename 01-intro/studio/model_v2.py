"""
Beyond the Scroll — Forma 35 v2 + Mercury Bishop-frame morph + PBR tiles + Cycles OptiX hero render.
Preserves exact object names and Monogram geometry for 100% compatibility with studio/mark.json and rig.js.
"""
import math
import os
from math import cos, pi, sin
import bpy as b
import numpy as np
from mathutils import Matrix, Vector

os.makedirs(os.path.abspath(".qa/proofs"), exist_ok=True)
os.makedirs(os.path.abspath("public/studio"), exist_ok=True)

b.ops.wm.read_factory_settings(use_empty=True)
s = b.context.scene


# -----------------------------------------------------------------------------
# Seamless procedural PBR texture tile generator (pebbled leather & brushed metal)
# -----------------------------------------------------------------------------
def tileable_fbm(res, octaves=(4, 8, 16, 32), seed=42):
    rng = np.random.default_rng(seed)
    acc = np.zeros((res, res), dtype=np.float32)
    amp = 1.0
    total = 0.0
    yy, xx = np.mgrid[0:res, 0:res] / float(res)
    for freq in octaves:
        grid = rng.random((freq, freq), dtype=np.float32)
        fx = xx * freq
        fy = yy * freq
        ix = np.floor(fx).astype(np.int32)
        iy = np.floor(fy).astype(np.int32)
        tx = fx - ix
        ty = fy - iy
        tx = tx * tx * (3.0 - 2.0 * tx)
        ty = ty * ty * (3.0 - 2.0 * ty)
        ix0, ix1 = ix % freq, (ix + 1) % freq
        iy0, iy1 = iy % freq, (iy + 1) % freq
        v00 = grid[iy0, ix0]
        v10 = grid[iy0, ix1]
        v01 = grid[iy1, ix0]
        v11 = grid[iy1, ix1]
        v = (v00 * (1 - tx) + v10 * tx) * (1 - ty) + (v01 * (1 - tx) + v11 * tx) * ty
        acc += v * amp
        total += amp
        amp *= 0.52
    return acc / total


def voronoi_pebble(res, cells=22, seed=7):
    rng = np.random.default_rng(seed)
    pts = rng.random((cells, cells, 2), dtype=np.float32)
    yy, xx = np.mgrid[0:res, 0:res] / float(res)
    fx = xx * cells
    fy = yy * cells
    ix = np.floor(fx).astype(np.int32)
    iy = np.floor(fy).astype(np.int32)
    min1 = np.full((res, res), 10.0, dtype=np.float32)
    min2 = np.full((res, res), 10.0, dtype=np.float32)
    for oy in (-1, 0, 1):
        for ox in (-1, 0, 1):
            cx = (ix + ox) % cells
            cy = (iy + oy) % cells
            px = (ix + ox) + pts[cy, cx, 0]
            py = (iy + oy) + pts[cy, cx, 1]
            d = np.sqrt((fx - px) ** 2 + (fy - py) ** 2)
            mask = d < min1
            min2 = np.where(mask, min1, np.minimum(min2, d))
            min1 = np.where(mask, d, min1)
    edge = np.clip((min2 - min1) * 3.1, 0.0, 1.0)
    dome = np.clip(1.0 - min1 * 1.45, 0.0, 1.0)
    return 0.62 * np.sqrt(edge) + 0.38 * dome


def height_to_normal(height, strength=4.0):
    dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * strength
    dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * strength
    nx = -dx
    ny = dy
    nz = np.ones_like(height)
    inv = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz)
    rgb = np.stack([(nx * inv) * 0.5 + 0.5, (ny * inv) * 0.5 + 0.5, (nz * inv) * 0.5 + 0.5], axis=-1)
    return np.clip(rgb, 0.0, 1.0)


def save_png(path, arr):
    h, w = arr.shape[:2]
    img = b.data.images.new(os.path.basename(path), width=w, height=h, alpha=False)
    if arr.ndim == 2:
        rgba = np.stack([arr, arr, arr, np.ones_like(arr)], axis=-1)
    else:
        rgba = np.concatenate([arr, np.ones((h, w, 1), dtype=np.float32)], axis=-1)
    img.pixels.foreach_set(rgba.ravel().astype(np.float32))
    img.filepath_raw = os.path.abspath(path)
    img.file_format = "PNG"
    img.save()
    return img


res = 512
pebble = voronoi_pebble(res, cells=26, seed=11) * 0.8 + tileable_fbm(res, (8, 16, 32, 64), seed=3) * 0.2
leather_n_path = os.path.abspath(".qa/proofs/leather-normal.png")
leather_r_path = os.path.abspath(".qa/proofs/leather-rough.png")
leather_n_img = save_png(leather_n_path, height_to_normal(pebble, strength=7.5))
leather_r_img = save_png(leather_r_path, np.clip(0.46 + (1.0 - pebble) * 0.34, 0.0, 1.0))

rng = np.random.default_rng(19)
row_noise = rng.random((res, 1), dtype=np.float32)
fine_streak = np.repeat(row_noise, res, axis=1) * 0.55 + tileable_fbm(res, (4, 16, 64), seed=23) * 0.45
# Horizontal anisotropic brushed stretch
streak = np.zeros_like(fine_streak)
for shift in (-10, -6, -3, 0, 3, 6, 10):
    streak += np.roll(fine_streak, shift, axis=1)
streak /= 7.0
brushed_n_path = os.path.abspath(".qa/proofs/brushed-normal.png")
brushed_r_path = os.path.abspath(".qa/proofs/brushed-rough.png")
brushed_n_img = save_png(brushed_n_path, height_to_normal(streak, strength=2.6))
brushed_r_img = save_png(brushed_r_path, np.clip(0.16 + streak * 0.14, 0.0, 1.0))

leather_n_img.colorspace_settings.name = "Non-Color"
leather_r_img.colorspace_settings.name = "Non-Color"
brushed_n_img.colorspace_settings.name = "Non-Color"
brushed_r_img.colorspace_settings.name = "Non-Color"


# -----------------------------------------------------------------------------
# Materials (physically based Principled BSDF for Cycles + clean glTF export)
# -----------------------------------------------------------------------------
def material(name, color, metal=0.0, r=0.3, coat=0.0, coat_r=0.08, ior=1.5, normal_img=None, normal_strength=0.45, rough_img=None, uv_scale=4.0):
    m = b.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Metallic"].default_value = metal
    p.inputs["Roughness"].default_value = r
    if "IOR" in p.inputs:
        p.inputs["IOR"].default_value = ior
    if "Coat Weight" in p.inputs:
        p.inputs["Coat Weight"].default_value = coat
        p.inputs["Coat Roughness"].default_value = coat_r
    if normal_img or rough_img:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (uv_scale, uv_scale, uv_scale)
        nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
        if normal_img:
            tn = nt.nodes.new("ShaderNodeTexImage")
            tn.image = normal_img
            tn.projection = "BOX"
            tn.projection_blend = 0.25
            nm = nt.nodes.new("ShaderNodeNormalMap")
            nm.inputs["Strength"].default_value = normal_strength
            nt.links.new(mp.outputs["Vector"], tn.inputs["Vector"])
            nt.links.new(tn.outputs["Color"], nm.inputs["Color"])
            nt.links.new(nm.outputs["Normal"], p.inputs["Normal"])
        if rough_img:
            tr = nt.nodes.new("ShaderNodeTexImage")
            tr.image = rough_img
            tr.projection = "BOX"
            tr.projection_blend = 0.25
            nt.links.new(mp.outputs["Vector"], tr.inputs["Vector"])
            nt.links.new(tr.outputs["Color"], p.inputs["Roughness"])
    return m


# Export-friendly base materials (Three.js applies the crisp WebP normal/roughness maps cleanly via UVs)
silver = material("Titanium", (0.58, 0.59, 0.62), 0.96, 0.21, coat=0.12, coat_r=0.18, normal_img=brushed_n_img, normal_strength=0.22, rough_img=brushed_r_img, uv_scale=2.1)
dark = material("Anodized", (0.042, 0.044, 0.05), 0.84, 0.27, coat=0.1, coat_r=0.25, normal_img=brushed_n_img, normal_strength=0.14, uv_scale=3.2)
carbon = material("Leather", (0.022, 0.020, 0.019), 0.05, 0.58, coat=0.06, coat_r=0.45, normal_img=leather_n_img, normal_strength=0.65, rough_img=leather_r_img, uv_scale=3.1)
optic = material("Optical", (0.022, 0.058, 0.115), 0.58, 0.045, coat=1.0, coat_r=0.02, ior=1.62)
copper = material("Vermilion", (0.96, 0.075, 0.012), 0.72, 0.18, coat=0.45, coat_r=0.12)
brass = material("Brass", (0.86, 0.64, 0.28), 0.96, 0.22)
light = material("Enamel", (0.91, 0.89, 0.83), 0.12, 0.32)
mirror = material("Quicksilver", (0.94, 0.96, 1.0), 1.0, 0.075, coat=0.25, coat_r=0.04)
glass_back = material("BackGlass", (0.032, 0.034, 0.038), 0.18, 0.16, coat=0.9, coat_r=0.05)


# -----------------------------------------------------------------------------
# Modeling helpers
# -----------------------------------------------------------------------------
root = None


def empty(name):
    o = b.data.objects.new(name, None)
    s.collection.objects.link(o)
    return o


def finish(o, mat, bevel=0.0, segs=4):
    o.data.materials.append(mat)
    o.parent = root
    if bevel > 0:
        m = o.modifiers.new("Edge", "BEVEL")
        m.width = bevel
        m.segments = segs
        o.modifiers.new("Normal", "WEIGHTED_NORMAL")
    return o


def box(x, y, z, w, h, d, m, r=0.015, segs=4):
    b.ops.mesh.primitive_cube_add(location=(x, y, z))
    o = b.context.object
    o.dimensions = (w, h, d)
    b.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, m, r, segs)


def drum(x, y, z, r, d, m, verts=96, bevel=None):
    b.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d, location=(x, y, z))
    bw = min(0.012, d * 0.18) if bevel is None else bevel
    return finish(b.context.object, m, bw)


def text(t, x, y, z, size, m, extrude=0.002):
    b.ops.object.text_add(location=(x, y, z))
    o = b.context.object
    o.data.body = t
    o.data.size = size
    o.data.align_x = "CENTER"
    o.data.align_y = "CENTER"
    o.data.extrude = extrude
    return finish(o, m)


def poly(pts, depth, m):
    mesh = b.data.meshes.new("Machined")
    mesh.from_pydata([(x, y, 0) for x, y in pts], [], [list(range(len(pts)))])
    mesh.update()
    o = b.data.objects.new("Facet", mesh)
    s.collection.objects.link(o)
    mod = o.modifiers.new("Depth", "SOLIDIFY")
    mod.thickness = depth
    return finish(o, m, 0.027)


# -----------------------------------------------------------------------------
# 1. Monogram (IDENTICAL geometry to v1 so studio/mark.json stays intact)
# -----------------------------------------------------------------------------
root = empty("Monogram")
arc = lambda r: [((20 + r * cos(i * pi / 64) - 31) / 19, -r * sin(i * pi / 64) / 19) for i in range(32, 97)]
v = lambda x, y: ((x - 31) / 19, (20 - y) / 19)
poly([v(36, 1)] + arc(19)[::-1] + [v(28, 39), v(33, 29)] + arc(9) + [v(31, 11)], 0.36, silver)
for x, y in [(41, 1), (34, 15), (39, 29)]:
    poly([v(x, y), v(x + 21, y), v(x + 16, y + 10), v(x - 5, y + 10)], 0.36, copper)


# -----------------------------------------------------------------------------
# 2. Forma 35 Rangefinder Housing (upgraded silhouette, recessed optics, rear & top craft)
# -----------------------------------------------------------------------------
root = empty("Housing")
# Main machined chassis
box(0, 0, -0.21, 3.66, 2.12, 1.04, dark, 0.19, segs=5)
# Pebbled leatherette wrap band around middle body
box(0, -0.10, -0.16, 3.70, 1.66, 1.05, carbon, 0.13, segs=5)
# Top brushed titanium plate & subtle bevel step
box(0, 0.88, -0.17, 3.70, 0.42, 1.07, silver, 0.085, segs=5)
box(0, 0.68, -0.165, 3.685, 0.045, 1.06, dark, 0.012)
# Bottom titanium baseplate with tripod collar ring
box(0, -0.97, -0.18, 3.66, 0.19, 1.05, silver, 0.068, segs=5)
drum(0, -1.07, -0.18, 0.24, 0.028, dark, verts=48, bevel=0.004)
drum(0, -1.08, -0.18, 0.13, 0.032, brass, verts=32, bevel=0.003)

# Sculpted front leatherette grip with metallic vertical accent rail
box(-1.46, -0.10, 0.29, 0.69, 1.64, 0.57, carbon, 0.18, segs=6)
box(-1.10, -0.10, 0.31, 0.032, 1.56, 0.14, dark, 0.012)

# Recessed rangefinder viewfinder window (bezel + dark cavity + coated glass + brightline edge)
box(1.34, 0.88, 0.372, 0.64, 0.31, 0.058, dark, 0.026)
box(1.34, 0.88, 0.388, 0.53, 0.22, 0.036, silver, 0.012)
box(1.34, 0.88, 0.404, 0.47, 0.185, 0.024, optic, 0.010)
# Secondary rangefinder patch window
box(0.84, 0.88, 0.372, 0.23, 0.22, 0.050, dark, 0.020)
box(0.84, 0.88, 0.398, 0.165, 0.155, 0.022, optic, 0.008)

# Hotshoe accessory mount on top plate
box(0.18, 1.115, -0.16, 0.60, 0.055, 0.56, silver, 0.012)
box(0.18, 1.152, -0.16, 0.54, 0.035, 0.50, dark, 0.008)
box(-0.07, 1.178, -0.16, 0.09, 0.03, 0.50, silver, 0.006)
box(0.43, 1.178, -0.16, 0.09, 0.03, 0.50, silver, 0.006)
drum(0.18, 1.172, -0.16, 0.055, 0.018, brass, verts=32, bevel=0.002)

# Machined left & right strap lugs
for sx in (-1.875, 1.875):
    drum(sx, 0.54, -0.16, 0.095, 0.14, silver, verts=36, bevel=0.012).rotation_euler.y = pi / 2
    drum(sx * 1.015, 0.54, -0.16, 0.052, 0.16, dark, verts=28, bevel=0.006).rotation_euler.y = pi / 2

# Front machined markings, vermilion red-dot badge with chrome bezel, self-timer lever, screws
text("F O R M A", -1.08, 0.89, 0.368, 0.158, dark, extrude=0.004)
text("35", 1.40, -0.66, 0.370, 0.15, light, extrude=0.003)
drum(1.40, 0.37, 0.366, 0.118, 0.024, silver, verts=64, bevel=0.005)
drum(1.40, 0.37, 0.378, 0.096, 0.026, copper, verts=64, bevel=0.005)
# Self-timer lever beside lens
box(1.38, -0.14, 0.382, 0.066, 0.40, 0.044, silver, 0.016)
drum(1.38, 0.02, 0.406, 0.050, 0.032, dark, verts=32, bevel=0.005)
# Precision corner screws (flush proud of leather/titanium front)
for sx in (-1.62, 1.62):
    for sy in (-0.965, 0.89):
        drum(sx, sy, 0.368, 0.034, 0.012, silver, verts=24, bevel=0.002)
        drum(sx, sy, 0.374, 0.018, 0.008, dark, verts=6, bevel=0.001)

# Rear face detail (LCD screen frame, thumb rest, control dials, optical eyepiece) for 360° orbit inspection
box(0.05, -0.16, -0.745, 2.24, 1.38, 0.05, dark, 0.035)
box(0.05, -0.16, -0.768, 2.08, 1.24, 0.025, glass_back, 0.015)
box(-1.38, 0.56, -0.745, 0.62, 0.24, 0.09, carbon, 0.045)
drum(1.32, 0.72, -0.75, 0.21, 0.08, dark, verts=48, bevel=0.015)
drum(1.32, 0.72, -0.78, 0.14, 0.04, optic, verts=48, bevel=0.008)
drum(-1.42, -0.22, -0.745, 0.22, 0.045, dark, verts=48, bevel=0.008)
drum(-1.42, -0.22, -0.762, 0.11, 0.045, silver, verts=32, bevel=0.006)
for by in (0.18, -0.58):
    drum(-1.42, by, -0.745, 0.075, 0.038, dark, verts=28, bevel=0.006)


# -----------------------------------------------------------------------------
# 3. Top Control Dials (deep knurling + stepped shutter release collar)
# -----------------------------------------------------------------------------
root = empty("Dials")
for x, r, h in [(-1.29, 0.325, 0.19), (-0.48, 0.295, 0.175), (1.25, 0.325, 0.19)]:
    drum(x, 1.175, -0.13, r, h, dark, verts=96, bevel=0.012).rotation_euler.x = pi / 2
    drum(x, 1.272, -0.13, r * 0.94, 0.028, silver, verts=96, bevel=0.006).rotation_euler.x = pi / 2
    drum(x, 1.286, -0.13, r * 0.72, 0.014, dark, verts=64, bevel=0.003).rotation_euler.x = pi / 2
    for i in range(44):
        a = i * 2 * pi / 44
        kn = box(x + r * cos(a), 1.17, -0.13 + r * sin(a), 0.016, h * 0.78, 0.019, silver, 0.002, segs=1)
        kn.rotation_euler.y = -a
# Stepped shutter collar + concave vermilion soft-release button
drum(-1.29, 1.30, -0.13, 0.205, 0.055, silver, verts=64, bevel=0.009).rotation_euler.x = pi / 2
drum(-1.29, 1.326, -0.13, 0.165, 0.048, copper, verts=64, bevel=0.010).rotation_euler.x = pi / 2
drum(-1.29, 1.351, -0.13, 0.072, 0.014, silver, verts=32, bevel=0.003).rotation_euler.x = pi / 2
# Exposure witness dots
drum(-0.48, 1.296, 0.05, 0.028, 0.016, copper, verts=20, bevel=0.002).rotation_euler.x = pi / 2
drum(1.25, 1.296, 0.07, 0.028, 0.016, light, verts=20, bevel=0.002).rotation_euler.x = pi / 2


# -----------------------------------------------------------------------------
# 4. Lens Barrel Assembly (precision knurling, witness ring, 11-blade iris)
# -----------------------------------------------------------------------------
for j, (z, r, d, m) in enumerate([
    (0.43, 1.01, 0.16, silver),
    (0.56, 0.965, 0.105, copper),
    (0.77, 0.985, 0.345, dark),
    (1.00, 0.995, 0.125, silver),
    (1.135, 0.99, 0.19, dark),
]):
    root = empty("Barrel" + str(j))
    drum(0, 0, z, r, d, m, verts=96, bevel=0.012)
    if j == 0:
        # Bayonet mount dots
        drum(0, 1.015, z + 0.03, 0.028, 0.02, copper, verts=16, bevel=0.003).rotation_euler.x = pi / 2
    if j == 2:
        # Alternating machined focus ribs
        for i in range(120):
            a = i * pi / 60
            bar = box((r + 0.007) * cos(a), (r + 0.007) * sin(a), z, 0.022, 0.020, d * 0.88, dark, 0.002, segs=1)
            bar.rotation_euler.z = a
        # Focus grip accent band
        drum(0, 0, z + 0.14, r + 0.009, 0.022, silver, verts=96, bevel=0.003)
    if j == 3:
        # Aperture index dot
        drum(0, 0.996, z, 0.024, 0.016, copper, verts=16, bevel=0.002).rotation_euler.x = pi / 2
    if j == 4:
        # Stepped inner light baffle rings
        for i in range(9):
            drum(0, 0, 1.232 + i * 0.0075, 0.835 - i * 0.036, 0.012, silver if i in (1, 5) else dark, verts=80, bevel=0.002)
        # 11 overlapping matte iris blades
        for i in range(11):
            a = i * 2 * pi / 11
            bl = box(0.27 * cos(a), 0.27 * sin(a), 1.312 + i * 0.001, 0.47, 0.24, 0.009, carbon, 0.003, segs=2)
            bl.rotation_euler.z = a + 0.55
        # Etched front beauty ring lettering
        for i, char in enumerate("F O R M A   •   3 5 M M    1 : 1 . 4"):
            if char == " ":
                continue
            a = pi * 0.87 - i * 0.065
            t_obj = text(char, 0.905 * cos(a), 0.905 * sin(a), 1.234, 0.092, light, extrude=0.0015)
            t_obj.rotation_euler.z = a - pi / 2
        for i in range(45):
            a = pi * 1.15 + i * 0.05
            tick = box(0.912 * cos(a), 0.912 * sin(a), 1.233, 0.058 if i % 5 == 0 else 0.024, 0.009, 0.003, light, 0, segs=1)
            tick.rotation_euler.z = a

root = empty("Crystal")
b.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=36, location=(0, 0, 1.325))
o = finish(b.context.object, optic)
o.scale = (0.53, 0.53, 0.145)
for p in o.data.polygons:
    p.use_smooth = True


# -----------------------------------------------------------------------------
# 5. Display & Phone (refined unibody edges + rear pro camera array on Phone)
# -----------------------------------------------------------------------------
for phone in (False, True):
    root = empty("Phone" if phone else "Display")
    w, h = (1.12, 2.28) if phone else (3.95, 2.35)
    box(0, 0, 0, w, h, 0.155, silver, 0.075, segs=5)
    box(0, 0, 0.065, w - 0.018, h - 0.018, 0.075, dark, 0.036, segs=4)
    b.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0.105))
    scr = finish(b.context.object, optic)
    scr.scale = (w - 0.112, h - 0.128, 1)
    scr.name = "MobileUI" if phone else "WebUI"
    if phone:
        # Dynamic island pill
        box(0, 0.99, 0.11, 0.27, 0.07, 0.02, carbon, 0.012)
        # Rear frosted glass & pro triple-lens camera module
        box(0, 0, -0.072, w - 0.06, h - 0.06, 0.028, glass_back, 0.045)
        box(-0.24, 0.72, -0.095, 0.48, 0.50, 0.036, dark, 0.045)
        for lx, ly in [(-0.34, 0.84), (-0.34, 0.60), (-0.14, 0.72)]:
            drum(lx, ly, -0.118, 0.092, 0.028, silver, verts=40, bevel=0.004)
            drum(lx, ly, -0.126, 0.072, 0.018, optic, verts=40, bevel=0.003)
        drum(-0.14, 0.87, -0.114, 0.032, 0.014, light, verts=20, bevel=0.002)
        # Side buttons
        box(w / 2 + 0.008, 0.34, 0, 0.018, 0.30, 0.045, silver, 0.006)
        box(-w / 2 - 0.008, 0.42, 0, 0.018, 0.18, 0.045, silver, 0.006)
        box(-w / 2 - 0.008, 0.14, 0, 0.018, 0.18, 0.045, silver, 0.006)
    else:
        box(0, -1.41, -0.12, 0.55, 0.76, 0.12, silver, 0.028)
        box(0, -1.78, 0, 1.63, 0.08, 0.87, silver, 0.028)


# -----------------------------------------------------------------------------
# 6. Liquid Mercury Knot -> Heart (Parallel-Transport Bishop frame, pinch-free!)
# -----------------------------------------------------------------------------
root = empty("Mercury")


def curve_point(t, heart):
    if heart:
        # Smooth sculpted heart with slightly rounded cusp to prevent pinching
        s_t = sin(t)
        x = 1.32 * (s_t ** 3)
        y = (13.0 * cos(t) - 4.6 * cos(2 * t) - 1.8 * cos(3 * t) - 0.85 * cos(4 * t)) / 12.2 + 0.18
        z = 0.24 * sin(3 * t)
        return Vector((x, y, z))
    return Vector(((sin(t) + 2 * sin(2 * t)) * 0.49, (cos(t) - 2 * cos(2 * t)) * 0.49, -0.51 * sin(3 * t)))


def bishop_tube(heart, segs=240, sides=32):
    pts = [curve_point(2 * pi * i / segs, heart) for i in range(segs)]
    tangents = [(pts[(i + 1) % segs] - pts[(i - 1) % segs]).normalized() for i in range(segs)]
    # Initial reference normal orthogonal to tangents[0]
    ref = Vector((0.0, 0.0, 1.0))
    if abs(tangents[0].dot(ref)) > 0.9:
        ref = Vector((1.0, 0.0, 0.0))
    normals = []
    n0 = (ref - tangents[0] * tangents[0].dot(ref)).normalized()
    normals.append(n0)
    for i in range(1, segs):
        t_prev = tangents[i - 1]
        t_curr = tangents[i]
        axis = t_prev.cross(t_curr)
        if axis.length > 1e-6:
            angle = t_prev.angle(t_curr)
            rot = Matrix.Rotation(angle, 3, axis.normalized())
            n_next = (rot @ normals[-1]).normalized()
        else:
            n_next = normals[-1].copy()
        n_next = (n_next - t_curr * t_curr.dot(n_next)).normalized()
        normals.append(n_next)
    # Close seam twist error smoothly over the loop
    t_last = tangents[-1]
    t_first = tangents[0]
    axis = t_last.cross(t_first)
    if axis.length > 1e-6:
        n_end = (Matrix.Rotation(t_last.angle(t_first), 3, axis.normalized()) @ normals[-1]).normalized()
    else:
        n_end = normals[-1].copy()
    n_end = (n_end - t_first * t_first.dot(n_end)).normalized()
    twist_err = math.atan2(n_end.cross(n0).dot(t_first), max(-1.0, min(1.0, n_end.dot(n0))))

    verts = []
    for i in range(segs):
        t = 2 * pi * i / segs
        p = pts[i]
        tan = tangents[i]
        corr = Matrix.Rotation(twist_err * (i / float(segs)), 3, tan)
        a = (corr @ normals[i]).normalized()
        d = tan.cross(a).normalized()
        for j in range(sides):
            q = 2 * pi * j / sides
            r = 0.28 + 0.044 * sin(t * 4 + q * 2) + 0.014 * sin(6 * t - q * 3)
            verts.append(p + (a * cos(q) + d * sin(q)) * r)
    return verts


segs, sides = 240, 32
idx = lambda i, j: (i % segs) * sides + (j % sides)
mesh = b.data.meshes.new("Continuous loop")
mesh.from_pydata(
    bishop_tube(False, segs, sides),
    [],
    [(idx(i, j), idx(i + 1, j), idx(i + 1, j + 1), idx(i, j + 1)) for i in range(segs) for j in range(sides)],
)
mesh.update()
o = b.data.objects.new("Pulse", mesh)
s.collection.objects.link(o)
finish(o, mirror)
for p in mesh.polygons:
    p.use_smooth = True
o.shape_key_add(name="Basis")
key = o.shape_key_add(name="Heart")
for p, co in zip(key.data, bishop_tube(True, segs, sides)):
    p.co = co
key.value = 0
key.keyframe_insert("value", frame=1)
key.value = 1
key.keyframe_insert("value", frame=61)
s.frame_set(1)


# -----------------------------------------------------------------------------
# Convert fonts to mesh & export clean GLB (keep geometry attributes lean; PBR maps applied in Three.js)
# -----------------------------------------------------------------------------
for obj in list(s.objects):
    if obj.type == "FONT":
        b.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        b.context.view_layer.objects.active = obj
        b.ops.object.convert(target="MESH")

# Temporarily export GLB without heavy embedded box-projected node textures (Three.js applies WebP PBR tiles via clean UVs)
orig_links = []
for mat in b.data.materials:
    if not mat.use_nodes:
        continue
    nt = mat.node_tree
    for lk in list(nt.links):
        if lk.to_node.type == "BSDF_PRINCIPLED" and lk.to_socket.name in ("Normal", "Roughness"):
            orig_links.append((nt, lk.from_socket, lk.to_socket))
            nt.links.remove(lk)

b.ops.export_scene.gltf(
    filepath=os.path.abspath(".qa/original.glb"),
    export_yup=False,
    export_apply=True,
    export_animations=False,
)

for nt, src_sock, dst_sock in orig_links:
    nt.links.new(src_sock, dst_sock)


# -----------------------------------------------------------------------------
# Cycles OptiX Studio Hero Render (camera.webp source)
# -----------------------------------------------------------------------------
for name in ("Monogram", "Display", "Phone", "Mercury"):
    for obj in b.data.objects[name].children:
        obj.hide_render = True

b.ops.object.camera_add(location=(-3.05, 2.05, 9.3))
cam = b.context.object
z = (cam.location - Vector((0, 0.02, 0.25))).normalized()
x = Vector((0, 1, 0)).cross(z).normalized()
cam.rotation_euler = Matrix((x, z.cross(x), z)).transposed().to_euler()
cam.data.lens = 58
cam.data.dof.use_dof = False
s.camera = cam

# Crisp 5-light studio photography rig
studio_lights = [
    (-4.2, 4.0, 3.2, 5.2, 1.3, 860, (1.0, 0.95, 0.87)),   # Warm overhead key strip
    (4.1, 0.9, 0.3, 1.0, 6.2, 680, (1.0, 0.21, 0.04)),    # Signature vermilion edge kicker
    (0.0, 5.4, -2.0, 3.6, 2.2, 760, (0.98, 0.99, 1.0)),   # Top crown rim softbox
    (-2.3, -2.1, 4.2, 1.6, 4.4, 150, (0.56, 0.74, 1.0)),  # Cool fill kicker
    (2.6, -1.6, 4.0, 2.6, 2.0, 95, (1.0, 0.88, 0.76)),    # Soft lower lens rim bounce
]
for lx, ly, lz, w, h, power, col in studio_lights:
    b.ops.object.light_add(type="AREA", location=(lx, ly, lz))
    l = b.context.object
    l.data.shape = "RECTANGLE"
    l.data.size = w
    l.data.size_y = h
    l.data.energy = power
    l.data.color = col
    l.rotation_euler = (-l.location).to_track_quat("-Z", "Y").to_euler()

# Subtle dark studio world so metallic reflections have crisp contrast
world = b.data.worlds.new("StudioWorld")
s.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
if bg:
    bg.inputs["Color"].default_value = (0.015, 0.016, 0.02, 1.0)
    bg.inputs["Strength"].default_value = 0.6

s.render.engine = "CYCLES"
try:
    prefs = b.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "OPTIX"
    prefs.refresh_devices()
    found_gpu = any(d.type == "OPTIX" for d in prefs.devices)
    if found_gpu:
        for d in prefs.devices:
            d.use = d.type == "OPTIX"
        s.cycles.device = "GPU"
        s.cycles.denoiser = "OPTIX"
    else:
        s.cycles.device = "CPU"
        s.cycles.denoiser = "OPENIMAGEDENOISE"
except Exception:
    s.cycles.device = "CPU"
s.cycles.samples = 48
s.cycles.use_adaptive_sampling = True
s.cycles.adaptive_threshold = 0.018
s.cycles.use_denoising = True
s.cycles.max_bounces = 8
s.cycles.glossy_bounces = 6
s.view_settings.view_transform = "AgX"
try:
    s.view_settings.look = "AgX - Medium High Contrast"
except Exception:
    pass
s.render.film_transparent = True
s.render.resolution_x = 1200
s.render.resolution_y = 960
s.render.resolution_percentage = 100

b.ops.wm.save_as_mainfile(filepath=os.path.abspath("studio/Forma.blend"))
s.render.filepath = os.path.abspath(".qa/proofs/product.png")
b.ops.render.render(write_still=True)
print("DONE_MODEL_V2")
