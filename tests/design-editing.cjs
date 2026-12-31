// Opens the real dashboard with a paid order (every request is mocked), applies
// each design in turn, edits every field and checks the invitation follows.
// Needs `next dev` on port 3115 with NEXT_PUBLIC_SUPABASE_URL=https://pricing-test.supabase.co
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const origin = process.env.TEST_BASE_URL || 'http://localhost:3115';
const slug = 'anne-et-tom-fixture';
const LANES = 4;

// label of the field in the editor -> text the invitation must then show
const TEXTS = {
  'Partner 1 First Name': 'Zéphyrine', 'Partner 2 First Name': 'Barnabé', 'RSVP Deadline': 'QA-DEADLINE',
  'Venue / Estate Name': 'QA-VENUE', 'Reception Address (Live Address Assistance)': 'QA-ADDRESS',
};
const WORDING = ['storyOrnament', 'storyEyebrow', 'storyTitle', 'storyText', 'introTitle', 'introText', 'countdownEyebrow', 'countdownTitle', 'venueTitle', 'scheduleTitle', 'menuTitle', 'galleryTitle', 'giftTitle', 'giftText', 'giftButton'];
const keyOf = (label) => WORDING.find((word) => label.replace(/\s+/g, '').toLowerCase().startsWith(word.toLowerCase()));
const SECTIONS = { 'Introduction': 'QA-introText', 'Venue & Map': 'QA-ADDRESS', 'Schedule & Timeline': 'QA-EVENT', 'Accommodations & Hotels': 'QA-HOTEL', 'Wedding Menu': 'QA-DISH', 'Dress Code': 'QA-DRESS', 'Memories (Photo Slider)': 'QA-galleryTitle', 'Gift Message': 'QA-giftText', 'RSVP Form': 'QA-DEADLINE' };

const details = {
  partner1: 'Anne', partner2: 'Tom', date: 'June 18, 2031', time: '14:00', language: 'en', themeId: 'bordeaux',
  ceremonyVenue: 'Paris', receptionVenue: 'Paris', videos: { envelope: '/videos/bordeaux.mp4', hero: '/videos/hero/kissing-couple.mp4' }, images: {},
  timeline: [{ time: '14:00', title: 'Lunch' }], accommodations: [{ name: 'Hotel', price: '1' }], menu: [{ course: 'Main', dish: 'Fish' }],
  dressCode: { text: '' }, giftLink: 'https://example.invalid/list', sections: {}, gallery: [],
};

async function open(browser, ids) {
  const page = await browser.newPage({ viewport: { width: 1500, height: 950 } });
  page.setDefaultTimeout(30000);
  let order = { id: 'o1', slug, user_email: 'test@example.invalid', couple: 'Anne et Tom', plan: 'Standard', status: 'Live', paid: true, theme: 'bordeaux', created_at: '2030-01-01T00:00:00Z', details };
  const saved = { current: null };
  await page.route('**/*', (route) => {
    const request = route.request(), url = new URL(request.url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname === '/api/wedding') {
      if (request.method() === 'PATCH') {
        const body = request.postDataJSON();
        saved.current = body.details;
        order = { ...order, details: { ...order.details, ...body.details, _draftVersion: (order.details._draftVersion || 0) + 1 } };
        return route.fulfill({ json: { order } });
      }
      return route.fulfill({ json: { orders: [order] } });
    }
    if (url.pathname.startsWith('/api/')) return route.fulfill({ json: { success: true, guests: [], photos: [] } });
    if (/\.(mp4|webm|mp3)$/.test(url.pathname)) return route.abort();
    return request.method() === 'GET' ? route.continue() : route.abort();
  });
  await page.addInitScript((origin) => {
    if (location.origin !== origin || top !== window) return;
    localStorage.setItem('folde-consent', 'denied');
    localStorage.setItem('folde-review-o1', JSON.stringify({ done: true })); // the review question would cover the page
    localStorage.setItem('sb-pricing-test-auth-token', JSON.stringify({ access_token: 'fixture', refresh_token: 'fixture', token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id: 'fixture', email: 'test@example.invalid', user_metadata: {} } }));
  }, origin);
  await page.goto(origin + '/dashboard', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.locator('#edit-details').waitFor({ timeout: 120000 });
  return { page, saved, ids };
}

const shown = (page) => page.locator('#dashboard-preview').evaluate((el) => ({ text: el.textContent, html: el.innerHTML }));

