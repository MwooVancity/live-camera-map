// Camera health block: counts come from one function, markers match the health file, a missing / invalid / stale file
// shows no counts and no markers. Fixtures are written fresh each run. Run from site/: node --test tests/health.test.mjs
import { cameras as REGISTRY_CAMERAS } from '../src/lib/data.mjs'; // enriched like the pages (lib/places-assign.mjs)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { cityHealth, tally, STATUSES } from '../src/lib/health.mjs';
import { renderPages, builtRoutes, siteWith } from './render.mjs';
import { gate } from '../../ops/harness/page-gate.mjs';

const cameras = REGISTRY_CAMERAS;
const sd = cameras.filter((c) => c.city === 'San Diego');
const ago = (h) => new Date(Date.now() - h * 3600000).toISOString();
const route = '/cameras/united-states/california/san-diego/';

// Every camera gets a status by its position, so each status appears; the last SD camera is left out of the file (-> unknown).
function healthFile({ ageH = 1, runOk = true } = {}) {
  const cams = {};
  cameras.forEach((c, i) => { cams[c.id] = { status: STATUSES[i % 3], httpStatus: 200, lastChecked: ago(ageH), feedKind: 'still' }; });
  delete cams[sd.at(-1).id];
  const f = join(mkdtempSync(join(tmpdir(), 'hf-')), 'health.json');
  writeFileSync(f, JSON.stringify({ generatedAt: ago(ageH), runOk, perSource: {}, cameras: cams }));
  return f;
}
const load = (f) => JSON.parse(readFileSync(f, 'utf8'));

// The routes a test reads, rendered with this health file (a full build per file took ~3 min); siteWith(pages) for the whole-site gate.
const build = async (file, routes) => ({ pages: await renderPages(routes, { HEALTH_FILE: file }) });
const healthSection = (html) => html.match(/<section data-block="health"[\s\S]*?<\/section>/)[0];

test('cityHealth: counts are one tally; roads add up to the city; a camera missing from the file is unknown', () => {
  const h = load(healthFile());
  const { block } = cityHealth(sd, h);
  assert.deepEqual(block.counts, tally(sd, h));
  assert.equal(Object.values(block.counts).reduce((a, b) => a + b, 0), sd.length);
  for (const s of STATUSES) assert.equal(block.roads.reduce((a, r) => a + r.counts[s], 0), block.counts[s], `roads add up for ${s}`);
  assert.equal(block.statusOf(sd.at(-1).id), 'unknown');
  assert.equal(block.statusOf(sd[0].id), h.cameras[sd[0].id].status);
  h.cameras[sd[0].id].status = 'live-video'; // an unrecognised status is never shown as good
  assert.equal(cityHealth(sd, h).block.statusOf(sd[0].id), 'unknown');
});

test('cityHealth: missing, incomplete-run and older-than-24h files give no block', () => {
  assert.equal(cityHealth(sd, null).reason, 'missing');
  assert.equal(cityHealth(sd, load(healthFile({ ageH: 30 }))).block, null);
  assert.equal(cityHealth(sd, load(healthFile({ ageH: 30 }))).reason, 'stale');
  assert.equal(cityHealth(sd, load(healthFile({ ageH: 23 }))).reason, null);
});

test('built page, fresh health file: counts, per-road lines and per-camera markers all equal the file', async () => {
  const f = healthFile();
  const h = load(f);
  const { pages } = await build(f, [route]);
  const html = pages.get(route);
  const sec = healthSection(html);
  assert.match(sec, /data-source="God's Atlas health checker"/);
  assert.ok(sec.includes(`data-asof="${h.generatedAt}"`));
  const want = tally(sd, h);
  assert.ok(sec.includes(`${want.reachable} reachable, ${want.stale} stale, ${want.unavailable} unavailable, ${want.unknown} unknown, out of ${sd.length} cameras`), 'city counts line');
  assert.ok(sec.includes('href="/status/"'));
  const camSec = html.match(/<section data-block="cameras"[\s\S]*?<\/section>/)[0]; // the four words are defined once, at the top of the camera list
  for (const s of STATUSES) assert.ok(camSec.includes(`${s[0].toUpperCase()}${s.slice(1)} means`), `${s} explained`);
  assert.ok(!sec.includes(' means '), 'definitions are not repeated in the health block');
  assert.ok(camSec.indexOf('Reachable means') < camSec.indexOf('data-status='), 'defined before the first marker');
  assert.ok(html.includes('Link check by us: last run '), 'link check line comes from the health file');
  assert.ok(!/never run|not run yet/i.test(html.replace(/<[^>]+>/g, ' ')), 'no page text says the check never ran beside real markers');
  const roadLines = [...sec.matchAll(/<li>[^<]*?: (\d+) reachable, (\d+) stale, (\d+) unavailable, (\d+) unknown \(of (\d+)\)/g)];
  assert.ok(roadLines.length > 0);
  assert.equal(roadLines.reduce((a, m) => a + Number(m[5]), 0), sd.length);
  assert.equal(roadLines.reduce((a, m) => a + Number(m[1]), 0), want.reachable);
  // every camera link is followed by its own status marker, equal to the file
  const marks = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  for (const c of sd) {
    const i = html.indexOf(`<a href="${c.officialUrl}"`);
    assert.ok(i > 0, `link for ${c.id}`);
    const li = html.slice(i, html.indexOf('</li>', i));
    const m = li.match(/data-status="(\w+)"[^>]*>Status: (\w+)\./);
    const expected = h.cameras[c.id] ? h.cameras[c.id].status : 'unknown';
    assert.equal(m[1], expected, `${c.id} marker`); assert.equal(m[2], expected); marks[expected]++;
    assert.ok(/title="[^"]+"/.test(li), 'accessible title');
  }
  assert.deepEqual(marks, want, 'marker counts equal the block counts');
  assert.ok(!/<img\b/i.test(sec));
  const g = gate(siteWith(pages), readFileSync('PAGES.md', 'utf8'));
  assert.deepEqual(g, [], 'whole page gate passes with the health block (near-duplicates, stale, proof)');
});

