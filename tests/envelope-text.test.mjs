import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { localizedEnvelope, textOpacity } from '../src/lib/envelope-text.mjs';

const FRENCH = ['bordeaux', 'celestial-veil', 'champagne', 'chocolate', 'golden-palace', 'horizon-bordeaux', 'imperial-light', 'ivory-veil', 'ivory', 'oriental-palace', 'rose-veil', 'royal-blue', 'royal-bordeaux', 'royal-doves', 'sage', 'terracotta'];
const ROYAL = 'https://kdcyugwruypwrmtllswt.supabase.co/storage/v1/object/public/invitation-assets/98032531-8029-42fd-8ba2-3f50d3ab7f3a/opening-animation-1777287974328.mp4';
const LANGUAGES = ['en', 'fr', 'es', 'it', 'de', 'pt', 'nl', 'ar', 'ru'];
const file = (url) => existsSync(new URL(`../public${url}`, import.meta.url));

test('guests who read the language of the film keep the original film', () => {
  for (const name of FRENCH) assert.deepEqual(localizedEnvelope(`/videos/${name}.mp4`, 'fr'), { src: `/videos/${name}.mp4`, poster: null, text: null });
  assert.equal(localizedEnvelope(ROYAL, 'en').src, ROYAL);
});

test('every other language has its film, picture and sentence', () => {
  for (const url of [...FRENCH.map((name) => `/videos/${name}.mp4`), ROYAL]) for (const language of LANGUAGES) {
    const { src, poster, text } = localizedEnvelope(url, language);
    if (!text) continue;
    assert.ok(file(src) && file(poster) && file(text.mask || text.picture), `${url} ${language}`);
    if (!text.mask) continue;
    // Tall phones crop the sides of the film: about 82 % of its width stays in view.
    assert.ok(text.x - text.width / 2 > 0.09 && text.x + text.width / 2 < 0.91, `${url} ${language} fits`);
  }
});

test('still envelopes, unknown languages and other films', () => {
  assert.equal(localizedEnvelope('/images/envelope-posters/ivory.webp', 'es').src, '/images/envelope-posters/clean/ivory.webp');
  assert.match(localizedEnvelope('/videos/bordeaux.mp4').text.mask, /open-en/);
  assert.match(localizedEnvelope('/videos/royal-doves.mp4#t=0.001', 'es').text.mask, /enter-es/);
  for (const url of ['/videos/hero/castle.mp4', 'https://example.com/videos/ivory.mp4', '', undefined]) assert.deepEqual(localizedEnvelope(url, 'en'), { src: url, poster: null, text: null });
});

test('the sentence is there at the start and gone once the envelope is open', () => {
  for (const url of [...FRENCH.map((name) => `/videos/${name}.mp4`), ROYAL]) {
    const { text } = localizedEnvelope(url, 'es');
    assert.equal(textOpacity(text, 0), 1);
    assert.equal(textOpacity(text, 60), 0);
  }
});
