import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SHARE_COPY, shareCopy, invitationLanguage } from '../src/lib/share-copy.mjs';

const dashboard = readFileSync(new URL('../src/app/dashboard/page.js', import.meta.url), 'utf8');

test('every language offered in the dashboard has its own share texts', () => {
  const select = dashboard.slice(dashboard.indexOf("handleChange('language'"));
  const offered = [...select.slice(0, select.indexOf('</select>')).matchAll(/<option value="(\w+)"/g)].map((m) => m[1]);
  assert.equal(offered.length, 8);
  assert.deepEqual(offered.sort(), Object.keys(SHARE_COPY).sort());
  for (const field of ['message', 'title', 'description', 'subject', 'email', 'sms']) assert.equal(new Set(offered.map((l) => SHARE_COPY[l][field])).size, 8);
});
test('the published language wins, and unknown values fall back to English', () => {
  assert.equal(invitationLanguage({ language: 'es', publishedData: { language: 'fr' } }), 'fr');
  assert.equal(invitationLanguage({ language: 'es' }), 'es');
  assert.equal(invitationLanguage(undefined), 'en');
  for (const value of [undefined, null, 'xx', 'constructor']) assert.equal(shareCopy(value), SHARE_COPY.en);
});
