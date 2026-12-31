import { test, expect, visit } from "./fixture";
import fs from "node:fs";

test("journey", async ({ page }, info) => {
  await visit(page);
  const tab = await page.context().newPage();
  await tab.bringToFront();
  await page.bringToFront();
  await tab.close();
  const original = page.viewportSize();
  await page.setViewportSize({
    width: original.height,
    height: original.width,
  });
  await page.waitForTimeout(300);
  await page.setViewportSize(original);
  await page.evaluate(() => {
    window.times = [];
    const f = (t) => {
      window.times.push(t);
      if (window.times.length < 500) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
  for (const p of [0, 1.23, 2.69, 3.36, 4.81, 6, 4.81, 3.36, 2.69, 1.23, 0]) {
    await page.evaluate((p) => {
      const track = document.getElementById("journey-track");
      const range = (track ? track.offsetHeight : document.documentElement.scrollHeight) - innerHeight;
      scrollTo({ top: (range * p) / 6, behavior: "instant" });
    }, p);
    await page.waitForFunction(
      (p) => Math.abs(Number(document.body.dataset.position) - p) < 0.004,
      p,
    );
    await expect(page.locator("nav [aria-current=step]")).toHaveAttribute(
      "title",
      new RegExp(
        [
          "The spark",
          "Creative direction",
          "Product advertising",
          "Digital experiences",
          "Motion design",
          "Beyond the scroll",
        ][Math.min(5, Math.floor(p))],
      ),
    );
    await page.screenshot({
      path: info.outputPath("scene-" + Math.floor(p) + ".jpg"),
    });
  }
  fs.writeFileSync(
    info.outputPath("frames.json"),
    JSON.stringify(await page.evaluate(() => window.times)),
  );
  await page.locator("nav button").last().click();
  await expect(page.locator("#replay")).toBeVisible();
  await page.waitForFunction(
    () => Number(document.body.dataset.position) > 5.99,
  );
  await page.locator("#replay").click();
  await page.waitForFunction(
    () => Number(document.body.dataset.position) < 0.01,
  );
  await page.locator("#full").click();
  await page.waitForFunction(() => document.fullscreenElement !== null);
  await page.evaluate(() => document.exitFullscreen());
  await page.locator("#sound").click();
  await expect(page.locator("#sound")).toContainText("Sound on");
  await expect(page.locator("body")).toHaveAttribute("data-state", "ready");
});
