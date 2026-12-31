# Asset register

All artwork is served locally. No music, third-party footage, stock photography or third-party product models are embedded.

| Files | Origin and permissions | Processing |
| --- | --- | --- |
| public/assets/images/chrome.webp | Original OpenAI image generation for this project, no external asset URL or stock credit | 1280 square, WebP quality 94 |
| product0.webp, product1.webp, product2.webp | Same generation workflow. Fictional Bruma coffee, Orève fragrance, Residence 01. No third-party asset credit | 1536 × 1024 triptych split into 512 × 1024 WebP images, quality 92 |
| wheel.webp | Rendered from this project's Three.js geometry | 600 square transparent WebP |
| CE monogram, meshes, materials, noise and impacts | Created in code for this project | SVG, instancing, runtime Web Audio |
| Bebas Neue | [Fontsource](https://fontsource.org/fonts/bebas-neue/about), SIL OFL 1.1, commercial embedding allowed | Latin WOFF2, copyright and license in public/assets/fonts/bebas.txt |
| Space Grotesk | [Fontsource](https://fontsource.org/fonts/space-grotesk/about), SIL OFL 1.1, commercial embedding allowed | Variable WOFF2 via Fontsource, notices in public/assets/fonts/space.txt |
| Three.js including RoomEnvironment | [MIT](https://github.com/mrdoob/three.js/blob/r180/LICENSE), commercial reuse with notice | Procedural studio environment, notice in public/three-license.txt |

Generated art is subject to the applicable [OpenAI terms](https://openai.com/policies/terms-of-use/). No exclusivity or trademark clearance is implied.

## Transition assets

- [Asphalt 02](https://polyhaven.com/a/asphalt_02) from Poly Haven, [CC0](https://polyhaven.com/license), commercial use allowed without attribution. [Original diffuse](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/asphalt_02/asphalt_02_diff_1k.jpg) converted to 768 px WebP quality 88 for aggregate and tread detail.
- axis.webp is original generated fictional car artwork under the same terms as the other generated plates, WebP quality 93. The shader programs and CE texture are original project work.

## Studio edition

The older product shots and asphalt described above are legacy assets. The current six chapters use public/studio. All files are served locally.

- Forma.blend and forma.glb are original project geometry, including the CE extrusion, camera, devices and morph targets. The GLB was optimized with gltfpack using Meshopt compression. The Meshopt decoder is distributed by Three.js under the MIT license.
- camera.webp is a Cycles render from the project model. display.webp and phone.webp are original layouts using that render. f0 through f5 are browser render stills from the standalone preview.
- space.webp is a generated studio background under the applicable OpenAI terms, compressed to WebP quality 89. No third-party photography was added.
- Existing fonts and runtime sound synthesis retain their previous notices. Forma is a fictional design exercise. No trademark clearance is implied.

## Interactive Showcase Edition (v2)

- `studio/model_v2.py` upgrades `Forma.blend` and `public/studio/forma.glb` with pebbled leatherette, brushed titanium plates, recessed rangefinder optics, hotshoe mount with brass contact, strap lugs, rear LCD & eyepiece, Phone rear triple-lens array, and a parallel-transport (Bishop-frame) Mercury knot-to-heart morph. Original assets are kept locally in ignored `.qa/`.
- `public/studio/camera.webp` is a 1200 × 960 Blender 5.3 Cycles OptiX render (48 samples, AgX Medium High Contrast). `public/studio/camera-before.webp` retains the earlier v1 camera render solely for the Before/After comparison. `display.webp` and `phone.webp` were regenerated via `studio/screens.js`.
- `leather-normal.webp`, `leather-rough.webp`, `brushed-normal.webp`, and `brushed-rough.webp` are procedurally generated seamless NumPy PBR tiles from `studio/model_v2.py`.
- `public/studio/projects/perfume-desktop.webp` and `perfume-mobile.webp` are optimized preview captures of the project owner's companion Perfume showcase (`https://perfume-eau-de-parfum.onrender.com/`).
