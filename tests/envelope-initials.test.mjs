import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { initialOf } from '../src/lib/envelope-initials.mjs';
import { localizedEnvelope } from '../src/lib/envelope-text.mjs';

const host = (name) => `https://${name}.thedigitalyes.com/video/envelope-open.mp4`;
const upload = (id) => `https://kdcyugwruypwrmtllswt.supabase.co/storage/v1/object/public/invitation-assets/98032531-8029-42fd-8ba2-3f50d3ab7f3a/opening-animation-${id}.mp4`;
const films = {
  bloom: host('savethedate-bloom'), photoscratch: host('savethedate-photo-scratch'), thelaceedit: host('savethedate-thelaceedit'),
  tropical: 'https://savethedate-tropical.thedigitalyes.com/__l5e/assets-v1/276cb847-0eab-41c6-9ad6-30c90ab5ec34/envelope-open.mp4',
  majestic: 'https://majestic-template.thedigitalyes.com/assets/intro-video-Dhn3t98e.mp4', luxury: upload('1777314873141'), floral: upload('1777312876430'),
};
const couple = { partner1: 'Élodie', partner2: 'jean-Marc' };

test('a first name gives its capital letter, in any alphabet', () => {
  assert.deepEqual(['Élodie', ' çelik', 'жанна', 'أحمد', 'Øyvind', 'ßa', '', undefined, '💍 Anna', 'Partner #1', 'Partner 2'].map(initialOf), ['E', 'C', 'Ж', 'أ', 'Ø', 'S', '', '', 'A', '', '']);
});

test('every envelope with initials shows those of the couple', () => {
  for (const [name, url] of Object.entries(films)) {
    const shown = localizedEnvelope(url, 'fr', couple);
    assert.equal(shown.src, `/videos/clean/${name}.mp4`);
    assert.deepEqual(shown.initials.content, { first: 'E', second: 'J' });
    for (const file of [shown.src, shown.poster, shown.initials.motion]) assert.ok(existsSync(`public${file}`), file);
    const motion = JSON.parse(readFileSync(`public${shown.initials.motion}`));
    assert.equal(motion.o.length, shown.initials.style.looks.length);
    for (const layer of motion.o) assert.equal(layer.length, motion.h.length);
  }
  for (const name of ['savethedate-lejardin', 'savethedate-oasisroyale', 'savethedate-floral']) assert.equal(localizedEnvelope(host(name), 'en', couple).src, '/videos/clean/bloom.mp4');
  const still = localizedEnvelope('https://savethedate-lejardin.thedigitalyes.com/__l5e/assets-v1/08254d3d-25f6-40e6-a54a-6bc01219ec3e/envelope-v2.jpg', 'en', couple);
  assert.ok(existsSync(`public${still.src}`)); assert.equal(still.initials.motion, null);
});

test('one name gives one letter, no name keeps the original film', () => {
  assert.deepEqual(localizedEnvelope(films.bloom, 'fr', { ...couple, showPartner2: false }).initials.content, { first: 'E', second: '' });
  assert.deepEqual(localizedEnvelope(films.bloom, 'fr', { partner1: '', partner2: 'Tom' }).initials.content, { first: 'T', second: '' });
  for (const names of [undefined, {}, { partner1: '', partner2: '' }]) assert.deepEqual(localizedEnvelope(films.bloom, 'fr', names), { src: films.bloom, poster: null, text: null });
});

test('"Save the date" follows the language', () => {
  for (const name of ['soft-scratch', 'savethedate-lacephotoscratch']) {
    assert.equal(localizedEnvelope(host(name), 'en', couple).src, host(name));
    for (const language of ['fr', 'es', 'it', 'de', 'pt', 'nl', 'ar', 'ru']) assert.equal(localizedEnvelope(host(name), language, couple).initials.content.lines.length, 2);
  }
});
