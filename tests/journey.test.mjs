import test from 'node:test';
import assert from 'node:assert/strict';
import { ctaTarget } from '../src/lib/journey.mjs';

test('journey links map to one step in every language', () => {
  for (const [href, target] of [['/checkout?template=sage', 'checkout'], ['/fr/checkout', 'checkout'], ['/tarifs', 'pricing'], ['/fr/tarifs', 'pricing'], ['/es/plantillas-invitaciones', 'collections'], ['https://folde-wedding.com/packages#x', 'pricing']]) assert.equal(ctaTarget(href), target, href);
  for (const href of ['/', '/blog/article', '/invite/couple', 'https://example.org/checkout', '#as-seen-on', '', null, '/constructor']) assert.equal(ctaTarget(href), null, String(href));
});
