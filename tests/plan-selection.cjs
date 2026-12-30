const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const origin = process.env.TEST_BASE_URL || 'http://localhost:3115';

(async () => {
  const browser = await chromium.launch();
  try {
    for (const [plan,id] of [['expert','Custom'],['standard','essential']]) {
      const width = 390, signed = true;
      const page = await browser.newPage({ viewport: { width, height: width === 320 ? 568 : 850 }, isMobile: width < 768 });
      page.setDefaultTimeout(20000);
      await page.route('**/*', route => {
        const request = route.request(), url = new URL(request.url());
        if (url.origin !== origin) return route.abort();
        if (url.pathname === '/api/wedding') return route.fulfill({ json: { orders: [] } });
        if (url.pathname === '/api/create-checkout-session') return route.fulfill({ status:503, json:{error:'Test only'} });
        return request.method() === 'GET' ? route.continue() : route.abort();
      });
      await page.addInitScript(({ signed, origin }) => {
        if (location.origin !== origin || window !== window.top) return;
        if (!localStorage.selectedTemplate) localStorage.selectedTemplate = 'mochamousse';
        if (signed) localStorage.setItem('sb-pricing-test-auth-token', JSON.stringify({
          access_token: 'test-only', refresh_token: 'test-only', expires_at: Math.floor(Date.now()/1000)+3600,
          user: { id: 'fixture', email: 'test@example.invalid', user_metadata: {} }
        }));
      }, { signed, origin });
      await page.goto(origin + '/fr', {waitUntil:'load'});
      await page.waitForTimeout(900);
      await page.locator('[class*=pricingCard]').filter({has:page.locator('h3',{hasText:new RegExp(plan,'i')})}).first().locator('a').last().click();
      await page.waitForURL(/modeles-faire-part/);
      await page.goto(origin+'/fr/tarifs',{waitUntil:'load'});
      await page.locator('button[role=radio][aria-checked=true]').filter({hasText:new RegExp(plan,'i')}).waitFor({timeout:5000});
      const request=page.waitForRequest('**/api/create-checkout-session',{timeout:5000});
      await page.locator('button[class*=purchaseButton]').click();
      assert.equal((await request).postDataJSON().plan,id);
      console.log('PASS',plan,id);
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