test('built page, missing file: honest "not checked yet", no counts, no markers', async () => {
  const { pages } = await build(join(tmpdir(), 'no-such-health.json'), builtRoutes('/cameras/united-states/california/').filter((r) => r.split('/').filter(Boolean).length === 4));
  assert.ok(pages.size > 3, 'California city pages: ' + pages.size);
  for (const [r, html] of pages) {
    if (!r.startsWith('/cameras/united-states/california/') || r.split('/').filter(Boolean).length !== 4) continue;
    const sec = healthSection(html);
    assert.match(sec, /Not checked yet/); assert.match(sec, /data-asof="not-checked"/);
    assert.ok(!/reachable,/.test(sec) && !/Status: /.test(html), `${r}: no counts or markers`);
  }
});

test('built page, incomplete run (runOk false) and file older than 24 h: block omitted, no counts, no markers', async () => {
  for (const f of [healthFile({ runOk: false }), healthFile({ ageH: 30 })]) {
    const { pages } = await build(f, [route]);
    const html = pages.get(route);
    const sec = healthSection(html);
    assert.match(sec, /data-asof="not-checked"/);
    assert.match(sec, /Not checked (yet|recently)/);
    assert.ok(!/\d+ reachable,/.test(sec) && !/Status: /.test(html) && !/data-status=/.test(html));
    assert.deepEqual(gate(siteWith(pages), readFileSync('PAGES.md', 'utf8')).filter((e) => /older than/.test(e)), []);
  }
});


test('built Quebec region page with a health file: every camera shows status unknown (never unavailable) and the page says why; the page gate passes', async () => {
  const cams = {};
  cameras.forEach((c, i) => { cams[c.id] = c.sourceId === 'quebec-mtmd' ? { status: 'unknown', httpStatus: null, lastChecked: null, reason: 'host-blocks-automated-checks' } : { status: STATUSES[i % 3], httpStatus: 200, lastChecked: ago(1), feedKind: 'still' }; });
  const f = join(mkdtempSync(join(tmpdir(), 'hf-')), 'health.json');
  writeFileSync(f, JSON.stringify({ generatedAt: ago(1), runOk: true, perSource: {}, cameras: cams }));
  const { pages } = await build(f, ['/cameras/canada/montreal/']);
  const html = pages.get('/cameras/canada/montreal/');
  const mine = cameras.filter((c) => c.regionSlug === 'montreal');
  const marks = [...html.matchAll(/data-status="([a-z]+)"/g)].map((m) => m[1]);
  assert.equal(marks.length, mine.length);
  assert.ok(marks.every((s) => s === 'unknown'), 'no Quebec camera is shown as reachable or unavailable');
  assert.match(html, /Unknown means we have not checked it/);
  assert.match(html, /unknown by design, not broken/);
  assert.deepEqual(gate(siteWith(pages), readFileSync('PAGES.md', 'utf8')), []);
});

