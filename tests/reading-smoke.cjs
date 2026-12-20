const assert = require("node:assert/strict");
const { chromium } = require(process.env.SPACE_PLAYWRIGHT_PATH || "playwright");
(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ baseURL: process.env.SPACE_PREVIEW_URL || "http://127.0.0.1:4321" });
    for (const width of [360,390,430,820,1024,1440]) {
      await page.setViewportSize({width, height:900});
      await page.goto("/posts/ncwu-a1-2007/");
      const opened = page.locator("details.jnu-exam-solution[open]");
      await page.locator("[data-exam-batch=open]").click({timeout:10000});
      assert.equal(await opened.count(), 21);
      assert.ok(await page.locator(".katex").count() > 0);
      assert.equal(await page.locator(".katex-error").count(), 0);
      await page.locator("[data-exam-batch=close]").click();
      assert.equal(await opened.count(), 0);
      await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
      assert.equal(await opened.count(), 21);
      await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
      assert.equal(await opened.count(), 0);
      await page.goto("/posts/python-lab-guide/");
      assert.ok(await page.locator("pre").count() >= 27);
      console.log("Reading checks passed", width);
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
