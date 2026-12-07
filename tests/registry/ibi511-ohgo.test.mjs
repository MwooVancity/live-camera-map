// Offline tests for Idaho 511, UDOT Traffic (ops/importers/ibi511.mjs) and OHGO Ohio (ops/importers/ohgo.mjs). Owner-approved link-only (2026-12-06). Run: node --test tests/registry/ibi511-ohgo.test.mjs
// FIXTURES ARE DOC-DERIVED (no key was available): the first camera of the example responses on https://511.idaho.gov/help/endpoint/cameras and
// https://udottraffic.utah.gov/help/endpoint/cameras (read 2026-12-06). OHGO publishes no example body: its fixture follows the field list on
// https://publicapi.ohgo.com/docs/v1/cameras and /docs/v1/api-results in the camelCase of OHGO's real error body; ids and picture paths are made up.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { IBI, parseList, normalizeIbi, apiUrl, keyLeaks } from '../../ops/importers/lib/ibi511.mjs';
import { runIbi } from '../../ops/importers/ibi511.mjs';
import { runCameras as runOhgo, parseResult, normalizeOhgo, FEED_URL } from '../../ops/importers/ohgo.mjs';
import { loadPerms } from '../../ops/importers/georgia.mjs';
import { validateCamera, REGION_COUNTRY } from '../../ops/importers/lib/registry.mjs';
import { eligibility } from '../../ops/importers/lib/eligibility.mjs';
import { isEnabled } from '../licensing/gate.mjs';
import { CONFIG } from '../../ops/health/check.mjs';

const NOW = '2026-12-06T12:00:00.000Z';
const KEY = 'TESTKEY-abc123+/=';
const perms = loadPerms();
const tmp = () => mkdtempSync(join(tmpdir(), 'ibi-'));
const read = (d, f = 'cameras.json') => JSON.parse(readFileSync(join(d, f), 'utf8'));
const seed = (d) => writeFileSync(join(d, 'cameras.json'), JSON.stringify([{ id: 'caltrans-1', sourceId: 'caltrans', n: 1 }]));
const allText = (d) => readdirSync(d).map((f) => readFileSync(join(d, f), 'utf8')).join('\n');

const idahoDoc = { Id: 946, Source: 'INET', SourceId: '978', Roadway: 'I-184 Milwaukee', Direction: 'West', Latitude: 43.60515, Longitude: -116.28108, Location: 'I-184 Milwaukee Franklin. User password weird on camera', SortOrder: 0, Views: [{ Id: 2403, Url: 'https://511.idaho.gov/map/Cctv/2403', Status: 'Disabled', Description: 'D3 I-184 0.9 Milwauke Frankln504' }] };
const udotDoc = { Id: 15157, Source: 'ADX', SourceId: '79854', Roadway: 'River Rd', Direction: 'North', Latitude: 37.09616, Longitude: -113.55726, Location: 'River Rd @ 700 S / Foremaster Dr, STG', SortOrder: 0, Views: [{ Id: 15160, Url: 'https://www.udottraffic.utah.gov/map/Cctv/15160', Status: 'Enabled', Description: '' }] };
const idahoRow = (i, o = {}) => ({ ...idahoDoc, Id: i, Views: [{ Id: 5000 + i, Url: `https://511.idaho.gov/map/Cctv/${5000 + i}`, Status: 'Enabled', Description: '' }], ...o });
const ohgoCam = (i, o = {}) => ({ links: [{ href: `https://publicapi.ohgo.com/api/v1/cameras/${i}`, rel: 'self' }], id: String(1000 + i), latitude: 39.96, longitude: -82.99, location: `I-70 at exit ${i}`, description: 'I-70', cameraViews: [{ direction: 'EB', smallUrl: `https://itscameras.dot.state.oh.us/images/CLM-${i}-s.jpg`, largeUrl: `https://itscameras.dot.state.oh.us/images/CLM-${i}.jpg`, mainRoute: 'I-70' }], ...o });
const ohgoBody = (results, total = results.length) => JSON.stringify({ links: [], lastUpdated: NOW, totalPageCount: 1, totalResultCount: total, currentResultCount: results.length, results });
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));

test('IBI doc examples: the Idaho example view is Disabled (dropped); the Utah example view becomes one valid, eligible link-only row', () => {
  const drop = {};
  assert.deepEqual(normalizeIbi(IBI.idaho, idahoDoc, NOW, drop), []);
  assert.deepEqual(drop, { notEnabled: 1 });
  const [c] = normalizeIbi(IBI.udot, udotDoc, NOW);
  assert.deepEqual(validateCamera(c), []);
  assert.equal(c.id, 'udot-traffic-15160');
  assert.equal(c.officialUrl, 'https://www.udottraffic.utah.gov/map/Cctv/15160');
  assert.equal(c.name, 'River Rd @ 700 S / Foremaster Dr, STG');
  assert.equal(c.road, 'River Rd');
  assert.equal(c.locationText, 'Direction: North.');
  assert.equal(eligibility(c).directory_eligible, true);
  for (const r of ['idaho', 'utah', 'ohio']) assert.equal(REGION_COUNTRY[r].countrySlug, 'united-states');
});

