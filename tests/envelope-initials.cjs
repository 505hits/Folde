// Opens every envelope that carries initials, on the real invitation. Needs a
// running site. CAPTURE=<folder> also saves the film at several moments.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.TEST_BASE_URL || 'http://localhost:3115';
const host = (name) => `https://${name}.thedigitalyes.com/video/envelope-open.mp4`;
const upload = (id) => `https://kdcyugwruypwrmtllswt.supabase.co/storage/v1/object/public/invitation-assets/98032531-8029-42fd-8ba2-3f50d3ab7f3a/opening-animation-${id}.mp4`;
const films = {
  bloom: host('savethedate-bloom'), photoscratch: host('savethedate-photo-scratch'), thelaceedit: host('savethedate-thelaceedit'), softscratch: host('soft-scratch'),
  tropical: 'https://savethedate-tropical.thedigitalyes.com/__l5e/assets-v1/276cb847-0eab-41c6-9ad6-30c90ab5ec34/envelope-open.mp4',
  majestic: 'https://majestic-template.thedigitalyes.com/assets/intro-video-Dhn3t98e.mp4', luxury: upload('1777314873141'), floral: upload('1777312876430'),
};
const still = 'https://savethedate-lejardin.thedigitalyes.com/__l5e/assets-v1/08254d3d-25f6-40e6-a54a-6bc01219ec3e/envelope-v2.jpg';
const couples = [['Sarah', 'Thomas', 'fr'], ['Élodie', 'Karim', 'es']];
const jobs = Object.entries({ ...films, still }).flatMap(([name, url]) => couples.map(([partner1, partner2, language]) => ({ name, url, partner1, partner2, language })));

(async () => {
  const browser = await chromium.launch();
  const failed = [];
  const worker = async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    for (let job; (job = jobs.shift());) {
      const { name, url, ...data } = job;
      try {
        await page.goto(`${base}/robots.txt`);
        await page.evaluate((sent) => {
          document.body.innerHTML = '<iframe style="position:fixed;inset:0;width:100%;height:100%;border:0"></iframe>';
          const frame = document.querySelector('iframe');
          window.addEventListener('message', (e) => { if (e.data?.type === 'folde:invitation-preview-ready') frame.contentWindow.postMessage({ type: 'folde:invitation-preview', data: sent }, location.origin); });
          frame.src = '/invitation-preview';
        }, { themeId: 'bordeaux', ...data, videos: { envelope: url, hero: '/videos/hero/castle.mp4' } });
        const view = page.frameLocator('iframe');
        const letters = view.locator('[data-envelope-initials]');
        const square = letters.locator('> div > div');
        await square.waitFor({ timeout: 40000 });
        const expected = name === 'softscratch' ? { fr: 'Réservez la date', es: 'Reserva la fecha' }[data.language] : { fr: 'S&T', es: 'E&K' }[data.language];
        assert.equal(await letters.getAttribute('data-envelope-initials'), expected);
        const inked = await square.locator('canvas').first().evaluate((c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++; return n / (c.width * c.height); });
        assert.ok(inked > 0.01, `letters are drawn (${inked})`);
        const film = view.locator('video[class*=envelopeVideo]');
        if (name === 'still') { if (process.env.CAPTURE) await page.screenshot({ path: `${process.env.CAPTURE}/still-${data.language}.png` }); console.log('PASS', name, data.language); continue; }
        await film.evaluate((v) => new Promise((r) => { if (v.readyState >= 2) r(); else v.addEventListener('loadeddata', r, { once: true }); setTimeout(r, 15000); }));
        if (process.env.CAPTURE) for (const at of [0, 0.6, 1.2, 1.8, 2.4, 3.2, 4]) {
          await film.evaluate((v, t) => new Promise((r) => { v.addEventListener('seeked', () => setTimeout(r, 120), { once: true }); v.currentTime = t; }), at);
          await page.screenshot({ path: `${process.env.CAPTURE}/${name}-${data.language}-${at}.png` });
        }
        await film.evaluate((v) => new Promise((r) => { v.addEventListener('seeked', () => setTimeout(r, 120), { once: true }); v.currentTime = 0.001; }));
        await view.locator('[class*=envelopeOverlay]').click({ position: { x: 195, y: 400 } });
        await square.evaluate((n) => new Promise((ok, ko) => { const end = Date.now() + 5000; const look = () => (n.style.transform.startsWith('matrix3d') ? ok() : Date.now() > end ? ko(new Error('letters do not move')) : requestAnimationFrame(look)); look(); }));
        await film.waitFor({ state: 'detached', timeout: 15000 });
        console.log('PASS', name, data.language);
      } catch (error) { failed.push(`${name} ${data.language}`); console.log('FAIL', name, data.language, error.message.split('\n')[0]); }
    }
    await page.close();
  };
  await Promise.all(Array.from({ length: 3 }, worker));
  await browser.close();
  if (failed.length) { console.log('FAILED', failed.join(', ')); process.exit(1); }
  console.log('PASS all initials');
})();
