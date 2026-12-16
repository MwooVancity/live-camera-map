// Unit tests for the noindex gate and sitemap, with fixtures (no build needed).
import test from 'node:test';
import assert from 'node:assert/strict';
import { isIndexable, pageList, buildSitemap, curatedCities, regionsWithPages, cityIndexed } from '../src/lib/pages.mjs';

const cam = (id, city, region = 'california') => ({ id, city, officialUrl: 'https://a.example/' + id, regionSlug: region, regionName: region, road: 'I-5', direction: 'North', lat: 1, lon: 1, feedType: 'still' });
const many = (city, n, region) => Array.from({ length: n }, (_, i) => cam(`${city}-${i}`, city, region));
const fixture = [...many('Big', 5), ...many('Tiny', 2), ...many('Edge', 3), ...many('Ont', 2, 'ontario')];
// The city gate needs link-check proof (fresh ChatGPT 2026-12-02): every fixture camera answered at our last check.
{ const { writeFileSync } = await import('node:fs'); const { join } = await import('node:path'); const { tmpdir } = await import('node:os');
  const f = join(tmpdir(), 'gate-health.json'), now = new Date().toISOString();
  writeFileSync(f, JSON.stringify({ runOk: true, generatedAt: now, cameras: Object.fromEntries(fixture.map((c) => [c.id, { status: 'reachable', lastChecked: now }])) }));
  process.env.HEALTH_FILE = f; }

test('isIndexable: 2 is noindex, 3 is indexable', () => {
  assert.equal(isIndexable(2), false);
  assert.equal(isIndexable(3), true);
});

test('curated cities only include cities with 3 or more cameras', () => {
  assert.deepEqual(curatedCities(fixture, 99), ['Big', 'Edge']); // explicit limit: the per-region 3-camera gate
});

test('a region with fewer than 3 cameras gets no hub', () => {
  assert.deepEqual(regionsWithPages(fixture), ['california']);
});

test('a forced low-count city is noindex and left out of the sitemap', () => {
  const pages = pageList(fixture, ['Big', 'Tiny'], '2026-11-22');
  const tiny = pages.find((p) => p.route === '/cameras/united-states/california/tiny/');
  assert.equal(tiny.indexable, false);
  const xml = buildSitemap(pages, 'https://x.test');
  assert.ok(!xml.includes('/tiny/'));
  // a city outside the indexed-city list (owner 2026-12-06, ~110 pages) is built but noindex too; only listed metros reach the sitemap
  assert.equal(cityIndexed('california', 'Big'), false);
  assert.ok(!xml.includes('/big/'));
});

test('failing-fixture proof: with the gate off (min 1) the same page would be listed', () => {
  const pages = pageList(fixture, ['Tiny'], '2026-11-22').map((p) => ({ ...p, indexable: p.count === null || p.count >= 1 }));
  assert.ok(buildSitemap(pages, 'https://x.test').includes('/tiny/'), 'the gate is what keeps it out');
});

// ---- per-region curation (British Columbia added) ----
import { curatedPlaces } from '../src/lib/pages.mjs';
test('curatedPlaces: every place with CITY_PAGE_MIN cameras or more gets a page, no per-region cap; regions with cityLimit 0 none', async () => {
  const { CITY_PAGE_MIN } = await import('../src/lib/pages.mjs');
  const cams = [...Array.from({ length: 12 }, (_, i) => many(`CA${String(i).padStart(2, '0')}`, CITY_PAGE_MIN + (i % 2), 'california')).flat(), ...Array.from({ length: 7 }, (_, i) => many(`BC${i}`, CITY_PAGE_MIN, 'british-columbia')).flat(), ...many('Small', CITY_PAGE_MIN - 1, 'british-columbia'), ...many('Tor', 40, 'toronto')];
  const p = curatedPlaces(cams);
  assert.equal(p.filter((x) => x.region === 'california').length, 12);
  assert.equal(p.filter((x) => x.region === 'british-columbia').length, 7);
  assert.ok(!p.some((x) => x.city === 'Small'), 'one under the threshold gets no page');
  assert.ok(!p.some((x) => x.region === 'toronto'), 'a cityLimit 0 region gets no city pages');
  assert.deepEqual(p.slice(0, 3).map((x) => x.region), ['california', 'california', 'california'], 'the bigger region comes first');
  assert.deepEqual(curatedPlaces(cams, 2).filter((x) => x.region === 'british-columbia').length, 2, 'an explicit limit overrides the region default');
});
test('pageList: a region page and its city pages carry that region\'s own date, the hubs the newest', () => {
  const cams = [...many('A', 3, 'california'), ...many('B', 3, 'british-columbia')];
  const pl = pageList(cams, curatedPlaces(cams, 99), '2026-11-23', [], { california: '2026-11-22', 'british-columbia': '2026-11-23' });
  const d = (route) => pl.find((p) => p.route === route).lastmod;
  assert.equal(d('/cameras/united-states/california/'), '2026-11-22'); assert.equal(d('/cameras/united-states/california/a/'), '2026-11-22');
  assert.equal(d('/cameras/canada/british-columbia/b/'), '2026-11-23'); assert.equal(d('/cameras/'), '2026-11-23');
});

