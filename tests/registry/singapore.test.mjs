// Offline tests for the Singapore importer (LTA traffic cameras via data.gov.sg, Singapore Open Data Licence). Run: node --test tests/registry/singapore.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCameras, loadPerms } from '../../ops/importers/singapore.mjs';
import { parseFeed, normalizeSg, pageText, FEED_URL, ROBOTS_URL, TERMS_URL, OFFICIAL_URL, ATTRIBUTION, LICENCE_PHRASES } from '../../ops/importers/lib/singapore.mjs';
import { validateCamera, FORBIDDEN_FIELDS, REGION_COUNTRY } from '../../ops/importers/lib/registry.mjs';
import { CONFIG } from '../../ops/health/check.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const fx = (f) => readFileSync(join(here, 'fixtures', f), 'utf8');
const list = fx('singapore-list.json');
const terms = fx('singapore-terms.html');
const NOW = '2026-12-05T02:00:00.000Z';
const perms = loadPerms();
const tmp = () => mkdtempSync(join(tmpdir(), 'sg-'));
const read = (dir, f = 'cameras.json') => JSON.parse(readFileSync(join(dir, f), 'utf8'));
const seed = (dir) => writeFileSync(join(dir, 'cameras.json'), JSON.stringify([{ id: 'calgary-traffic-1', sourceId: 'calgary-traffic', n: 2 }]));
const fetcher = (o = {}) => async (url) => {
  const v = url === TERMS_URL ? (o.terms ?? terms) : url === ROBOTS_URL ? (o.robots ?? new Error('HTTP 403')) : (o.body ?? list);
  if (v instanceof Error) throw v;
  return v;
};
const opts = (dir, o = {}, f = {}) => ({ fetchText: fetcher(f), outDir: dir, now: NOW, perms, log: () => {}, ...o });
const recs = parseFeed(list);
const cam = (id, lat = 1.3, lon = 103.8) => ({ camera_id: String(id), image: 'https://images.data.gov.sg/x.jpg', location: { latitude: lat, longitude: lon } });
const wrap = (...cams) => JSON.stringify({ items: [{ timestamp: NOW, cameras: cams }], api_info: { status: 'healthy' } });

test('Singapore normalize: stable id from the LTA camera number, named from the OneMotoring table, link is the stable OneMotoring page (never the per-minute picture), no city', () => {
  const drop = {}, seen = new Set();
  const cams = recs.map((r) => normalizeSg(r, NOW, drop, seen));
  assert.deepEqual(drop, {});
  const c = cams.find((x) => x.id === 'singapore-lta-2701');
  assert.deepEqual(validateCamera(c), []);
  assert.equal(c.name, 'Woodlands Causeway (towards Johor) [2701]');
  assert.equal(c.officialUrl, OFFICIAL_URL);
  assert.ok(!cams.some((x) => /images\.data\.gov\.sg/.test(JSON.stringify(x))), 'the expiring picture address is never kept');
  assert.equal(c.city, null);
  assert.equal(c.road, '');
  assert.equal(REGION_COUNTRY[c.regionSlug].countrySlug, 'singapore');
  for (const x of cams) for (const f of FORBIDDEN_FIELDS) assert.ok(!(f in x), f);
  assert.equal(normalizeSg(cam(9999), NOW, {}, new Set()).name, 'LTA traffic camera 9999 [9999]', 'an id missing from the name table is named by its number');
});

test('Singapore normalize: bad rows are dropped and counted (no id, bad coords, out of bounds, duplicate), never repaired', () => {
  const drop = {}, seen = new Set();
  for (const r of [cam(''), cam('ab'), cam(101, null), cam(102, "1.3"), cam(103, 48.8, 2.3), null]) assert.equal(normalizeSg(r, NOW, drop, seen), null);
  assert.ok(normalizeSg(cam(107), NOW, drop, seen));
  assert.equal(normalizeSg(cam(107), NOW, drop, seen), null);
  assert.deepEqual(drop, { noId: 2, badCoords: 2, outOfBounds: 1, malformed: 1, dupKey: 1 });
});

