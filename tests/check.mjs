import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("checks", { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-background-networking"],
});
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/*", (route) =>
    route.request().url().startsWith("http://127.0.0.1:5173/")
      ? route.continue()
      : route.abort(),
  );
  await page.goto("http://127.0.0.1:5173/");
  page.setDefaultTimeout(4000);
  const loc = (s) => page.locator(s);
  const snap = async (name) => {
    await page.waitForTimeout(180);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((i) => {
          i.loading = "eager";
          return i.decode();
        }),
      );
    });
    if (
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      )
    )
      console.log(
        await page.evaluate(() =>
          [...document.querySelectorAll("*")]
            .filter((e) => e.getBoundingClientRect().right > innerWidth)
            .map((e) => e.tagName + e.className),
        ),
      );
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name,
    );
    await page.screenshot({
      path: "checks/" + name + ".jpg",
      fullPage: true,
      quality: 78,
    });
  };
  for (const width of process.env.FAST ? [] : [1440, 390, 768, 320]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
    for (const path of [
      "home",
      "shop",
      "product/alma",
      "about",
      "contact",
      "search",
      "favorites",
      "cart",
    ]) {
      await page.evaluate((path) => (location.hash = path), path);
      await snap(width + "-" + path.replace("/", "-"));
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const click = async (s) => loc(s).first().click();
  const button = async (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const capture = async (name) => {
    await page.waitForTimeout(560);
    await page.screenshot({ path: "checks/" + name + ".jpg", quality: 88 });
  };
  const escape = async () => {
    await page.keyboard.press("Escape");
    await loc("dialog").waitFor({ state: "detached" });
  };
  await page.evaluate(() => (location.hash = "home"));
  await page.setViewportSize({ width: 1440, height: 900 });
  async function checkHeader(prefix) {
    for (const selector of [".ribbon", "header"]) {
      assert.equal(
        await loc(selector).evaluate(
          (el) => getComputedStyle(el).backgroundColor,
        ),
        "rgba(0, 0, 0, 0)",
      );
    }
    assert.equal(
      await loc(".hero").evaluate((el) => el.getBoundingClientRect().top),
      0,
    );
    await page.evaluate(() => window.scrollTo(0, innerWidth > 850 ? 610 : 415));
    await capture(prefix + "-scroll");
    assert.equal(
      await loc(".ribbon").evaluate((el) => el.getBoundingClientRect().top),
      0,
    );
    assert.equal(await loc("header.compact").count(), 1);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(520);
    assert.equal(await loc("header.compact").count(), 0);
  }
  await page.waitForTimeout(500);
  await capture("top");
  await checkHeader("desktop");
  const checkLinksAndCurtain = async (name) => {
    assert.equal(
      await loc(".ig").getAttribute("href"),
      "https://www.instagram.com/khout_blouse/",
    );
    assert.equal(await loc(".ig").getAttribute("target"), "_blank");
    assert.equal(
      await loc(".ribbon").evaluate((el) => getComputedStyle(el).boxShadow),
      "none",
    );
    await click(".hero .btn");
    await loc(".glassCurtain").waitFor();
    await page.waitForTimeout(490);
    assert.equal(await loc(".glassCurtain").textContent(), "Boutique");
    await page.screenshot({
      path: "checks/" + name + "-curtain.jpg",
      quality: 90,
    });
    await loc(".glassCurtain").waitFor({ state: "detached" });
    await page.waitForURL("**/#shop");
    await page.goBack();
    await loc(".hero").waitFor();
  };
  await checkLinksAndCurtain("desktop");
  await button("Nos collections");
  await capture("collections");
  assert.match(
    await loc("dialog").evaluate(
      (d) => getComputedStyle(d, "::backdrop").backdropFilter,
    ),
    /blur/,
  );
  await escape();
  await click('header a[href="#cart"]');
  await capture("drawer");
  await escape();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => document.activeElement.blur());
  await capture("mobile-top");
  await checkHeader("mobile");
  await checkLinksAndCurtain("mobile");
  await loc(".voices").scrollIntoViewIfNeeded();
  assert.match(await loc(".voices").innerText(), /avis fictifs/i);
  await capture("reviews");
  await click(".voices .link");
  await loc("#reviewText").fill("Très belle coupe & merci !");
  const urlAvis = new URL(await loc("dialog .feedback a").getAttribute("href"));
  assert.equal(urlAvis.pathname, "/212663186683");
  assert(
    urlAvis.searchParams.get("text").includes("Très belle coupe & merci !"),
  );
  await capture("feedback");
  await escape();
  await button("Avis suivant");
  await loc('.quotation blockquote[aria-hidden="false"]')
    .filter({ hasText: /Yassine/ })
    .waitFor({ state: "visible" });
  await button("Avis précédent");
  await loc('.quotation blockquote[aria-hidden="false"]')
    .filter({ hasText: /Inès/ })
    .waitFor({ state: "visible" });
  await page.evaluate(() => window.scrollTo(0, 0));
  await button("Menu");
  await capture("menu");
  await escape();
  await click(".quick");
  await capture("quick");
  await button("M");
  await click("dialog .buy .btn");
  await capture("added");
  await click("dialog .item button[aria-label=Retirer]");
  await escape();
  await click(".faqrow>button");
  await capture("faq");
  await loc(".faqTopics button").nth(2).click();
  assert.equal(await loc(".faqrow").count(), 5);
  await click(".faqrow>button");
  await loc(".faqrow .link").first().waitFor();
  await click(".faqContact .btn");
  await capture("chat");
  assert.match(
    await loc("dialog .conversation a").getAttribute("href"),
    /^https:\/\/wa\.me\/212663186683\?text=/,
  );
  await escape();
  await click(".gallery button");
  await page.keyboard.press("ArrowLeft");
  assert.match(await loc(".lightbox .row").innerText(), /6 \/ 6/);
  await page.keyboard.press("ArrowRight");
  assert.match(await loc(".lightbox .row").innerText(), /1 \/ 6/);
  await button("Suivante");
  await escape();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await button("Menu");
  await click('dialog a[href="#shop"]');
  await loc(".query input").fill("col zippé");
  assert.equal(await loc(".grid article").count(), 1);
  await loc(".query input").fill("xyz");
  await loc("[role=status]").waitFor();
  await button("Réinitialiser");
  await loc("select").nth(0).selectOption("1");
  assert.match(await loc("h3").first().innerText(), /Pyjama de bloc homme/);
  await loc("select").nth(0).selectOption("2");
  assert.match(await loc("h3").first().innerText(), /Calot à nouer/);
  await loc("select").nth(0).selectOption("0");
  assert.equal(await loc("select").count(), 4);
  assert.equal(await loc(".filters input").count(), 0);
  await loc("select").nth(2).selectOption("#fff");
  assert.equal(await loc("select").nth(2).locator("option").count(), 2);
  assert.equal(await loc(".grid article").count(), 2);
  await button("Réinitialiser");
  await loc("select").nth(0).selectOption("0");
  for (const [value, label] of [
    ["men", "Blouse homme"],
    ["women", "Blouse femme"],
  ]) {
    await loc("select").nth(3).selectOption(value);
    assert.deepEqual(await loc(".grid h3").allTextContents(), [label]);
  }
  await button("Réinitialiser");
  await click('a[href="#product/sami"]');
  await button("Anthracite");
  assert.match(
    await loc(".scrubPhotos img[aria-hidden=false]").getAttribute("src"),
    /sami-charcoal/,
  );
  await click('.mobile a[href="#search"]');
  await loc("dialog .query input").fill("blouse femme");
  await click("dialog .heart");
  await page.reload();
  await click('.tools a[href="#favorites"]');
  await click(".grid a");
  await click(".thumbs button:nth-child(2)");
  await click(".big");
  await loc(".zoom").waitFor();
  await page.keyboard.press("Escape");
  await click(".detail .row .link");
  await loc("table").waitFor();
  await button("Fermer");
  assert.equal(await loc(".options button[aria-label]").count(), 1);
  await button("M");
  await button("+");
  assert(await loc(".counter button").last().isEnabled());
  await click(".buy .btn");
  await button("Fermer");
  await button("Blanc");
  await button("S");
  await click(".buy .btn");
  await click("dialog .bagfoot a");
  await loc(".item").first().waitFor();
  await page.reload();
  await loc(".item").first().waitFor();
  assert.equal(await loc(".item").count(), 2);
  assert.match(await loc(".summary").innerText(), /600 MAD/);
  await loc(".item .counter button").first().click();
  assert.match(await loc(".summary").innerText(), /400 MAD/);
  await snap("filled");
  await button("Commander sur WhatsApp");
  await loc("[role=alert]").waitFor();
  for (const [k, v] of Object.entries({
    name: "Test Khout",
    tel: "0000000000",
    city: "Rabat",
    address: "Adresse de test",
  }))
    await loc("[name=" + k + "]").fill(v);
  await button("Commander sur WhatsApp");
  const msg = await loc("pre").innerText();
  for (const str of [
    "Taille M",

    "Blanc",
    "Taille S",
    "400 MAD",
    "1 × 200 MAD",
    "Rabat",
    "Frais de livraison : 35 MAD",
    "Total : 435 MAD",
  ])
    assert(msg.includes(str), str);
  const orderLink = new URL(
    await loc('dialog a[href^="https"]').getAttribute("href"),
  );
  assert.equal(
    orderLink.origin + orderLink.pathname,
    "https://wa.me/212663186683",
  );
  assert.equal(orderLink.searchParams.get("text"), msg);
  assert(!/démo|demo/i.test(msg));
  await snap("preview");
  await button("Fermer");
  await button("Menu");
  await click("dialog .langs button:last-child");
  await page.keyboard.press("Escape");
  await page.reload();
  await page.getByRole("heading", { name: "Bag", exact: true }).waitFor();
  await button("Remove");
  assert.equal(await loc(".item").count(), 1);
  await click('.tools a[href="#favorites"]');
  await click(".grid a");
  await button("White");
  await button("L");
  await button("Add to bag");
  await click("dialog .bagfoot a");
  await page.setViewportSize({ width: 1440, height: 960 });
  await snap("english");
  await click("header .logo");
  await page.getByText("Explore the collection", { exact: true }).waitFor();
  await snap("english-home");
  assert.match(await loc(".voices").innerText(), /fictional reviews/i);
  await button("Previous review");
  await loc('.quotation blockquote[aria-hidden="false"]')
    .filter({ hasText: /Mehdi/ })
    .waitFor({ state: "visible" });
  console.log(
    "Navigation, filters, variants, stock, zoom, favourites, persistence, preview and languages OK",
  );

  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
