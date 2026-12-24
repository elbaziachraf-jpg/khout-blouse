import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("checks", { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-background-networking"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 920 },
    reducedMotion: "reduce",
    permissions: ["geolocation"],
    geolocation: { latitude: 34.019, longitude: -6.841 },
  });
  const errors = [],
    requests = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/*", (r) => {
    if (r.request().url().startsWith("http://127.0.0.1:5173/"))
      return r.continue();
    requests.push(r.request().url());
    return r.abort();
  });
  page.setDefaultTimeout(5500);
  const $ = (s) => page.locator(s).first();
  const shot = async (name) => {
    await page.waitForTimeout(350);
    await page.screenshot({ path: "checks/" + name + ".jpg", quality: 86 });
  };
  await page.goto("http://127.0.0.1:5173/");
  await $(".voices").scrollIntoViewIfNeeded();
  await shot("ivory");
  await page
    .locator("footer")
    .getByRole("button", { name: "Livraison", exact: true })
    .click();
  await $(".mapCanvas .pin").waitFor();
  await shot("map");
  assert.equal(requests.length, 0);
  await $(".pin[title=Casablanca]").click();
  assert.equal(await $("input[name=city]").inputValue(), "Casablanca");
  await $(".locate").click();
  await $(".confirmPoint").waitFor();
  assert.equal(await $("input[name=city]").inputValue(), "Rabat");
  await shot("map-rabat");
  await page.setViewportSize({ width: 390, height: 844 });
  await $("input[name=city]").fill("");
  await shot("map-mobile");
  await page.evaluate(() =>
    Object.defineProperty(navigator, "geolocation", {
      value: { getCurrentPosition: (_, err) => err({ code: 1 }) },
    }),
  );
  await $(".locate").click();
  await page.getByText(/Position indisponible/).waitFor();
  assert(requests.some((url) => url.includes("/16/")));
  await $("input[name=city]").fill("Casablanca");
  await $(".deliveryBox [role=status]").waitFor();
  assert(
    requests.every((r) => r.startsWith("https://tile.openstreetmap.org/")),
  );
  await page.keyboard.press("Escape");
  await page.goto("http://127.0.0.1:5173/#product/alma");
  await page.getByRole("button", { name: "M", exact: true }).click();
  await $(".buy .btn").click();
  await $(".bagfoot a").click();
  await $("input[name=city]").fill("Marrakech");
  await shot("map-cart");
  assert.match(await $(".summary").innerText(), /235 MAD/);
  await $("input[name=city]").fill("Azrou");
  for (const [k, v] of Object.entries({
    name: "Test",

    tel: "0000000000",
  }))
    await $("input[name=" + k + "]").fill(v);
  await $("form .btn").click();
  const msg = await $("pre").innerText();
  assert(
    msg.includes("Ville : Azrou") &&
      msg.includes("Total : 235 MAD") &&
      msg.includes("Frais de livraison : 35 MAD"),
  );
  assert(!/Adresse :|montant final/.test(msg));
  assert.deepEqual(errors, []);
  console.log(
    "Map, city, simulated geolocation, blocked access, offline fallback and flat delivery fee OK",
  );
} finally {
  await browser.close();
}
