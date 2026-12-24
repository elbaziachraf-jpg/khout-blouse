import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-background-networking"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 880 },
    reducedMotion: "reduce",
  });
  const responses = [];
  page.on("response", (r) => {
    if (r.url().startsWith("https://tile.openstreetmap.org/"))
      responses.push(r.status());
  });
  await page.goto("http://127.0.0.1:5173/#contact");
  await page
    .locator("footer")
    .getByRole("button", { name: "Livraison", exact: true })
    .click();
  await page.locator(".mapCanvas .pin").first().waitFor();
  assert.equal(responses.length, 0);
  const $ = (s) => page.locator(s).first();
  page.setDefaultTimeout(9000);
  await $('.pin[title="Marrakech"]').click();
  await $('img.leaflet-tile-loaded[src*="/16/"]').waitFor();
  await page.waitForTimeout(1000);
  await page.screenshot({ path: "checks/streets.jpg", quality: 90 });
  await page.keyboard.press("Escape");
  await page.goto("http://127.0.0.1:5173/#product/alma");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "M", exact: true }).click();
  await $(".buy .btn").click();
  await $(".bagfoot a").click();
  await $("input[name=city]").fill("Marrakech");
  await $(".cartMap .mapCanvas").waitFor();
  await $(".openMap").click();
  await $('img.leaflet-tile-loaded[src*="/16/"]').waitFor();
  await $(".mapCanvas").evaluate((el) =>
    el.scrollIntoView({ block: "center" }),
  );
  await $(".leaflet-control-zoom-in").click();
  await $('img.leaflet-tile-loaded[src*="/17/"]').waitFor();
  await page.waitForTimeout(750);
  await $(".mapCanvas").click({ position: { x: 136, y: 156 } });
  await $(".doorPin").waitFor();
  await page.screenshot({ path: "checks/streets-mobile.jpg", quality: 93 });
  assert.equal(await page.locator(".mapTools,.pinActions input").count(), 0);
  await $(".confirmPoint").click();
  await $(".cartMap .pinActions [role=status]").waitFor();
  await $(".openMap").click();
  await $(".doorPin").waitFor();
  await $(".mapCanvas").evaluate((el) =>
    el.scrollIntoView({ block: "center" }),
  );
  const pos = await $(".doorPin").boundingBox();
  await page.mouse.move(pos.x + 16, pos.y + 16);
  await page.mouse.down();
  await page.mouse.move(pos.x + 58, pos.y + 44, { steps: 10 });
  await page.mouse.up();
  await $(".confirmPoint").waitFor();
  assert((await $(".doorPin").boundingBox()).x > pos.x + 20);

  await page.keyboard.press("Escape");
  for (const [k, v] of Object.entries({
    name: "Test",
    tel: "0000000000",
    address: "Test",
  }))
    await $("input[name=" + k + "]").fill(v);
  await $("form .btn").click();
  await $("dialog .confirmPoint").waitFor();
  await $(".confirmPoint").click();
  await $("form .btn").click();
  assert(
    (await $("pre").innerText()).includes(
      "google.com/maps/search/?api=1&query=31.",
    ),
  );
  await page.keyboard.press("Escape");
  await $("input[name=city]").fill("Other");
  await $(".pinActions").waitFor({ state: "detached" });
  assert(responses.some((s) => s === 200));
  console.log(
    "Street map zooms 16 and 17, placement, dragging, share opt-in, reset OK",
  );
} finally {
  await browser.close();
}
