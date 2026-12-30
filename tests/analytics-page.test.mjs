import test from 'node:test';
import assert from 'node:assert/strict';
import { analyticsLocation, analyticsReferrer, shouldAskConsent } from '../src/lib/analytics-page.mjs';

const origin = 'https://folde-wedding.com';

test('analytics keeps campaign tags and drops private parameters', () => {
  assert.equal(analyticsLocation({ origin, pathname: '/fr', search: '?utm_source=tiktok&resume=secret&session_id=cs_1&utm_medium=bio' }), `${origin}/fr?utm_source=tiktok&utm_medium=bio`);
  assert.equal(analyticsLocation({ origin, pathname: '/checkout', search: '?resume=secret&partner1=Emma' }), `${origin}/checkout`);
  assert.equal(analyticsLocation({ origin, pathname: '/', search: '?utm_source=a@b.co' }), `${origin}/`);
});
test('analytics learns the referring site only', () => {
  assert.equal(analyticsReferrer('https://www.google.com/search?q=private', origin), 'https://www.google.com/');
  assert.equal(analyticsReferrer(`${origin}/checkout?resume=secret`, origin), '');
  for (const value of ['', undefined, 'not a url']) assert.equal(analyticsReferrer(value, origin), '');
});
test('consent is asked once, on public pages, away from payment', () => {
  for (const path of ['/', '/fr', '/blog/article', '/fr/affiliation', '/es/afiliados', '/affiliates', '/collections', '/fr/modeles-faire-part', '/es/plantillas-invitaciones']) assert.equal(shouldAskConsent(path, null), true, path);
  for (const path of ['/checkout', '/fr/checkout', '/success', '/packages', '/fr/tarifs', '/es/precios', '/dashboard', '/affiliate-dashboard', '/invite/couple', '/private-couple', '/guest-upload/couple', '/collections/rosas', '/fr/modeles-faire-part/rosas', '/es/plantillas-invitaciones/nacre']) assert.equal(shouldAskConsent(path, null), false, path);
  for (const choice of ['granted', 'denied']) assert.equal(shouldAskConsent('/', choice), false, choice);
  assert.equal(shouldAskConsent('/', 'granted', null, true), true);
  assert.equal(shouldAskConsent('/', 'granted', 'denied', true), false);
  assert.equal(shouldAskConsent('/', 'denied', null, true), false);
});
