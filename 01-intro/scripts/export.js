import { chromium } from "playwright-core";
import { preview } from "vite";
import { spawn } from "node:child_process";
import { once } from "node:events";
const [seconds = 30, fps = 60, width = 1080, height = 1920] = process.argv
  .slice(2)
  .map(Number);
const server = await preview({
  preview: { host: "127.0.0.1", port: 4192, strictPort: true },
});
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto("http://127.0.0.1:4192");
  await page.waitForFunction(() => !!window.frame);
  await page.evaluate(() => {
    document.body.className = "capture clean";
    document.getAnimations().forEach((a) => a.finish());
  });
  const ff = spawn(
    "ffmpeg",
    [
      "-loglevel",
      "error",
      "-n",
      "-f",
      "image2pipe",
      "-framerate",
      String(fps),
      "-i",
      "-",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-crf",
      "16",
      "-movflags",
      "+faststart",
      "beyond-" + Date.now() + ".mp4",
    ],
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  const done = once(ff, "close");
  try {
    for (let i = 0; i < seconds * fps; i++) {
      await page.evaluate(
        (p) => window.frame(p),
        (6 * i) / (seconds * fps - 1),
      );
      if (!ff.stdin.write(await page.screenshot({ type: "jpeg", quality: 97 })))
        await once(ff.stdin, "drain");
    }
  } finally {
    ff.stdin.end();
  }
  if ((await done)[0]) throw Error("FFmpeg failed");
} finally {
  await browser.close();
  server.httpServer.close();
}
