const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const stripeMock = function () {
  return { initCheckoutElementsSdk() {
    const events = {};
    return {
      createPaymentElement() {
        return { on(name, callback) { if (name === 'ready') this.ready = callback; }, mount(el) { el.textContent = 'Card fixture'; this.ready({}); }, destroy() {} };
      },
      createExpressCheckoutElement(options) {
        window.walletOptions = options;
        return {
          on(name, callback) { events[name] = callback; },
          mount(el) {
            events.ready({});
            window.setMethod = name => {
              el.innerHTML = '<button>Wallet fixture</button>';
              el.firstChild.onclick = () => events.confirm({paymentType:name});
              events.availablepaymentmethodschange({paymentMethods:{[name]:{available:true}}});
            };
          },
          destroy() {}
        };
      },
      loadActions: async () => ({type:'success', actions:{confirm: async args => {
        // Real Stripe.js rule: the session already carries its return_url, so a
        // second address makes confirm() throw before any payment is attempted.
        if ('returnUrl' in (args || {})) throw new Error('You cannot provide `returnUrl` to confirm() when `return_url` was already provided when creating the Checkout Session.');
        window.confirmed = args?.expressCheckoutConfirmEvent?.paymentType || 'card';
        if (window.approve) return {type:'success', session:{}};
        return {type:'error',error:{message:'Simulated decline'}};
      }}})
    };
  }};
};
const origin = process.env.TEST_BASE_URL || 'http://localhost:3115';

(async () => {
  const browser = await chromium.launch();
  try {
    for (const method of ['applePay','googlePay','card']) {
      const width = 390, signed = true;
      const page = await browser.newPage({ viewport: { width, height: width === 320 ? 568 : 850 }, isMobile: width < 768 });
      page.setDefaultTimeout(20000);
      await page.route('**/*', route => {
        const request = route.request(), url = new URL(request.url());
        if (url.origin === 'https://js.stripe.com') return route.fulfill({contentType:'application/javascript',body:'window.Stripe='+stripeMock.toString()});
        if (url.origin !== origin) return route.abort();
        if (url.pathname === '/api/wedding') return route.fulfill({ json: { orders: [] } });
        if (url.pathname === '/api/create-checkout-session') return route.fulfill({ json:{clientSecret:'fixture',sessionId:'fixture',returnUrl:origin+'/success'} });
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
      await page.goto(origin+'/fr/tarifs',{waitUntil:'load',timeout:90000});
      await page.locator('button[class*=purchaseButton]').click();
      await page.waitForFunction(() => window.setMethod);
      if (method !== 'card') assert.equal(await page.evaluate(name => walletOptions.paymentMethods[name],method),'always');
      await page.getByText('Card fixture').waitFor();
      const pay = method === 'card' ? page.getByRole('button', { name: 'Confirmer le paiement' }) : page.getByText('Wallet fixture');
      if (method !== 'card') await page.evaluate(name => window.setMethod(name),method);
      await pay.click();
      await page.waitForFunction(name => window.confirmed === name,method);
      await page.getByText('Card fixture').waitFor();
      await page.getByText('Simulated decline').waitFor(); // Stripe's own reason, not our generic message
      await page.evaluate(() => { window.approve = true; });
      await pay.click();
      await page.waitForURL('**/success**', { timeout: 20000 });
      console.log('PASS',method);
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