test('Singapore feed: an HTML 200 page, an error body, an empty body and a cut-off list are refused', () => {
  assert.equal(recs.length, 8);
  assert.throws(() => parseFeed('<html><body>Service unavailable</body></html>'), /no JSON object/);
  assert.throws(() => parseFeed('{"message":"Forbidden"}'), /no items/);
  assert.throws(() => parseFeed(''), /no JSON object/);
  assert.throws(() => parseFeed(list.slice(0, list.length - 60)), /cut off/);
});

test('Singapore terms: every required phrase is in the fixture text', () => {
  const t = pageText(terms);
  for (const p of LICENCE_PHRASES) assert.ok(t.includes(p), p);
});

test('Singapore run: writes its own rows, a source row and a report; other sources untouched', async () => {
  const dir = tmp(); seed(dir);
  const before = read(dir);
  const r = await runCameras(opts(dir));
  assert.equal(r.written, true, r.reason);
  const all = read(dir);
  assert.equal(all.filter((c) => c.sourceId === 'singapore-lta').length, 8);
  assert.deepEqual(all.filter((c) => c.sourceId !== 'singapore-lta'), before);
  assert.equal(read(dir, 'sources.json').find((s) => s.id === 'singapore-lta').attribution, ATTRIBUTION);
  assert.ok(existsSync(join(dir, 'import-report-singapore.json')));
});

test('Singapore: licence closed, wording gone, robots Disallow or 5xx, HTML 200 body, error body, too few cameras: nothing written (failing fixtures)', async () => {
  const closed = perms.map((s) => (s.id === 'singapore-lta-cameras' ? { ...s, commercialStatus: 'unknown' } : s));
  const cases = [
    [{ perms: closed }, {}, /licence closed/],
    [{}, { terms: terms.replace(/whether commercially or non-commercially/g, 'non-commercially only') }, /licence wording changed/],
    [{}, { terms: new Error('HTTP 503') }, /licence page unreadable/],
    [{}, { robots: 'User-agent: *\nDisallow: /v1/' }, /robots\.txt disallows/],
    [{}, { robots: new Error('HTTP 503') }, /robots\.txt unreadable/],
    [{}, { body: '<html><body>Maintenance</body></html>' }, /feed unreadable/],
    [{}, { body: '{"message":"Forbidden"}' }, /feed unreadable/],
    [{}, { body: list.slice(0, list.length - 60) }, /cut off/],
    [{}, { body: wrap(cam(101), cam(102), cam(103)) }, /only 3 usable/],
    [{}, { body: wrap() }, /only 0 usable/],
  ];
  for (const [o, f, re] of cases) {
    const dir = tmp(); seed(dir);
    const before = readFileSync(join(dir, 'cameras.json'), 'utf8');
    const r = await runCameras(opts(dir, o, f));
    assert.equal(r.written, false, String(re));
    assert.match(r.reason, re);
    assert.equal(readFileSync(join(dir, 'cameras.json'), 'utf8'), before);
  }
});

test('Singapore: the feed is api.data.gov.sg with no key; the health checker never requests the shared web page', () => {
  const p = new URL(FEED_URL);
  assert.equal(p.hostname, 'api.data.gov.sg');
  assert.ok(!/key|token/i.test(p.search));
  assert.equal(CONFIG.perSource['singapore-lta'].skip, 'link-is-a-web-page');
});

test('licence row: singapore-lta-cameras passes the gate and quotes the commercial-use sentence; images stay unverified', () => {
  const r = perms.find((s) => s.id === 'singapore-lta-cameras');
  assert.ok(r, 'row exists');
  assert.equal(r.enabled, true);
  assert.match(r.licence, /whether commercially or non-commercially/);
  assert.equal(r.attribution, ATTRIBUTION);
  assert.match(r.imageStatus, /^unverified/);
});
