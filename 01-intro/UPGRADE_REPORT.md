# Beyond the Scroll — Interactive Studio Showcase Upgrade Report

**Project:** `C:\Vijay\Workspace\Creative-Experiences\01-intro`  
**Live site:** https://creative-experiences-intro.onrender.com/

## 1. Visual Realism & Blender 5.3 Upgrades (`studio/model_v2.py`)

Focused on the visibly weakest real-time and static assets while preserving the exact `Monogram` geometry (keeping `studio/mark.json` and instant boot unchanged) and all six scene object names:

- **Forma 35 Rangefinder (`Housing`, `Dials`, `Barrel0–4`, `Crystal`)**: Upgraded silhouette with sculpted pebbled leatherette grip & wrap, brushed titanium top/bottom plates with tripod collar, recessed dual rangefinder optical viewfinder + brightline frame, hotshoe mount with brass center contact pin, machined strap lugs, stepped shutter collar with vermilion button, corner precision screws, self-timer lever, vermilion dot with chrome bezel, and rear LCD/eyepiece/thumb-rest detail for 360° orbit inspection.
- **Phone (`MobileUI`)**: Added frosted rear glass back, triple-lens camera array with metallic rings & sapphire discs, LED flash, and side hardware buttons.
- **Liquid Mercury (`Pulse` morph target)**: Rebuilt using a **parallel-transport (Bishop) frame** with distributed seam twist correction to eliminate the vertical-tangent cusp pinch on the trefoil-knot-to-heart morph.
- **Procedural PBR Tiles (NumPy → WebP)**: Generated compact seamless `leather-normal.webp` (59 KB), `leather-rough.webp` (15.5 KB), `brushed-normal.webp` (4 KB), and `brushed-rough.webp` (1.9 KB) applied in Three.js via synthesized box-projected UVs.
- **Blender 5.3 Cycles OptiX Render**: Re-rendered `camera.webp` (1200×960, 48 samples, AgX Medium High Contrast, 5-area-light studio rig, RTX 3050 OptiX) in ~18 seconds; preserved the previous v1 render as `camera-before.webp` for the authentic Before/After comparison. Regenerated `display.webp` (64 KB) and `phone.webp` (33 KB) via `studio/screens.js`.
- **GLB Optimization**: Compressed `public/studio/forma.glb` via `gltfpack` with Meshopt (`1.43 MB`, preserving names and morph targets).
- **Custom Procedural Studio PMREM & Upgraded `optic.glsl`**: Replaced flat `RoomEnvironment` with 3 switchable procedural studio HDRI softbox rigs (`studio`, `cinematic`, `neon`) for high-contrast silver/gold/glass/chrome reflections and upgraded `optic.glsl` with multi-layer thin-film coatings and 10 brushed chamfered iris blades.

## 2. Interactive Features & Single-Pipeline Architecture

- **Interactive 3D Inspection**: Toggleable `Inspect` mode across the 6 scenes + always-on orbit/pinch/tap inside the Mini Experience Customizer (mouse drag, mobile touch drag, pinch-to-zoom, wheel zoom, double-click reset, smooth `Reset view` button).
- **Smooth Material Customization**: Instant live transitions between **Signature**, **Chrome**, **Gold**, **Glass**, and **Matte** using upgraded `MeshPhysicalMaterial` instances synced between the scene inspector bar and the customizer.
- **Reactive Environment**: Pointer-reactive GPU spark repulsion (`uPointer`), depth parallax, dynamic rim lighting, and click/tap raycast object pulses with toast feedback.
- **Floating Scene Navigator & Tour Controls**: Liquid Glass bottom pill with direct jump to all 6 scenes, **Auto-play / Pause** cinematic tour, **Replay**, **Capture mode**, **Sound**, and **Fullscreen**.
- **Interactive Hotspots**: Live 3D-projected pulsing glass markers explaining both the underlying rendering technique and its real-world product-marketing application in an animated Liquid Glass card.
- **Creative Capabilities Showcase**: 6 cards with visual previews jumping straight to their live 3D scene or customizer subject.
- **Before & After Draggable Comparison**: Mouse, touch, and keyboard (`←`/`→`) slider comparing the earlier flat catalog still (`camera-before.webp`) against the upgraded Cycles OptiX presentation (`camera.webp`).
- **Mini Experience Customizer**: Reuses the **exact same WebGL2 renderer and loaded GLB** (zero duplicate pipeline/context) with live controls for Subject (`Forma 35`, `Optics`, `Mercury`, `Screens`), Visual Style (`Luxury`, `Futuristic`, `Minimal`), Material, Lighting (`Studio`, `Cinematic`, `Neon`), and Animation Intensity.
- **Data-Driven Project Showcase (`src/projects.js`)**: Featured **PERFUME — Eau de Parfum** (https://perfume-eau-de-parfum.onrender.com/) with desktop & mobile device previews and live demo link, plus **Forma 35**.
- **Marketing CTA & Verified Brief Builder**: `"Your Product. Beyond the Ordinary."` with **Explore Experiences**, **View Projects**, and **Start a Project** buttons. Zero invented contact details — `Start a Project` opens a copyable brief builder populated from customizer selections and links to the verified GitHub repository.

## 3. Build Sizes & Observed Performance

- **Bundle sizes (`vite build` in 1.25 s)**: HTML `4.96 KB` gzip, CSS `7.11 KB` gzip, lazy `assets` chunk `19.07 KB` gzip, main JS (Three.js + `mark.json` + interactive UI) `235.21 KB` gzip (only ~11 KB gzip above the previous `224 KB` baseline).
- **Local Chrome (Intel UHD D3D11, cache disabled)**:
  - Desktop `1440×900`: FCP `340 ms`, Interactive `688 ms`, Full 3D Ready `898 ms`. Traced journey callback cadence (479 frames): mean `13.5 ms`, median `7.1 ms`, p95 `20.9 ms`.
  - Mobile emulation `390×844 @ DPR 2`: FCP `284 ms`, Interactive `668 ms`, Full 3D Ready `831 ms`. Traced journey callback cadence (499 frames): mean `9.3 ms`, median `7.0 ms`, p95 `13.9 ms`.
- **Tests**: Passed desktop & mobile `startup.spec.ts` (including 3× CPU / 600 KB/s throttling, texture retry, no-WebGL fallback, shader error recovery, context loss, optional controls, delayed GLB), `transitions.spec.ts`, and `showcase.spec.ts` with zero console errors.

## 4. Remaining Limitations

- Physical iOS and Android handset thermal/touch benchmarking remains pending (tested via desktop Chrome mobile emulation).
- No direct backend contact form or sales email is configured because no verified contact email/phone existed in the repository; the brief modal transparently copies the configuration and links to GitHub.
- Three.js + `mark.json` still triggers Vite's default 500 KB uncompressed chunk advisory (`235 KB` gzip).
- Glass finish uses physically styled opacity + clearcoat + environment reflection rather than full multi-pass screen-space refraction for mobile frame-rate headroom.
