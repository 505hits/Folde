// Opens every envelope that carries a sentence, in several languages, on the real
// invitation. Needs a running site. CAPTURE=<folder> also saves pictures.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.TEST_BASE_URL || 'http://localhost:3115';
const ROYAL = 'https://kdcyugwruypwrmtllswt.supabase.co/storage/v1/object/public/invitation-assets/98032531-8029-42fd-8ba2-3f50d3ab7f3a/opening-animation-1777287974328.mp4';
const names = ['bordeaux', 'celestial-veil', 'champagne', 'chocolate', 'golden-palace', 'horizon-bordeaux', 'imperial-light', 'ivory-veil', 'ivory', 'oriental-palace', 'rose-veil', 'royal-blue', 'royal-bordeaux', 'royal-doves', 'sage', 'terracotta', 'royal'];
const others = ['en', 'es', 'it', 'de', 'pt', 'nl', 'ar', 'ru'];
const jobs = names.flatMap((name, i) => ['fr', others[i % 8], others[(i + 3) % 8]].map((language) => ({ name, language })));

(async () => {
  const browser = await chromium.launch();
  const failed = [];
  const worker = async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    for (let job; (job = jobs.shift());) {
      const { name, language } = job;
      try {
        await page.goto(`${base}/robots.txt`);
        await page.evaluate((data) => {
          document.body.innerHTML = '<iframe style="position:fixed;inset:0;width:100%;height:100%;border:0"></iframe>';
          const frame = document.querySelector('iframe');
          window.addEventListener('message', (e) => { if (e.data?.type === 'folde:invitation-preview-ready') frame.contentWindow.postMessage({ type: 'folde:invitation-preview', data }, location.origin); });
          frame.src = '/invitation-preview';
        }, { themeId: 'bordeaux', language, partner1: 'Anna', partner2: 'Tom', videos: { envelope: name === 'royal' ? ROYAL : `/videos/${name}.mp4`, hero: '/videos/hero/castle.mp4' } });
        const view = page.frameLocator('iframe');
        const film = view.locator('video[class*=envelopeVideo]');
        await film.waitFor();
        await film.evaluate((v) => new Promise((r) => { if (v.readyState >= 2) r(); else v.addEventListener('loadeddata', r, { once: true }); setTimeout(r, 15000); }));
        const original = language === (name === 'royal' ? 'en' : 'fr');
        assert.equal((await film.getAttribute('src')).includes('/clean/'), !original, 'film');
        const text = view.locator('[data-envelope-text]');
        assert.equal(await text.count(), original ? 0 : 1, 'sentence');
        await page.waitForTimeout(300);
        if (process.env.CAPTURE) await page.screenshot({ path: `${process.env.CAPTURE}/${name}-${language}.png` });
        if (!original) {
          const box = await text.locator('span, img').first().boundingBox();
          if (name !== 'royal') assert.ok(box.x > 8 && box.x + box.width < 382, `inside the screen ${JSON.stringify(box)}`);
          assert.ok(await text.locator('> div').evaluate((n) => Number(getComputedStyle(n).opacity)) > 0.98, 'visible at the start');
        }
        await view.locator('[class*=envelopeOverlay]').click({ position: { x: 195, y: 400 } });
        if (!original) await view.locator('[data-envelope-text] > div').evaluate((n) => new Promise((ok, ko) => { const end = Date.now() + 9000; const look = () => (!n.isConnected || Number(n.style.opacity) < 0.05 ? ok() : Date.now() > end ? ko(new Error('still visible')) : setTimeout(look, 60)); look(); }));
        await film.waitFor({ state: 'detached', timeout: 15000 });
        console.log('PASS', name, language);
      } catch (error) { failed.push(`${name} ${language}`); console.log('FAIL', name, language, error.message.split('\n')[0]); }
    }
    await page.close();
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  await browser.close();
  if (failed.length) { console.log('FAILED', failed.join(', ')); process.exit(1); }
  console.log('PASS all envelopes');
})();