// ---- country level ----
test('countriesWithPages and routes come from the one region->country table; a region with no country gets no page (failing fixture)', async () => {
  const { countriesWithPages, regionRoute, cityRoute, countryRoute } = await import('../src/lib/pages.mjs');
  const cams = [...many('A', 3, 'california'), ...many('B', 3, 'british-columbia'), ...many('Z', 5, 'atlantis')];
  assert.deepEqual(countriesWithPages(cams).sort(), ['canada', 'united-states']);
  assert.equal(regionRoute('atlantis'), null);
  assert.equal(cityRoute('atlantis', 'Z'), null);
  assert.equal(regionRoute('california'), '/cameras/united-states/california/');
  assert.equal(cityRoute('british-columbia', 'Fort St John'), '/cameras/canada/british-columbia/fort-st-john/');
  assert.equal(countryRoute('canada'), '/cameras/canada/');
  assert.deepEqual(regionsWithPages(cams).sort(), ['british-columbia', 'california'], 'atlantis has 5 cameras but no country row: no hub');
  const routes = pageList(cams, curatedPlaces(cams, 99), '2026-11-22').map((p) => p.route);
  assert.ok(!routes.some((r) => r.includes('atlantis')));
  assert.ok(routes.includes('/cameras/united-states/') && routes.includes('/cameras/canada/'));
});
test('pageList: a country page carries the newest date of its own regions and the camera count of its regions', () => {
  const cams = [...many('A', 3, 'california'), ...many('B', 4, 'british-columbia')];
  const pl = pageList(cams, [], '2026-11-23', [], { california: '2026-11-22', 'british-columbia': '2026-11-20' });
  const row = (route) => pl.find((p) => p.route === route);
  assert.deepEqual([row('/cameras/united-states/').count, row('/cameras/united-states/').lastmod], [3, '2026-11-22']);
  assert.deepEqual([row('/cameras/canada/').count, row('/cameras/canada/').lastmod], [4, '2026-11-20']);
  assert.equal(row('/cameras/canada/').kind, 'country');
});

test('slugify drops accents instead of splitting the word (Finnish and Quebec place names)', async () => {
  const { slugify } = await import('../src/lib/pages.mjs');
  assert.equal(slugify('Hämeenlinna'), 'hameenlinna');
  assert.equal(slugify('Enontekiö'), 'enontekio');
  assert.equal(slugify('Québec (Capitale-Nationale)'), 'quebec-capitale-nationale');
  assert.equal(slugify('Saguenay—Lac-Saint-Jean'), 'saguenay-lac-saint-jean');
  assert.equal(slugify('Fort St. John'), 'fort-st-john');
});

// ChatGPT debate 2026-12-02: a city page is indexable only with distinct per-camera links and, when checked, enough working ones.
test('city index gate: one shared link, too few working, Los Angeles kept', async () => {
  const { cityQuality } = await import('../src/lib/pages.mjs');
  const cam = (i, url) => ({ id: 'x' + i, officialUrl: url ?? 'https://a.example/' + i });
  const h = (st) => ({ generatedAt: new Date().toISOString(), cameras: Object.fromEntries(st.map((s, i) => ['x' + i, { status: s, lastChecked: new Date().toISOString() }])) });
  const many = (k, s) => Array(k).fill(s);
  assert.equal(cityQuality(Array.from({ length: 50 }, (_, i) => cam(i, 'https://its.example/')), h([])).indexable, false, 'every camera opens one homepage');
  const la = [...many(22, 'reachable'), ...many(29, 'unavailable')];
  assert.equal(cityQuality(la.map((_, i) => cam(i)), h(la)).indexable, true, '22 of 51 working stays (20 or more)');
  const weak = [...many(6, 'reachable'), ...many(30, 'unavailable')];
  assert.equal(cityQuality(weak.map((_, i) => cam(i)), h(weak)).indexable, false, '6 of 36 is out');
  assert.equal(cityQuality(Array.from({ length: 9 }, (_, i) => cam(i)), h([])).indexable, false, 'never checked: no proof, stays out of Google');
  assert.equal(cityQuality(Array.from({ length: 9 }, (_, i) => cam(i)), null).indexable, false, 'no link check file: stays out');
});
