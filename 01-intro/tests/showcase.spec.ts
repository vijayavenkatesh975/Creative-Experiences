import { test, expect, visit } from "./fixture";

test("showcase-interactions", async ({ page }, info) => {
  await visit(page);

  // 1. Auto-play tour toggle
  await page.locator("#autoplay").click();
  await expect(page.locator("#autoplay")).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(350);
  const posAfterPlay = await page.evaluate(() => Number(document.body.dataset.position));
  expect(posAfterPlay).toBeGreaterThan(0.01);
  await page.locator("#autoplay").click();
  await expect(page.locator("#autoplay")).toHaveAttribute("aria-pressed", "false");

  // 2. Jump directly to Scene 03 (Forma 35) & enable Inspect 3D + Hotspots + Gold material
  await page.locator("nav button").nth(2).click();
  await page.waitForFunction(() => Math.abs(Number(document.body.dataset.position) - 2.69) < 0.02);
  await page.locator("#inspect-toggle").click();
  await expect(page.locator("#inspect-toggle")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#reset-view")).toBeVisible();

  // Drag rotate 3D object
  const vp = page.viewportSize();
  await page.mouse.move(vp.width * 0.65, vp.height * 0.45);
  await page.mouse.down();
  await page.mouse.move(vp.width * 0.55, vp.height * 0.38, { steps: 5 });
  await page.mouse.up();
  await page.waitForTimeout(200);

  // Switch material to Gold
  await page.locator('#scene-swatches [data-material="gold"]').click();
  await expect(page.locator('#scene-swatches [data-material="gold"]')).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(350);

  // Enable hotspots & open hotspot info panel
  await page.locator("#hotspot-toggle").click();
  await expect(page.locator("#hotspot-toggle")).toHaveAttribute("aria-pressed", "true");
  const visibleDot = page.locator(".hotspot-dot:visible").first();
  await expect(visibleDot).toBeVisible();
  await visibleDot.click();
  await expect(page.locator("#hotspot-card")).toBeVisible();
  await page.screenshot({ path: info.outputPath("scene-inspect-hotspot.jpg") });

  // Close hotspot & reset view + restore Signature material
  await page.locator("#hc-close").click();
  await expect(page.locator("#hotspot-card")).toBeHidden();
  await page.locator("#hotspot-toggle").click();
  await page.locator("#reset-view").click();
  await page.locator('#scene-swatches [data-material="original"]').click();
  await page.locator("#inspect-toggle").click();

  // 3. Capabilities Showcase
  await page.locator("#capabilities").scrollIntoViewIfNeeded();
  await page.waitForTimeout(450);
  await expect(page.locator(".cap-card")).toHaveCount(6);
  await page.screenshot({ path: info.outputPath("capabilities.jpg") });

  // 4. Before & After Comparison Slider
  await page.locator("#comparison").scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.screenshot({ path: info.outputPath("comparison.jpg") });
  const frameBox = await page.locator("#compare-frame").boundingBox();
  await page.mouse.move(frameBox.x + frameBox.width * 0.5, frameBox.y + frameBox.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(frameBox.x + frameBox.width * 0.25, frameBox.y + frameBox.height * 0.5, { steps: 5 });
  await page.mouse.up();
  const val = Number(await page.locator("#compare-handle").getAttribute("aria-valuenow"));
  expect(val).toBeLessThan(35);

  // Also verify scene 03 gold inspection with hotspot doesn't trigger overlapping text in showcase
  await page.locator("#customizer").scrollIntoViewIfNeeded();
  await page.waitForTimeout(550);
  await expect(page.locator("main")).toHaveClass(/customizer-active/);
  await page.locator('#cust-style [data-style="futuristic"]').click();
  await page.locator('#cust-material [data-material="chrome"]').click();
  await page.locator('#cust-lighting [data-lighting="neon"]').click();
  await page.locator('#cust-subject [data-subject="mercury"]').click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: info.outputPath("customizer-neon.jpg") });

  await page.locator('#cust-subject [data-subject="camera"]').click();
  await page.locator('#cust-style [data-style="luxury"]').click();
  await page.locator('#cust-material [data-material="gold"]').click();
  await page.locator('#cust-lighting [data-lighting="studio"]').click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: info.outputPath("customizer-gold.jpg") });

  // 6. Project Showcase (verified Perfume live demo URL!)
  await page.locator("#projects").scrollIntoViewIfNeeded();
  await page.waitForTimeout(450);
  const liveLink = page.locator('a[href="https://perfume-eau-de-parfum.onrender.com/"]');
  await expect(liveLink).toBeVisible();
  await page.screenshot({ path: info.outputPath("projects.jpg") });

  // 7. Marketing CTA & Verified Project Brief Builder modal
  await page.locator("#cta").scrollIntoViewIfNeeded();
  await page.waitForTimeout(450);
  await expect(page.locator("#cta-heading")).toContainText("Your Product.");
  await page.screenshot({ path: info.outputPath("cta.jpg") });

  await page.locator("#cta-start").click();
  await expect(page.locator("#brief-modal")).toBeVisible();
  await expect(page.locator("#brief-preview")).toContainText("Gold");
  await expect(page.locator("#brief-preview")).toContainText("Studio");
  await page.locator("#brief-close").click();
  await expect(page.locator("#brief-modal")).toBeHidden();
});
