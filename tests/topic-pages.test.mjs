import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { PAGE_SLUGS, equivalentPath, pagePath } from '../src/lib/routes.mjs';
import { isTrackingPage } from '../src/lib/meta-tracking.mjs';

const KEYS = ['landing', 'animated', 'rsvp', 'whatsapp', 'cost'];
const source = readFileSync(new URL('../src/lib/topic-content.js', import.meta.url), 'utf8').replaceAll('@/lib/routes.mjs', new URL('../src/lib/routes.mjs', import.meta.url).href);
const { topicContent, topicLabels, openings } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);

test('every landing page exists in three languages, is measured and switches language', () => {
  for (const key of KEYS) for (const locale of ['en', 'fr', 'es']) {
    const path = pagePath(locale, key);
    assert.ok(isTrackingPage(path), path);
    assert.ok(topicLabels[key][locale]);
    for (const other of ['en', 'fr', 'es']) assert.equal(equivalentPath(path, other), pagePath(other, key));
  }
  for (const key of KEYS) assert.ok(existsSync(new URL(`../src/app/${PAGE_SLUGS[key].en}/page.js`, import.meta.url)));
});
test('titles and descriptions fit a search result and are unique', () => {
  const all = Object.values(topicContent).flatMap((pages) => Object.values(pages));
  assert.equal(all.length, 13);
  for (const page of all) {
    assert.ok(page.metaTitle.length <= 66, `${page.metaTitle.length} ${page.metaTitle}`);
    assert.ok(page.description.length <= 165, `${page.description.length} ${page.description}`);
  }
  for (const field of ['metaTitle', 'description', 'h1']) assert.equal(new Set(all.map((p) => p[field])).size, all.length);
});
test('the openings shown use our own files and prices match the pricing page', () => {
  for (const item of openings('en')) assert.ok(existsSync(new URL(`../public${item.src}`, import.meta.url)), item.src);
  assert.doesNotMatch(source, /thedigitalyes|pressedlove|eftesa/);
  const paywall = readFileSync(new URL('../src/app/packages/PackagesPaywall.js', import.meta.url), 'utf8');
  assert.match(paywall, /id: "standard".*regularPrice: 29\.90/);
  assert.match(paywall, /id: "expert".*regularPrice: 149\b/);
});
