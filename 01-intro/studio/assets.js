import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { Texture } from "three";
async function request(file, signal) {
  const response = await fetch("/studio/" + file, { signal });
  if (!response.ok) throw Error(file + " " + response.status);
  return response;
}
export async function model(signal) {
  const bytes = await (await request("forma.glb", signal)).arrayBuffer();
  return new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(bytes, "");
}
export async function texture(name, signal) {
  const url = URL.createObjectURL(
    await (await request(name + ".webp", signal)).blob(),
  );
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    signal.throwIfAborted();
    const tex = new Texture(img);
    tex.needsUpdate = true;
    return tex;
  } finally {
    URL.revokeObjectURL(url);
  }
}
