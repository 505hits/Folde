import test from 'node:test';
import assert from 'node:assert/strict';
import { DESIGNS, designDescription, designMeta, relatedDesigns } from '../src/lib/design-catalog.mjs';
import { unusedWording } from '../src/lib/signature-catalog.mjs';
import { withScratchCard } from '../src/lib/scratch-designs.mjs';
import { templateMedia } from '../src/lib/template-catalog.mjs';
import { equivalentPath, localizeHref } from '../src/lib/routes.mjs';

test('the collection lists every design once and mixes the two families', () => {
  assert.equal(DESIGNS.length, 46);
  assert.equal(new Set(DESIGNS.map((d) => d.id)).size, 46);
  for (const { id } of DESIGNS) assert.ok(templateMedia[id], `${id} can be edited in the dashboard`);
  const places = DESIGNS.flatMap((d, i) => (d.signature ? [i] : []));
  assert.equal(places.length, 11);
  assert.ok(places[0] < 3);
  for (let i = 1; i < places.length; i += 1) assert.ok([2, 3].includes(places[i] - places[i - 1]));
});
test('every design has its own title and description in each language', () => {
  for (const locale of ['en', 'fr', 'es']) {
    assert.equal(new Set(DESIGNS.map((d) => designMeta(d, locale).title)).size, 46);
    assert.equal(new Set(DESIGNS.map((d) => designMeta(d, locale).description)).size, 46);
    if (locale !== 'en') for (const d of DESIGNS) assert.notEqual(designDescription(d, locale), d.desc, `${d.id} ${locale}`);
  }
  for (const d of DESIGNS) assert.ok(!relatedDesigns(d).includes(d));
});
test('design pages are linked between languages', () => {
  assert.equal(equivalentPath('/collections/rosas', 'fr'), '/fr/modeles-faire-part/rosas');
  assert.equal(equivalentPath('/fr/modeles-faire-part/rosas', 'es'), '/es/plantillas-invitaciones/rosas');
  assert.equal(equivalentPath('/es/plantillas-invitaciones/rosas', 'en'), '/collections/rosas');
  assert.equal(localizeHref('fr', '/collections/rosas'), '/fr/modeles-faire-part/rosas');
});
test('the editor only hides wording an illustrated design does not show', () => {
  assert.deepEqual(unusedWording('rosas'), []);
  assert.deepEqual(unusedWording('nacre'), ['storyOrnament']);
});
test('only new choices of a scratch design get the card; other settings are kept', () => {
  assert.deepEqual(withScratchCard({ sections: { showMenu: false } }, 'photoscratch').sections, { showMenu: false, heroScratch: true });
  assert.equal(withScratchCard({ sections: { heroScratch: true } }, 'rosas').sections.heroScratch, false);
  const plain = { partner1: 'Anne' };
  assert.equal(withScratchCard(plain, 'rosas'), plain);
});
