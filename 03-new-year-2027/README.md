# 2027 — A New Chapter

An eight-scene New Year experience for Unstatic. Use Node 24 and run `npm ci && npm run dev`. Build with `npm run build` and serve with `npm run preview`. Render settings are in render.yaml. If the public hostname changes, update og:image in index.html before deploying.

## Privacy and timing

The target is 18:30 UTC on 31 December 2026. The countdown uses the browser clock. New visits after midnight IST open the finale. Use Restart to see the full story. Swipe vertically, use the wheel or arrow keys, or open the chapters menu.

Photos use local blob URLs. Letters and wishes live in tab memory until restart or reload. Download a letter before closing. Only greeting recipient and text go into the share fragment. Anyone with that link can read them. WhatsApp receives the chosen text and URL when opened. The site has no backend, delayed delivery, analytics or remote fonts.

## Production assets

Run `blender -b -P studio.py` from this directory to regenerate the four GLBs with Blender 4.3 and DejaVu Serif installed. Clock and sunrise are generated still artwork. Default photographs are from Unsplash, with source IDs in data.ts (images.unsplash.com/photo-ID). Fonts are self-hosted via Fontsource. Sound effects are synthesized on demand.

## QA

With the production preview running, run `npm test` with Python Playwright and Chromium at /usr/bin/chromium. Set URL to test a deployed root URL. The test uses simulated times and viewport sizes. The FPS sample measures opening requestAnimationFrame cadence only.