test('IBI edge cases: bad JSON, HTML, error object, cut-off body refused; out-of-bounds, zero coords, foreign or mismatched link, duplicate ids dropped and counted', () => {
  assert.throws(() => parseList('<html>Throttled</html>'), /no JSON array/);
  assert.throws(() => parseList('{"Message":"Invalid key"}'), /no JSON array/);
  assert.throws(() => parseList('[{"Id":1'), /cut off/);
  assert.deepEqual(parseList('[]'), []);
  const drop = {}, seen = new Set();
  const bad = [idahoRow(1, { Latitude: 37.0, Longitude: -113.5 }), idahoRow(2, { Latitude: 0, Longitude: 0 }), idahoRow(3, { Location: ' ' }), null, idahoRow(4, { Views: 'x' }),
    idahoRow(5, { Views: [{ Id: 1, Url: 'https://evil.example/map/Cctv/1', Status: 'Enabled' }] }), idahoRow(6, { Views: [{ Id: 1, Url: 'https://511.idaho.gov/map/Cctv/2', Status: 'Enabled' }] })];
  for (const r of bad) assert.deepEqual(normalizeIbi(IBI.idaho, r, NOW, drop, seen), []);
  assert.equal(normalizeIbi(IBI.idaho, idahoRow(7), NOW, drop, seen).length, 1);
  assert.equal(normalizeIbi(IBI.idaho, idahoRow(7), NOW, drop, seen).length, 0);
  assert.deepEqual(drop, { outOfBounds: 1, badCoords: 1, noName: 1, malformed: 2, noUrl: 2, dupKey: 1 });
});

test('IBI run: missing key = NOT WRITTEN: no key and no request; licence closed, HTML, empty list leave the registry untouched', async () => {
  let hits = 0;
  const r0 = await runIbi(IBI.idaho, { key: '', fetchText: async () => { hits++; return '[]'; }, outDir: tmp(), perms, log: () => {} });
  assert.equal(r0.reason, 'no key'); assert.equal(hits, 0);
  for (const [o, body, re] of [[{ perms: perms.filter((p) => p.id !== 'idaho-511-cameras') }, '[]', /licence closed/], [{}, '<html></html>', /feed unreadable/], [{}, '[]', /only 0 usable/]]) {
    const dir = tmp(); seed(dir); const before = readFileSync(join(dir, 'cameras.json'), 'utf8');
    const r = await runIbi(IBI.idaho, { key: KEY, fetchText: async () => body, outDir: dir, now: NOW, perms, log: () => {}, ...o });
    assert.equal(r.written, false); assert.match(r.reason, re);
    assert.equal(readFileSync(join(dir, 'cameras.json'), 'utf8'), before);
  }
});

test('IBI run: writes only its own rows; the key is sent only in the request URL and appears in no written file, report or error text', async () => {
  const dir = tmp(); seed(dir); const urls = [];
  const r = await runIbi(IBI.idaho, { key: KEY, fetchText: async (u) => { urls.push(u); return JSON.stringify(many(30, idahoRow)); }, outDir: dir, now: NOW, perms, log: () => {} });
  assert.equal(r.written, true, r.reason);
  assert.deepEqual(urls, [apiUrl(IBI.idaho, KEY)]);
  assert.equal(read(dir).filter((c) => c.sourceId === 'idaho-511').length, 30);
  assert.ok(read(dir).some((c) => c.sourceId === 'caltrans'));
  assert.ok(!keyLeaks(allText(dir), KEY), 'key leaked into a written file');
  assert.ok(!read(dir, 'sources.json').find((s) => s.id === 'idaho-511').permissions.image_display.startsWith('allowed'));
  const logs = [];
  const e = await runIbi(IBI.udot, { key: KEY, fetchText: async (u) => { throw new Error(`fetch failed ${u}`); }, outDir: tmp(), perms, log: (l) => logs.push(l) });
  assert.ok(!keyLeaks(e.reason + logs.join(), KEY), 'key leaked into an error');
  assert.equal(keyLeaks(`x?key=${encodeURIComponent(KEY)}`, KEY), true);
});

