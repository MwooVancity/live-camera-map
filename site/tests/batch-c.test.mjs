// Code review 2026-11-25 batch C: site findings C1, C2, C3, C7, C8. Built-page tests need `npm run build` first.
import { cameras as REGISTRY_CAMERAS } from '../src/lib/data.mjs'; // enriched like the pages (lib/places-assign.mjs)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readPages } from './helpers.mjs';
import { REGION_COUNTRY, countsBy } from '../../ops/importers/lib/registry.mjs';
import { REGIONS, regionInfo } from '../src/lib/pages.mjs';
import { neverChecked } from '../src/lib/health.mjs';

const cameras = REGISTRY_CAMERAS;
const pages = readPages();

test('C1: every "on the whole road" count on a built city page equals the count the road page uses (California, Oregon, Washington)', () => {
  const ca = countsBy(cameras.filter((c) => ['california', 'oregon', 'washington-state'].includes(c.regionSlug)), 'road');
  let checked = 0;
  for (const [route, html] of pages) {
    if (!route.startsWith('/cameras/united-states/california/')) continue;
    for (const m of html.matchAll(/href="\/roads\/[^"]+\/">([^<]+) traffic cameras<\/a>: \d+ in [^<]*?, (\d+) on the whole road/g)) {
      assert.equal(Number(m[2]), ca[m[1]], `${route} ${m[1]}`);
      checked++;
    }
  }
  assert.ok(checked > 0, 'at least one road line was checked');
  const oak = pages.get('/cameras/united-states/california/oakland/');
  if (oak && ca['I-80']) assert.ok(!oak.includes(`${countsBy(cameras, 'road')['I-80']} on the whole road`) || countsBy(cameras, 'road')['I-80'] === ca['I-80']);
});

test('C3: every REGION_COUNTRY slug has a REGIONS row, and an unknown region still gets safe text (no build crash)', () => {
  for (const slug of Object.keys(REGION_COUNTRY)) assert.ok(REGIONS[slug], `REGIONS has no row for ${slug}`);
  const i = regionInfo('no-such-region');
  assert.equal(typeof i.placeText, 'function');
  assert.equal(typeof i.cityText, 'function');
  assert.equal(i.placeText({ total: 3 }), '');
  assert.ok(Array.isArray(i.caveats));
});

test('C2: the home page does not say every camera is checked while some sources are never requested', () => {
  const n = neverChecked(cameras);
  assert.ok(n > 0, 'quebec, nsw, taiwan, a22, louisiana are skipped by the checker');
  const home = pages.get('/');
  assert.ok(!/each one checked by us/.test(home));
  // with a health file (the deploy) the number is the one on /status/; without one (here) it is the never-requested count
  const shown = pages.get('/status/').match(/([\d,]+) with no result/)?.[1]?.replaceAll(',', '') ?? String(n);
  if (pages.get('/status/').includes(' with no result, out of ')) assert.equal(home.match(/(\d+) have no check result/)?.[1], shown);
  else assert.ok(!/Link checked|link check covers|Health checked/.test(home), 'no current check: nothing is claimed');
});

test('C7: a saved entry without savedAt or place does not blank the list', async () => {
  const store = { 'wtc-saved-cameras-v1': JSON.stringify([{ url: 'https://example.test/a', label: 'A' }, { url: 'https://example.test/b', label: 'B', place: 'X', savedAt: '2026-11-01T00:00:00Z' }]) };
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } };
  const { readSaved } = await import('../src/scripts/saved.ts');
  const list = readSaved();
  assert.equal(list.length, 2);
  for (const s of list) { assert.equal(typeof s.savedAt, 'string'); assert.equal(typeof s.place, 'string'); s.savedAt.slice(0, 10); }
});

test('C8: the /map/ footer does not claim no third-party fonts; other pages keep the claim', () => {
  const foot = (h) => (h.match(/<footer[\s\S]*<\/footer>/) || [''])[0];
  assert.ok(!/no third-party scripts or fonts/.test(foot(pages.get('/map/'))));
  assert.ok(/fonts/.test(foot(pages.get('/map/'))));
  assert.ok(/no other third-party scripts or fonts/.test(foot(pages.get('/status/'))));
  assert.ok(!/Camera data: Caltrans \(California Department of Transportation\) for California and DriveBC/.test(foot(pages.get('/cameras/united-states/finland/') || pages.get('/'))));
});

test('C5: a region of a never-checked source with under 10 cameras is noindex and out of the sitemap; larger ones stay', async () => {
  const { regionIsIndexable } = await import('../src/lib/pages.mjs');
  const { isNoindex, sitemapRoutes } = await import('./helpers.mjs');
  const sm = new Set(sitemapRoutes());
  assert.equal(regionIsIndexable(cameras, 'nord-du-quebec'), false);
  assert.ok(isNoindex(pages.get('/cameras/canada/nord-du-quebec/')));
  assert.ok(!sm.has('/cameras/canada/nord-du-quebec/'));
  assert.equal(regionIsIndexable(cameras, 'laval'), true);
  assert.ok(sm.has('/cameras/canada/laval/') && !isNoindex(pages.get('/cameras/canada/laval/')));
});

// C9 (proposal only, behaviour NOT changed): the launch switch fails OPEN. This pins today's behaviour so a change is a deliberate edit.
test('C9: NOINDEX_ALL is true only for PUBLIC_NOINDEX=1; unset builds are indexable (documented risk)', async () => {
  const { execFileSync } = await import('node:child_process');
  const run = (v) => execFileSync(process.execPath, ['-e', "import('./src/config.mjs').then((m) => console.log(m.NOINDEX_ALL))"], { env: v === undefined ? Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'PUBLIC_NOINDEX')) : { ...process.env, PUBLIC_NOINDEX: v } }).toString().trim();
  assert.equal(run('1'), 'true');
  assert.equal(run('0'), 'false');
  assert.equal(run(undefined), 'false');
});

// Owner 2026-11-29, fresh review: on a phone the first camera came after 157 road buttons (Atlanta) or a wall of source text (Georgia).
test('city and region pages: at most 8 open road buttons, region source text folded', () => {
  let cities = 0, regions = 0;
  for (const [r, html] of pages) {
    if (!/^\/cameras\/[^/]+\/[^/]+\//.test(r)) continue;
    const open = html.replace(/<details[\s\S]*?<\/details>/g, '');
    for (const ul of open.match(/<ul class="road-chips"[\s\S]*?<\/ul>/g) || []) assert.ok((ul.match(/<li/g) || []).length <= 8, r);
    if (/data-about-list/.test(html)) { regions++; assert.ok(!/license|placeText|no city or place field/i.test(open.slice(open.indexOf('<h1'), open.indexOf('data-block="cameras"') > 0 ? open.indexOf('data-block="cameras"') : undefined).replace(/Credit:[^<]*/g, '').replace(/<p class="lw-credit">[\s\S]*?<\/p>/g, '')), r); }
    else cities++;
  }
  assert.ok(cities > 20 && regions > 20, cities + '/' + regions);
});
