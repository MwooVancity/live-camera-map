// Step 1 of docs/archive/decisions/2026-11-28-four-way-plan-beat-competitors.md: city pages for regions with no city field (nearest Natural Earth place),
// I-5 as one road across WA/OR/CA plus Washington's numbered routes, search finds them, road weather units, Austin-only Texas wording.
// Run from site/ after npm run build: node --test tests/city-roads.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { enrich, roadOf, statePrefix, ASSIGN_KM, CITY_FROM_PLACES } from '../src/lib/places-assign.mjs';
import { curatedPlaces, curatedRoads } from '../src/lib/pages.mjs';
import { buildEntries } from '../src/lib/search-index.mjs';
import { search } from '../src/lib/search-core.mjs';
import { rwisVal } from '../src/lib/labels.mjs';
import { readPages, titleOf } from './helpers.mjs';
import { nearCells } from '../src/lib/near-cells.mjs';
import { cameras } from '../src/lib/data.mjs';

const raw = JSON.parse(readFileSync('../data/camera-registry/cameras.json', 'utf8'));
const places = JSON.parse(readFileSync('../data/places.json', 'utf8')).places;
const cams = enrich(raw, places);
const pages = readPages();

test('roadOf: I/SR/US prefixes become the Caltrans spelling; anything else is no road', () => {
  assert.equal(roadOf('I-5 at MP 165.4: 5th Ave'), 'I-5');
  assert.equal(roadOf('SR 520 @ MP 3'), 'SR-520');
  assert.equal(roadOf('US 395 NSC at x'), 'US-395');
  assert.equal(roadOf('i-84'), 'I-84');
  assert.equal(roadOf('OR217'), '');
  assert.equal(roadOf('WSF Seattle Terminal'), '');
  assert.equal(statePrefix('washington-state', 'SR-520'), 'WA SR-520');
  assert.equal(statePrefix('washington-state', 'I-405'), 'WA I-405');
  assert.equal(statePrefix('oregon', 'I-5'), 'I-5');
  assert.equal(statePrefix('washington-state', 'US-101'), 'US-101');
});

test('enrich: a camera gets the nearest place within the radius, never one further away, and never overrides a city the source gave', () => {
  const pl = [['Near', 47.6, -122.33, 'Washington', 'US'], ['Far', 48.6, -122.33, 'Washington', 'US']];
  const c = (id, lat, extra = {}) => ({ id, regionSlug: 'washington-state', name: 'I-5 at x', road: '', city: null, lat, lon: -122.33, ...extra });
  const out = enrich([c('a', 47.62), c('b', 47.6 + (ASSIGN_KM + 5) / 111), c('c', 47.6, { regionSlug: 'california', city: 'Given', road: 'SR-1' })], pl);
  assert.equal(out[0].city, 'Near');
  assert.equal(out[0].road, 'I-5');
  assert.equal(out[1].city, null);
  assert.equal(out[2].city, 'Given');
  assert.equal(out[2].road, 'SR-1');
});

test('a camera is only filed under a place in its own state: an Oregon camera beside Vancouver WA never gets Vancouver', () => {
  const pl = [['Vancouver', 45.63, -122.64, 'Washington', 'US'], ['Portland', 45.52, -122.68, 'Oregon', 'US']];
  const c = { id: 'o', regionSlug: 'oregon', name: 'x', road: '', city: null, lat: 45.62, lon: -122.65 };
  assert.equal(enrich([c], pl)[0].city, 'Portland');
  assert.equal(enrich([c], pl.slice(0, 1))[0].city, null);
  for (const r of ['oregon/vancouver', 'maryland/washington-d-c', 'georgia/chattanooga', 'iowa/rock-island']) assert.ok(!pages.has(`/cameras/united-states/${r}/`), `${r} still built`);
});

test('every target region gets at least one city page with 3 or more cameras; Seattle exists', () => {
  const ps = curatedPlaces(cams);
  for (const r of CITY_FROM_PLACES) assert.ok(ps.some((p) => p.region === r && p.n >= 3), `${r}: no city page`);
  assert.ok(ps.some((p) => p.region === 'washington-state' && p.city === 'Seattle'));
  assert.ok(pages.has('/cameras/united-states/washington-state/seattle/'), 'Seattle page not built');
  assert.match(pages.get('/cameras/united-states/washington-state/seattle/'), /Natural Earth/);
});

test('I-5 is one road page across California, Oregon and Washington, in south-to-north order', () => {
  assert.ok(curatedRoads(cams).includes('I-5'));
  const html = pages.get('/roads/i-5/');
  assert.ok(html, 'no /roads/i-5/');
  for (const s of ['California', 'Oregon', 'Washington']) assert.match(titleOf(html), new RegExp(s));
  const order = [...html.matchAll(/data-camera="([^"]+)"/g)].map((m) => m[1]);
  const lat = new Map(cams.map((c) => [c.id, c.lat]));
  // the no-direction group (all Oregon and Washington cameras) must run south to north
  const none = order.filter((id) => !id.startsWith('caltrans'));
  assert.ok(none.length > 100);
  assert.ok(lat.get(none[0]) < lat.get(none.at(-1)), 'not south to north');
});

test('Washington numbered routes get road pages, and a Washington state route never merges into the California one', () => {
  assert.ok(!/Washington/.test(titleOf(pages.get('/roads/i-405/'))), 'LA I-405 took Washington cameras');
  for (const r of ['/roads/i-90/', '/roads/wa-sr-520/', '/roads/wa-i-405/']) assert.ok(pages.has(r), `${r} missing`);
});

