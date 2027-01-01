# PULP. — The collection

A silent, fictional juice showcase. Work is isolated to the existing project on the local improvement branch. Production stays on main. The current Render root, build command, dist directory and portfolio URLs are unchanged.

## Run and review

Use Node 24. Run `npm ci && npm run build`, then `npm run preview`. For development use `npm run dev`. This is a static Vite site with no remote APIs. Files in production/ are offline working files and reports and do not ship to visitors.

- Use native scrolling or jump to #story, #flavours, #lab, #studio, #packs, #vend or #end. Swipe a bottle or use the horizontal arrow keys. Click the bottle for the viewer, or a fruit for its tasting notes and favourites.
- Compare two flavour profiles and transfer the pair to Juice Lab. In three-fruit mode each slider reserves at least 10% for the other two ingredients. The exact mix is shown above the sliders. Hold the pour button or Space. Release to pause, press again to resume. Blend offers an immediate tasting portion in an empty glass. Changing a recipe preserves the millilitres up to the chosen capacity.
- Use Fine-tune to choose serving size, glass or bottle, sweetness, texture, ice and a name. Save and reopen blends under My blends. Saving after reopening replaces the selected entry. Old [fruit, fruit, ratio] entries are read from pulp.blends, normalized in memory, and saved as version 2 on the next edit. Data is local to the browser. If storage is blocked only the current session is available.
- In Bottle Studio choose a juice, drag or use Rotate, adjust the label and download a PNG. Vend is a simulated dispenser. Select a slot, dispense, collect, then customize or dispense again. Reset cancels a pending animation. Use Ingredients to open the fruit index. The heart on each product and the fruit index share the same local favourites.
- The catalogue has five product drawers with size selection, tasting notes, 360° viewer and a handoff to Bottle Studio. Quick add uses 330 ml. The demo bag groups singles by size and flavour. Build a case of four, six or twelve 330 ml bottles, edit the assortment in the bag or change the number of cases. Prices are fictional USD amounts computed in cents. The badge counts line quantities, the summary counts individual bottles. Data stays in this browser under pulp.demo.v1.
- No purchase, account, microphone, analytics, audio or server persistence. Tasting scores are illustrative.

## Architecture

main.js coordinates scroll and selected flavour. src/theme.js mixes palettes in OKLab. src/film.js scrubs the new offline fruit and filling sequence with a directional bitmap cache. src/liquid.js paints gravity-aligned vessel interiors with animated ribbons, pulp and light. src/lab.js owns recipes, storage, volume, the card exporter and mixing controls. src/studio.js loads the Three.js viewer on demand. viewer.js parses compressed geometry, paints a UV atlas, resizes on demand and disposes GPU resources. src/vend.js handles the five-state cabinet. src/taste.js manages recommendations, ingredients and favourites. src/shop.js owns pricing, product details, pack assembly and cart persistence.

## Rebuild the citrus film

The shipped WebP frames already work with a normal build. To regenerate from scratch, use a fresh project checkout with Blender, a C++17 compiler, Python, NumPy, SciPy and Pillow. Existing fruit PNGs and full-sized liquid WebPs are reused to resume interrupted renders. To change the bake, move previous .qa/bake and public/press outputs aside first.

```sh
mkdir -p .qa/bake public/press
blender -b -t 2 -P production/cinema/orange.py
g++ -O3 -std=c++17 production/cinema/fluid.cpp -o .qa/fluid
.qa/fluid > .qa/sph.log
python production/cinema/surface.py
python production/cinema/finish.py
```

The Blender project with the animated camera and textured fruit is production/cinema/citrus.blend. The fluid solver runs separately. See production/reports/store/README.md for method, trade-offs, tests, screenshots and recordings.

## Supporting art pipeline

All commands run from this project directory. Blender 4.3, Python, Pillow, FontTools, Chromium, FFmpeg and ImageMagick are production tools. They are unnecessary for the static build.

1. Run `blender -b -t 2 -P studio.py` to create production/blender/press.blend, the cabinet preview and the GLB. Its gzip stream is public/assets/models/press.bin. Run `bash production/blender/render.sh` to render the full cabinet unless a finished PNG exists.
2. Run `blender -b -t 2 -P production/blender/bake.py` for the deterministic collision point cache and jets.blend. The custom ballistic model is independent of Mantaflow. Run `blender -b -P production/blender/splash.py` then `bash production/blender/spray.sh` for the two responsive splash posters.
3. Run `python production/blender/labels.py` then `blender -b production/blender/press.blend -P production/blender/range.py`. This packs five 2048-pixel label textures into the lineup. Run `blender -b production/blender/range.blend -P production/blender/finish.py` to render a missing lineup PNG. The studio uses a dynamic canvas version of this design. The original generated fruit and bottle photography and archived Blender files remain available.
4. The standalone silent promo uses Remotion. Run `npx remotion render motion.jsx Five production/renders/desktop/five.webm --browser-executable=/usr/bin/chromium --concurrency=1 --codec=vp8 --muted`. Remotion is outside the browser bundle.
5. Original collection.py and the old pulp.blend and collection.blend remain for the earlier social asset. production/blender/legacy.py archives the original source. The old flow sequence is no longer requested by the app.

## Browser checks

Use Python Playwright with /usr/bin/chromium. Start `python -m http.server 4288 --directory dist --bind 127.0.0.1`. In another terminal set `export URL=http://127.0.0.1:4288` and run `python qa.py` and `python interactions.py`. WIDTH limits qa.py to one viewport. The current review scripts in production/reports/ are store-review.py, framing.py, scenarios.py, customer.py, recovery.py, playback.py, freshness.py and measure.py after. Run each separately with the local server on port 4288. The older bench.py, review.py and keyframes.py document the previous layout. Preserve baseline files when rerunning tests.

## Responsive media

Run `sh production/cinema/responsive.sh` with FFmpeg and libwebp to regenerate smaller portrait bottles, scene fruits and 96 px thumbnails from the originals. The preload and first bottle must use the same candidate widths and sizes. Verify with `python production/reports/seek.py` against the built site on port 4288. This check also delays the fruit frames when reversing the film.