test('OHGO: doc-shaped body parses; HTML, error body, cut-off, short read refused; bad rows dropped; one row per view', () => {
  assert.throws(() => parseResult('{"links":[],"errorDescription":"API key required."}'), /API key required/);
  assert.throws(() => parseResult('<html>'), /no JSON object/);
  assert.throws(() => parseResult('{"results":['), /cut off/);
  assert.throws(() => parseResult(ohgoBody([ohgoCam(1)], 2)), /read 1 of 2/);
  const two = ohgoCam(1, { cameraViews: [ohgoCam(1).cameraViews[0], { ...ohgoCam(2).cameraViews[0], direction: 'WB' }] });
  const rows = normalizeOhgo(parseResult(ohgoBody([two]))[0], NOW);
  assert.equal(rows.length, 2);
  assert.deepEqual(validateCamera(rows[0]), []);
  assert.equal(rows[0].id, 'ohgo-1001-1');
  assert.equal(rows[0].name, 'I-70 at exit 1 (EB)');
  assert.equal(rows[0].officialUrl, 'https://itscameras.dot.state.oh.us/images/CLM-1.jpg');
  assert.equal(eligibility(rows[0]).directory_eligible, true);
  const drop = {}, seen = new Set();
  for (const r of [ohgoCam(3, { latitude: 47.6, longitude: -122.3 }), ohgoCam(4, { latitude: 0, longitude: 0 }), ohgoCam(5, { id: '../x' }), ohgoCam(6, { location: '', description: '' }),
    ohgoCam(7, { cameraViews: [{ largeUrl: 'https://evil.example/a.jpg' }, { largeUrl: 'http://itscameras.dot.state.oh.us/a.jpg' }, { largeUrl: 'https://itscameras.dot.state.oh.us/a.jpg?t=1' }] })]) normalizeOhgo(r, NOW, drop, seen);
  normalizeOhgo(ohgoCam(8), NOW, drop, seen); normalizeOhgo(ohgoCam(8), NOW, drop, seen);
  assert.deepEqual(drop, { outOfBounds: 1, badCoords: 1, malformed: 1, noName: 1, noUrl: 3, dupKey: 1 });
});

test('OHGO run: no key = no request; key only in the Authorization header, never in the URL or any written file', async () => {
  let hits = 0;
  assert.equal((await runOhgo({ key: undefined, fetchText: async () => { hits++; }, outDir: tmp(), perms, log: () => {} })).reason, 'no key');
  assert.equal(hits, 0);
  const dir = tmp(); seed(dir); const calls = [];
  const r = await runOhgo({ key: KEY, fetchText: async (u, h) => { calls.push([u, h]); return ohgoBody(many(25, ohgoCam)); }, outDir: dir, now: NOW, perms, log: () => {} });
  assert.equal(r.written, true, r.reason);
  assert.equal(calls[0][0], FEED_URL);
  assert.ok(!keyLeaks(FEED_URL, KEY));
  assert.equal(calls[0][1].Authorization, `APIKEY ${KEY}`);
  assert.equal(read(dir).filter((c) => c.sourceId === 'ohgo').length, 25);
  assert.ok(!keyLeaks(allText(dir), KEY));
  const dir2 = tmp(); seed(dir2); const before = readFileSync(join(dir2, 'cameras.json'), 'utf8');
  const e = await runOhgo({ key: KEY, fetchText: async () => ohgoBody([]), outDir: dir2, now: NOW, perms, log: () => {} });
  assert.equal(e.written, false); assert.equal(readFileSync(join(dir2, 'cameras.json'), 'utf8'), before);
});

test('licence rows: the three sources open only through their 2026-12-06 owner approvals, images unverified, health checks off until the hosts are tested', () => {
  for (const id of ['idaho-511-cameras', 'udot-cameras', 'ohgo-cameras']) {
    const r = perms.find((s) => s.id === id);
    assert.equal(r.commercialStatus, 'allowed_per_owner'); assert.equal(r.ownerApprovedAt, '2026-12-06');
    assert.equal(r.imagePermission.status, 'unverified');
    assert.equal(isEnabled(r, new Date('2026-12-07')), true);
    assert.equal(isEnabled({ ...r, ownerApprovedAt: '2026-12-05' }, new Date('2026-12-07')), false);
  }
  for (const s of ['idaho-511', 'udot-traffic', 'ohgo']) assert.ok(CONFIG.perSource[s].skip);
  const pd = JSON.parse(readFileSync(new URL('../../data/owner-approvals.json', import.meta.url), 'utf8')).pictureDisplay.on;
  for (const s of ['idaho-511', 'udot-traffic', 'ohgo']) assert.ok(!pd.includes(s), `${s} must not be in pictureDisplay`);
  const real = existsSync(new URL('../../data/camera-registry/cameras.json', import.meta.url)) ? readFileSync(new URL('../../data/camera-registry/cameras.json', import.meta.url), 'utf8') : '';
  assert.ok(!/[?&]key=/.test(real), 'no key query parameter in the real registry');
});
