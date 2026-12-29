import { chromium } from "playwright-core";
import { preview } from "vite";
const server = await preview({ preview: { host: "127.0.0.1", port: 4196 } });
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({ viewport: { width: 360, height: 640 } });
  p.on("pageerror", console.error);
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(-800));
  });
  await p.goto(process.env.URL || "http://127.0.0.1:4196");
  await p.waitForFunction(() => window.frame !== undefined);
  await p.waitForTimeout(1100);
  await p.evaluate(() => (document.body.className = "capture clean"));
  for (let n = 0; n < 6; n++) {
    const times = await p.evaluate(async (n) => {
      let a = [],
        start = performance.now();
      for (let i = 0; i <= 60; i++) {
        window.frame(
          (n === 5 ? 6 : n + 0.72) + (i / 60) * (n === 5 ? 0.55 : 0.54),
        );
        await new Promise(requestAnimationFrame);
        let now = performance.now();
        a.push(now - start);
        start = now;
      }
      return [a.reduce((s, v) => s + v) / 61, a.sort((a, b) => a - b)[57]];
    }, n);
    console.log(n, times);
    for (let i = 0; i < 7; i++) {
      await p.evaluate(
        (v) => window.frame(v),
        (n === 5 ? 6 : n + 0.72) +
          [0, 0.21, 0.36, 0.51, 0.59, 0.76, 0.94][i] * (n === 5 ? 0.55 : 0.54),
      );
      await p.screenshot({ path: ".qa/j" + n + i + ".jpg" });
    }
  }
} finally {
  await b.close();
  server.httpServer.close();
}
