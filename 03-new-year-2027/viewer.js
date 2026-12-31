import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
export async function load(img, d) {
  const { scene } = await new GLTFLoader().loadAsync("/pulp.glb");
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true }),
    canvas = renderer.domElement;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.setSize(img.parentNode.clientWidth, img.clientHeight, false);
  let w = (3 * canvas.width) / canvas.height;
  const cam = new T.OrthographicCamera(-w, w, 3, -3, 0.1, 100);
  cam.position.z = 10;
  let root = new T.Scene(),
    sun = new T.DirectionalLight(0xffefd9, 2);
  sun.position.set(4, 5, 4);
  root.add(scene, sun, new T.HemisphereLight(0xfffaf1, 0xffbb88, 2));
  const tex = new T.Texture(img);
  tex.colorSpace = T.SRGBColorSpace;
  tex.needsUpdate = true;
  for (let m of scene.children) {
    m.material.dispose();
    if (m.name === "Juice") {
      m.material = new T.ShaderMaterial({
        uniforms: {
          map: { value: tex },
          base: { value: new T.Color("#" + d[4]) },
        },
        vertexShader: `varying vec3 p,n;void main(){p=vec3(position.x,-position.z,position.y);n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec3 p,n;uniform sampler2D map;uniform vec3 base;void main(){
 float a=atan(p.x,-p.y);vec2 uv=vec2(.5+.48*sin(clamp(a,-1.48,1.48)),.5+p.z/5.4);
 vec3 c=mix(texture2D(map,uv).rgb,base,smoothstep(1.1,1.55,abs(a)));
 gl_FragColor=vec4(c*(.62+.45*max(normalize(n).z,0.)),1.);
 #include <colorspace_fragment>
 }`,
      });
    } else if (m.name === "Cap")
      m.material = new T.MeshStandardMaterial({ color: 0xffedcc });
    else
      m.material = new T.MeshPhongMaterial({
        color: 0xfff4da,
        transparent: true,
        opacity: m.name === "Glass" ? 0.095 : 0.36,
        shininess: 45,
        specular: 0xffffff,
        depthWrite: false,
      });
  }
  return {
    canvas,
    draw(a, zoom) {
      cam.zoom = zoom;
      cam.updateProjectionMatrix();
      scene.rotation.y = a;
      renderer.render(root, cam);
    },
    close() {
      for (let m of scene.children) {
        m.geometry.dispose();
        m.material.dispose();
      }
      tex.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
