// Collections page and full-screen design pages, on phone and desktop, in the
// three languages. Needs the site on port 3115 (see README).
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const origin = process.env.TEST_BASE_URL || 'http://localhost:3115';
const LISTS = { en: '/collections', fr: '/fr/modeles-faire-part', es: '/es/plantillas-invitaciones' };
const CTA = { en: 'Select this template', fr: 'Choisir ce modèle', es: 'Elegir esta plantilla' };

(async () => {
  const { DESIGNS } = await import('../src/lib/design-catalog.mjs');
  const browser = await chromium.launch();
  const open = async (width, height, consent = 'denied') => {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 768, hasTouch: width < 768 });
    page.setDefaultTimeout(60000);
    page.setDefaultNavigationTimeout(120000);
    page.crashes = [];
    page.on('pageerror', (error) => page.crashes.push(error.message));
    await page.route('**/*', (route) => new URL(route.request().url()).origin === origin && !/\.(mp4|webm)$/.test(new URL(route.request().url()).pathname) ? route.continue() : route.abort());
    if (consent) await page.addInitScript(() => { try { localStorage.setItem('folde-consent', 'denied'); } catch {} });
    return page;
  };
  try {
    // Every design is reachable from the list and both families are mixed.
    const list = await open(1280, 900);
    for (const [locale, path] of Object.entries(LISTS)) {
      await list.goto(origin + path, { waitUntil: 'domcontentloaded' });
      const links = await list.locator('.tpl-actions a').evaluateAll((all) => all.map((a) => a.getAttribute('href')));
      assert.deepEqual(links, DESIGNS.map((d) => `${path}/${d.id}`), locale);
      const first = DESIGNS.slice(0, 9).filter((d) => d.signature).length;
      assert(first >= 3 && first <= 5);
    }
    await list.close();
    // Every design page: button always on screen, right checkout link.
    const jobs = DESIGNS.flatMap((d, i) => [[d, 'en', 390, 800], [d, ['en', 'fr', 'es'][i % 3], 1280, 800]]);
    let next = 0;
    await Promise.all(Array.from({ length: 4 }, async () => {
      while (next < jobs.length) {
        const [design, locale, width, height] = jobs[next++];
        const page = await open(width, height);
        await page.goto(`${origin}${LISTS[locale]}/${design.id}`, { waitUntil: 'domcontentloaded' });
        const bar = page.locator('#design_bar').getByRole('link', { name: CTA[locale] });
        await bar.waitFor();
        const state = await bar.evaluate((el) => {
          const box = el.getBoundingClientRect();
          const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
          return { onScreen: box.top > 0 && box.bottom <= innerHeight, clickable: el.contains(top), wide: document.documentElement.scrollWidth > innerWidth, height: box.height, href: el.getAttribute('href'), canvas: document.querySelectorAll('canvas').length };
        });
        assert.deepEqual({ ...state, height: state.height >= 44 }, { onScreen: true, clickable: true, wide: false, height: true, href: `${locale === 'en' ? '' : '/' + locale}/checkout?template=${design.id}`, canvas: state.canvas }, `${design.id} ${locale} ${width}`);
        // Still there, and covering nothing, at the very end of the page.
        const end = await page.evaluate(async () => {
          document.querySelector('#design_next').lastElementChild.scrollIntoView({ block: 'end', behavior: 'instant' });
          // Pictures loading on the way make the page longer.
          for (let i = 0; i < 40; i += 1) {
            const before = document.documentElement.scrollHeight;
            scrollTo({ top: before, behavior: 'instant' });
            await new Promise((done) => setTimeout(done, 250));
            if (document.documentElement.scrollHeight === before && Math.abs(scrollY + innerHeight - before) < 2) break;
          }
          const bar = document.querySelector('#design_bar').getBoundingClientRect();
          return { visible: Math.abs(bar.bottom - innerHeight) < 1 && bar.height > 40, clear: document.querySelector('#design_next').lastElementChild.getBoundingClientRect().bottom <= bar.top };
        });
        assert.deepEqual(end, { visible: true, clear: true }, design.id + ' ' + width + ' end of page');
        assert.equal(await page.locator('h1').count(), 1, design.id + ' h1');
        assert.deepEqual(page.crashes, [], design.id);
        await page.close();
      }
    }));
    console.log('PASS', jobs.length, 'design pages');
    // The choice reaches the next step.
    for (const [id, width] of [['rosas', 390], ['nacre', 390], ['rosas', 1280], ['nacre', 1280]]) {
      const page = await open(width, 800);
      await page.goto(`${origin}/fr/modeles-faire-part/${id}`, { waitUntil: 'load' });
      await page.locator('#design_bar').getByRole('link', { name: CTA.fr }).click();
      await page.waitForURL(`**/fr/checkout?template=${id}`);
      await page.locator('input[type=date]:visible').first().waitFor();
      assert.equal(await page.evaluate(() => localStorage.selectedTemplate), id);
      await page.close();
    }
    console.log('PASS the design is carried to checkout');
    // The cookie banner never covers a design, even when it opened on the list.
    for (const width of [390, 1280]) {
      const page = await open(width, 800, null);
      await page.goto(origin + '/collections', { waitUntil: 'load' });
      await page.getByRole('region', { name: 'Cookies' }).waitFor();
      await page.locator('.tpl-actions a').first().click();
      await page.locator('#design_bar').waitFor();
      assert.equal(await page.getByRole('region', { name: 'Cookies' }).count(), 0);
      await page.waitForTimeout(1500);
      assert.equal(await page.getByRole('region', { name: 'Cookies' }).count(), 0);
      await page.close();
    }
    console.log('PASS no cookie banner on designs');
    const missing = await fetch(origin + '/collections/unknown');
    assert.equal(missing.status, 404);
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
