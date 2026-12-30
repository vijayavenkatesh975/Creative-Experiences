import { preview } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync(".qa", { recursive: true });
const server = await preview({ preview: { host: "127.0.0.1", port: 4250 } });
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 900 },
      hasTouch: width === 390,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await page.goto(process.env.URL || "http://127.0.0.1:4250");
    await page.waitForFunction(() => !!window.frame);
    await page.waitForTimeout(1200);
    assert.equal(await page.locator(".flat").count(), 0);
    await page.evaluate(() => (document.body.className = "capture clean"));
    for (const p of [0, 0.12, 0.28, 0.44, 1.83, 2.34, 3.43, 4.54, 5.43, 6.55]) {
      await page.evaluate((t) => window.frame(t), p);
      await page.screenshot({ path: ".qa/scrub-" + width + "-" + p + ".jpg" });
    }
    await page.evaluate(() => (document.body.className = ""));
    const result = await page.evaluate(async () => {
      let times = [],
        last = performance.now();
      for (let i = 0; i < 260; i++) {
        scrollTo(
          0,
          (document.documentElement.scrollHeight - innerHeight) *
            (i < 180 ? i / 180 : (259 - i) / 79),
        );
        await new Promise(requestAnimationFrame);
        const now = performance.now();
        times.push(now - last);
        last = now;
      }
      return [
        times.reduce((a, b) => a + b) / times.length,
        times.sort((a, b) => a - b)[246],
      ];
    });
    await page.waitForTimeout(950);
    assert.equal(
      await page.locator("h1").getAttribute("aria-label"),
      "Beyond the scroll",
    );
    await page.click("nav button:last-child");
    await page.waitForSelector("#replay");
    assert.equal(await page.locator("#end button").count(), 1);
    assert.equal(await page.locator("a[href*=github],dialog").count(), 0);
    assert.deepEqual(errors, []);
    console.log(width, result);
    await page.close();
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
