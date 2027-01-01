# PULP. 2.0

A silent, fictional juice showcase. Work is isolated to the existing project on the local improvement branch. Production stays on main. The current Render root, build command, dist directory and portfolio URLs are unchanged.

## Run and review

Use Node 24. Run `npm ci && npm run build`, then `npm run preview`. For development use `npm run dev`. This is a static Vite site with no remote APIs. Files in production/ are offline working files and reports and do not ship to visitors.

- Use native scrolling or jump to #story, #flavours, #lab, #studio, #vend or #end. Swipe a bottle or use the horizontal arrow keys. Click the bottle for the viewer, or a fruit for its tasting notes and favourites.
- Compare two flavour profiles and transfer the pair to Juice Lab. In three-fruit mode each slider reserves at least 10% for the other two ingredients. The exact mix is shown above the sliders. Hold the pour button or Space. Release to pause, press again to resume. Blend offers an immediate tasting portion in an empty glass. Changing a recipe preserves the millilitres up to the chosen capacity.
- Use Fine-tune to choose serving size, glass or bottle, sweetness, texture, ice and a name. Save and reopen blends under My blends. Saving after reopening replaces the selected entry. Old [fruit, fruit, ratio] entries are read from pulp.blends, normalized in memory, and saved as version 2 on the next edit. Data is local to the browser. If storage is blocked only the current session is available.
- In Bottle Studio choose a juice, drag or use Rotate, adjust the label and download a PNG. Vend is a simulated dispenser. Select a slot, dispense, collect, then customize or dispense again. Reset cancels a pending animation. The final collection includes a fruit index and a six-pack builder.
- No purchase, account, microphone, analytics, audio or server persistence. Tasting scores are illustrative.

## Architecture

main.js coordinates scroll and selected flavour. src/theme.js mixes palettes in OKLab. src/film.js scrubs the offline jet data and composes the chamber and bottle. src/liquid.js paints gravity-aligned vessel interiors with animated ribbons, pulp and light. src/lab.js owns recipes, storage, volume, the card exporter and mixing controls. src/studio.js loads the Three.js viewer on demand. viewer.js parses compressed geometry, paints a UV atlas, resizes on demand and disposes GPU resources. src/vend.js handles the five-state cabinet. src/taste.js manages recommendations, ingredients and six-packs.

## Art pipeline

All commands run from this project directory. Blender 4.3, Python, Pillow, FontTools, Chromium, FFmpeg and ImageMagick are production tools. They are unnecessary for the static build.

1. Run `blender -b -t 2 -P studio.py` to create production/blender/press.blend, the cabinet preview and the GLB. Its gzip stream is public/assets/models/press.bin. Run `bash production/blender/render.sh` to render the full cabinet unless a finished PNG exists.
2. Run `blender -b -t 2 -P production/blender/bake.py` for the deterministic collision point cache and jets.blend. The custom ballistic model is independent of Mantaflow. Run `blender -b -P production/blender/splash.py` then `bash production/blender/spray.sh` for the two responsive splash posters.
3. Run `python production/blender/labels.py` then `blender -b production/blender/press.blend -P production/blender/range.py`. This packs five 2048-pixel label textures into the lineup. Run `blender -b production/blender/range.blend -P production/blender/finish.py` to render a missing lineup PNG. The studio uses a dynamic canvas version of this design. The original generated fruit and bottle photography and archived Blender files remain available.
4. The standalone silent promo uses Remotion. Run `npx remotion render motion.jsx Five production/renders/desktop/five.webm --browser-executable=/usr/bin/chromium --concurrency=1 --codec=vp8 --muted`. Remotion is outside the browser bundle.
5. Original collection.py and the old pulp.blend and collection.blend remain for the earlier social asset. production/blender/legacy.py archives the original source. The old flow sequence is no longer requested by the app.

## Browser checks

Use Python Playwright with /usr/bin/chromium. Start `python -m http.server 4288 --directory dist --bind 127.0.0.1`. In another terminal set `export URL=http://127.0.0.1:4288` and run `python qa.py` and `python interactions.py`. WIDTH limits qa.py to one viewport. Test scripts under production/reports/ include bench.py (pass an output prefix), review.py, scenarios.py, recovery.py and keyframes.py. Run these sequentially, without rebuilding dist while a page is open. Do not overwrite the original baseline files if repeating measurements.