async function lane({ page, saved, ids }) {
  const field = (label) => page.locator('#edit-details div').filter({ has: page.locator('> label', { hasText: label }) }).last().locator('input').first();
  for (const [label, value] of Object.entries(TEXTS)) await field(label).fill(value);
  const inputs = (id) => page.locator(id);
  await inputs('#edit-program input').nth(1).fill('QA-EVENT');
  await page.locator('#edit-details input[type=time]').fill('15:45');
  await page.getByPlaceholder('Hotel Name').first().fill('QA-HOTEL');
  await page.getByPlaceholder('Dish Description').first().fill('QA-DISH');
  await page.getByPlaceholder('e.g. Formal attire, pastel colors...').fill('QA-DRESS');
  const wording = page.locator('div').filter({ has: page.locator('> h2', { hasText: 'Design-specific wording' }) }).last();
  const labels = await wording.locator('label').allTextContents();
  const report = [];
  const showAll = page.getByRole('button', { name: /Show all designs/ });
  if (await showAll.count()) await showAll.click();
  const names = await page.locator('#edit-design [class*=tplCard]').evaluateAll((cards) => cards.map((card) => [card.querySelector('a').getAttribute('href').split('/').pop(), card.querySelector('strong').textContent]));
  const mine = names.filter((_, i) => i % LANES === ids);
  for (let i = 0; i < labels.length; i += 1) {
    const box = wording.locator('input,textarea').nth(i);
    await box.fill('QA-' + keyOf(labels[i]));
  }
  for (const [id, name] of mine) {
    const problems = [];
    const card = page.locator('#edit-design [class*=tplCard]').filter({ has: page.locator(`a[href$="/${id}"]`) });
    await card.locator('button').first().click();
    await page.waitForFunction((id) => document.querySelector(`#edit-design a[href$="/${id}"]`)?.closest('[class*=tplCard]')?.dataset.active === 'true', id);
    // Illustrated designs load on demand.
    await page.waitForFunction(() => document.querySelector('#dashboard-preview').textContent.includes('QA-storyText'), null, { timeout: 15000 }).catch(() => problems.push('story never shown'));
    // Every wording field offered for this design must appear on it.
    const offered = (await wording.locator('label').allTextContents()).map(keyOf);
    await page.locator('#edit-sections input[value=countdown]').check();
    let view = await shown(page);
    const upper = view.text.toUpperCase();
    for (const value of [...Object.values(TEXTS), 'QA-EVENT', 'QA-HOTEL', 'QA-DISH', 'QA-DRESS', ...offered.map((w) => 'QA-' + w)]) if (!upper.includes(value.toUpperCase())) problems.push('not shown: ' + value);
    // Sections can be hidden, then shown again.
    for (const [label, marker] of Object.entries(SECTIONS)) {
      const box = page.locator('#edit-sections label').filter({ hasText: label }).locator('input[type=checkbox]');
      await box.uncheck();
      view = await shown(page);
      if (view.text.includes(marker)) problems.push('cannot hide: ' + label);
      await box.check();
    }
    // Date section: only the choices offered must work.
    const radios = page.locator('#edit-sections input[type=radio]');
    const seen = {};
    for (let r = 0; r < await radios.count(); r += 1) {
      const value = await radios.nth(r).getAttribute('value');
      await radios.nth(r).check();
      view = await shown(page);
      seen[value] = { countdown: /QA-countdownTitle/.test(view.text), clock: /Sec/i.test(view.text), scratch: /scratch/i.test(view.text) };
    }
    if (seen.none?.clock) problems.push('cannot hide the countdown');
    if (seen.countdown && !seen.countdown.clock) problems.push('countdown not shown');
    if (seen.reveal && seen.reveal.clock) problems.push('scratch date offered but not available');
    if (await radios.count()) await radios.first().check();
    // Saved with the design, and nothing the couple typed is lost.
    await page.waitForTimeout(700);
    if (saved.current?.themeId !== id) problems.push('design not saved');
    if (Boolean(saved.current?.sections?.heroScratch) !== Boolean(SCRATCH_CARDS[id])) problems.push('scratch card setting');
    if (saved.current?.time !== '15:45') problems.push('time lost');
    if (saved.current?.partner1 !== 'Zéphyrine') problems.push('names lost');
    report.push([id, name, problems]);
    console.log((problems.length ? 'FAIL ' : 'ok   ') + id + (problems.length ? ' — ' + problems.join('; ') : ''));
  }
  return report;
}

let SCRATCH_CARDS;
(async () => {
  ({ SCRATCH_CARDS } = await import('../src/lib/scratch-designs.mjs'));
  const browser = await chromium.launch();
  try {
    const first = await open(browser, 0);
    const others = await Promise.all([1, 2, 3].map((n) => open(browser, n)));
    const report = (await Promise.all([first, ...others].map(lane))).flat();
    console.log(`${report.length} designs, ${report.filter((r) => r[2].length).length} with a problem`);
    assert.equal(report.filter((r) => r[2].length).length, 0);
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
