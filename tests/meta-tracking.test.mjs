import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { buildPurchaseEvent, sendMetaPurchase, checkoutTrackingMetadata, verifiedMetaPurchase } from '../src/lib/meta-conversions.mjs';
import { isTrackingPage, purchaseEventId, readCookie, trackMeta, trackMetaPurchase } from '../src/lib/meta-tracking.mjs';

const original = { ...process.env };
afterEach(() => {
  for (const key of ['NEXT_PUBLIC_META_PIXEL_ID', 'META_CAPI_ACCESS_TOKEN', 'META_TEST_EVENT_CODE']) {
    if (original[key] === undefined) delete process.env[key]; else process.env[key] = original[key];
  }
  delete globalThis.window; delete globalThis.document; delete globalThis.localStorage;
});
const paid = { id: 'cs_test_purchase', payment_status: 'paid', amount_total: 2990, currency: 'usd', metadata: { meta_consent: 'granted', meta_ua: 'browser', meta_fbp: 'fb.1.1700000000000.1234', userId: 'buyer-id', name: 'Private Name', email: 'private@example.org', venue: 'Private Venue' } };

test('purchase requires payment, consent, amount and currency', () => {
  assert.deepEqual(verifiedMetaPurchase(paid), { eventId: 'purchase_cs_test_purchase', value: 29.9, currency: 'USD' });
  for (const changes of [{ payment_status: 'unpaid' }, { amount_total: 0 }, { amount_total: '2990' }, { currency: null }, { metadata: {} }]) assert.equal(verifiedMetaPurchase({ ...paid, ...changes }), null);
});
test('server uses stable browser event ID, actual amount, and no wedding fields', () => {
  const event = buildPurchaseEvent(paid, 1700000100);
  assert.equal(event.event_id, purchaseEventId(paid.id));
  assert.equal(event.event_time, 1700000100);
  assert.equal(event.action_source, 'website');
  assert.deepEqual(event.custom_data, { value: 29.9, currency: 'USD' });
  assert.match(event.user_data.external_id[0], /^[a-f0-9]{64}$/);
  assert.doesNotMatch(JSON.stringify(event), /Private|private@example|buyer-id/);
});
test('checkout stores attribution only after explicit ad consent', () => {
  process.env.NEXT_PUBLIC_META_PIXEL_ID = '123';
  const req = cookie => new Request('https://folde-wedding.com/api/create-checkout-session', { headers: { cookie, 'user-agent': 'test browser' } });
  assert.deepEqual(checkoutTrackingMetadata(req('_fbp=fb.1.1700000000000.1234')), {});
  const data = checkoutTrackingMetadata(req('folde-ads-consent=granted; _fbp=fb.1.1700000000000.1234; _fbc=bad; folde_utm_campaign=wedding_us; folde_utm_source=private%40example.org'));
  assert.equal(data.meta_fbp, 'fb.1.1700000000000.1234');
  assert.equal(data.utm_campaign, 'wedding_us');
  assert.equal(data.meta_fbc, undefined); assert.equal(data.utm_source, undefined);
});
test('missing Meta configuration and unpaid sessions never send', async () => {
  delete process.env.NEXT_PUBLIC_META_PIXEL_ID; delete process.env.META_CAPI_ACCESS_TOKEN;
  const never = () => { throw Error('must not send'); };
  assert.deepEqual(await sendMetaPurchase(paid, 1, never), { skipped: true });
  process.env.NEXT_PUBLIC_META_PIXEL_ID = '123'; process.env.META_CAPI_ACCESS_TOKEN = 'test-only';
  assert.deepEqual(await sendMetaPurchase({ ...paid, payment_status: 'unpaid' }, 1, never), { skipped: true });
});
test('CAPI retries use same event ID and report failures for Stripe retry', async () => {
  process.env.NEXT_PUBLIC_META_PIXEL_ID = '123'; process.env.META_CAPI_ACCESS_TOKEN = 'test-only';
  const bodies = [];
  const send = async (url, options) => { assert.match(url, /\/123\/events$/); bodies.push(JSON.parse(options.body)); return { ok: true, json: async () => ({ events_received: 1 }) }; };
  await sendMetaPurchase(paid, 1700000100, send); await sendMetaPurchase(paid, 1700000100, send);
  assert.equal(bodies[0].data[0].event_id, bodies[1].data[0].event_id);
  assert.equal(bodies[0].test_event_code, undefined);
  await assert.rejects(sendMetaPurchase(paid, 1, async () => ({ ok: false })), /delivery failed/);
});
test('guest and private routes stay excluded in every locale', () => {
  for (const path of ['/invite/couple', '/fr/invite/couple', '/es/dashboard', '/guest-upload/couple', '/guest-gallery/couple', '/private-couple', '/fr/private-couple']) assert.equal(isTrackingPage(path), false, path);
  for (const path of ['/', '/fr', '/fr/modeles-faire-part', '/es/precios', '/checkout', '/success', '/blog/article']) assert.equal(isTrackingPage(path), true, path);
  assert.equal(readCookie('_fbc=%broken', '_fbc'), '');
});
test('browser never initializes Meta without ad consent or on a private link', () => {
  process.env.NEXT_PUBLIC_META_PIXEL_ID = '123';
  const calls = [];
  globalThis.window = { location: { pathname: '/checkout', search: '', hash: '' }, fbq: (...args) => calls.push(args) };
  globalThis.document = { cookie: '' };
  assert.equal(trackMeta('PageView'), false);
  document.cookie = 'folde-ads-consent=granted';
  window.location.search = '?resume=private';
  assert.equal(trackMeta('PageView'), false);
  assert.equal(calls.length, 0);
});
test('browser purchase deduplicates reloads and matches the webhook ID', () => {
  process.env.NEXT_PUBLIC_META_PIXEL_ID = '123';
  const calls = [], stored = new Map();
  globalThis.window = { location: { pathname: '/success', search: '?session_id=cs_test_purchase', hash: '' }, fbq: (...args) => calls.push(args) };
  globalThis.document = { cookie: 'folde-ads-consent=granted' };
  globalThis.localStorage = { getItem: k => stored.get(k), setItem: (k,v) => stored.set(k,v) };
  const purchase = verifiedMetaPurchase(paid);
  trackMetaPurchase(purchase); trackMetaPurchase(purchase);
  const sent = calls.filter(args => args[1] === 'Purchase');
  assert.equal(sent.length, 1);
  assert.equal(sent[0][3].eventID, buildPurchaseEvent(paid, 1).event_id);
});
