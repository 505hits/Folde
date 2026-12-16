const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const origin = 'http://localhost:3115';

(async () => {
  const browser = await chromium.launch();
  try {
    for (const google of [false, true]) {
      const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true});
      const session = {access_token:'fixture', refresh_token:'fixture', expires_in:3600,
        expires_at:Math.floor(Date.now()/1000)+3600,token_type:'bearer',
        user:{id:'fixture',email:'test@example.invalid',user_metadata:{}}};
      let saves = 0;
      await page.route('**/*', async route => {
        const url = new URL(route.request().url());
        if (url.origin === 'https://pricing-test.supabase.co' && url.pathname === '/auth/v1/token')
          return route.fulfill({json:session,headers:{'access-control-allow-origin':origin}});
        if (url.origin !== origin) return route.abort();
        if (url.pathname === '/api/wedding') return route.fulfill({json:{orders:[]}});
        if (url.pathname === '/api/send-preview') {
          saves++;
          await new Promise(resolve => setTimeout(resolve,3000));
          return route.fulfill({json:{saved:true}});
        }
        return route.request().method()==='GET' ? route.continue() : route.abort();
      });
      await page.addInitScript(({google,session,origin}) => {
        if (location.origin !== origin || top !== window) return;
        if (google) {
          localStorage.setItem('sb-pricing-test-auth-token',JSON.stringify(session));

        }
        window.monitor = google;
        window.sawForm = false;
        new MutationObserver(() => {
          if (window.monitor && document.querySelector('input[type=date]')) window.sawForm = true;
        }).observe(document,{childList:true,subtree:true});
      }, {google,session,origin});
      const token = Buffer.from(JSON.stringify({name:'Anne',partnerName:'Tom',selectedTheme:'mochamousse',previewDate:'2031-04-04'})).toString('base64url');
      await page.goto(origin+'/checkout?'+(google?'continue=1&resume='+token:'template=mochamousse&partner1=Anne&partner2=Tom'),{waitUntil:'domcontentloaded'});
      if (!google) {
        const next = () => page.locator('main footer button').first().click();
        await page.locator('input[type=date]').fill('2031-04-04');
        await next();
        await page.locator('input[type=email]').fill(session.user.email);
        await next();
        await page.locator('input[type=password]').fill('fixture-test');
        await page.evaluate(() => {window.monitor=true;});
        await next();
      }
      await page.locator('main[role=status]').waitFor({timeout:9000});
      await page.waitForURL(/packages/,{timeout:20000,waitUntil:'commit'});
      assert.equal(await page.evaluate(() => window.sawForm),false);
      assert.equal(saves,1);
      console.log('PASS', google?'OAuth return':'password');
      await page.close();
    }
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
