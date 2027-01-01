# PULP. collection review

This review covers the local improvement/pulp-2 branch under 03-new-year-2027. The GitHub main and Render production service are unchanged. The existing static service uses npm ci && npm run build and dist. The earlier production/reports files at the parent level document previous iterations. Compare against the immediate pre-redesign checkpoint 98e41fa with the predesign screenshots and timing log in that directory.

## What changed

- The first viewport presents a single flavour, a five-fruit selector, two direct shopping routes, a rotatable product and an ingredient seal. Portrait composition switches to a centred, single-line headline. Short landscape gets a shallow side-by-side layout.
- The film is optional. Scroll, play, pause, resume or jump to the collection. Keyboard and gesture input interrupt playback. The animated camera and liquid frames also drive the Juice Lab freshness control.
- The collection presents five tasting profiles, quick add, three sizes and individual product drawers. The drawer links to a UV-mapped interactive bottle, favourite status and Bottle Studio. The shader adjusts rim light with view direction. The comparison can send both fruits into Juice Lab or either one to Bottle Studio.
- The earlier studio, lab, two-question finder, fruit index and dispenser remain in the experience. The cart supports changing quantities, removing entries, editing packs and restoring prior contents. Browser-local recipe and favourite keys are preserved. Demo pricing is in cents. There is no checkout, payment, audio, account or network order submission.
- The hero and lab use a shared palette engine. The film and shop use contrasting green and cream backdrops. The player has a bounded directional cache of 9 small or 15 standard images and at most three simultaneous requests. It releases the cache offscreen. A single page scheduler responds to input and playback. The lab and 3D objects update on demand. The earlier hero particle loop has been removed.

## Production and limits

The Citrus Rush film is a hybrid. A Blender Cycles scene splits two mesh halves and moves into textured pulp. 32 fruit frames use a 540-pixel-wide, four-sample render. The pour uses 154 frames from a custom two-dimensional offline SPH solver with viscosity, wall constraints, two seeded inlets and dye transport. It runs 2,310 substeps with up to 6,520 particles. The compositor projects the surface, shades its normals and combines it with the original product photograph. The camera handoff, moving seal, bubbles and developing condensation are composited. The inlets and the fruit are separate shots. The stream can widen as it converges. This does not simulate a full three-dimensional squeeze, threaded seal or condensation physics. The recipe preview uses a lighter Canvas 2D approximation. The vending cabinet uses a Blender render with an animated foreground. The production GLB, original renders, fruit photographs and silent Remotion promo remain available.

## Review guide

- comparison-desktop.jpg and comparison-mobile.jpg show the previous and current home pages in order. home, portrait, detail, case, cart, pour, fresh, custom and collected images show the revised journey.
- press videos capture Chromium play and pause. interaction videos capture Juice Lab, Studio and dispensing. The interaction recordings predate final contrast, short-screen framing and freshness adjustments. The press clips were refreshed during the subsequent performance pass. The newer pour and home stills show those changes.
- store-review-final.txt logs eight widths and orientations across eight sections. framing.txt checks title width and control bounds after viewport changes. customer-final.txt covers the product and cart journey. scenarios.txt covers migration, ratio constraints, pouring, studio PNG export, dispensing and favourites. The earlier log phrase “pack, favourites” refers to the favourites check. Pack assertions are in customer.py.
- playback.txt checks direction changes and verifies that the visible canvas has pixels. The source storyboard and browser stills are the visual checks. recovery-final.txt covers context loss, missing and delayed model requests, repeated viewer closes, and refresh during dispensing. The heap figures use forced garbage collection and exclude GPU memory.
- All browser evidence is from Linux Chromium in a two-core cloud environment. Touch tests and viewport changes use emulation. The interaction suites include software WebGL and reduced motion. No sustained frame rate, physical-device performance, full assistive-technology audit or cross-browser compatibility is inferred.

## Browser measurements

One cold page per viewport on Chromium with normal motion, the default graphics configuration and CDP network emulation of 40 ms latency, 1,500,000 bytes/s down and 500,000 bytes/s up. The local server serves dist. The before column comes from ../predesign.txt. The first storefront run is performance.txt. See the follow-up below for the optimized build. Resource totals use Resource Timing and exclude the HTML document. Event duration is the longest observed browser event in the script, not a field INP score.

