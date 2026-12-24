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
    viewport: { width: 390, height: 844 },
    reducedMotion: "no-preference",
    hasTouch: true,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/*", (r) =>
    r.request().url().startsWith("http://127.0.0.1:5173/")
      ? r.continue()
      : r.abort(),
  );
  page.setDefaultTimeout(5000);
  const $ = (s) => page.locator(s).first();
  const shot = async (name) =>
    page.screenshot({ path: "checks/" + name + ".jpg", quality: 91 });
  const wait = (ms) => page.waitForTimeout(ms);
  const gone = (s) => $(s).waitFor({ state: "detached" });
  const jump = async (selector, label, route) => {
    await $(selector).click();
    await $(".glassCurtain").waitFor();
    assert.equal(await $(".glassCurtain").textContent(), label);
    assert.equal(
      await $(".glassCurtain").evaluate(
        (el) => getComputedStyle(el).animationDuration,
      ),
      route === "cart" ? "1s" : "1.2s",
    );
    await gone(".glassCurtain");
    assert(page.url().endsWith("#" + route));
  };
  await page.goto("http://127.0.0.1:5173/");
  await $(".welcome").waitFor();
  await wait(240);
  await shot("intro-trace");
  await wait(740);
  await shot("intro-logo");
  await gone(".welcome");
  await page.reload();
  await $(".hero").waitFor();
  assert.equal(await page.locator(".welcome").count(), 0);
  const cards = page.locator(".trio > *");
  assert.equal(
    await cards.nth(1).evaluate((el) => getComputedStyle(el).opacity),
    "0",
  );
  await cards.nth(1).scrollIntoViewIfNeeded();
  await wait(400);
  const midway = await cards.nth(1).evaluate((el) => {
    const style = getComputedStyle(el);
    return { opacity: Number(style.opacity), transform: style.transform };
  });
  assert(midway.opacity > 0 && midway.opacity < 1);
  assert.equal(midway.transform, "none");
  await wait(650);
  assert.equal(
    await cards.nth(1).evaluate((el) => getComputedStyle(el).opacity),
    "1",
  );
  await jump('.trio a[href="#shop/0"]', "Blouses médicales", "shop/0");
  await $(".quick").click();
  await page.getByRole("button", { name: "M", exact: true }).first().click();
  await $(".quickview .buy .btn").click();
  await jump(".bagfoot a", "Mon panier", "cart");
  await $("header .logo").click();
  await $(".hero").waitFor();
  assert.equal(await page.locator(".glassCurtain,.welcome").count(), 0);
  await $(".mobile button").click();
  await jump('dialog a[href="#about"]', "Notre univers", "about");
  await jump('footer a[href="#contact"]', "Contact", "contact");
  await jump('.tools a[href="#favorites"]', "Mes favoris", "favorites");
  await jump(".section .btn", "Boutique", "shop");
  await page.setViewportSize({ width: 1440, height: 900 });
  await $("header .langs button:last-child").click();
  await jump('header a[href="#about"]', "Our world", "about");
  await $("header .logo").click();
  await $(".hero").waitFor();
  await page.evaluate(() => sessionStorage.removeItem("khout.welcome.v1"));
  await page.reload();
  await $(".welcome").click();
  await gone(".welcome");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await $('header a[href="#contact"]').click();
  await page.waitForURL("**/#contact");
  assert.equal(await page.locator(".glassCurtain,.welcome").count(), 0);
  assert.deepEqual(errors, []);
  console.log(
    "Intro, skip, session, scroll, 6 transitions, direct home, English and reduced motion OK",
  );
} finally {
  await browser.close();
}
