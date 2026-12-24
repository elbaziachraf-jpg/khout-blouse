import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 390, height: 620 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(4000);
  await page.route("https://tile.openstreetmap.org/**", (r) =>
    r.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"/>',
    }),
  );
  await page.goto("http://127.0.0.1:5173/#contact");
  const y = () => page.evaluate(() => window.scrollY);
  const footer = page.locator("footer");
  await footer.getByText("Confidentialité", { exact: true }).click();
  const before = await y();
  await page.mouse.move(195, 300);
  await page.mouse.wheel(0, 500);
  await page.waitForTimeout(300);
  assert(await page.locator("dialog").evaluate((d) => d.scrollTop > 0));
  await page.mouse.move(2, 300);
  await page.mouse.wheel(0, -600);
  await page.waitForTimeout(300);
  assert.equal(await y(), before);
  await page.keyboard.press("Escape");
  await page.mouse.wheel(0, -300);
  await page.waitForTimeout(300);
  assert((await y()) < before);
  console.log("Modal scroll OK");
  await footer.getByText("Livraison", { exact: true }).click();
  await page.fill("input[name=city]", "Marrakech");
  const tile = (z) =>
    page
      .locator('img.leaflet-tile-loaded[src*="/' + z + '/"]')
      .first()
      .waitFor();
  await tile(16);
  await page
    .locator(".mapCanvas")
    .evaluate((e) => e.scrollIntoView({ block: "center" }));
  const box = await page.locator(".mapCanvas").boundingBox();
  const x = box.x + box.width / 2,
    cy = box.y + box.height / 2;
  const client = await page.context().newCDPSession(page);
  async function pinch(from, to) {
    for (let i = 0; i <= 10; i++) {
      const d = from + ((to - from) * i) / 10;
      await client.send("Input.dispatchTouchEvent", {
        type: i ? "touchMove" : "touchStart",
        touchPoints: [
          { x: x - d, y: cy, id: 1 },
          { x: x + d, y: cy, id: 2 },
        ],
      });
      await page.waitForTimeout(24);
    }
    await client.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await page.waitForTimeout(450);
  }
  await pinch(40, 80);
  await tile(17);
  await pinch(80, 40);
  await tile(16);
  assert.equal(await page.locator(".doorPin").count(), 0);
  console.log("Pinch 16 → 17 → 16 OK");
} finally {
  await browser.close();
}
