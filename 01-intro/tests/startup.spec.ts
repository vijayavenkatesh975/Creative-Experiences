import { test, expect, visit, ready } from "./fixture";
for (let i = 1; i <= 10; i++)
  test("cold " + i, async ({ page }) => {
    await visit(page);
  });
test("reloads", async ({ page }) => {
  await visit(page);
  for (let i = 0; i < 3; i++) {
    await page.reload();
    await ready(page);
  }
});
test("throttled", async ({ page }) => {
  const c = await page.context().newCDPSession(page);
  await c.send("Emulation.setCPUThrottlingRate", { rate: 3 });
  await c.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 150,
    downloadThroughput: 600000,
    uploadThroughput: 250000,
  });
  await visit(page);
});
test("texture retry", async ({ page }) => {
  let calls = 0;
  await page.route("**/phone.webp", (r) =>
    ++calls === 1 ? r.abort() : r.continue(),
  );
  await visit(page);
  expect(calls).toBe(2);
});
test("no webgl", async ({ page }) => {
  await page.addInitScript(() => {
    const fn = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (k, ...a) {
      return k === "webgl2" ? null : fn.call(this, k, ...a);
    };
  });
  await page.goto("/");
  await expect(page.locator("main")).toHaveClass(/flat/);
  await expect(page.locator("#load")).toBeHidden();
});
test("shader", async ({ page }) => {
  await page.addInitScript(() => {
    const p = WebGL2RenderingContext.prototype,
      fn = p.shaderSource;
    p.shaderSource = function (s, code) {
      fn.call(this, s, code.includes("gl_VertexID") ? "invalid" : code);
    };
  });
  await page.goto("/");
  await expect(page.locator("#retry")).toBeVisible();
});
test("loss", async ({ page }) => {
  await visit(page);
  await page.evaluate(() => {
    window.ext = document
      .querySelector("canvas")
      .getContext("webgl2")
      .getExtension("WEBGL_lose_context");
    window.ext.loseContext();
  });
  await expect(page.locator("#retry")).toBeVisible();
  await page.evaluate(() => window.ext.restoreContext());
  await ready(page);
});
test("optional controls", async ({ page }) => {
  await page.route("**/", async (r) => {
    const response = await r.fetch();
    await r.fulfill({
      response,
      body: (await response.text()).replaceAll(/id="(full|record|sound)"/g, ""),
    });
  });
  await visit(page);
});
test("delayed model", async ({ page }) => {
  let resume;
  const gate = new Promise((r) => (resume = r));
  await page.route("**/forma.glb", async (r) => {
    await gate;
    await r.continue();
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("body")).toHaveAttribute(
    "data-state",
    "background",
  );
  await expect(page.locator("#load")).toBeHidden();
  resume();
  await ready(page);
});
