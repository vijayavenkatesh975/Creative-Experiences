import mark from "./mark.json";
import optical from "./optic.glsl?raw";
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (x) => {
  const c = clamp(x);
  return c * c * (3 - 2 * c);
};
const rand = (i) => Math.abs(Math.sin(i * 73.847) * 685.14) % 1;
const { sin, cos, PI } = Math;

function buildBoxUVs(geometry, scale = 1.0) {
  const pos = geometry.attributes.position;
  let norm = geometry.attributes.normal;
  if (!norm) {
    geometry.computeVertexNormals();
    norm = geometry.attributes.normal;
  }
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i),
      py = pos.getY(i),
      pz = pos.getZ(i);
    const nx = Math.abs(norm.getX(i)),
      ny = Math.abs(norm.getY(i)),
      nz = Math.abs(norm.getZ(i));
    let u = 0,
      v = 0;
    if (nx >= ny && nx >= nz) {
      u = pz;
      v = py;
    } else if (ny >= nx && ny >= nz) {
      u = px;
      v = pz;
    } else {
      u = px;
      v = py;
    }
    uvs[i * 2] = u * scale;
    uvs[i * 2 + 1] = v * scale;
  }
  geometry.setAttribute("uv", new T.BufferAttribute(uvs, 2));
  return geometry;
}

function createStudioEnvironment(pmrem, preset = "studio") {
  const envScene = new T.Scene();
  const isNeon = preset === "neon";
  const isCine = preset === "cinematic";

  // Balanced dark-to-silver studio enclosure for gleaming chrome + dramatic rim contrast
  envScene.background = new T.Color(
    isNeon ? 0x0a0d1c : isCine ? 0x262321 : 0x202226,
  );

  const panel = (w, h, color, intensity, px, py, pz, lx = 0, ly = 0, lz = 0) => {
    const mat = new T.MeshBasicMaterial({
      color: new T.Color(color).multiplyScalar(intensity),
      side: T.DoubleSide,
    });
    const m = new T.Mesh(new T.PlaneGeometry(w, h), mat);
    m.position.set(px, py, pz);
    m.lookAt(lx, ly, lz);
    envScene.add(m);
  };

  if (preset === "neon") {
    panel(10, 3.2, 0x38bdf8, 3.8, -6, 4.5, 4); // Electric cyan key strip
    panel(10, 3.0, 0xf43f5e, 3.4, 6.5, 1.5, 2.5); // Magenta rim strip
    panel(8, 6, 0xa855f7, 2.4, 0, 7, -3); // Overhead violet diffuser
    panel(12, 3, 0xe0f2fe, 2.5, 0, -4.5, 5); // Crisp front horizon strip
    panel(6, 9, 0x22d3ee, 2.8, 4.5, 0, -6); // Rear cyan silhouette kick
    panel(8, 6, 0xe2e8f0, 1.4, -2, 1.5, 7); // Neutral front fill for specular readability
  } else if (preset === "cinematic") {
    panel(11, 3.8, 0xfff3e4, 4.2, -5.2, 5.2, 4.2); // Broad warm key softbox
    panel(2.8, 10, 0xff4910, 5.0, 6.4, 0.8, 1.2); // Signature vermilion blade
    panel(9, 4.2, 0xdbe6f8, 2.9, 0, 7.0, -1.8); // Clean overhead crown fill
    panel(7, 8, 0xbcd4f7, 2.1, -6.2, -0.5, -2.5); // Cool fill card
    panel(10, 5.2, 0xf5f2ec, 1.85, 1.5, 0.8, 7.2); // Front neutral reflection card (keeps silver/chrome gleaming!)
    panel(14, 2.4, 0xffe8d6, 1.5, 0, -5, 4.5); // Soft ground bounce
  } else {
    // Balanced luxury studio softboxes
    panel(11, 5.5, 0xfffaf2, 3.2, -5, 5.8, 5); // Broad warm key softbox
    panel(3.2, 10, 0xff5a22, 3.6, 6.5, 1.2, 2.0); // Warm brand rim card
    panel(8, 5.5, 0xeef3ff, 2.9, 0, 7.2, -2); // Clean overhead fill
    panel(6, 8, 0xc5daff, 2.1, -6.2, -0.5, -2.5); // Cool fill card
    panel(14, 3, 0xf3eee6, 1.5, 0, -5.5, 4); // Soft lower bounce
    panel(7, 2.8, 0xffffff, 2.8, 2.8, 1.8, 6.5); // Crisp lens catchlight
  }

  const rt = pmrem.fromScene(envScene, 0.012);
  envScene.traverse((o) => {
    o.geometry?.dispose();
    o.material?.dispose();
  });
  return rt;
}

const MATERIAL_PRESETS = {
  chrome: {
    color: new T.Color(0xeef2f7),
    metalness: 1.0,
    roughness: 0.09,
    clearcoat: 0.35,
    clearcoatRoughness: 0.06,
    opacity: 1.0,
    envMapIntensity: 1.35,
  },
  gold: {
    color: new T.Color(0xdca944),
    metalness: 0.98,
    roughness: 0.17,
    clearcoat: 0.25,
    clearcoatRoughness: 0.12,
    opacity: 1.0,
    envMapIntensity: 1.25,
  },
  glass: {
    color: new T.Color(0x9bd0ff),
    metalness: 0.12,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    opacity: 0.56,
    envMapIntensity: 1.55,
  },
  matte: {
    color: new T.Color(0x1b1c20),
    metalness: 0.14,
    roughness: 0.72,
    clearcoat: 0.08,
    clearcoatRoughness: 0.55,
    opacity: 1.0,
    envMapIntensity: 0.7,
  },
};

