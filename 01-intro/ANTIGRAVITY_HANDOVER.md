# Beyond the Scroll • Antigravity handover

## Scope and execution

Use the Creative-Experiences repository, main, 01-intro. The Render static site creative-experiences-intro uses this directory, npm ci && npm run build and dist. Run Node 22.12+ and Chrome. From this directory run npm ci, npm run dev, npm run build, npm test. npm run preview serves dist. Set URL for remote browser tests.

## Architecture

The existing Vite shell, HTML controls, local fonts, Web Audio effects, eased native scroll, chapter selection, reduced motion, fullscreen, replay and capture controls remain. src/main.js maps progress to stage text and studio/rig.js. studio/optic.glsl shades the lens using local surface coordinates, a moving iris and simulated coatings. The previous world.js and journeys files belong to the earlier campaign and are no longer imported.

One lightweight scene uses a shared compressed Blender model, Meshopt decoding, merged materials per moving part and a studio environment. The camera stays at a fixed local origin relative to the composition. Object groups move and rotate in camera space. The renderer sleeps between updates. Phone layouts move the optical axis above the headline. Pixel ratio and draw count adjust with observed cadence. Static chapter stills are available without WebGL.

## Chapters and transition decisions

1. CE surface samples form the metal emblem during initial loading. Scroll moves the mark aside and advances the optical group.
2. Forma 35. Advance through the coated front element toward a moving aperture. Relative camera movement is simulated by translating the optical assembly.
3. Reverse out into an exploded view, join the barrel components, chassis and dials, then rotate toward the campaign view.
4. Pull back to display and phone. The screens use the actual Cycles product shot with layouts from studio/screens.js. Advance toward the phone.
5. The closed mesh bends from a knot into a heart using a Blender shape key. Its topology stays constant.
6. The heart rotates away, the mark reforms and the project dialog opens a public GitHub issue draft. It never submits automatically. A private contact endpoint would be preferable if one becomes available.

The stops array provides stable inspection poses. The full recording runs through 6.55 timeline units including the return. Run npm run export -- 15 24 720 1280 with FFmpeg available to create a silent portrait MP4 in .qa. Swap dimensions for landscape. The duration and FPS arguments are independent.

## Editable production materials

- studio/Forma.blend and studio/model.py contain the editable model and generation script. The script overwrites the blend. Save manual work separately. In Blender unhide the non-camera groups for preview. The shape key runs over frames 1–61.
- Run Blender 4.5 from this directory with -b -P studio/model.py after creating .qa/proofs. It writes the uncompressed GLB and a transparent 1000 × 800 Cycles proof with four area lights, eight samples and denoising. Convert .qa/proofs/product.png to public/studio/camera.webp at quality 94 with ImageMagick. Run node studio/screens.js then convert the display and phone PNGs to WebP at quality 94.
- Copy the uncompressed GLB to .qa/original.glb then run npx gltfpack -i .qa/original.glb -o public/studio/forma.glb -kn -km -ke -noq -c. Keep names and morph data intact. Display UVs are rebuilt at runtime.
- studio/STORYBOARD.md, contact.jpg, storyboard.jpg and animatic.mp4 document the pre-integration review. Run node studio/proof.js to refresh 121 standalone samples. FFmpeg at 10 fps converts .qa/proofs/f%03d.jpg to a proof movie. The contact sheet uses frames 9, 25, 54, 67, 96 and 117. Those frames also provide the six fallback WebPs. Keep proof files out of dist.
- public/studio contains all active production art. See ASSET_LICENSES.md.

## Findings and remaining work

Chrome production preview with WebGL at 1440 × 900 and emulated touch 390 × 844. Over 65 opening capture intervals the means were 16.63 and 16.43 ms, p95 17.5 and 17.0 ms. Local load events were 1620 and 508 ms. JS heaps were approximately 14.4 and 20.4 MB. These exclude GPU allocations. Device cooling, refresh rate, throttling and network conditions will affect results. Physical iOS and Android tests remain pending.

The iris uses analytic reflections and shading. The screen artwork is static and the heart uses vertex interpolation. Some angles briefly show intersecting surfaces during the morph and close barrel passes. Prioritize physical phone profiling, deeper optical refraction, camera-to-screen matching, then a dedicated private inquiry service. The bundled renderer triggers the Vite chunk-size advisory. All six chapters share the renderer and the 1.16 MB GLB, so the model downloads on entry.

Final validation with node scripts/scrub.js traversed the full timeline forward and backward over 260 requestAnimationFrame intervals. Local Chrome at 390 × 844 averaged 16.72 ms with p95 17 ms. At 1440 × 900 the mean was 17.79 ms with p95 22 ms. The script also verifies the project dialog destination and fails on browser errors. The initial assembly runs on entry. Capture includes the macro entry and particles on the return path.
