# Creative Experiences startup validation

## Incident

Render served 626cc91 from 01-intro. Chrome raised `Cannot set properties of null (setting 'onclick')` in index-CndfNZeU.js at 3868:2995. The fullscreen registration ran before createRig. The HTML cleanup removed full, sound and record. At 7.481 s on desktop and 8.711 s on emulated mobile the loader still read 0%, fonts were loaded, window.frame was undefined and no GLB had been requested. Neither Promise.allSettled nor shader compilation had started. Restoring only the three controls in an intercepted response let the original renderer start. The additional style.css request returned text/plain and was redundant with Vite CSS. No CORS workaround was needed.

## Lifecycle

- index.html restores controls and removes the stray stylesheet, duplicate navigation and stale preload. The inline watchdog offers retry if module startup fails or takes over 20 s. It never declares success. Optional control bindings tolerate missing elements.
- src/main.js schedules the rig after an opportunity to paint the boot UI. The original mark, lights, reflection environment and particle shader draw before the overlay is dismissed on the next animation frame. Fonts invalidate the lettering when ready without blocking startup. Look for first-frame, interactive, background and ready in Performance marks.
- studio/mark.json is the Monogram subtree serialized with Three Object3D.toJSON from public/studio/forma.glb using GLTFLoader and MeshoptDecoder. Regenerate it if the source changes. studio/rig.js uses this same geometry for the opening and finale. studio/assets.js brings in the decoder and shared model only after the opening, then decodes the two WebP screens. All six scenes retain the original lighting and transitions. The public studio preview waits for preparation.
- Scroll intent is retained while the rig advances to the latest available scene boundary. Each background operation gets two attempts of up to 12 seconds with 450 ms backoff. Network reads are abortable. A timed-out JS import or native decode may finish off the critical path. No separate font deadline is needed because nothing waits for it.
- One scheduled loop drives intro, scroll, replay and capture. Adaptive resolution retains five quality levels with a 2000 pixel long-edge cap. Page teardown aborts requests and disposes GPU resources except on back-forward cache suspension. Context loss offers retry and restoration reloads once with a session guard. Shader failures offer retry. Only unavailable WebGL2 selects the existing static view.
- The model is 1.16 MB compressed, display and phone are 54 and 32 KB on disk. The initial JS including Three and the opening geometry is 224 KB gzip. Vite flags its uncompressed size. No dedicated VRAM counter was available. Transfer size does not measure GPU allocation.

## Reproduction

Use npm ci, npm run build and npx playwright test from 01-intro with Chrome installed. The config starts Vite preview on port 4246. Set LIVE=1 for the existing Render URL. Build settings are root 01-intro, npm ci && npm run build, publish dist, automatic deployment from main.

Evidence under test-results/startup-validation is intentionally local. before contains the failing screenshots, traces and the controlled HTML experiment. local and live contain per-case traces, console and network logs, screenshots, and timing JSON. Each run replaces its own output directory. Tests disable Chrome cache, use new contexts, inspect WebGL pixels, reject static mode on normal visits and exercise all chapters in both directions plus replay. The unsupported case is separate. Chrome uses Intel UHD via ANGLE D3D11. Mobile is 390 × 844 touch emulation at DPR 2 on the same GPU. Desktop is 1440 × 900. Frame intervals include screenshots and tracing and are not GPU present timestamps.

## Local production build

| Chrome | Cold starts | Median first content | Median opening revealed | Slowest reveal | Median full assets |
| --- | --- | --- | --- | --- | --- |
| Desktop | 10/10 | 102 ms | 422 ms | 1029 ms | 657 ms |
| Mobile emulation | 10/10 | 116 ms | 406 ms | 971 ms | 627 ms |

With 3× CPU slowdown, 150 ms latency and 600 KB/s download, the opening appeared after 1.779 s desktop and 2.321 s mobile. Full assets were ready by 5.364 and 5.454 s respectively. The two screen textures are 1440 × 830 and 480 × 1024, roughly 8.6 MiB combined assuming RGBA8 with mipmaps. The 1672 × 941 backdrop is handled by CSS. Tests do not establish sustained 60 FPS or physical handset performance.

All 38 local tests passed. During the traced journey, animation callbacks averaged 47.5 Hz desktop and 51.4 Hz mobile, with a median interval of 16.7 ms on both.