const LIGHT_PRESETS = {
  studio: {
    keyColor: new T.Color(0xfff5e6),
    keyIntensity: 2.9,
    rimColor: new T.Color(0xff420a),
    rimIntensity: 32,
    coolColor: new T.Color(0xbcd7ff),
    coolIntensity: 18,
    envIntensity: 0.78,
  },
  cinematic: {
    keyColor: new T.Color(0xffe9ce),
    keyIntensity: 2.8,
    rimColor: new T.Color(0xff3c07),
    rimIntensity: 48,
    coolColor: new T.Color(0xa6c8ff),
    coolIntensity: 18,
    envIntensity: 0.96,
  },
  neon: {
    keyColor: new T.Color(0x60a5fa),
    keyIntensity: 2.2,
    rimColor: new T.Color(0xf43f5e),
    rimIntensity: 58,
    coolColor: new T.Color(0x22d3ee),
    coolIntensity: 38,
    envIntensity: 0.85,
  },
};

const STYLE_ACCENTS = {
  luxury: new T.Color(0xff531c),
  futuristic: new T.Color(0x38bdf8),
  minimal: new T.Color(0xe5e3dc),
};

export function createRig(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  let failed = false;
  renderer.debug.onShaderError = () => {
    failed = true;
  };

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(39, 1, 0.025, 65);
  camera.position.z = 8;

  const pmrem = new T.PMREMGenerator(renderer);
  const envCache = new Map();
  let activeEnvKey = "cinematic";
  const getEnv = (name) => {
    if (!envCache.has(name)) {
      envCache.set(name, createStudioEnvironment(pmrem, name));
    }
    return envCache.get(name);
  };
  scene.environment = getEnv(activeEnvKey).texture;
  scene.environmentIntensity = LIGHT_PRESETS.cinematic.envIntensity;

  const group = () => {
    const g = new T.Group();
    scene.add(g);
    return g;
  };
  const lens = group();
  const devices = group();

  const key = new T.DirectionalLight(0xfff4e4, 2.7);
  const rim = new T.PointLight(0xff3705, 36);
  const cool = new T.PointLight(0xb9d6ff, 15);
  scene.add(key, rim, cool);
  key.position.set(-4, 6, 3);

  const ce = new T.ObjectLoader().parse(mark);
  scene.add(ce);

  let body, dials, monitor, mobile, knot, pulse, parts, glass;
  let ready = false;
  const controller = new AbortController();

  // Track original material snapshots for smooth morphing back to "Signature"
  const customTargets = []; // { mat, orig: { color, metalness, roughness, clearcoat, clearcoatRoughness, opacity, envMapIntensity, transparent } }
  const textureTargets = { leather: [], brushed: [] };

  // Upgrade base MeshStandardMaterial to MeshPhysicalMaterial so clearcoat/glass transitions look real
  function upgradeMaterial(m) {
    if (!m || m.isMeshPhysicalMaterial) return m;
    const pm = new T.MeshPhysicalMaterial({
      name: m.name,
      color: m.color ? m.color.clone() : new T.Color(0xffffff),
      metalness: m.metalness ?? 0.5,
      roughness: m.roughness ?? 0.3,
      envMapIntensity: 1.0,
      clearcoat: m.name === "Optical" ? 1.0 : m.name === "Vermilion" ? 0.45 : m.name === "Quicksilver" ? 0.28 : 0.14,
      clearcoatRoughness: m.name === "Optical" ? 0.03 : m.name === "Quicksilver" ? 0.04 : 0.22,
      ior: 1.52,
      transparent: false,
      opacity: 1.0,
      side: m.side ?? T.FrontSide,
    });
    return pm;
  }

  function registerTarget(mesh, mat, role = "body") {
    if (!customTargets.some((t) => t.mat === mat)) {
      customTargets.push({
        mat,
        role,
        orig: {
          color: mat.color.clone(),
          metalness: mat.metalness,
          roughness: mat.roughness,
          clearcoat: mat.clearcoat ?? 0.12,
          clearcoatRoughness: mat.clearcoatRoughness ?? 0.2,
          opacity: mat.opacity ?? 1.0,
          envMapIntensity: mat.envMapIntensity ?? 1.0,
        },
      });
    }
    if (mat.name === "Leather") textureTargets.leather.push(mat);
    if (mat.name === "Titanium" || mat.name === "Anodized") textureTargets.brushed.push(mat);
    if (mesh) mesh.material = mat;
  }

  // Upgrade Monogram meshes to Physical too so material switching works from frame 1!
  const markMatMap = new Map();
  ce.traverse((o) => {
    if (o.isMesh) {
      const old = o.material;
      if (!markMatMap.has(old)) {
        const up = upgradeMaterial(old);
        up.metalness = old.color.r > 0.7 ? 0.76 : 0.96;
        up.roughness = old.color.r > 0.7 ? 0.17 : 0.2;
        up.clearcoat = 0.24;
        up.clearcoatRoughness = 0.12;
        markMatMap.set(old, up);
        registerTarget(o, up, old.color.r > 0.7 ? "accent" : "primary");
      } else {
        o.material = markMatMap.get(old);
      }
    }
  });

  async function prepare() {
    const { model, texture } = await bounded(
      () => import("./assets.js"),
      controller.signal,
    );
    const asset = await bounded(model, controller.signal);
    const get = (k) => asset.scene.getObjectByName(k);

    const displays = ["WebUI", "MobileUI"].map((name) => {
      const screen = get(name);
      screen.geometry = new T.PlaneGeometry(1, 1);
      screen.material = new T.MeshBasicMaterial({ color: 0x181414 });
      return screen;
    });
    pulse = get("Pulse");
    [body, dials, monitor, mobile, knot] = [
      "Housing",
      "Dials",
      "Display",
      "Phone",
      "Mercury",
    ].map(get);
    parts = [0, 1, 2, 3, 4]
      .map((j) => get("Barrel" + j))
      .concat(get("Crystal"));

    // Upgrade materials once per shared material instance and preserve clean box UVs
    const upgradedMap = new Map();
    const getUpgraded = (m) => {
      if (!upgradedMap.has(m)) {
        const pm = upgradeMaterial(m);
        upgradedMap.set(m, pm);
        const role =
          pm.name === "Vermilion" || pm.name === "Brass"
            ? "accent"
            : pm.name === "Leather"
              ? "grip"
              : pm.name === "Enamel" || pm.name === "Optical" || pm.name === "BackGlass"
                ? "fixed"
                : "primary";
        if (role !== "fixed") registerTarget(null, pm, role);
        else {
          if (pm.name === "Leather") textureTargets.leather.push(pm);
          if (pm.name === "Titanium" || pm.name === "Anodized") textureTargets.brushed.push(pm);
        }
      }
      return upgradedMap.get(m);
    };

    // Apply upgraded materials before merging
    for (const parent of [body, dials, ...parts.slice(0, 5), monitor, mobile, knot]) {
      parent.traverse((o) => {
        if (o.isMesh && o.name !== "WebUI" && o.name !== "MobileUI") {
          o.material = getUpgraded(o.material);
        }
      });
    }

    // Batch machined details by finish while retaining UVs & separate moving subassemblies
    for (const parent of [body, dials, ...parts.slice(0, 5)]) {
      const by = new Map();
      for (const obj of parent.children) {
        if (!obj.isMesh) continue;
        if (!by.has(obj.material)) by.set(obj.material, []);
        by.get(obj.material).push(obj);
      }
      for (const [mat, list] of by) {
        if (list.length < 2) {
          const single = list[0];
          if (single?.geometry && !single.geometry.attributes.uv) {
            buildBoxUVs(single.geometry, mat.name === "Leather" ? 1.15 : 0.85);
          }
          continue;
        }
        const pieces = list.map((o) => {
          o.updateMatrix();
          const g = o.geometry.index
            ? o.geometry.toNonIndexed()
            : o.geometry.clone();
          for (const k of Object.keys(g.attributes))
            if (!["position", "normal"].includes(k)) g.deleteAttribute(k);
          g.applyMatrix4(o.matrix);
          buildBoxUVs(g, mat.name === "Leather" ? 1.15 : 0.85);
          return g;
        });
        parent.remove(...list);
        const merged = mergeGeometries(pieces);
        if (merged) {
          parent.add(new T.Mesh(merged, mat));
        }
        pieces.forEach((g) => g.dispose());
      }
    }

    // Internal coated lenslets for the exploded barrel view
    for (const part of parts.slice(0, 4)) {
      const idx = parts.indexOf(part);
      const rMat = new T.MeshPhysicalMaterial({
        color: 0xa2a5b0,
        metalness: 0.94,
        roughness: 0.19,
        clearcoat: 0.25,
      });
      const rimMesh = new T.Mesh(new T.TorusGeometry(0.77, 0.028, 10, 80), rMat);
      rimMesh.position.z = [0.52, 0.62, 0.95, 1.07][idx];
      const lenslet = new T.Mesh(
        new T.SphereGeometry(0.735, 48, 22),
        new T.MeshPhysicalMaterial({
          color: 0x16253b,
          metalness: 0.62,
          clearcoat: 1.0,
          clearcoatRoughness: 0.02,
          roughness: 0.08,
          ior: 1.62,
        }),
      );
      lenslet.scale.z = 0.085;
      lenslet.position.copy(rimMesh.position);
      part.add(rimMesh, lenslet);
    }

    lens.add(body, dials, ...parts);
    devices.add(monitor, mobile);
    scene.add(knot);
    glass = parts[5].children[0];
    glass.material = new T.ShaderMaterial({
      uniforms: {
        focus: { value: 0 },
        time: { value: 0 },
        accent: { value: new T.Color(0xff531c) },
      },
      vertexShader:
        "varying vec2 xy;void main(){xy=position.xy*.53;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: optical,
    });

    ready = true;
    draw.modelReady?.();

    // Load screen art + crisp Blender-generated PBR tiles in parallel without blocking ready
    const screenTask = Promise.all(
      displays.map(async (screen, i) => {
        const tex = await bounded(
          (signal) => texture(i ? "phone" : "display", signal),
          controller.signal,
        );
        tex.colorSpace = T.SRGBColorSpace;
        tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
        screen.material.color.set(0xffffff);
        screen.material.map = tex;
        screen.material.needsUpdate = true;
      }),
    );

    const pbrTask = Promise.allSettled([
      texture("leather-normal", controller.signal, true),
      texture("leather-rough", controller.signal, true),
      texture("brushed-normal", controller.signal, true),
      texture("brushed-rough", controller.signal, true),
    ]).then(([ln, lr, bn, br]) => {
      if (ln.status === "fulfilled") {
        ln.value.colorSpace = T.NoColorSpace;
        for (const m of textureTargets.leather) {
          m.normalMap = ln.value;
          m.normalScale = new T.Vector2(0.75, 0.75);
          m.needsUpdate = true;
        }
      }
      if (lr.status === "fulfilled") {
        lr.value.colorSpace = T.NoColorSpace;
        for (const m of textureTargets.leather) {
          m.roughnessMap = lr.value;
          m.needsUpdate = true;
        }
      }
      if (bn.status === "fulfilled") {
        bn.value.colorSpace = T.NoColorSpace;
        for (const m of textureTargets.brushed) {
          m.normalMap = bn.value;
          m.normalScale = new T.Vector2(
            m.name === "Titanium" ? 0.24 : 0.14,
            m.name === "Titanium" ? 0.24 : 0.14,
          );
          m.needsUpdate = true;
        }
      }
      if (br.status === "fulfilled") {
        br.value.colorSpace = T.NoColorSpace;
        for (const m of textureTargets.brushed) {
          m.roughnessMap = br.value;
          m.needsUpdate = true;
        }
      }
      // Request one frame refresh once PBR micro-textures land
      needsPaint = true;
    });

    await screenTask;
    pbrTask.catch(() => {});
  }

  // Sample the monogram surface in its own coordinates
  const formation = { value: 0 };
  const surfaces = new Set();
  ce.traverse((o) => {
    if (o.isMesh) surfaces.add(o.material);
  });
  for (const material of surfaces) {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.formation = formation;
      shader.vertexShader =
        "varying vec3 local;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nlocal=position;",
        );
      shader.fragmentShader =
        "uniform float formation;varying vec3 local;\n" +
        shader.fragmentShader.replace(
          "#include <clipping_planes_fragment>",
          "#include <clipping_planes_fragment>\n float noise=fract(sin(dot(floor(local.xy*90.),vec2(15.723,41.56)))*4137.7);\n float reveal=formation*1.6-(local.x+1.7)*.29-noise*.53;\n if(reveal<0.)discard;",
        );
    };
  }

  const points = [];
  ce.traverse((o) => {
    if (o.isMesh) {
      const pos = o.geometry.attributes.position,
        idx = o.geometry.index;
      for (let i = 0; i < (idx?.count || pos.count); i += 3) {
        const a = [0, 1, 2].map((k) =>
          new T.Vector3().fromBufferAttribute(
            pos,
            idx ? idx.getX(i + k) : i + k,
          ),
        );
        const tri = new T.Triangle(...a);
        for (let j = 0; j < tri.getArea() * 850; j++) {
          const t = rand(points.length + 32),
            u = rand(points.length + 115);
          points.push(
            a[0]
              .clone()
              .lerp(a[1], t)
              .lerp(a[2], 1 - Math.sqrt(u)),
          );
        }
      }
    }
  });

  const count = 6500,
    coords = new Float32Array(count * 3),
    colors = new Float32Array(count * 3),
    geo = new T.BufferGeometry();
  for (let i = 0; i < count; i++) {
    const v = points[Math.floor(rand(i + 1) * points.length)];
    coords.set([v.x, v.y, v.z], i * 3);
    colors.set([1, 0.14 + rand(i) * 0.62, 0.02 + 0.38 * rand(i)], i * 3);
  }
  geo.setAttribute("position", new T.BufferAttribute(coords, 3));
  geo.setAttribute("color", new T.BufferAttribute(colors, 3));

  const uniforms = {
    time: { value: 0 },
    burst: { value: 0 },
    px: { value: 1 },
    alpha: { value: 1 },
    uPointer: { value: new T.Vector2(0, 0) },
    uTint: { value: new T.Color(0xff5a22) },
    uTintMix: { value: 0 },
  };
  const sparks = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `uniform float time,burst,px;uniform vec2 uPointer;varying vec3 tint;
      void main(){
        float h=fract(sin(float(gl_VertexID)*45.11)*902.4);
        float a=h*217.+time*(.4+h);
        vec3 p=position+burst*vec3(sin(a)*h*5.,cos(a)*h*4.,cos(a*2.1)*5.);
        vec2 diff = p.xy - uPointer * 2.2;
        float dist = length(diff);
        float push = smoothstep(1.35, 0.0, dist) * 0.28 * (0.4 + h);
        p.xy += normalize(diff + vec2(0.0001)) * push;
        p.z += push * 0.45 * sin(a);
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(px*(1.+h*h*2.)*6./max(.1,-v.z),1.,15.);
        tint=color*(.65+.35*sin(a*3.));
      }`,
      fragmentShader: `varying vec3 tint;uniform float alpha,uTintMix;uniform vec3 uTint;
      void main(){
        float d=length(gl_PointCoord-.5);
        vec3 col=mix(tint, uTint * (0.65 + 0.55 * tint.g), uTintMix);
        gl_FragColor=vec4(col, alpha*(1.-smoothstep(.0,.5,d)));
      }`,
    }),
  );
  sparks.frustumCulled = false;
  scene.add(sparks);

  // Interactive control state with smooth interpolation
  const state = {
    mode: "journey", // "journey" | "customizer"
    subject: "camera", // "camera" | "lens" | "mercury" | "devices" | "mark"
    style: "luxury", // "luxury" | "futuristic" | "minimal"
    material: "original", // "original" | "chrome" | "gold" | "glass" | "matte"
    lighting: "cinematic", // "studio" | "cinematic" | "neon"
    intensity: 0.72,
    yawTarget: 0,
    pitchTarget: 0,
    zoomTarget: 1,
    yaw: 0,
    pitch: 0,
    zoom: 1,
    pulseBoost: 0,
    customXShift: 0,
    customClock: 0,
  };
  let needsPaint = false;
  let lastDrawTime = performance.now();
  const raycaster = new T.Raycaster();
  const tmpVec = new T.Vector3();
  const tmpColor = new T.Color();
  const curAccent = STYLE_ACCENTS.luxury.clone();

  function applyEnvironment(preset) {
    if (activeEnvKey !== preset) {
      activeEnvKey = preset;
      scene.environment = getEnv(preset).texture;
    }
  }

  function stepInteractive(dt) {
    const k = clamp(1 - Math.exp(-dt * 7.5));
    const kp = clamp(1 - Math.exp(-dt * 9.0));
    let moving = needsPaint;
    needsPaint = false;

    const dy = state.yawTarget - state.yaw;
    const dp = state.pitchTarget - state.pitch;
    const dz = state.zoomTarget - state.zoom;
    state.yaw += dy * kp;
    state.pitch += dp * kp;
    state.zoom += dz * kp;
    if (Math.abs(dy) > 0.0008 || Math.abs(dp) > 0.0008 || Math.abs(dz) > 0.0008) moving = true;
    if (state.pulseBoost > 0.004) {
      state.pulseBoost *= Math.exp(-dt * 5.2);
      moving = true;
    } else {
      state.pulseBoost = 0;
    }

    // Smooth material transitions
    const matKey = state.material;
    const matTarget = matKey !== "original" ? MATERIAL_PRESETS[matKey] : null;
    for (const item of customTargets) {
      const m = item.mat;
      const goal = matTarget
        ? item.role === "accent" && matKey === "chrome"
          ? { ...matTarget, color: tmpColor.set(0xd7dbe2) }
          : item.role === "grip" && matKey === "gold"
            ? { ...matTarget, color: tmpColor.set(0x2d2417), metalness: 0.35, roughness: 0.56 }
            : item.role === "grip" && matKey === "chrome"
              ? { ...matTarget, color: tmpColor.set(0x22252b), metalness: 0.45, roughness: 0.48 }
              : matTarget
        : item.orig;
      const cd = Math.abs(m.color.r - goal.color.r) + Math.abs(m.color.g - goal.color.g) + Math.abs(m.color.b - goal.color.b);
      if (cd > 0.003) {
        m.color.lerp(goal.color, k);
        moving = true;
      }
      if (Math.abs(m.metalness - goal.metalness) > 0.003) {
        m.metalness = lerp(m.metalness, goal.metalness, k);
        moving = true;
      }
      if (Math.abs(m.roughness - goal.roughness) > 0.003) {
        m.roughness = lerp(m.roughness, goal.roughness, k);
        moving = true;
      }
      if (Math.abs(m.clearcoat - goal.clearcoat) > 0.003) {
        m.clearcoat = lerp(m.clearcoat, goal.clearcoat, k);
        moving = true;
      }
      if (Math.abs(m.clearcoatRoughness - goal.clearcoatRoughness) > 0.003) {
        m.clearcoatRoughness = lerp(m.clearcoatRoughness, goal.clearcoatRoughness, k);
        moving = true;
      }
      if (Math.abs(m.envMapIntensity - goal.envMapIntensity) > 0.005) {
        m.envMapIntensity = lerp(m.envMapIntensity, goal.envMapIntensity, k);
        moving = true;
      }
      const nextTrans = goal.opacity < 0.99;
      if (Math.abs(m.opacity - goal.opacity) > 0.004) {
        m.opacity = lerp(m.opacity, goal.opacity, k);
        moving = true;
      }
      if (m.transparent !== (m.opacity < 0.995 || nextTrans)) {
        m.transparent = m.opacity < 0.995;
        m.depthWrite = !m.transparent || m.opacity > 0.85;
        m.needsUpdate = true;
      }
    }

    // Smooth lighting transitions
    const lp = LIGHT_PRESETS[state.lighting] || LIGHT_PRESETS.cinematic;
    if (
      Math.abs(key.intensity - lp.keyIntensity) > 0.01 ||
      Math.abs(rim.intensity - lp.rimIntensity) > 0.1 ||
      Math.abs(cool.intensity - lp.coolIntensity) > 0.1 ||
      Math.abs(scene.environmentIntensity - lp.envIntensity) > 0.005
    ) {
      moving = true;
    }
    key.color.lerp(lp.keyColor, k);
    key.intensity = lerp(key.intensity, lp.keyIntensity, k);
    rim.color.lerp(lp.rimColor, k);
    rim.intensity = lerp(rim.intensity, lp.rimIntensity, k);
    cool.color.lerp(lp.coolColor, k);
    cool.intensity = lerp(cool.intensity, lp.coolIntensity, k);
    scene.environmentIntensity = lerp(scene.environmentIntensity, lp.envIntensity, k);

    // Smooth style accent & particle tint
    const targetAccent = STYLE_ACCENTS[state.style] || STYLE_ACCENTS.luxury;
    curAccent.lerp(targetAccent, k);
    uniforms.uTint.value.copy(curAccent);
    const targetTintMix = state.style === "luxury" ? 0.0 : state.style === "minimal" ? 0.72 : 0.88;
    uniforms.uTintMix.value = lerp(uniforms.uTintMix.value, targetTintMix, k);
    if (Math.abs(uniforms.uTintMix.value - targetTintMix) > 0.004) moving = true;
    if (glass) glass.material.uniforms.accent.value.copy(curAccent);

    if (state.mode === "customizer") {
      state.customClock += dt * (0.3 + state.intensity * 1.15);
      if (state.intensity > 0.02) moving = true;
    }

    return moving;
  }

  const lightRig = (p, x, y) => {
    rim.position.set(3.2 * cos(p * 2.5) + x * 1.4, 1.1 + y * 1.2, 2.1 + sin(p * 3.1));
    cool.position.set(-3.2 + x * 0.9, 3.0 + y * 0.9, 1.4);
  };

  let lastIsMoving = false;

  const draw = (p, w, h, x = 0, y = 0, q = 2, reel = false) => {
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastDrawTime) / 1000));
    lastDrawTime = now;

    lastIsMoving = stepInteractive(dt);

    const portrait = w < h;
    const aspect = w / h;
    const ratio = Math.min(
      devicePixelRatio,
      [0.67, 0.85, 1, 1.3, 1.6][q],
      2000 / Math.max(w, h),
    );
    if (
      canvas.width !== Math.floor(w * ratio) ||
      canvas.height !== Math.floor(h * ratio)
    ) {
      renderer.setSize(w * ratio, h * ratio, false);
    }
    camera.aspect = aspect;
    camera.updateProjectionMatrix();

    uniforms.uPointer.value.set(
      reel ? 0 : x * aspect * 1.4,
      reel ? 0 : -y * 1.4,
    );

    const bounce = 1 + state.pulseBoost * 0.075;
    const amp = reel ? 1 : 0.35 + state.intensity * 0.85;

    if (state.mode === "customizer" && ready) {
      // Dedicated framing using the exact same single WebGL renderer & models
      const s =
        Math.min(portrait ? 0.56 : 1.05, aspect * (portrait ? 0.98 : 0.56)) *
        state.zoom *
        bounce;
      const cx = portrait ? 0 : -aspect * 0.92;
      const cy = portrait ? 1.48 : -0.05;
      const t = state.customClock;
      lightRig(t * 0.45, x, y);

      const subj = state.subject;
      ce.visible = subj === "mark";
      lens.visible = subj === "camera" || subj === "lens";
      devices.visible = subj === "devices";
      knot.visible = subj === "mercury";

      const showParticles = state.style !== "minimal" || state.intensity > 0.25;
      sparks.visible = showParticles;
      formation.value = 1;
      uniforms.time.value = t * 0.6;
      uniforms.px.value = ratio * (state.style === "futuristic" ? 1.2 : 0.85);
      uniforms.burst.value = subj === "mark" ? 0.04 : 0.85;
      uniforms.alpha.value =
        (subj === "mark" ? 0.42 : 0.22) *
        (state.style === "minimal" ? 0.45 : state.style === "futuristic" ? 1.25 : 0.95);
      sparks.position.set(cx, cy, -1.2);
      sparks.rotation.set(0, t * 0.12, 0);
      sparks.scale.setScalar(Math.max(1.2, s * 1.3));
      geo.setDrawRange(0, q < 2 ? 2200 : 4200);

      if (subj === "mark") {
        ce.position.set(cx + x * 0.12, cy + y * 0.12, 0);
        ce.scale.setScalar(s * 1.25);
        ce.rotation.set(
          -0.15 + state.pitch + y * 0.18,
          -0.25 + state.yaw + sin(t * 0.7) * 0.22 * amp + x * 0.2,
          -0.06,
        );
      } else if (subj === "camera" || subj === "lens") {
        const isLens = subj === "lens";
        lens.position.set(cx + x * 0.12, cy + y * 0.12, isLens ? 1.55 : 0.2);
        lens.scale.setScalar(s * (isLens ? 1.48 : 1.02));
        lens.rotation.set(
          0.16 + state.pitch + y * 0.14,
          -0.36 + state.yaw + sin(t * 0.55) * 0.34 * amp + x * 0.18,
          -0.04 * sin(t * 0.4) * amp,
        );
        body.visible = dials.visible = !isLens;
        body.position.set(0, 0, 0);
        dials.position.set(0, 0, 0);
        dials.rotation.y = 0;
        parts.forEach((part, i) => {
          const split = isLens ? sin(t * 0.5) * 0.12 * amp * (i - 2.5) : 0;
          part.position.set(0, 0, split * 0.3);
          part.rotation.z = isLens ? (i % 2 ? 1 : -1) * t * 0.22 * amp : 0;
        });
        glass.material.uniforms.focus.value = isLens ? 0.35 + 0.3 * (0.5 + 0.5 * sin(t)) : 0.08;
        glass.material.uniforms.time.value = t * 1.2;
      } else if (subj === "mercury") {
        knot.position.set(cx + x * 0.12, cy + y * 0.12, 0.2);
        knot.scale.setScalar(s * 1.18);
        pulse.morphTargetInfluences[0] = 0.5 + 0.5 * sin(t * 0.65);
        knot.rotation.set(
          0.14 * cos(t * 0.7) * amp + state.pitch + y * 0.22,
          state.yaw + t * 0.28 * amp + x * 0.3,
          0.08 * sin(t * 0.5) * amp,
        );
      } else if (subj === "devices") {
        devices.position.set(cx + x * 0.08, cy + y * 0.08, 0.1);
        devices.scale.setScalar(s * 0.9);
        devices.rotation.set(state.pitch * 0.6 + y * 0.1, state.yaw * 0.8 + x * 0.16, 0);
        monitor.position.set(-0.22, 0.08, -0.38);
        monitor.rotation.y = -0.22 + sin(t * 0.4) * 0.08 * amp;
        mobile.position.set(1.58, -0.32, 0.58);
        mobile.rotation.y = -0.32;
        mobile.rotation.z = -0.08;
      }

      renderer.render(scene, camera);
      if (failed) throw Error("Shader compilation failed");
      return;
    }

    // Standard 6-scene scroll journey (100% preserved choreography + interactive orbit/zoom)
    const loop = Math.max(0, (p - 6) / 0.55);
    const dissolve = reel ? ease((loop - 0.08) / 0.92) : 0;
    const home = 0.39 * (1 - dissolve);
    const s =
      Math.min(portrait ? 0.77 : 1, aspect * (portrait ? 1.19 : 0.56)) *
      state.zoom *
      bounce;
    const cx = portrait ? 0 : 1.25 * aspect;
    const cy = portrait ? 1.04 : 0;
    const E = (a, b) => ease((p - a) / (b - a));
    lightRig(p * (1 - loop) + home * loop, x, y);

    const place = (obj, scale, dx = 0, dy = 0, z = 0) => {
      obj.visible = scale > 0.001;
      obj.scale.setScalar(Math.max(0.001, scale * s));
      obj.position.set(cx + dx * s + x * 0.15, cy + dy * s + y * 0.15, z);
    };

    const intro = 1 - E(0.62, 1.12);
    const outro = E(4.94, 5.45);
    formation.value = E(0.04, 0.35) * (1 - E(4.89, 5.05) + E(5.05, 5.48));
    const logo = Math.max(intro, outro);
    formation.value *= 1 - dissolve;
    const pull = 1 - E(0, 0.39) + dissolve;

    place(
      ce,
      logo * (0.81 + 0.19 * (E(0.0, 0.39) - dissolve)) * (1.12 + pull * 0.21),
      -E(0.68, 1) * intro * 2,
      0,
      pull * 4.4,
    );
    ce.rotation.set(
      -0.23 + y * 0.2 * amp + state.pitch,
      -0.18 +
        x * 0.3 * amp -
        0.3 * sin((p * (1 - loop) + home * loop) * 2) * amp +
        loop * 2 * PI +
        state.yaw,
      -0.09,
    );
    ce.scale.multiplyScalar(1 + sin(loop * PI) * 0.65);

    const scatter =
      sin(loop * PI) * (reel ? 0.18 : 0.84) +
      1 -
      E(0, 0.39) +
      E(0.57, 0.98) -
      E(4.93, 5.72) +
      dissolve;
    sparks.visible = true;
    uniforms.time.value = p * (1 - loop) + home * loop;
    uniforms.px.value = ratio * (1.14 + pull * 0.68);
    uniforms.burst.value = scatter * (1 - 0.74 * pull) + 0.03;
    uniforms.alpha.value =
      0.39 + 0.84 * scatter + 0.42 * E(4.89, 5.25) * (1 - E(5.35, 5.9));
    sparks.position.copy(ce.position);
    sparks.position.z += 0.085 - pull * 2.2;
    sparks.position.x *= 1 - pull * 0.44;
    sparks.position.y *= 1 - pull * 0.34;
    sparks.position.x += 0.02;
    sparks.rotation.copy(ce.rotation);
    sparks.scale.setScalar(Math.max(1.1 * s, ce.scale.x) * (1 - 0.28 * pull));
    geo.setDrawRange(0, q < 2 ? 3300 : count);

    if (ready) {
      const enter = E(0.58, 1.13);
      const inside = E(1.38, 1.93);
      const exit = E(1.84, 2.38);
      const flight = inside * (1 - exit);
      const dock = E(2.78, 3.34);
      const open = E(2, 2.34) * (1 - E(2.36, 2.7));

      place(
        lens,
        enter * (1.42 - 0.55 * exit) * (1 - dock),
        2 * (1 - enter) - dock * 0.42,
        0,
        flight * 4.8 - dock * 1.1,
      );
      lens.position.x *= (1 - flight) * (1 - 0.49 * open);
      lens.position.y *= 1 - flight;
      lens.rotation.set(
        0.24 - 0.25 * flight + y * 0.18 * amp + state.pitch * (1 - flight * 0.6),
        (1 - flight) * (0.46 * cos(p * 3) * amp - 0.18 + x * 0.2 * amp) +
          state.yaw * (1 - flight * 0.5),
        -0.18 * (1 - flight),
      );
      glass.material.uniforms.focus.value = flight;
      glass.material.uniforms.time.value = p * 2.2;
      body.visible = dials.visible = p > 1.87;
      body.position.set(0, -1.12 * open, -open * 4);
      dials.position.set(0, open * 1.05, -open * 3);
      dials.rotation.y = open * 1.4;
      parts.forEach((part, i) => {
        const split = open * (i - 2.5);
        part.position.set(split * 0.48, split * 0.3, split * 0.47);
        part.rotation.z = (1 - exit) * (i % 2 ? 1 : -1) * (p - 2) * 1.45;
      });

      const digital = E(2.68, 3.25);
      const focus = E(3.58, 4.05);
      place(
        devices,
        digital * (1 - E(4.03, 4.32)) * 0.82,
        -0.06,
        0.12,
        focus * 5.14,
      );
      devices.position.x *= 1 - focus;
      devices.position.y *= 1 - focus;
      devices.rotation.set(state.pitch * 0.55, state.yaw * 0.75, 0);
      monitor.position.set(-0.22, 0.08, -0.38);
      monitor.rotation.y = -0.29 + 0.26 * focus;
      mobile.position.set(
        1.74 - 1.74 * E(3.37, 3.95),
        -0.39 + 0.39 * focus,
        0.56 + focus * 0.83,
      );
      mobile.rotation.y = -0.38 * (1 - focus);
      mobile.rotation.z = -0.12 * (1 - focus);

      const morph = E(4.28, 4.85);
      place(
        knot,
        E(4.03, 4.32) * (1 - E(4.92, 5.37)) * 1.09,
        0,
        0,
        (1 - E(4.04, 4.4)) * 2.3,
      );
      pulse.morphTargetInfluences[0] = morph;
      knot.rotation.set(
        0.17 * cos(p * 5) * amp + y * 0.32 * amp + state.pitch,
        1.1 * (1 - morph) + x * 0.4 * amp + E(4.88, 5.32) * PI + state.yaw,
        -0.16 + 0.17 * morph,
      );
    }

    renderer.render(scene, camera);
    if (failed) throw Error("Shader compilation failed");
  };

  draw.prepare = prepare;
  draw.hasPending = () => lastIsMoving;

  draw.control = {
    getState: () => ({ ...state }),
    setState(partial) {
      if (partial.lighting && partial.lighting !== state.lighting) {
        applyEnvironment(partial.lighting);
      }
      Object.assign(state, partial);
      needsPaint = true;
    },
    orbit(dyaw, dpitch) {
      state.yawTarget = clamp(state.yawTarget + dyaw, -PI * 1.25, PI * 1.25);
      state.pitchTarget = clamp(state.pitchTarget + dpitch, -1.05, 1.05);
      needsPaint = true;
    },
    zoom(delta) {
      state.zoomTarget = clamp(state.zoomTarget + delta, 0.7, 1.65);
      needsPaint = true;
    },
    resetView() {
      state.yawTarget = 0;
      state.pitchTarget = 0;
      state.zoomTarget = 1;
      needsPaint = true;
    },
    poke(ndcX, ndcY) {
      raycaster.setFromCamera({ x: ndcX, y: ndcY }, camera);
      const targets = [ce, lens, devices, knot].filter((g) => g && g.visible);
      const hits = raycaster.intersectObjects(targets, true);
      if (hits.length > 0) {
        state.pulseBoost = 1.0;
        needsPaint = true;
        const obj = hits[0].object;
        let name = "Object";
        let curr = obj;
        while (curr && curr !== scene) {
          if (curr === ce) {
            name = "CE Monogram";
            break;
          }
          if (curr === lens) {
            name = "Forma 35";
            break;
          }
          if (curr === devices) {
            name = "Campaign Screens";
            break;
          }
          if (curr === knot) {
            name = "Liquid Mercury";
            break;
          }
          curr = curr.parent;
        }
        return { hit: true, name };
      }
      return { hit: false, name: null };
    },
    projectAnchor(anchor, w, h) {
      let obj = null;
      const offset = tmpVec.set(0, 0, 0);
      if (anchor === "mark" && ce.visible) {
        obj = ce;
        offset.set(0.25, 0.25, 0.2);
      } else if (anchor === "lens" && lens.visible) {
        obj = parts?.[5] || lens;
        offset.set(0.25, 0.25, 1.25);
      } else if (anchor === "camera" && lens.visible) {
        obj = body || lens;
        offset.set(-1.15, 0.85, 0.35);
      } else if (anchor === "barrel" && lens.visible) {
        obj = parts?.[2] || lens;
        offset.set(0.95, -0.45, 0.75);
      } else if (anchor === "devices" && devices.visible) {
        obj = mobile || devices;
        offset.set(0, 0.65, 0.2);
      } else if (anchor === "mercury" && knot?.visible) {
        obj = knot;
        offset.set(0.75, 0.55, 0.3);
      }
      if (!obj) return { visible: false, x: 0, y: 0 };
      obj.updateWorldMatrix(true, false);
      offset.applyMatrix4(obj.matrixWorld).project(camera);
      const visible = offset.z >= -1 && offset.z <= 1;
      return {
        visible,
        x: (offset.x * 0.5 + 0.5) * w,
        y: (-offset.y * 0.5 + 0.5) * h,
      };
    },
  };

  draw.dispose = () => {
    controller.abort();
    scene.traverse((o) => {
      o.geometry?.dispose();
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) {
        if (!m) continue;
        m.map?.dispose();
        m.normalMap?.dispose();
        m.roughnessMap?.dispose();
        m.dispose?.();
      }
    });
    for (const rt of envCache.values()) rt.dispose();
    pmrem.dispose();
    renderer.dispose();
  };

  return draw;
}

async function bounded(task, parent) {
  for (let attempt = 0; attempt < 2; attempt++) {
    parent.throwIfAborted();
    const abort = new AbortController();
    const signal = AbortSignal.any([parent, abort.signal]);
    const timer = setTimeout(() => abort.abort(), 12000);
    try {
      return await Promise.race([
        task(signal),
        new Promise((_, reject) =>
          signal.addEventListener("abort", () => reject(signal.reason), {
            once: true,
          }),
        ),
      ]);
    } catch (error) {
      if (attempt || parent.aborted) throw error;
      await new Promise((resolve) => setTimeout(resolve, 450));
    } finally {
      clearTimeout(timer);
    }
  }
}
