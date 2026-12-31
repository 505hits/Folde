// The WhatsApp button and the link preview card follow the invitation language.
// Needs a build made and started with NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:3199
// and SUPABASE_SERVICE_ROLE_KEY=local (this script plays the database).
const assert = require('node:assert/strict');
const http = require('node:http');
const { chromium } = require('playwright');
const origin = process.env.TEST_BASE_URL || 'http://localhost:3123';
(async () => {
  const { SHARE_COPY } = await import('../src/lib/share-copy.mjs');
  const queries = [];
  const db = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    queries.push(url.searchParams.get('select'));
    const slug = (url.searchParams.get('slug') || '').replace('eq.', '');
    res.setHeader('content-type', 'application/json');
    if (slug === 'broken') { res.statusCode = 500; return res.end('{"message":"down"}'); }
    const language = slug.replace('wedding-', '');
    res.end(JSON.stringify(slug === 'unknown' ? [] : [{ published: language, draft: 'en' }]));
  }).listen(3199, '127.0.0.1');
  const browser = await chromium.launch();
  try {
    const card = async (slug) => {
      const response = await fetch(`${origin}/invite/${slug}`, { headers: { 'user-agent': 'WhatsApp/2.23.20.0' } });
      assert.equal(response.status, 200);
      const head = (await response.text()).split('</head>')[0];
      return (name) => head.match(new RegExp(`<meta property="${name}" content="([^"]*)"`))?.[1].replaceAll('&#x27;', "'").replaceAll('&amp;', '&');
    };
    for (const [language, copy] of Object.entries(SHARE_COPY)) {
      const meta = await card(`wedding-${language}`);
      assert.equal(meta('og:title'), copy.title);
      assert.equal(meta('og:description'), copy.description);
    }
    for (const slug of ['broken', 'unknown']) assert.equal((await card(slug))('og:title'), SHARE_COPY.en.title);
    assert.ok(queries.every((select) => select === 'published:details->publishedData->>language,draft:details->>language'), 'only the language is read');
    console.log('PASS preview card in 8 languages, English when the database fails');
    await Promise.all(Object.entries(SHARE_COPY).map(async ([language, copy]) => {
      const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
      const order = { id: 'o1', slug: 'fixture', user_email: 'test@example.invalid', couple: 'Anne et Tom', plan: 'Standard', status: 'Live', paid: true, theme: 'bordeaux', created_at: '2030-01-01T00:00:00Z', details: { partner1: 'Anne', partner2: 'Tom', themeId: 'bordeaux', language, videos: {}, images: {}, sections: {} } };
      await page.route('**/*', (route) => {
        const url = new URL(route.request().url());
        if (url.origin !== origin || /\.(mp4|webm|mp3)$/.test(url.pathname)) return route.abort();
        if (url.pathname === '/api/wedding') return route.fulfill({ json: { orders: [order] } });
        if (url.pathname.startsWith('/api/')) return route.fulfill({ json: { success: true, guests: [], photos: [] } });
        return route.continue();
      });
      await page.addInitScript((origin) => {
        if (location.origin !== origin || top !== window) return;
        localStorage.setItem('folde-consent', 'denied');
        localStorage.setItem('folde-review-o1', JSON.stringify({ done: true }));
        localStorage.setItem('sb-127-auth-token', JSON.stringify({ access_token: 'fixture', refresh_token: 'fixture', token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id: 'fixture', email: 'test@example.invalid', user_metadata: {} } }));
      }, origin);
      await page.goto(`${origin}/dashboard`, { waitUntil: 'domcontentloaded' });
      await page.getByRole('button', { name: /Share My Site/ }).first().click();
      const href = await page.locator('a[href*="api.whatsapp.com"]').getAttribute('href');
      assert.equal(new URL(href).searchParams.get('text'), `${copy.message} ${origin}/invite/fixture`);
      const body = async (scheme) => new URLSearchParams((await page.locator(`a[href^="${scheme}:"][href*="body="]`).getAttribute('href')).split('?')[1]);
      const mail = await body('mailto');
      assert.equal(mail.get('subject'), copy.subject);
      assert.equal(mail.get('body'), `${copy.email} ${origin}/invite/fixture`);
      assert.equal((await body('sms')).get('body'), `${copy.sms} ${origin}/invite/fixture`);
      await page.close();
    }));
    console.log('PASS WhatsApp, email and text messages in 8 languages');
  } finally { await browser.close(); db.close(); }
})().catch((error) => { console.error(error); process.exit(1); });
