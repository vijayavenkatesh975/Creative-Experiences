import { test as base, expect } from "@playwright/test";
import fs from "node:fs";
export { expect };
export const test = base.extend<{ audit: void }>({
  audit: [
    async ({ page }, use, info) => {
      const log = [],
        errors = [];
      page.on("console", (m) => {
        log.push([m.type(), m.text()]);
        if (m.type() === "error") errors.push(m.text());
      });
      page.on("pageerror", (e) => {
        errors.push(e.message);
        log.push(e.stack);
      });
      page.on("requestfailed", (r) => log.push([r.url(), r.failure()]));
      page.on("response", (r) =>
        log.push([r.url(), r.status(), r.headers()["content-type"]]),
      );
      await page.addInitScript(() =>
        addEventListener("unhandledrejection", (e) =>
          console.error(String(e.reason)),
        ),
      );
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("Network.enable");
      await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
      await use();
      fs.writeFileSync(
        info.outputPath("console.json"),
        JSON.stringify(log, null, 2),
      );
      if (/cold|journey/.test(info.title)) expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});
export async function ready(page) {
  await expect(page.locator("body")).toHaveAttribute("data-state", "ready");
  await expect(page.locator("#load")).toBeHidden();
  await expect(page.locator("main")).not.toHaveClass(/flat/);
  const result = await page.evaluate(() => {
    const gl = document.querySelector("canvas").getContext("webgl2");
    const data = new Uint8Array(128 * 128 * 4);
    window.frame(0.39);
    gl.readPixels(0, 0, 128, 128, gl.RGBA, gl.UNSIGNED_BYTE, data);
    const w = gl.drawingBufferWidth,
      h = gl.drawingBufferHeight;
    const pixels = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    return {
      gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
      visible: pixels.some((v, i) => i % 4 === 3 && v > 128),
      ...Object.fromEntries(
        [
          ...performance.getEntriesByType("paint"),
          ...performance.getEntriesByType("mark"),
        ].map((e) => [e.name, Math.round(e.startTime)]),
      ),
    };
  });
  expect(result.visible).toBeTruthy();
  fs.writeFileSync(
    test.info().outputPath("metrics.json"),
    JSON.stringify(result),
  );
}
export async function visit(page) {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await ready(page);
}
