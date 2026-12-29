# Beyond the Scroll

Native scrolling drives a six-chapter commercial. Use Node 22.12+ and run `npm ci`, then `npm run dev`. Build with `npm run build` and inspect with `npm run preview`. On Render use a Static Site on main rooted at 01-intro with `npm ci && npm run build` and publish dist.

## Playback and export

Use the video camera icon to choose 9:16, 16:9, 1:1 or 4:5, a chapter or the entire piece, and 15, 30, 45 or 60 seconds. Play, pause, restart or enter fullscreen. Hide UI also hides the cursor. Click the frame or press Escape to restore controls. Sound defaults off. Enable before entering capture mode.

With Chrome and FFmpeg on PATH or Chrome in its standard installation, build first, then run `npm run export -- 15 60 1080 1920`. The arguments are seconds, fps, width and height. Use even dimensions. A timestamped silent H.264 MP4 is rendered offline from deterministic frame positions. Duration depends on the host. No microphone or audio track is captured.

## Timeline and implementation

- src/main.js synchronizes native scroll, capture time, character transforms, layered WebP artwork, pointer lighting and Web Audio. Each unit is one sixth of the running time.
- 0–1 Chrome reveal, question and zoom. 1–2 Beans, rotating grinder, liquid and Bruma. 2–3 Golden flow, shards, petals and Orève. 3–4 Exploded Axis wheel and hub fly-through. 4–5 Slabs, uprights and villa. 5–6 Particle monogram and replay.
- src/world.js uses pooled Three.js geometry, environment reflections, instanced particles and a moving ring tunnel. Objects move relative to the perspective camera. Native scroll stays available when WebGL fails. Reduced motion chooses representative poses.
- Five quality levels from lightweight to ultra budget pixel ratio from 0.58 to 2. Frame samples adjust resolution. Redraws stop when idle. Mobile gets a shorter scroll range, separate framing and fewer particles. See [asset register](ASSET_LICENSES.md).

## Validation and limits

Run `npm test` after building with desktop Chrome installed. Screenshots are in .qa. Headless Chrome desktop at 1440 × 900 and emulated touch at 390 × 844 averaged 6.88 and 6.89 ms between callbacks over 65 opening playback frames. Approximate initial JS heaps were 11.2 and 10.7 MB. Load events occurred at 389 and 149 ms locally. These samples do not measure sustained GPU throughput or physical mobile performance.

The opening sculpture and final product looks use generated image plates. Motion combines layers, masks and real geometry. Liquid is a tube approximation. The wheel is the engineered product. Full fluid dynamics, a fully modeled bottle and walkable interiors remain outside this version. The next validation priorities are physical iOS/Android runs, longer GPU profiling and more detailed transition geometry.