test('search: I-5, I5 and Interstate 5 find the road page; Seattle goes to its city page, not the map', () => {
  const rows = buildEntries(cams, places).map((e) => [e.id, e.kind, e.name, e.norm, e.region, e.road, e.lat, e.lon, e.url, e.country]);
  for (const q of ['I-5', 'I5', 'Interstate 5']) assert.equal(search([{ rows }], q)[0].url, '/roads/i-5/', q);
  assert.equal(search([{ rows }], 'Seattle')[0].url, '/cameras/united-states/washington-state/seattle/');
});

test('road weather: a raw reading never shows as a bare number', () => {
  assert.equal(rwisVal(154, 'air temperature'), 'air temperature 15.4 °C (60 °F)');
  assert.equal(rwisVal(-27, 'air temperature'), 'air temperature -2.7 °C (27 °F)');
  assert.equal(rwisVal(47, 'wind'), 'wind 17 km/h (11 mph)');
  assert.equal(rwisVal(2885, 'visibility'), 'visibility 290 m');
  assert.equal(rwisVal(28160, 'visibility'), 'visibility 2.8 km');
  assert.equal(rwisVal(20000, 'visibility'), 'visibility 2 km or more');
  assert.equal(rwisVal(480208, 'visibility'), 'visibility 10 km or more');
  assert.equal(rwisVal(0, 'road surface temperature', { airTemp: 106 }), null);
  assert.equal(rwisVal(0, 'road surface temperature', { airTemp: 5 }), 'road surface temperature 0.0 °C (32 °F)');
  assert.equal(rwisVal(16, 'humidity %'), 'humidity 16%');
  assert.equal(rwisVal(null, 'wind'), null);
  // ponytail: word boundary so agency text like "Sherwind 3," is not a weather number
  for (const [route, html] of pages) { const m = html.replace(/<[^>]+>/g, '').match(/.{0,60}\b(air temperature|visibility|wind|gust) -?\d(?![\d.]* (?:°C|km|m\b)).{0,20}/); assert.ok(!m, `${route}: bare weather number: ${m && m[0]}`); }
});

test('no page doubles a word like "cameras cameras" (SR-520 bug 2026-11-28)', () => {
  for (const [route, html] of pages) assert.ok(!/\bcameras cameras\b/i.test(html.replace(/<[^>]+>/g, '  ')), `${route}: "cameras cameras"`); // two spaces: text from two separate tags never joins into a match
});

test('road intro names agencies only, never a dataset title like "WSDOT: highway cameras" (I-5 review 2026-11-28)', () => {
  const p = pages.get('/roads/i-5/').replace(/<[^>]+>/g, '').match(/\d+ cameras from [^.]*/)[0];
  assert.ok(!p.split(' are listed')[0].includes(':'), p);
  assert.match(p, /from Caltrans, .* and Washington State Department of Transportation are listed/);
});

test('Texas (Austin) page says City of Austin cameras only in its title and heading', () => {
  const html = pages.get('/cameras/united-states/texas/');
  assert.match(titleOf(html), /City of Austin/);
  assert.match(html.match(/<h1[^>]*>([^<]*)</)[1], /City of Austin/);
});

import { addViews, cleanLabel } from '../src/lib/labels.mjs';
test('same source, name, direction and place with different links are numbered views; nothing is merged', () => {
  const c = (id, x = {}) => ({ id, sourceId: 's', name: 'Pole', direction: '', lat: 1, lon: 2, ...x });
  const out = addViews([c('b'), c('a'), c('z', { lat: 1.01 }), c('y', { sourceId: 't' })]);
  assert.equal(out.length, 4);
  assert.deepEqual(out.map(cleanLabel), ['Pole (view 2 of 2)', 'Pole (view 1 of 2)', 'Pole', 'Pole']);
});

test('a link shared by several cameras says it opens the agency map; a camera with its own link does not', () => {
  const c = (id, url) => ({ id, sourceId: 's', name: id, direction: '', lat: 1, lon: 2, officialUrl: url });
  assert.deepEqual(addViews([c('a', 'u'), c('b', 'u'), c('d', 'w'), c('e', '')]).map((x) => !!x.sharedLink), [true, true, false, false]);
  const html = pages.get('/cameras/united-states/delaware/');
  assert.ok((html.match(/data-shared-link/g) || []).length > 300, 'Delaware rows carry the note');
  assert.ok(!pages.get('/cameras/united-states/washington-state/seattle/').includes('data-shared-link'));
});

test('cameras near me: Seattle, Atlanta and Vancouver get an area within 40 km; Seattle gets its city page; every city link is built', () => {
  const near = nearCells(cameras); // DESIGN.md 4: home no longer bakes the near list
  const km = (a, b, c, d) => Math.hypot((a - c) * 111, (b - d) * 111 * Math.cos(a * Math.PI / 180));
  const best = (la, lo) => near.map((x) => [x[0], x[1], km(la, lo, x[2], x[3])]).sort((a, b) => a[2] - b[2])[0];
  for (const [la, lo] of [[47.61, -122.33], [33.75, -84.39], [49.28, -123.12]]) assert.ok(best(la, lo)[2] < 40, JSON.stringify(best(la, lo)));
  assert.ok(near.some((x) => x[1] === '/cameras/united-states/washington-state/seattle/'));
  for (const x of near) if (x[1].startsWith('/cameras/')) assert.ok(pages.has(x[1]), x[1]);
});
