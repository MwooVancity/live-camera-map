// Licence 12-17: no <img> for a source whose imagePermission is "restricted" (DriveBC), OSM globe still with credit, one search on home.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { readPages, DIST } from './helpers.mjs';
const perms = JSON.parse(readFileSync(resolve(process.cwd(), '../data/source-permissions.json'), 'utf8')).sources;
const row = (id) => perms.find((r) => r.id === id);

test('permission rows: OSM static image quoted (unverified until owner approval), Esri still and DriveBC pictures restricted', () => {
  assert.match(row('openstreetmap').imagePermission.quote, /static image/);
  assert.equal(row('esri-world-imagery-arcgis-online-tile-service').imagePermission.status, 'restricted');
  assert.equal(row('drivebc-cameras').imagePermission.status, 'restricted');
});

test('globe still: OSM only (no Esri), credited on home, layer page and og:image', () => {
  const shots = readdirSync(resolve(process.cwd(), 'public/globe-shots'));
  assert.deepEqual(shots.filter((f) => /candidate/.test(f)), []);
  const pages = readPages();
  const home = pages.get('/');
  assert.match(home, /h-globe[\s\S]*?© OpenStreetMap contributors; night lights NASA Earth Observatory \/ GIBS \(VIIRS Black Marble\)<\/figcaption>/);
  assert.match(home, /og:image:alt" content="[^"]*© OpenStreetMap contributors/);
  const quake = [...pages].find(([r, h]) => /\/layers\//.test(r) && h.includes('globe-shots/quakes-'));
  assert.ok(quake && quake[1].includes('Map © OpenStreetMap contributors'), 'quake layer page credits OSM');
});

test('home: one search box (header), no hero search', () => {
  const home = readPages().get('/');
  assert.ok(!home.includes('hero-search'));
  assert.ok(home.includes('site-search-box'));
});

// 12-17 Open Waters (email): link "Vessel positions: Open Waters AIS" to https://openwaters.io/ais/ on the Ships and Sources pages.
test('Ships and Sources pages carry the linked Open Waters credit', () => {
  for (const p of ['layers/ships/index.html', 'sources/index.html']) {
    const html = readFileSync(resolve(DIST, p), 'utf8');
    assert.match(html, /<a href="https:\/\/openwaters\.io\/ais\/"[^>]*>Vessel positions: Open Waters AIS<\/a>/, p);
  }
});

// 12-17: the footer said 'shows no camera images: link-out only' on every page while Hong Kong and Iceland show pictures
test('footer never claims no camera pictures while any page shows one', () => {
  const home = readFileSync(resolve(DIST, 'index.html'), 'utf8');
  assert.doesNotMatch(home, /shows no camera images|link-out only/);
});
