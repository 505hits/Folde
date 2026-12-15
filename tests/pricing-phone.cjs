// Real browser geometry/interaction checks; no account, email or payment writes.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const base = process.env.TEST_BASE_URL || 'http://localhost:3115';
const draft = { name: 'Alexandra', partnerName: 'Jean-Baptiste', selectedTheme: 'bordeaux', previewData: {
  language: 'fr', themeId: 'bordeaux', partner1: 'Alexandra', partner2: 'Jean-Baptiste', date: '2027-06-12', ceremonyVenue: 'Château de Chantilly',
  videos: { envelope: '/images/blog/destination-wedding.webp', hero: '/videos/hero/kissing-couple.mp4' },
  sections: { showVenue: true, showSchedule: true, showRSVP: true }, gallery: [], images: {},
} };

(async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext();
    await context.addInitScript(({ value, origin }) => {
      if (window.location.origin !== origin) return;
      localStorage.setItem('checkoutPreviewDraft', JSON.stringify(value));
    }, { value: draft, origin: new URL(base).origin });
    await context.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== new URL(base).origin) return route.abort();
      if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(route.request().method())) return route.abort();
      return route.continue();
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(base + '/fr/tarifs', { waitUntil: 'domcontentloaded' });
      const preview = page.locator('#invitation-preview');
      const plans = page.getByRole('radiogroup');
      await plans.waitFor();
      const order = await page.evaluate(() => {
        const grid = document.querySelector('[role=radiogroup]').getBoundingClientRect();
        const preview = document.querySelector('#invitation-preview').getBoundingClientRect();
        return grid.bottom <= preview.top;
      });
      assert.equal(order, true, 'Offers must come before the phone');
      const phone = page.locator('[data-invitation-phone]');
      await phone.scrollIntoViewIfNeeded();
      const frame = page.frameLocator('iframe[src="/invitation-preview"]');
      await frame.locator('[class*=heroNames]').filter({ hasText: /ALEXANDRA/i }).first().waitFor({ state: 'attached', timeout: 45000 });
      const dimensions = await page.locator('iframe[src="/invitation-preview"]').evaluate(el => {
        const viewport = el.parentElement.getBoundingClientRect(), rect = el.getBoundingClientRect();
        return { width: rect.width, height: rect.height, screenWidth: viewport.width, screenHeight: viewport.height, innerWidth: el.contentWindow.innerWidth, innerHeight: el.contentWindow.innerHeight, overflow: document.documentElement.scrollWidth - innerWidth };
      });
      assert.equal(dimensions.innerWidth, 390); assert.equal(dimensions.innerHeight, 844);
      assert.ok(Math.abs(dimensions.width - dimensions.screenWidth) <= 1, JSON.stringify(dimensions));
      assert.ok(Math.abs(dimensions.height - dimensions.screenHeight) <= 2, JSON.stringify(dimensions));
      assert.ok(dimensions.overflow <= 1, 'Page must not overflow');
      assert.ok(Math.abs(dimensions.width / dimensions.height - 390 / 844) < 0.001);
      const contained = await phone.evaluate(el => {
        const phone = el.getBoundingClientRect(), section = el.closest('#invitation-preview').getBoundingClientRect();
        return phone.left >= section.left && phone.right <= section.right;
      });
      assert.equal(contained, true, 'The complete device must fit inside the preview card');
      const opening = frame.locator('[class*=envelopeOverlay]');
      await opening.click();
      await opening.waitFor({ state: 'detached', timeout: 20000 });
      await frame.locator('[class*=heroNames]').filter({ hasText: /JEAN-BAPTISTE/i }).first().waitFor({ state: 'visible' });
      assert.equal(await frame.getByRole('button', { name: /RSVP.*publication/i }).isDisabled(), true);
      assert.equal(await frame.getByRole('banner').count(), 0);
      if (process.env.SCREENSHOT_DIR && [390, 1440].includes(width)) {
        fs.mkdirSync(process.env.SCREENSHOT_DIR, { recursive: true });
        await page.screenshot({ path: path.join(process.env.SCREENSHOT_DIR, `pricing-phone-${width}.png`), fullPage: true });
      }
      console.log(`PASS ${width}px: pricing first; true 390×844 viewport; phone ratio; no clipping; saved names; interactive opening; RSVP disabled`);
    }
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
