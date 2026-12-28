const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const base = "http://127.0.0.1:3214";
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage();
    p.setDefaultTimeout(4500);
    p.on("pageerror", (e) => {
      console.error(e);
      process.exitCode = 1;
    });
    const check = async () =>
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    await p.goto(base);
    await p.waitForSelector(".card");
    assert((await p.locator(".card").count()) >= 12);
    for (const width of [360, 390, 768, 1440]) {
      await p.setViewportSize({ width, height: 900 });
      await check();
      await p.screenshot({ path: ".tools/" + width + ".png" });
    }
    const city = p.getByLabel("فیلتر شهر");
    for (const width of [1440, 360]) {
      await p.setViewportSize({ width, height: 900 });
      await city.selectOption({ label: "تهران" });
      await p.waitForFunction(
        () => document.querySelectorAll(".card").length === 2,
      );
      await check();
      await p.fill("input[type=search]", "کوکی");
      await p.locator("nav button").nth(1).click();
      assert.equal(await p.locator(".card").count(), 1);
      await p.locator(".card").first().click();
      await p.click(".back");
      await p.waitForSelector(".card");
      assert.equal(await city.inputValue(), "تهران");
      await city.selectOption({ label: "رشت" });
      await p.waitForSelector(".empty");
      await city.selectOption({ label: "همه شهرها" });
      await p.waitForSelector(".card");
      assert.equal(await p.inputValue("input[type=search]"), "کوکی");
      await p.click(".clear");
    }
    console.log("city OK");
    await p.fill("input[type=search]", "ناموجودتست");
    await p.waitForSelector(".empty");
    await p.click(".empty button");
    await p.waitForSelector(".card");
    assert.equal(await p.locator(".card").count(), 12);
    await p.fill("input[type=search]", "کوکی");
    await p.locator(".card").first().click();
    await p.click("#reveal");
    await p.waitForSelector("bdi[dir=ltr]");
    await p.goBack();
    await p.waitForSelector(".card");
    assert.equal(await p.inputValue("input[type=search]"), "کوکی");
    await p.goto(base + "/ads/unknown");
    await p.waitForSelector(".empty a");
    await p.click(".empty a");
    await p.waitForSelector(".card");
    assert.equal(await p.locator(".card").count(), 12);
    console.log("catalogue OK");
    if (process.argv.includes("browse")) return;
    await p.setViewportSize({ width: 360, height: 800 });
    await p.goto(base + "/new");
    await p.waitForURL("**/auth*");
    await p.fill("#phone", "۰۹۱۲۳۴۵۶۷۸۹");
    await p.click("form button[type=submit]");
    await p.fill("#name", "نگار");
    await p.fill("#code", "۱۲۳۵");
    await p.click("form button[type=submit]");
    await p.waitForSelector("[role=alert]");
    await p.fill("#code", "١۲۳۴");
    await p.click("form button[type=submit]");
    await p.waitForURL("**/new");
    await p.fill("#title", "کوکی تست خانگی ۱۲ عددی");
    await p.setInputFiles("input[type=file]", "package.json");
    await p.waitForSelector("[role=alert]");
    assert.equal(await p.inputValue("#title"), "کوکی تست خانگی ۱۲ عددی");
    await p.setInputFiles("input[type=file]", "public/images/0.jpg");
    await p.selectOption("select", { index: 1 });
    await p.fill("#city", "مشهد");
    await p.fill("#price", "۲۳۰۰۰۰");
    await p.fill("textarea", "بسته شش عددی");
    await check();
    await p.click("form button[type=submit]");
    await p.click("#publish");
    await p.waitForURL("**/ads/*");
    await check();
    await p.reload();
    await p.waitForSelector(".detail img");
    assert(await p.locator(".detail img").evaluate((i) => i.naturalWidth > 0));
    await p.goto(base);
    await p.waitForSelector(".card");
    assert.equal(
      await p.locator(".card").filter({ hasText: "کوکی تست خانگی" }).count(),
      1,
    );
    assert.match(await p.locator(".card").first().innerText(), /تست/);
    console.log("seller OK");
    await p.fill("input[type=search]", "١2");
    await p.waitForTimeout(300);
    const matches = await p.locator(".card").count();
    await p.click("header .user");
    await p.goto(base + "/ads/7");
    await p.click("header .user");
    await p.fill("#phone", "09123456789");
    await p.click("form button[type=submit]");
    await p.fill("#code", "1234");
    await p.click("form button[type=submit]");
    await p.waitForURL((u) => u.pathname !== "/auth");
    assert.deepEqual([matches, new URL(p.url()).pathname], [1, "/ads/7"]);
    console.log("digits and login return OK");
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForSelector("header button.user");
    assert(
      (await p.locator("header").boundingBox()).height < 136,
      "compact mobile header",
    );
  } finally {
    await browser.close();
  }
})();
