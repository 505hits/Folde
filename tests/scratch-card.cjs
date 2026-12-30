// Scratch card of the seven designs that have one, with a real touch screen and
// a mouse. Works on `next dev` or `next start`, port 3115.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const origin = process.env.TEST_BASE_URL || 'http://localhost:3115';

(async () => {
  const { SCRATCH_CARDS } = await import('../src/lib/scratch-designs.mjs');
  const browser = await chromium.launch();
  const check = async (id, touch) => {
    const page = await browser.newPage({ viewport: touch ? { width: 390, height: 780 } : { width: 1280, height: 800 }, isMobile: touch, hasTouch: touch });
    page.setDefaultTimeout(60000);
    await page.addInitScript(() => { try { localStorage.setItem('folde-consent', 'denied'); } catch {} });
    await page.goto(`${origin}/fr/modeles-faire-part/${id}`, { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    // Open the envelope.
    await page.locator('[class*=envelopeOverlay]').first().click({ position: { x: 150, y: 300 } });
    await page.waitForFunction(() => { const c = document.querySelector('[data-scratch-card] canvas'); if (!c) return false; const r = c.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === c; }, null, { timeout: 30000 });
    const card = page.locator('[data-scratch-card]');
    const canvas = card.locator('canvas');
    assert.match(await card.innerText(), /Grattez pour découvrir/i);
    const left = () => canvas.evaluate((c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 40) if (d[i] > 40) n += 1; return n; });
    const full = await left();
    assert(full > 1000, id + ' card is painted');
    if (process.env.CAPTURE) await page.screenshot({ path: `${process.env.CAPTURE}/card-${id}-${touch ? 'm' : 'd'}.png` });
    const box = await canvas.boundingBox();
    const cdp = touch && await page.context().newCDPSession(page);
    const stroke = async (y) => {
      const at = (i) => ({ x: box.x + box.width * (0.12 + i * 0.076), y: box.y + box.height * y });
      if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at(0)] }); else { await page.mouse.move(at(0).x, at(0).y); await page.mouse.down(); }
      for (let i = 1; i <= 10; i += 1) { if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [at(i)] }); else await page.mouse.move(at(i).x, at(i).y); }
      if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); else await page.mouse.up();
    };
    // Each stroke adds to the previous ones.
    await stroke(0.3);
    const one = await left();
    await stroke(0.45);
    const two = await left();
    assert(one < full * 0.95 && two < one * 0.95, `${id} strokes add up: ${full} ${one} ${two}`);
    assert.equal(await card.getAttribute('data-scratch-card'), 'covered');
    if (process.env.CAPTURE) await page.screenshot({ path: `${process.env.CAPTURE}/half-${id}-${touch ? 'm' : 'd'}.png` });
    for (const y of [0.6, 0.75, 0.18, 0.88]) await stroke(y);
    await page.locator('[data-scratch-card=revealed]').waitFor({ state: 'attached' });
    // Nothing is left in the way.
    await page.waitForTimeout(1000);
    assert.equal(await page.evaluate(() => { const c = document.querySelector('[data-scratch-card] canvas'); const r = c.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === c; }), false);
    if (process.env.CAPTURE) await page.screenshot({ path: `${process.env.CAPTURE}/done-${id}-${touch ? 'm' : 'd'}.png` });
    await page.close();
  };
  try {
    const jobs = Object.keys(SCRATCH_CARDS).flatMap((id) => [[id, true], [id, false]]);
    await Promise.all([0, 1, 2].map(async () => { while (jobs.length) { const job = jobs.shift(); await check(...job); console.log('PASS', job[0], job[1] ? 'touch' : 'mouse'); } }));
    // A phone can still scroll past the card without scratching, or reveal in one tap.
    const page = await browser.newPage({ viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true });
    await page.goto(`${origin}/collections/photoscratch`, { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    await page.locator('[class*=envelopeOverlay]').first().click({ position: { x: 150, y: 300 } });
    await page.waitForTimeout(7000);
    const cdp = await page.context().newCDPSession(page);
    const before = await page.evaluate(() => scrollY);
    await cdp.send('Input.synthesizeScrollGesture', { x: 10, y: 600, yDistance: -350, speed: 1200 });
    assert(await page.evaluate(() => scrollY) > before + 200, 'the page scrolls beside the card');
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await page.locator('[data-scratch-card] button').tap();
    await page.locator('[data-scratch-card=revealed]').waitFor({ state: 'attached' });
    console.log('PASS scroll and button');
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
