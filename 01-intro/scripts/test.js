import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
mkdirSync(".qa", { recursive: true });
import { preview } from "vite";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4189, strictPort: true },
});
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const mobile of [false, true]) {
    const page = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1440, height: 900 },
      hasTouch: mobile,
      isMobile: mobile,
    });
    page.on("pageerror", (e) => console.log("ERROR", e.message));
    page.on("console", (m) => {
      if (["warning", "error"].includes(m.type()))
        console.log(m.text().slice(0, 150));
    });
    await page.goto(process.env.URL || "http://127.0.0.1:4189");
    await page.waitForFunction(() => window.frame !== undefined);
    await page.waitForTimeout(1100);
    console.log(
      mobile,
      await page.evaluate(() => [
        !!document.querySelector("canvas").getContext("webgl2"),
        performance.getEntriesByType("navigation")[0].loadEventEnd,
        performance.memory.usedJSHeapSize,
      ]),
    );
    for (let p of [0, 1.23, 2.69, 3.36, 4.81, 6]) {
      await page.evaluate((p) => window.frame(p), p);
      if (process.env.WHEEL && !mobile && p === 3.66) {
        await page.locator("canvas").screenshot({
          path: ".qa/wheel.png",
          omitBackground: true,
          style:
            "body,main{background:transparent!important}header,footer,#copy{visibility:hidden}",
        });
      }
      await page.screenshot({
        path: ".qa/" + (mobile ? "m" : "d") + Math.floor(p) + ".jpg",
        quality: 90,
      });
    }
    if (await page.locator(".flat").count()) throw Error("Unexpected fallback");
    await page.click("#project");
    await page.waitForSelector("dialog[open]");
    await page.click("#closeBrief");
    await page.click("#replay");
    await page.click("#record");
    await page.selectOption("#duration", "15");
    for (const ratio of ["1:1", "4:5", "16:9", "9:16"]) {
      await page.selectOption("#ratio", ratio);
      await page.waitForTimeout(80);
    }
    await page.click("#play");
    console.log(
      "ms",
      await page.evaluate(async () => {
        let times = [],
          last = performance.now();
        for (let i = 0; i < 65; i++) {
          await new Promise(requestAnimationFrame);
          let now = performance.now();
          times.push(now - last);
          last = now;
        }
        return [
          times.reduce((a, b) => a + b) / 65,
          times.sort((a, b) => a - b)[61],
        ];
      }),
    );
    for (const ratio of ["1:1", "4:5", "16:9", "9:16"]) {
      await page.selectOption("#ratio", ratio);
      await page.waitForTimeout(80);
    }
    await page.click("#play");
    await page.click("#reset");
    await page.click("#hide");
    await page.keyboard.press("Escape");
    await page.click("#exit");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 844, height: 390 });
    if (mobile) {
      const client = await page.context().newCDPSession(page);
      for (const y of [340, 230, 120, 20, 0])
        await client.send("Input.dispatchTouchEvent", {
          type: y === 340 ? "touchStart" : y ? "touchMove" : "touchEnd",
          touchPoints: y ? [{ x: 180, y }] : [],
        });
    } else await page.mouse.wheel(0, 2400);
    await page.waitForTimeout(mobile ? 2200 : 450);
    console.log("scroll", await page.evaluate(() => scrollY));
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(250);
    if (await page.evaluate(() => scrollY > 1)) throw Error("Reverse failed");
    await page.close();
  }
  const fallback = await browser.newPage();
  await fallback.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === "webgl2" ? null : orig.call(this, kind, ...args);
    };
  });
  await fallback.route("**/chrome.webp", (r) => r.abort());
  await fallback.goto(process.env.URL || "http://127.0.0.1:4189");
  await fallback.waitForSelector(".flat");
  await fallback.click("nav button:nth-child(4)");
  await fallback.waitForTimeout(900);
  console.log(
    "fallback",
    await fallback.locator("h1").getAttribute("aria-label"),
  );
} finally {
  await browser.close();
  server.httpServer.close();
}