| Metric | 390 × 844 before | After | 1366 × 768 before | After |
|---|---:|---:|---:|---:|
| LCP in ms | 2008 | 1996 | 1844 | 1900 |
| CLS | 0.0934 | 0 | 0.0245 | 0.0396 |
| Initial resource bytes | 596779 | 781346 | 636597 | 821164 |
| Median frame interval in ms | 42.3 | 40.0 | 59.7 | 57.8 |
| 95th percentile in ms | 107.3 | 143.8 | 171.4 | 165.1 |
| Maximum event in ms | 1064 | 416 | 344 | 512 |

The same 50-step scripted forward and reverse scroll covers four viewport heights. Scene timing and content differ across builds. Small changes in the medians are within likely run variability. Initial bytes rose on both screens. LCP and CLS stayed within the requested budgets. Tail latency got worse on mobile and the desktop maximum event increased. The 16.7 ms frame budget and 200 ms interaction target remain unproven. There is no hardware GPU or real handset benchmark here.

The ten-close WebGL test rose from 4,191,528 to 4,449,120 JS heap bytes with most growth early. This short sample cannot establish long-term memory stability. The clean build passed with a size warning for the dynamically imported Three.js viewer at 629 kB uncompressed, 157 kB gzip. The 186 large and 186 small frames total 9.57 and 3.86 MB respectively. A complete film viewing can transfer substantially more than the initial home page. See sizes.json and recordings.txt.

## Functional outcome

Playwright passed product and cart checks at 390, 768 and 1366 CSS pixels, including a saved heart in the drawer, return from 360°, all catalogues, price arithmetic, reload, pack editing, removal and quiz. The same widths passed the studio, vending, recipe migration, interrupted pouring, recovery of volume and favourites scenarios. freshness.txt adds the no-WebGL preview, recipe card download, sweetness, ice, texture, random selection and three distinct slider frames. interactions.txt records comparison transfer, volume conservation, saved recipe restore and deletion, keyboard or touch switching and viewer controls. Layout capture covered 320×568, 360×800, 390×844, 430×932, 768×1024, 844×390, 1366×768 and 1920×1080. Framing checks also included 568×320. Playback tests exercised seek, reverse and pause at phone, tablet and desktop widths. The matrix combines different runs, with targeted reruns as fixes landed. It is not an exhaustive device-by-device validation of every combination.

The clean production build also passed WIDTH=360 python qa.py with normal motion and WebGL disabled. See smoke.txt.

## Responsive media follow-up

The first storefront commit is 302b6db. This follow-up adds responsive bottle selection, small controls and garnish assets, and defers loading the garnish. The intermediate run in tuned.txt exposed duplicate bottle downloads. The final preload uses the same responsive candidates as the visible bottle. The film cancels obsolete network requests, delays lookahead after large seeks and keeps the previous drawing while waiting for the fruit frame during a reverse cut. Cache limits and full-resolution sources are unchanged.

The three-width playback rerun is in replay.txt. The additional seek.txt run on the final build checked the single initial bottle request, a 700 ms artificial delay on fruit frames and a sequence of rapid scroll changes. Browser screenshots prefixed optimized and repeat correspond to the two final timing runs. The same measure.py script and throttling settings were used across cloud sessions. Resource sizes are more directly comparable than timing in this environment.

| Viewport | Resource bytes before → after | LCP ms, two runs | Median interval ms | P95 interval ms |
|---|---:|---:|---:|---:|
| 390 × 844 | 781346 → 336992 | 3256 / 2196 | 44.7 / 41.0 | 142.4 / 151.4 |
| 1366 × 768 | 821164 → 464780 | 2208 / 1676 | 64.2 / 71.2 | 218.7 / 294.8 |

Initial transfer fell by 57% and 43% respectively. One mobile LCP missed 2.5 s. Desktop scroll intervals were higher than in the prior session. These runs do not establish a frame-rate improvement.
