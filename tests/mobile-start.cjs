const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.TEST_BASE_URL || 'http://localhost:3115';

(async () => {
  const browser = await chromium.launch();
  try {
    for (const width of [320, 390, 430]) {
      const page = await browser.newPage({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true });
      page.setDefaultTimeout(90000);
      await page.route('**/*', route => route.request().method() === 'GET' && new URL(route.request().url()).origin === base ? route.continue() : route.abort());
      await page.goto(base + '/fr', { waitUntil: 'domcontentloaded' });
      for (const [field, name] of [['partner1', 'Anna'], ['partner2', 'Tom']]) {
        const input = page.locator('input[name="' + field + '"]:visible').first();
        await input.fill(name);
        assert(await input.evaluate(el => parseFloat(getComputedStyle(el).fontSize) >= 16));
      }
      if (width === 390) await page.keyboard.press('Enter');
      else await page.locator('form:has(input[name="partner1"]) button[type="submit"]:visible').first().tap();
      const date = page.locator('input[type="date"]:visible').first();
      await date.waitFor();
      assert.equal(new URL(page.url()).searchParams.get('partner2'), 'Tom');
      assert(await date.evaluate(el => parseFloat(getComputedStyle(el).fontSize) >= 16));
      assert.deepEqual(await page.evaluate(() => [visualViewport.scale, document.activeElement.tagName === 'INPUT', document.documentElement.scrollWidth > innerWidth]), [1, false, false]);
      console.log(width, 'OK');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
