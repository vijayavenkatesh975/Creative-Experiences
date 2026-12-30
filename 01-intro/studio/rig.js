import mark from "./mark.json";
import optical from "./optic.glsl?raw";
import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const rand = (i) => Math.abs(Math.sin(i * 73.847) * 685.14) % 1;
const { sin, cos, PI } = Math;
export function createRig(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  let failed = false;
  renderer.debug.onShaderError = () => {
    failed = true;
  };
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(39, 1, 0.025, 65);
  camera.position.z = 8;
  const pm = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment();
  scene.environmentIntensity = 0.54;
  const env = pm.fromScene(room, 0.015);
  scene.environment = env.texture;
  room.dispose();
  pm.dispose();
  const group = () => {
    const g = new T.Group();
    scene.add(g);
    return g;
  };
  const lens = group(),
    devices = group();
  const key = new T.DirectionalLight(0xfff4e4, 2.7),
    rim = new T.PointLight(0xff3705, 31),
    cool = new T.PointLight(0xb9d6ff, 13);
  scene.add(key, rim, cool);
  key.position.set(-4, 6, 3);

  const ce = new T.ObjectLoader().parse(mark);
  scene.add(ce);
  let body,
    dials,
    monitor,
    mobile,
    knot,
    pulse,
    parts,
    glass,
    ready = false;
  const controller = new AbortController();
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
    // Batch machined details by finish, retaining the separate moving subassemblies.
    for (const parent of [body, dials, ...parts.slice(0, 5)]) {
      const by = new Map();
      for (const obj of parent.children) {
        if (!by.has(obj.material)) by.set(obj.material, []);
        by.get(obj.material).push(obj);
      }
      for (const [mat, list] of by) {
        if (list.length < 2) continue;
        const pieces = list.map((o) => {
          o.updateMatrix();
          const g = o.geometry.index
            ? o.geometry.toNonIndexed()
            : o.geometry.clone();
          for (const key of Object.keys(g.attributes))
            if (!["position", "normal"].includes(key)) g.deleteAttribute(key);
          return g.applyMatrix4(o.matrix);
        });
        parent.remove(...list);
        parent.add(new T.Mesh(mergeGeometries(pieces), mat));
        pieces.forEach((g) => g.dispose());
      }
    }
    for (const part of parts.slice(0, 4)) {
      const rim = new T.Mesh(
        new T.TorusGeometry(0.77, 0.027, 8, 80),
        new T.MeshStandardMaterial({
          color: 0x9697a0,
          metalness: 0.92,
          roughness: 0.21,
        }),
      );
      rim.position.z = [0.52, 0.62, 0.95, 1.07][parts.indexOf(part)];
      const lenslet = new T.Mesh(
        new T.SphereGeometry(0.735, 44, 20),
        new T.MeshPhysicalMaterial({
          color: 0x172233,
          metalness: 0.75,
          clearcoat: 1,
          roughness: 0.13,
        }),
      );
      lenslet.scale.z = 0.08;
      lenslet.position.copy(rim.position);
      part.add(rim, lenslet);
    }
    lens.add(body, dials, ...parts);
    devices.add(monitor, mobile);
    scene.add(knot);
    glass = parts[5].children[0];
    glass.material = new T.ShaderMaterial({
      uniforms: { focus: { value: 0 }, time: { value: 0 } },
      vertexShader:
        "varying vec2 xy;void main(){xy=position.xy*.527;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: optical,
    });

    ready = true;
    draw.modelReady?.();
    await Promise.all(
      displays.map(async (screen, i) => {
        const tex = await bounded(
          (signal) => texture(i ? "phone" : "display", signal),
          controller.signal,
        );
        tex.colorSpace = T.SRGBColorSpace;
        tex.anisotropy = 4;
        screen.material.color.set(0xffffff);
        screen.material.map = tex;
        screen.material.needsUpdate = true;
      }),
    );
  }
  // Sample the monogram surface in its own coordinates.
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
  };
  const sparks = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `uniform float time,burst,px;varying vec3 tint;
 void main(){float h=fract(sin(float(gl_VertexID)*45.11)*902.4);float a=h*217.+time*(.4+h);
 vec3 p=position+burst*vec3(sin(a)*h*5.,cos(a)*h*4.,cos(a*2.1)*5.);
 vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(px*(1.+h*h*2.)*6./max(.1,-v.z),1.,15.);tint=color*(.65+.35*sin(a*3.));}`,
      fragmentShader: `varying vec3 tint;uniform float alpha;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(tint,alpha*(1.-smoothstep(.0,.5,d)));}`,
    }),
  );
  sparks.frustumCulled = false;
  scene.add(sparks);
  const lightRig = (p, x, y) => {
    rim.position.set(3 * cos(p * 3) + x, 1 + y, 2 + sin(p * 4));
    cool.position.set(-3 + x, 3 + y, 1);
  };
  const draw = (p, w, h, x = 0, y = 0, q = 2, reel = false) => {
    const loop = Math.max(0, (p - 6) / 0.55);
    const dissolve = reel ? ease((loop - 0.08) / 0.92) : 0;
    const home = 0.39 * (1 - dissolve);
    const portrait = w < h,
      aspect = w / h,
      ratio = Math.min(
        devicePixelRatio,
        [0.67, 0.85, 1, 1.3, 1.6][q],
        2000 / Math.max(w, h),
      );
    if (
      canvas.width !== Math.floor(w * ratio) ||
      canvas.height !== Math.floor(h * ratio)
    )
      renderer.setSize(w * ratio, h * ratio, false);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    const s = Math.min(portrait ? 0.77 : 1, aspect * (portrait ? 1.19 : 0.56)),
      cx = portrait ? 0 : 1.25 * aspect,
      cy = portrait ? 1.04 : 0;
    const E = (a, b) => ease((p - a) / (b - a));
    lightRig(p * (1 - loop) + home * loop, x, y);
    const place = (obj, scale, dx = 0, dy = 0, z = 0) => {
      obj.visible = scale > 0.001;
      obj.scale.setScalar(Math.max(0.001, scale * s));
      obj.position.set(cx + dx * s + x * 0.15, cy + dy * s + y * 0.15, z);
    };
    const intro = 1 - E(0.62, 1.12),
      outro = E(4.94, 5.45);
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
      -0.23 + y * 0.2,
      -0.18 +
        x * 0.3 -
        0.3 * sin((p * (1 - loop) + home * loop) * 2) +
        loop * 2 * PI,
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
      const enter = E(0.58, 1.13),
        inside = E(1.38, 1.93),
        exit = E(1.84, 2.38),
        flight = inside * (1 - exit);
      const dock = E(2.78, 3.34),
        open = E(2, 2.34) * (1 - E(2.36, 2.7));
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
        0.24 - 0.25 * flight + y * 0.18,
        (1 - flight) * (0.46 * cos(p * 3) - 0.18 + x * 0.2),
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

      const digital = E(2.68, 3.25),
        focus = E(3.58, 4.05);
      place(
        devices,
        digital * (1 - E(4.03, 4.32)) * 0.82,
        -0.06,
        0.12,
        focus * 5.14,
      );
      devices.position.x *= 1 - focus;
      devices.position.y *= 1 - focus;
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
        0.17 * cos(p * 5) + y * 0.32,
        1.1 * (1 - morph) + x * 0.4 + E(4.88, 5.32) * PI,
        -0.16 + 0.17 * morph,
      );
    }
    renderer.render(scene, camera);
    if (failed) throw Error("Shader compilation failed");
  };
  draw.prepare = prepare;
  draw.dispose = () => {
    controller.abort();
    scene.traverse((o) => {
      o.geometry?.dispose();
      o.material?.map?.dispose();
      o.material?.dispose();
    });
    env.dispose();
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
