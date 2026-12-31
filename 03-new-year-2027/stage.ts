import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
export function mount(el: HTMLDivElement, index: number, still: boolean) {
  const canvas = document.createElement("canvas"),
    context = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      failIfMajorPerformanceCaveat: true,
    });
  if (!context) return () => {};
  const extension = context.getExtension("WEBGL_debug_renderer_info");
  if (
    extension &&
    /swiftshader|llvmpipe/i.test(
      context.getParameter(extension.UNMASKED_RENDERER_WEBGL),
    )
  )
    return () => {};
  const renderer = new T.WebGLRenderer({
      canvas,
      context,
      alpha: true,
      antialias: true,
    }),
    scene = new T.Scene(),
    camera = new T.PerspectiveCamera(40, 1, 0.1, 40);
  const env = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment(),
    map = env.fromScene(room, 0, 0.1, 100, { size: 32 });
  scene.environment = map.texture;
  scene.environmentIntensity = 1.1;
  room.dispose();
  env.dispose();
  camera.position.z = 5;
  const light = new T.PointLight(0xffcc88, 12);
  light.position.set(1, 2, 2);
  scene.add(light);
  let dead = false;
  function size() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(1, 1100 / innerWidth));
    renderer.setSize(innerWidth, innerHeight);
  }
  size();
  window.addEventListener("resize", size);
  function dispose(o: T.Object3D) {
    o.traverse((a) => {
      if (a instanceof T.Mesh) {
        a.geometry.dispose();
        a.material.dispose();
      }
    });
  }
  new GLTFLoader().load(
    "/" + ["lantern", "capsule", "door", "year"][index - 4] + ".glb",
    ({ scene: o }) => {
      if (dead) return dispose(o);
      el.append(renderer.domElement);
      scene.add(o);
      const right = o.clone();
      if (index === 6) scene.add(right);
      const start = performance.now();
      renderer.setAnimationLoop(() => {
        let t = still ? 6 : (performance.now() - start) / 1000;
        const s = Math.min(camera.aspect, 1);
        o.scale.setScalar(s);
        o.rotation.y = 0.28 * Math.sin(t);
        o.position.y = 0.92;
        if (index === 4) {
          o.scale.setScalar(0.65 * s);
          o.position.y = -0.6 + t * 0.35;
          o.rotation.z = 0.1 * Math.sin(t);
        }
        if (index === 5) {
          o.rotation.x = 0.32;
          o.scale.setScalar(0.63 * s);
        }
        if (index === 6) {
          const f = Math.min(1, t / 4);
          for (const [i, d] of [o, right].entries()) {
            let sign = i ? 1 : -1;
            d.scale.set(camera.aspect * 1.16, 1, 1);
            d.position.set(sign * camera.aspect * (0.92 + f * f * 2), 0, 0);
            d.rotation.y = sign * f * 1.5;
          }
        }
        if (index === 7) {
          o.scale.setScalar(s * 1.28);
          o.position.y = 1.02;
          light.position.x = 2 * Math.sin(t * 2);
        }
        renderer.render(scene, camera);
        if (still) renderer.setAnimationLoop(null);
      });
    },
    undefined,
    () => {},
  );
  return () => {
    dead = true;
    window.removeEventListener("resize", size);
    renderer.setAnimationLoop(null);
    dispose(scene);
    map.dispose();
    renderer.dispose();
    el.replaceChildren();
  };
}
