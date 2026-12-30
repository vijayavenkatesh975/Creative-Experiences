import { createServer } from "vite";
import { chromium } from "playwright-core";
const server = await createServer({
  server: { host: "127.0.0.1", port: 4244 },
});
await server.listen();
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  page.on("pageerror", console.error);
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(-450));
  });
  await page.goto("http://127.0.0.1:4244/studio/preview.html");
  await page.waitForFunction(() => !!window.shot, null, { timeout: 10000 });
  for (let i = 0; i <= 120; i++) {
    await page.evaluate((p) => window.shot(p), i * 0.05);
    await page.screenshot({
      path: ".qa/proofs/f" + String(i).padStart(3, "0") + ".jpg",
      quality: 92,
    });
  }
} finally {
  await browser.close();
  await server.close();
}
