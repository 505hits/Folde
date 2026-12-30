// Follows an ad click on a phone: landing, consent, invitation funnel. Run it
// like checkout-journey.cjs, on a build made with NEXT_PUBLIC_META_PIXEL_ID set.
// Meta and Google are intercepted: nothing leaves the computer.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const origin = process.env.TEST_BASE_URL || 'http://localhost:3115';
const click = 'IwZXh0bgNhZW0BMABhZGlk_aem_' + 'x'.repeat(220);

(async () => {
  const browser = await chromium.launch();
  try {
    for (const accept of [true, false]) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await context.newPage();
      page.setDefaultTimeout(20000);
      const external = [], meta = [], ga = [];
      await page.exposeFunction('recordMeta', call => meta.push(call));
      await page.exposeFunction('recordGa', call => ga.push(call));
      await page.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.origin === origin) return route.request().method() === 'GET' ? route.continue() : route.abort();
        external.push(url.hostname);
        if (url.hostname === 'connect.facebook.net') return route.fulfill({ contentType: 'text/javascript', body: 'const q=fbq.queue.splice(0);fbq.callMethod=(...a)=>recordMeta([...a,location.href]);q.forEach(a=>fbq.callMethod(...a));' });
        if (url.hostname === 'www.googletagmanager.com') return route.fulfill({ contentType: 'text/javascript', body: 'const s=a=>recordGa(JSON.parse(JSON.stringify([...a])));dataLayer.forEach(s);const p=dataLayer.push.bind(dataLayer);dataLayer.push=a=>{s(a);return p(a)};' });
        return route.abort();
      });
      await page.goto(`${origin}/fr?utm_source=instagram&utm_medium=paid&utm_campaign=lancement&utm_content=video1&fbclid=${click}`, { waitUntil: 'domcontentloaded' });
      const banner = page.locator('section[aria-label=Cookies]');
      await banner.waitFor();
      assert.match(await banner.innerText(), /Google Analytics[\s\S]*Meta/);
      assert.equal(external.some(host => /facebook|googletag/.test(host)), false, 'nothing before consent');
      await banner.getByRole('button', { name: accept ? 'Accepter' : 'Refuser', exact: true }).tap();
      if (accept) await page.waitForFunction(() => window.fbq?.callMethod);
      await page.waitForTimeout(700);
      await page.locator('input[name=partner1]:visible').first().fill('Anna');
      await page.locator('input[name=partner2]:visible').first().fill('Tom');
      await page.locator('form:has(input[name="partner1"]) button[type="submit"]:visible').first().tap();
      await page.locator('input[type=date]:visible').first().waitFor();
      await page.waitForFunction(() => !location.search.includes('partner'));
      assert.equal(await page.locator('input[name=name]').inputValue(), 'Anna');
      await page.waitForTimeout(500);
      await page.locator('input[type=date]:visible').first().fill('2031-04-04');
      await page.locator('main footer button').first().tap();
      await page.locator('[data-option="env_rosas"]').waitFor();
      await page.waitForTimeout(500);
      if (!accept) {
        assert.equal(external.some(host => /facebook|googletag/.test(host)), false, 'nothing after a refusal');
        assert.equal((await context.cookies()).some(cookie => /^_fb|utm/.test(cookie.name)), false);
      } else {
        const events = meta.filter(call => /^track/.test(call[0])).map(call => call[1]);
        assert.deepEqual(events, ['PageView', 'PageView', 'CustomizeProduct']);
        assert.equal(/Anna|Tom|partner/.test(JSON.stringify(meta)), false, 'no names reach Meta');
        const cookies = Object.fromEntries((await context.cookies()).map(cookie => [cookie.name, decodeURIComponent(cookie.value)]));
        assert.ok(cookies._fbc?.endsWith(`.${click}`));
        assert.equal(cookies.folde_utm_content, 'video1');
        const names = ga.filter(call => call[0] === 'event').map(call => call[1]);
        for (const name of ['page_view', 'start_invitation', 'funnel_step', 'start_customization']) assert.ok(names.includes(name), name);
        const first = ga.find(call => call[1] === 'page_view')[2];
        assert.match(first.page_location, /utm_source=instagram.*utm_content=video1/);
        assert.equal(/Anna|Tom|fbclid/.test(JSON.stringify(ga)), false);
      }
      console.log('PASS', accept ? 'accepted: ' + JSON.stringify(meta.filter(c => /^track/.test(c[0])).map(c => c[1])) : 'refused: nothing sent');
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
