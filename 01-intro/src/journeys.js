import * as T from "three";
import fragmentShader from "./journeys.glsl?raw";

// The camera resets its local coordinates inside each transition.
export const duration = 6.55;
export function travel(p) {
  const shot = p >= 6 ? 5 : Math.floor(p + 0.280001) - 1;
  if (shot < 0) return null;
  if (shot > 4 && p < 6) return null;
  const t = (p - (shot === 5 ? 6 : shot + 0.72)) / (shot === 5 ? 0.55 : 0.54);
  return t >= 0 && t <= 1 ? { shot, t } : null;
}
export function journeys(renderer, logo) {
  const loader = new T.TextureLoader();
  const uniform = (value) => ({ value });
  const uniforms = {
    shot: uniform(0),
    t: uniform(0),
    aspect: uniform(1),
    origin: uniform(new T.Vector2()),
    mark: uniform(new T.CanvasTexture(logo)),
  };
  const load = (key, name) => {
    uniforms[key].value = loader.load("/assets/images/" + name + ".webp", () =>
      window.dispatchEvent(new Event("journeyready")),
    );
  };
  for (const key of ["stone", "perfume", "chrome"])
    uniforms[key] = uniform(null);
  load("chrome", "chrome");
  const prepare = () => {
    load("stone", "asphalt");
    load("perfume", "product1");
  };
  queueMicrotask(prepare);
  const plane = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      fragmentShader,
      vertexShader:
        "varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}",
      transparent: true,
      depthTest: false,
      depthWrite: false,
    }),
  );
  plane.frustumCulled = false;
  const scene = new T.Scene(),
    camera = new T.Camera();
  scene.add(plane);
  renderer.compileAsync(scene, camera);
  return (trip, aspect, mobile) => {
    if (!trip) return;
    const { shot, t } = trip;
    uniforms.shot.value = shot;
    uniforms.t.value = t;
    uniforms.aspect.value = aspect;
    const [dx, dy] = [
      [-0.05, 0.04],
      [-0.04, 0.05],
      [0.17, 0],
      [0.14, -0.03],
      [-0.06, 0.09],
      [-0.07, 0],
    ][shot];
    uniforms.origin.value.set(
      (mobile ? 0 : aspect * 0.25) + dx * (mobile ? 0.66 : 1),
      (mobile ? 0.197 : 0) + dy,
    );
    renderer.autoClear = false;
    renderer.render(scene, camera);
    renderer.autoClear = true;
  };
}
