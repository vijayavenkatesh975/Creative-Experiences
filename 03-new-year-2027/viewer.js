import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
let bytes;
async function model() {
  if (!bytes) {
    const response = await fetch("/assets/models/press.bin");
    if (!response.ok) throw Error("Model unavailable");
    bytes = await response.arrayBuffer();
  }
  const raw =
    new Uint8Array(bytes)[0] === 31
      ? await new Response(
          new Blob([bytes])
            .stream()
            .pipeThrough(new DecompressionStream("gzip")),
        ).arrayBuffer()
      : bytes;
  return new GLTFLoader().parseAsync(raw, "/");
}
// Keep one inactive product for rapid reopen. A second concurrent surface
// always gets a separate context. Release the idle entry after 15 seconds.
let spare, expiry;
export async function load(img, d) {
  const view = spare || (await create(img, d));
  if (view === spare) {
    clearTimeout(expiry);
    spare = null;
  }
  view.resume(img, d);
  let released = false;
  return {
    canvas: view.canvas,
    draw: view.draw,
    label: view.label,
    close() {
      if (released) return;
      released = true;
      view.suspend();
      if (spare) spare.close();
      clearTimeout(expiry);
      spare = view;
      expiry = setTimeout(() => {
        spare?.close();
        spare = null;
      }, 15000);
    },
  };
}
async function create(img, d) {
  const { scene } = await model();
  const renderer = new T.WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    }),
    canvas = renderer.domElement;
  renderer.setPixelRatio(
    Math.min(
      devicePixelRatio,
      document.body.dataset.quality === "lite" ? 1 : 1.75,
    ),
  );
  const cam = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 50),
    root = new T.Scene();
  cam.position.z = 9;
  let light = new T.DirectionalLight(0xfff0db, 2),
    rim = new T.DirectionalLight(0xffffff, 2);
  light.position.set(4, 5, 4);
  rim.position.set(-5, 4, -2);
  root.add(scene, light, rim, new T.HemisphereLight(0xfff8f2, 0xffdab0, 1.92));
  const wrap = document.createElement("canvas");
  wrap.width = 1280;
  wrap.height = 1024;
  const c = wrap.getContext("2d"),
    texture = new T.CanvasTexture(wrap);
  texture.flipY = false;
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  let lid,
    state,
    a = 0,
    z = 1,
    closed = false;
  scene.traverse((o) => {
    if (!o.isMesh) return;
    o.material.dispose();
    if (o.name === "Juice") {
      o.material = new T.MeshStandardMaterial({
        map: texture,
        roughness: 0.29,
      });
      // Optical depth falls near the silhouette. Sample the curved surface
      // in view space so that highlights stay with the light as the UVs turn.
      o.material.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
        float rim = pow(1.0 - clamp(dot(normal,normalize(vViewPosition)),0.0,1.0), 2.0);
        float transmission = smoothstep(-0.9,0.55,normal.x);
        outgoingLight *= 0.91 + 0.10 * transmission;
        outgoingLight += rim * (diffuseColor.rgb * vec3(.33,.29,.21) + vec3(.15,.105,.065));
        #include <opaque_fragment>
      `,
        );
      };
    } else if (o.name === "Cap")
      lid = o.material = new T.MeshStandardMaterial({ roughness: 0.42 });
    else
      o.material = new T.MeshPhongMaterial({
        color: 0xfff5df,
        transparent: true,
        opacity: o.name === "Glass" ? 0.065 : 0.28,
        shininess: 72,
        specular: 0xffffff,
        depthWrite: false,
      });
  });
  function label({
    color = "#" + d[4],
    cap = "#fff3d4",
    ink = "#fff4d2",
    name = d[0],
    font = "Anton",
    size = 330,
  } = {}) {
    state = { color, cap, ink, name, font, size };
    lid.color.set(cap);
    c.fillStyle = color;
    c.fillRect(0, 0, 1280, 1024);
    for (let i = 1; i < 4600; i++) {
      c.fillStyle = i % 4 ? "#ffecc242" : "#6e190323";
      c.fillRect(
        (i * 467) % 1280,
        Math.abs(Math.sin(i * 63)) * 1024,
        1 + (i % 3),
        2 + (i % 4),
      );
    }
    c.fillStyle = ink;
    c.textAlign = "center";
    c.save();
    c.translate(640, 475);
    c.rotate(-Math.PI / 2);
    c.font = "210px Anton";
    c.fillText("PULP.", 0, 87, 540);
    c.restore();
    c.font = "48px " + font;
    c.fillText(name.toUpperCase(), 640, 814, 318);
    c.font = "bold 29px sans-serif";
    c.fillText(size + " ML", 640, 865);
    for (let x of [0, 1280]) {
      c.font = "104px Anton";
      c.fillText("PULP.", x, 411);
      c.font = "bold 31px sans-serif";
      c.fillText(name, x, 487, 325);
      c.font = "24px sans-serif";
      c.fillText("FRESHNESS IN", x, 559);
      c.fillText("EVERY SCROLL.", x, 593);
      c.fillText(size + " ML", x, 705);
    }
    for (let x of [320, 960]) {
      c.fillRect(x, 290, 3, 400);
      c.beginPath();
      c.arc(x, 720, 10, 0, 7);
      c.fill();
    }
    texture.needsUpdate = true;
    scene.scale.y = size == 250 ? 0.87 : size == 500 ? 1.08 : 1;
  }
  function draw(angle = a, zoom = z) {
    if (closed) return;
    a = angle;
    z = zoom;
    scene.rotation.y = a + Math.PI;
    cam.zoom = z;
    cam.updateProjectionMatrix();
    renderer.render(root, cam);
  }
  function resize() {
    let w = canvas.clientWidth || img.parentElement?.clientWidth || 320,
      h = canvas.clientHeight || img.clientHeight || 340;
    renderer.setSize(w, h, false);
    cam.right = (3 * w) / h;
    cam.left = -cam.right;
    draw();
  }
  canvas.style.width = "100%";
  canvas.style.height = img.clientHeight + "px";
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  renderer.setSize(
    img.parentElement?.clientWidth || 320,
    img.clientHeight || 340,
    false,
  );
  canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
  canvas.addEventListener("webglcontextrestored", () => {
    if (closed) return;
    label(state);
    draw();
  });
  return {
    canvas,
    draw,
    label,
    resume(next, flavour) {
      img = next;
      d = flavour;
      closed = false;
      a = 0;
      z = 1;
      canvas.style.height = img.clientHeight + "px";
      label();
      observer.observe(canvas);
    },
    suspend() {
      closed = true;
      observer.disconnect();
      canvas.onpointerdown =
        canvas.onpointermove =
        canvas.onlostpointercapture =
          null;
      canvas.remove();
      img = null;
    },
    close() {
      closed = true;
      observer.disconnect();
      scene.traverse((m) => {
        if (m.isMesh) {
          m.geometry.dispose();
          m.material.dispose();
        }
      });
      texture.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