// ---- Fair budget: a camera the checker carried forward shows its OWN check age; older than 48 h it is unknown (one function for counts and markers) ----
import { statusOf, checkedText, MAX_CHECK_AGE_H } from '../src/lib/health.mjs';
test('statusOf / tally / checkedText: a camera whose own last check is over 48 h old is unknown beside a fresh run; the text says how long ago', () => {
  const h = (n) => new Date(Date.now() - n * 3600000).toISOString();
  const cams = [{ id: 'a', road: 'R' }, { id: 'b', road: 'R' }, { id: 'c', road: 'R' }, { id: 'd', road: 'R' }];
  const health = { generatedAt: h(1), runOk: true, cameras: {
    a: { status: 'reachable', lastChecked: h(1) },
    b: { status: 'reachable', lastChecked: h(5.5) }, // carried forward from an earlier run
    c: { status: 'reachable', lastChecked: h(MAX_CHECK_AGE_H + 2) }, // too old: never shown as current
    d: { status: 'unavailable', lastChecked: h(MAX_CHECK_AGE_H + 2) },
  } };
  assert.deepEqual(['a', 'b', 'c', 'd'].map((id) => statusOf(id, health)), ['reachable', 'reachable', 'unknown', 'unknown']);
  assert.deepEqual(tally(cams, health), { reachable: 2, stale: 0, unavailable: 0, unknown: 2 });
  const { block } = cityHealth(cams, health);
  assert.deepEqual(block.counts, tally(cams, health), 'block counts come from the same function');
  assert.deepEqual(block.roads[0].counts, block.counts, 'per-road counts too');
  assert.equal(block.statusOf('c'), 'unknown');
  assert.equal(block.checkedText('b'), 'last checked 5 h ago');
  assert.equal(block.checkedText('c'), 'last checked 2 days ago');
  assert.equal(checkedText('zzz', health), '', 'a camera with no record has no text');
});

test('whole-file rule is unchanged: the file older than 24 h gives no block at all, whatever its cameras say', () => {
  const old = new Date(Date.now() - 30 * 3600000).toISOString();
  const health = { generatedAt: old, runOk: true, cameras: { a: { status: 'reachable', lastChecked: old } } };
  assert.equal(cityHealth([{ id: 'a', road: 'R' }], health).reason, 'stale');
});

test('built Toronto page: carried-forward cameras say how long ago they were checked; a camera over 48 h is unknown; the page gate passes', async () => {
  const tor = cameras.filter((c) => c.sourceId === 'toronto-traffic');
  const cams = {};
  cameras.forEach((c, i) => { cams[c.id] = { status: 'reachable', httpStatus: 200, lastChecked: ago(1), feedKind: 'still' }; });
  tor.forEach((c, i) => { cams[c.id] = { status: 'reachable', httpStatus: 200, lastChecked: ago(i % 3 === 0 ? 60 : i % 3 === 1 ? 5.5 : 1), feedKind: 'still' }; });
  const f = join(mkdtempSync(join(tmpdir(), 'hf-')), 'health.json');
  writeFileSync(f, JSON.stringify({ generatedAt: ago(1), runOk: true, perSource: {}, cameras: cams }));
  const { pages } = await build(f, ['/cameras/canada/toronto/']);
  const html = pages.get('/cameras/canada/toronto/');
  const marks = [...html.matchAll(/data-status="([a-z]+)"/g)].map((m) => m[1]);
  const want = (k) => tor.filter((_, i) => i % 3 === k).length;
  assert.equal(marks.filter((s) => s === 'unknown').length, want(0), 'over 48 h: unknown');
  assert.equal(marks.filter((s) => s === 'reachable').length, tor.length - want(0));
  assert.equal((html.match(/last checked 5 h ago/g) || []).length, want(1));
  assert.equal((html.match(/last checked 2 days ago/g) || []).length, want(0));
  assert.ok(/Link check by us: last run /.test(html));
  assert.deepEqual(gate(siteWith(pages), readFileSync('PAGES.md', 'utf8')), []);
});

test('item 41: /status/ shows the answered share from the per-source history, and a dash when a source has none', async () => {
  const f = healthFile();
  const h = load(f);
  const id = cameras[0].sourceId;
  h.perSource = { [id]: { cycleHours: 3, history: [{ t: ago(6), ok: 3, n: 4 }, { t: ago(3), ok: 1, n: 4 }] } };
  writeFileSync(f, JSON.stringify(h));
  const { pages } = await build(f, ['/status/']);
  const html = pages.get('/status/');
  assert.match(html, /Answered, recent runs/);
  assert.match(html, /50% over 2 runs/, '4 of 8 answered');
  assert.match(html, /<td>-<\/td>/, 'a source with no history shows a dash');
  assert.ok(html.includes('not proof that a camera shows a current scene'), 'the claim is bounded');
});

import { sharedCheckText } from '../src/lib/health.mjs';
test('a shared check time is printed once only when every row has the same one', () => {
  assert.equal(sharedCheckText(['a', 'a']), 'a');
  assert.equal(sharedCheckText(['a', 'b']), '');
  assert.equal(sharedCheckText(['a', '']), '');
  assert.equal(sharedCheckText([]), '');
});

