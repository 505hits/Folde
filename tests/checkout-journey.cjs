const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const origin = process.env.TEST_BASE_URL || 'http://localhost:3115';

(async () => {
  const browser = await chromium.launch();
  try {
    for (const [width, fixed, signed] of [[320,false,false],[390,false,true],[390,true,false],[320,true,true],[390,false,false],[1280,true,true],[1280,false,true],[1280,true,false],[1280,false,false]]) {
      const page = await browser.newPage({ viewport: { width, height: width === 320 ? 568 : 850 }, isMobile: width < 768 });
      page.setDefaultTimeout(20000);
      const stable = async () => {
        assert.deepEqual(await page.evaluate(() => [
          visualViewport.scale, document.documentElement.scrollWidth > innerWidth,
          document.activeElement.tagName === 'INPUT'
        ]), [1, false, false]);
      };
      const checkInput = async input => {
        assert(await input.evaluate(el => parseFloat(getComputedStyle(el).fontSize) >= 16 && el.getBoundingClientRect().right <= innerWidth));
      };
      let draft;
      await page.route('**/*', route => {
        const request = route.request(), url = new URL(request.url());
        if (url.origin !== origin) return route.abort();
        if (url.pathname === '/api/wedding') return route.fulfill({ json: { orders: [] } });
        if (url.pathname === '/api/send-preview') {
          draft = request.postDataJSON().draft;
          return route.fulfill({ json: { saved: true } });
        }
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
      console.log('Checking', width, fixed, signed);
      await page.goto(origin + '/checkout' + (fixed ? '?template=mochamousse' : '?partner1=Anne&partner2=Tom'), {waitUntil:'domcontentloaded',timeout:90000});
      const mobile = width < 768;
      const next = () => page.locator(mobile ? 'main footer button' : '.checkout-main-btn').first().click();
      const date = page.locator('input[type=date]:visible').first();
      await date.waitFor();
      const names = page.locator(mobile ? 'input[name=name],input[name=partnerName]' : '.checkout-grid input[type=text]');
      if (fixed) {
        await names.nth(0).fill('Anne');
        await names.nth(1).fill('Tom');
      } else assert.equal(await names.first().inputValue(),'Anne');
      await date.fill('2031-04-04');
      if (mobile && !fixed) {
        await next();
        for (const id of ['env_rosas','hero_orange']) {
          const choice = page.locator('[data-option="'+id+'"]');
          await choice.click();
          assert.equal(await choice.getAttribute('aria-pressed'), 'true');
          await next();
        }
        const venue = page.getByPlaceholder('Venue name, city or full address');
        await venue.waitFor();
        await checkInput(venue);
        await venue.fill('Paris');
      }
      if (!mobile) assert.equal(await page.getByText('Envelope Animation',{exact:true}).isVisible(), !fixed);
      await next();
      if (signed) {
        await page.waitForURL(/packages/, {waitUntil:'commit'});
        assert.equal(draft.selectedTheme, fixed ? 'mochamousse' : 'bordeaux');
        assert.equal(draft.name, 'Anne');
        if (mobile && !fixed) {
          assert.equal(draft.selectedEnvelope,'env_rosas');
          assert.equal(draft.selectedHeroVideo,'hero_orange');
        }
        await page.goBack({waitUntil:'domcontentloaded'});
        await date.waitFor();
        assert.equal(new URL(page.url()).searchParams.get('template'), draft.selectedTheme);
        assert.equal(await page.locator(mobile ? 'input[type=email]:visible' : 'input[placeholder="you@example.com"]:visible').count(),0);
        if (mobile && !fixed) {
          await next();
          await page.locator('[data-option="env_rosas"][aria-pressed=true]').waitFor();
        }
      } else {
        if (!fixed) {
          await page.locator('[data-invitation-reveal]').waitFor();
          await stable();
          if (process.env.CAPTURE && mobile) {
            await page.waitForTimeout(2050);
            await page.screenshot({ path: '../reveal-' + width + '.png' });
          }
        }
        const email = page.getByPlaceholder('you@example.com').first();
        if (!mobile) {
          // The venue has its own screen: never mixed with the sign-in form.
          const venue = page.getByPlaceholder('Venue name, city or full address');
          await venue.waitFor();
          assert.equal(await email.count(), 0);
          await venue.fill('Paris');
          await page.getByRole('button', { name: /continue/i }).click();
          await email.waitFor();
          assert.equal(await venue.count(), 0);
        }
        await email.waitFor();
        await stable();
        await checkInput(email);
        if (mobile) {
          await email.fill('bad-email');
          await next();
          await page.getByRole('alert').first().waitFor();
          await email.fill('trial@example.invalid');
          await next();
          const password = page.locator('input[type=password]');
          await password.waitFor();
          await stable();
          await checkInput(password);
          assert(await password.evaluate(el => el.getBoundingClientRect().bottom <= document.querySelector('main footer').getBoundingClientRect().top), 'Password should clear the footer');
          await email.fill('updated@example.invalid');
          if (process.env.CAPTURE) await page.screenshot({ path: '../login-' + width + '.png' });
        }
      }
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
