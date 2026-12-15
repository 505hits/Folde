import { test } from 'node:test';
import assert from 'node:assert/strict';
import { restorePricingPreview } from '../src/lib/pricing-preview.mjs';
import { templateMedia } from '../src/lib/template-catalog.mjs';

test('restores the selected design and its real catalog media', () => {
  const result = restorePricingPreview({ selectedTheme: 'bordeaux', name: 'Alice', partnerName: 'Sam' }, 'fr');
  assert.equal(result.themeId, 'bordeaux');
  assert.deepEqual(result.videos, templateMedia.bordeaux);
  assert.equal(result.partner1, 'Alice'); assert.equal(result.language, 'fr');
});
test('keeps the couple’s chosen media and content instead of demo assets', () => {
  const result = restorePricingPreview({ selectedTheme: 'sage', name: 'Ana', previewData: { partner1: 'Earlier name', language: 'es', date: '2027-06-12', ceremonyVenue: 'Saved venue', videos: { envelope: '/chosen-opening.mp4', hero: '/chosen-hero.mp4' }, sections: { showVenue: false } } }, 'en');
  assert.equal(result.partner1, 'Ana'); assert.equal(result.language, 'es');
  assert.equal(result.date, '2027-06-12'); assert.equal(result.ceremonyVenue, 'Saved venue');
  assert.equal(result.videos.hero, '/chosen-hero.mp4');
  assert.equal(result.videos.envelope, '/chosen-opening.mp4');
  assert.equal(result.sections.showVenue, false);
});
test('empty media falls back to the selected catalog and preview cannot poll a live wedding', () => {
  const draft = { selectedTheme: 'bordeaux', previewData: { slug: 'private-couple', previewMode: false, videos: { hero: '', envelope: null } } };
  const result = restorePricingPreview(draft);
  assert.deepEqual(result.videos, templateMedia.bordeaux);
  assert.equal(result.previewMode, true); assert.equal(result.slug, undefined);
  assert.equal(draft.previewData.slug, 'private-couple');
});
