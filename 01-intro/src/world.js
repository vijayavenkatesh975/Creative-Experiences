import { journeys } from "./journeys";
import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
const { sin, cos, PI } = Math;
const rand = (i) => Math.abs(sin(i * 784.17) * 234.8) % 1;
export function world(canvas) {
  const render = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(40, 1, 0.05, 80);
  // Cinematic camera properties
  cam.filmGauge = 35; // 35mm film equivalent
  cam.aperture = 2.8; // Depth of field aperture
  cam.focusDistance = 10; // Focus distance for depth of field
  const pm = new T.PMREMGenerator(render),
    room = new RoomEnvironment();
  scene.environment = pm.fromScene(room).texture;
  room.dispose();
  pm.dispose();
  const light = new T.PointLight(0xff480e, 110);
  scene.add(light);
  // Physically based PBR material with proper texture support
  // Creates a MeshStandardMaterial with correct colour-space handling
  const pbrMaterial = (opts) => {
    const {
      color = 0xffffff,
      metalness = 0.5,
      roughness = 0.5,
      map = null,
      normalMap = null,
      heightMap = null,
      aoMap = null,
      opacity = 1.0,
      transparent = false,
      side = T.DoubleSide,
      ...rest
    } = opts;
    
    const mat = new T.MeshStandardMaterial({
      color,
      metalness,
      roughness,
      map,
      normalMap,
      heightMap,
      aoMap,
      opacity,
      transparent,
      side,
      ...rest,
    });
    
    // Enable correct colour-space handling for non-colour maps
    if (map && map.isTexture) {
      mat.map.colorSpace = "linear"; // Colour maps in sRGB, non-colour in linear
    }
    if (normalMap && normalMap.isTexture) {
      normalMap.colorSpace = "linear";
    }
    if (aoMap && aoMap.isTexture) {
      aoMap.colorSpace = "linear";
    }
    if (heightMap && heightMap.isTexture) {
      heightMap.colorSpace = "linear";
    }
    
    return mat;
  };
  
  const metal = (color, m = 0.9, r = 0.22) =>
      pbrMaterial({ color, metalness: m, roughness: r });
  const silver = metal(0xdddddf),
    black = metal(0x25252a, 0.68),
    rubber = metal(0x101012, 0.05, 0.6),
    orange = metal(0xff4508, 0.38),
    gold = metal(0xffb333);
  const group = (parent) => {
    let g = new T.Group();
    parent.add(g);
    return g;
  };

  const machine = group(scene),
    house = group(scene),
    liquid = group(scene);
  const mesh = (parent, geo, mat, x = 0, y = 0, z = 0) => {
    const o = new T.Mesh(geo, mat);
    parent.add(o);
    o.position.set(x, y, z);
    return o;
  };
  const box = new T.BoxGeometry(),
    cube = (p, m, x, y, z, w, h, d) => {
      const o = mesh(p, box, m, x, y, z);
      o.scale.set(w, h, d);
      return o;
    };
  const ring = (p, r, t, z, m) =>
    mesh(p, new T.TorusGeometry(r, t, 24, 96), m, 0, 0, z);
  const parts = Array.from({ length: 6 }, () => group(machine));
  for (let i = 0; i < 5; i++)
    ring(parts[0], 1.32, 0.19, i * 0.08 - 0.16, rubber);
  ring(parts[1], 1.13, 0.075, 0.19, silver);
  ring(parts[1], 1.07, 0.06, -0.2, black);
  for (let i = 0; i < 15; i++)
    ring(parts[2], 0.43 + i * 0.034, 0.023, 0, i % 4 ? black : silver);
  ring(parts[3], 0.26, 0.08, 0.26, black);
  ring(parts[4], 0.19, 0.02, 0.34, orange);
  ring(parts[5], 0.125, 0.045, 0.34, silver);
  for (let j = 0; j < 10; j++) {
    const spoke = group(parts[3]);
    spoke.rotation.z = (j * PI) / 5;
    for (const k of [-1, 1]) {
      let bar = cube(
        spoke,
        k === 1 ? silver : black,
        0.68,
        k * 0.085,
        0.23,
        0.87,
        0.075,
        0.095,
      );
      bar.rotation.z = 0.23 * k;
      bar.rotation.y = 0.09;
    }
    if (j % 2)
      mesh(
        spoke,
        new T.CylinderGeometry(0.038, 0.038, 0.08, 6),
        silver,
        0.25,
        0,
        0.33,
      ).rotation.x = PI / 2;
  }
  cube(parts[2], orange, 0.74, 0, 0.09, 0.23, 0.72, 0.17);
  for (let j = 0; j < 48; j++) {
    let tooth = group(parts[5]);
    tooth.rotation.z = (j * PI) / 24;
    cube(tooth, silver, 0.42, 0, -0.24, 0.12, 0.035, 0.13);
  }
  for (let j = 0; j < 3; j++) {
    cube(house, silver, 0, j * 0.87 - 0.95, 0, 3.2, 0.09, 1.45);
    if (j < 2)
      for (let i = 0; i < 9; i++)
        cube(
          house,
          i % 4 ? black : silver,
          i * 0.38 - 1.52,
          j * 0.87 - 0.5,
          0.65,
          0.04,
          0.86,
          0.04,
        );
  }
  for (let j = 0; j < 5; j++) {
    let curve = new T.CatmullRomCurve3(
      Array.from(
        { length: 30 },
        (_, i) =>
          new T.Vector3(
            0.07 * sin(i * 0.5 + j),
            3 - i * 0.21,
            0.08 * cos(i * 0.5 + j),
          ),
      ),
    );
    mesh(
      liquid,
      new T.TubeGeometry(curve, 60, 0.05, 8, false),
      j ? metal(0x712409, 0.45, 0.13) : gold,
    );
  }
  const dummy = new T.Object3D(),
    sphere = new T.SphereGeometry(1, 14, 10);
  const coffeeMaterials = liquid.children.map((o) => o.material);
  const beads = mesh(scene, sphere, gold);
  const instances = (geo, m, n) => {
    let o = new T.InstancedMesh(geo, m, n);
    o.frustumCulled = false;
    scene.add(o);
    return o;
  };
  const beansGeo = sphere.clone(),
    pos = beansGeo.attributes.position;
  for (let i = 0; i < pos.count; i++)
    if (pos.getZ(i) > 0)
      pos.setZ(i, pos.getZ(i) - 0.36 * Math.exp(-100 * pos.getX(i) ** 2));
  beansGeo.computeVertexNormals();
  const beans = instances(beansGeo, metal(0x62260f, 0.12, 0.48), 260),
    dust = instances(new T.IcosahedronGeometry(0.9, 0), gold, 550),
    drops = instances(sphere, silver, 20),
    glass = instances(box, metal(0xe7a553, 0.85, 0.1), 72);
  function place(obj, i, x, y, z, a, b = a, c = a, t = 0) {
    dummy.position.set(x, y, z);
    dummy.scale.set(a, b, c);
    dummy.rotation.set(t, t * 0.7, t * 0.35);
    dummy.updateMatrix();
    obj.setMatrixAt(i, dummy.matrix);
  }
  const logo = document.createElement("canvas");
  logo.width = 310;
  logo.height = 200;
  const ctx = logo.getContext("2d");
  ctx.scale(5, 5);
  ctx.fill(new Path2D(document.querySelector(".brand path").getAttribute("d")));
  const pixels = ctx.getImageData(0, 0, 310, 200).data,
    points = [];
  for (let y = 0; y < 200; y += 4)
    for (let x = 0; x < 310; x += 4)
      if (pixels[(y * 310 + x) * 4 + 3])
        points.push([(x - 155) / 115, (100 - y) / 115]);
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const overlay = journeys(render, logo);
  return (n, u, w, h, x, y, q, velocity, trip) => {
    const mobile = w < h,
      aspect = w / h;
    const dpr = Math.min(
      devicePixelRatio,
      [0.58, 0.8, 1, 1.4, 2][q],
      1900 / Math.max(w, h),
    );
    if (
      canvas.width !== Math.floor(w * dpr) ||
      canvas.height !== Math.floor(h * dpr)
    )
      render.setSize(w * dpr, h * dpr, false);
    cam.aspect = aspect;
    const pulse = trip ? sin(PI * trip.t) ** 2 : 0;
    cam.fov = 40 - 9 * pulse;
    cam.near = 0.05 - 0.04 * pulse;
    cam.far = 80 + 20 * pulse;
    cam.rotation.z = trip?.shot === 2 ? pulse * 1.2 : 0;
    cam.updateProjectionMatrix();
    cam.position.z = 6;
    const size = Math.min(1, aspect * (mobile ? 1.03 : 0.53)),
      cx = mobile ? 0 : aspect * 1.08,
      cy = mobile ? 0.82 : 0;
    light.position.set(cx + 2 + x, cy - 1 + y, 2);
    const fly = clamp((u - 0.8) * 5);
    machine.visible = (n === 3 && u < 0.56) || (n === 1 && u < 0.47);
    if (machine.visible) {
      const coffee = n === 1,
        k = coffee ? clamp((u - 0.22) * 4) : fly;
      machine.position.set(
        cx * (1 - k),
        cy * (1 - k) + (coffee ? Math.min(0, (u - 0.23) * 9) : 0),
        k * 6.2,
      );
      machine.scale.setScalar(size * (coffee ? 0.8 : clamp((0.56 - u) * 6)));
      machine.rotation.set(
        coffee ? -0.95 * (1 - k) : 0.15 * (1 - k),
        coffee ? 0 : (0.55 - u * 0.78 + x * 0.1) * (1 - k),
        u * (coffee ? 8 : 1.6),
      );
      parts.forEach((p, i) => {
        p.position.z = (i - 2.5) * (coffee ? 0.28 : 1.15 * clamp(1 - u * 1.85));
        p.rotation.z = i % 2 ? 0 : u * 3;
      });
      parts[0].visible = !coffee;
    }
    house.visible = n === 4 && u < 0.56;
    house.position.set(cx * (1 - fly), cy * (1 - fly), fly * 6);
    house.rotation.set(0.24, u - 0.8, 0);
    house.scale.setScalar(size * clamp((0.56 - u) * 10));
    house.children.forEach((o, i) => {
      let k = clamp(u * 4 - i * 0.06);
      o.scale.y = (i % 10 ? 0.86 : 0.09) * k;
      o.position.y = Math.floor(i / 10) * 0.87 - 0.95 + (i % 10 ? 0.43 * k : 0);
    });
    liquid.visible = (n === 1 && u > 0.4 && u < 0.66) || (n === 2 && u < 0.48);
    if (liquid.visible)
      liquid.children.forEach((o, i) => {
        o.material = n === 2 ? gold : coffeeMaterials[i];
      });
    liquid.position.set(cx, cy + (0.55 - u) * 21, 0);
    liquid.scale.setScalar(size);
    liquid.rotation.y = u * 30;
    if (n === 2) {
      liquid.position.set(cx, cy, 0);
      liquid.scale.set(size * 3, size * clamp((0.48 - u) * 4), size);
      liquid.rotation.z = u * 5;
    } else liquid.rotation.z = 0;
    beads.visible = false;
    beads.position.set(cx * (1 - fly), cy * (1 - fly), fly * 6);
    beads.scale.setScalar(fly * 0.5);
    beans.count = n === 1 && u < 0.56 ? (mobile ? 165 : 240) : 0;
    for (let i = 0; i < beans.count; i++) {
      let t = rand(i + 1),
        k = clamp((u - 0.25) * 5),
        a = t * 33 + u * 6;
      place(
        beans,
        i,
        cx + sin(a) * size * (1 - k) * t,
        cy + size * (rand(i + 78) * 3 + 1 - u * 11 + k * 2),
        cos(a) * t + 4 * k,
        size * (0.07 - 0.065 * k),
        size * (0.11 - 0.104 * k),
        size * (0.05 - 0.045 * k),
        a,
      );
    }
    glass.count = n === 2 && u < 0.52 ? 72 : 0;
    for (let i = 0; i < glass.count; i++) {
      const k = clamp(1 - u * 2.1 + rand(i) * 0.21);
      place(
        glass,
        i,
        cx + size * (((i % 9) - 4) * 0.21 + k * 4 * sin(i)),
        cy + size * ((Math.floor(i / 9) - 4) * 0.23 + k * 3 * cos(i)),
        k * rand(i) * 4,
        0.1 * size * clamp((0.52 - u) * 9),
        0.11 * size * clamp((0.52 - u) * 9),
        0.04,
        k * i,
      );
    }
    drops.count = n === 0 || n === 2 ? 16 : 0;
    drops.material = n === 2 ? metalPetal : silver;
    for (let i = 0; i < drops.count; i++) {
      const a = i * 2.4 + u * 3,
        r = size * (1.4 + rand(i)),
        s = size * (0.015 + rand(i + 2) * 0.065);
      place(
        drops,
        i,
        cx + r * cos(a),
        cy + r * sin(a),
        sin(i + u * 4),
        s,
        s * 1.3,
        n === 2 ? 0.006 : s,
        a,
      );
    }
    dust.count = q === 0 ? 95 : mobile ? 260 : 550;
    for (let i = 0; i < dust.count; i++) {
      let t = rand(i + 21),
        a = rand(i + 5) * 63 + u * 2,
        r = 0.4 + t * 5;
      let k = n === 5 ? clamp(u * 2.4 - rand(i) * 0.55) : 0;
      const [lx, ly] = points[Math.floor(rand(i + 46) * points.length)];
      const s = 0.002 + 0.007 * rand(i + 39) + 0.032 * k * size;
      place(
        dust,
        i,
        (n === 5 ? ((i % 25) / 12 - 1) * aspect * 3 : r * cos(a) * aspect) *
          (1 - k) +
          (cx + lx * size) * k,
        (n === 5 ? Math.floor(i / 25) * 0.21 - 2 : r * sin(a)) * (1 - k) +
          (cy + ly * size) * k,
        (((t * 9 + u * 5) % 9) - 4) * (1 - k),
        s,
        s,
        s * (1 + velocity * 45),
        a,
      );
    }
    for (const o of [beans, glass, drops, dust])
      o.instanceMatrix.needsUpdate = true;
    render.render(scene, cam);
    overlay(trip, aspect, mobile);
  };
}
const metalPetal = new T.MeshStandardMaterial({
  color: 0xac0314,
  roughness: 0.45,
  side: T.DoubleSide,
});

// Anisotropic metal with brushed texture
const anisotropicMetal = (color, metalness = 0.9, roughness = 0.1, anisotropy = 0.5) =>
    pbrMaterial({ color, metalness, roughness, anisotropy });

// Glass material with physically plausible refractive index
// Index of refraction ~1.5 for most glasses, with transmission and thickness
const glassMaterial = (opts) => {
  const {
    color = 0xffffff,
    ior = 1.5, // Index of refraction
    thickness = 1.0,
    transmission = 0.8,
    roughness = 0.0,
    ...rest
  } = opts;
  
  const mat = new T.MeshStandardMaterial({
    color,
    transmission,
    thickness,
    roughness,
    ior,
    ...rest,
  });
  
  return mat;
};
