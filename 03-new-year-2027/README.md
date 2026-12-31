# PULP.

A silent, fictional juice showcase. Run Node 24 with `npm ci` and `npm run dev`. For a production check use `npm run build`, then `npm run preview`. Run `npm test` in another terminal with Python Playwright and Chromium installed at /usr/bin/chromium. Set URL to test another deployment. Test screenshots go to /tmp.

The existing Render static site builds main with the settings in render.yaml. Keep its service name and directory path unchanged. Vite publishes dist. There are no server functions, secrets or runtime external APIs.

## Art and motion

- main.js maps a sticky stage to native scroll distance in viewport units. The fruit cut, spiral, bottle assembly, five flavours and close-up share a continuous colour field. The lab and collection follow in normal flow.
- The bottle and fruit WebPs are generated photographic artwork. The display type uses Anton and the controls use DM Sans, both served locally.
- studio.py builds pulp.blend with the bottle, cap, liquid, condensed water and a procedural helical splash. Bottle parts are hidden for the isolated Cycles splash render. Run `blender -b -P studio.py` with Blender 4.3 and convert /tmp/swirl.png to public/swirl.webp. viewer.js loads the exported GLB on demand and projects the selected artwork onto the bottle. The reverse side uses solid juice colour.
- Render motion.jsx with `npx remotion render motion.jsx Swirl /tmp/frames --sequence --image-format=png --browser-executable=/usr/bin/chromium --concurrency=1`. Convert element-00.png through element-31.png individually to public/flow/0.webp through 31.webp at quality 79. The browser requests frames by scroll position.
- Without WebGL2 the viewer offers an image tilt. Reduced motion disables smooth scrolling, idle fruit motion and frame playback. The stage still responds to deliberate scrolling.
- collection.blend contains the five-bottle studio still. Rebuild with `blender -b pulp.blend -P collection.py` and encode /tmp/social.png as public/social.jpg.

## Flavour tools

Swipe the bottle or use the left and right arrow keys to switch flavours. Open the bottle to drag and zoom. Compare shows fictional tasting notes and transfers a pair to Juice Lab. Mix ratios run from 10% to 90%. The pour level stays in place as the blend changes. Saved blends live in this browser's local storage, with session-only storage when persistence is blocked.

Run `URL=http://localhost:4173 python interactions.py` with the preview running for the comparison, mixer, persistence and zoom tests.