// Owner 2026-12-05: pictures only for image_display-allowed sources and only when the link is a picture.
import { pictureOk } from '../src/lib/health.mjs';
test('pictureOk: allowed source + picture link only; web-page sources, http and non-allowed sources stay links', () => {
  const ok = { permissions: { image_display: 'allowed' } }, no = { permissions: { image_display: 'unverified' } };
  // 12-17: caltrans imagePermission is not "allowed" in data/source-permissions.json, so even an allowed sources.json row stays a link
  assert.equal(pictureOk({ sourceId: 'caltrans', officialUrl: 'https://x.gov/a.jpg' }, ok, null), false);
  assert.equal(pictureOk({ sourceId: 'caltrans', officialUrl: 'https://x.gov/a.jpg' }, no, null), false);
  assert.equal(pictureOk({ sourceId: 'caltrans', officialUrl: 'http://x.gov/a.jpg' }, ok, null), false);
  assert.equal(pictureOk({ sourceId: 'caltrans', officialUrl: 'https://x.gov/a.jpg' }, ok, { status: 'unavailable', contentType: 'image/jpeg' }), false); // a camera showing the "unavailable" sign gets no picture (2026-12-05)
  assert.equal(pictureOk({ sourceId: 'delaware-deldot', officialUrl: 'https://deldot.gov/a.jpg' }, ok, null), false);
  assert.equal(pictureOk({ sourceId: 'taiwan-thb', officialUrl: 'https://x.tw/snapshot' }, ok, null), false);
  assert.equal(pictureOk({ sourceId: 'taiwan-thb', officialUrl: 'https://x.tw/snapshot' }, ok, { contentType: 'image/jpeg' }), false);
});

import { signText } from '../src/lib/health.mjs';
test('only a matched sign gets the sign wording', () => {
  assert.match(signText({ reason: 'placeholder-signature' }), /unavailable.*matched by its size/);
  for (const r of [{ reason: 'http-404' }, {}, null, undefined]) assert.equal(signText(r), '');
});

import { signCount } from '../src/lib/health.mjs';
test('signCount counts only current unavailable signs', () => {
  const now = new Date('2026-11-28T12:00:00Z'), checkedAt = '2026-11-28T11:00:00Z', old = '2026-11-01T11:00:00Z';
  const health = { generatedAt: checkedAt, cameras: {
    a: { status: 'unavailable', reason: 'placeholder-signature', lastChecked: checkedAt }, b: { status: 'unavailable', reason: 'http-404', lastChecked: checkedAt },
    c: { status: 'unavailable', reason: 'placeholder-signature', lastChecked: old } } };
  assert.equal(signCount([{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }], health, now), 1);
});

import { CONFIG as CHECK } from '../../ops/health/check.mjs';
import { regionInfo } from '../src/lib/pages.mjs';
import { readFileSync as rf } from 'node:fs';
test('a region page says "unknown by design" only when its source is really never checked (Georgia said it while checked, 2026-11-29)', () => {
  const j = JSON.parse(rf(new URL('../../data/camera-registry/cameras.json', import.meta.url), 'utf8'));
  for (const r of new Set((j.cameras || j).map((c) => c.regionSlug))) {
    const i = regionInfo(r);
    if (/unknown by design|live status is not checked|not checked whether/i.test((i?.caveats || []).join(' '))) assert.ok(CHECK.perSource[i.sourceId]?.skip, r + ' is checked but says it is not');
  }
});

test('cityHealth road rows: same as one filter per road, and fast on the whole registry', async () => {
  const { cityHealth: ch, tally: ta } = await import('../src/lib/health.mjs');
  const cams = REGISTRY_CAMERAS; const now = new Date('2026-12-10T00:00:00Z');
  const h = { runOk: true, generatedAt: '2026-12-09T23:00:00Z', cameras: Object.fromEntries(cams.slice(0, 500).map((c) => [c.id, { status: 'reachable', checkedAt: '2026-12-09T23:00:00Z' }])) };
  const t = Date.now(); const rows = ch(cams, h, now).block.roads; const ms = Date.now() - t;
  for (const r of rows.slice(0, 50)) { const here = cams.filter((c) => String(c.road) === r.road); assert.equal(r.n, here.length); assert.deepEqual(r.counts, ta(here, h, now)); }
  assert.ok(ms < 5000, 'cityHealth took ' + ms + ' ms on ' + cams.length + ' cameras');
});

test('unknownWhy: skipped cameras get their reason, unfinished ones the default', async () => {
  const { unknownWhy } = await import('../src/lib/health.mjs');
  const now = new Date('2026-12-14T12:00:00Z');
  const h = { generatedAt: now.toISOString(), cameras: { a: { status: 'unknown', reason: 'link-is-a-web-page' }, b: { status: 'unknown', reason: 'circuit-breaker' }, c: { status: 'unknown', reason: 'link-is-a-web-page' } } };
  assert.deepEqual(unknownWhy([{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }], h, now), [['the link opens a web page, not a picture', 2], ['the check did not finish or is more than 48 hours old', 2]]);
});
