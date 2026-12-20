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

test('globe still: NASA night lights only (no Esri, no OSM), credited on home and in the share picture', () => {
  assert.equal(perms.find((r) => r.id.startsWith('nasa-gibs')).imagePermission.status, 'allowed');
  const shots = readdirSync(resolve(process.cwd(), 'public/globe-shots'));
  assert.ok(shots.length === 2 && shots.every((f) => /^home-\d{4}-\d{2}-\d{2}(-800)?\.webp$/.test(f)), shots.join(' '));
  const home = readPages().get('/');
  assert.match(home, /h-credit[\s\S]*?Night lights NASA Earth Observatory \/ GIBS \(VIIRS Black Marble\)\. <a class="credit" href="https:\/\/celestrak\.org"[^>]*>Orbital data from CelesTrak<\/a>/);
  assert.doesNotMatch(home, /UCS Satellite Database/, 'the picture shows dots only: no UCS details to credit (the UCS row has no image permission)');
  assert.match(readFileSync(resolve(process.cwd(), 'src/components/LayerGlobe.astro'), 'utf8'), /<a class="credit" href="https:\/\/celestrak\.org"[^>]*>Orbital data from CelesTrak<\/a>/);
  assert.match(home, /og:image:alt" content="[^"]*NASA Earth Observatory/);
  const tool = readFileSync(resolve(process.cwd(), '../ops/reports/globe-shot.mjs'), 'utf8');
  assert.match(tool, /p\.route\(\/arcgisonline\\\.com\|arcgis\\\.com\|openstreetmap\\\.org\/, \(r\) => r\.abort\(\)\)/, 'the picture tool blocks Esri and OSM');
  assert.match(tool, /!\['satellites', 'lib-nasa-black-marble'\]\.includes\(id\)\)\) throw/, 'the picture tool refuses any other layer: OpenSky planes are approved for the live globe only');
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
