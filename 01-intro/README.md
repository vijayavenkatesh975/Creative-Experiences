# Beyond the Scroll

Native scrolling drives a six-chapter commercial. Use Node 22.12+ and run `npm ci`, then `npm run dev`. Build with `npm run build` and inspect with `npm run preview`. On Render use a Static Site on main rooted at 01-intro with `npm ci && npm run build` and publish dist.

## Playback and export

Use the video camera icon to choose 9:16, 16:9, 1:1 or 4:5, a chapter or the entire piece, and 15, 30, 45 or 60 seconds. Play, pause, restart or enter fullscreen. Hide UI also hides the cursor. Click the frame or press Escape to restore controls. Sound defaults off. Enable before entering capture mode.

With Chrome and FFmpeg on PATH or Chrome in its standard installation, build first, then run `npm run export -- 15 60 1080 1920`. The arguments are seconds, fps, width and height. Use even dimensions. A timestamped silent H.264 MP4 is rendered offline from deterministic frame positions. Duration depends on the host. No microphone or audio track is captured.

## Studio edition

The six chapters follow a CE particle mark, optical glass, an exploded Forma 35 camera, responsive digital campaign, chrome heart and project invitation. The final button opens a dialog and links to a public GitHub draft. It does not submit the form.

See [Antigravity handover](ANTIGRAVITY_HANDOVER.md) for architecture, performance, regeneration and limitations, [asset register](ASSET_LICENSES.md) for provenance, and [storyboard](studio/storyboard.jpg) for the design review. Recordings and local browser checks go to .qa.
