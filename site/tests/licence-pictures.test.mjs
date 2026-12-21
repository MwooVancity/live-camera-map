// Licence 12-17: picture permissions and the linked map-data credit.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DIST } from './helpers.mjs';
const perms = JSON.parse(readFileSync(resolve(process.cwd(), '../data/source-permissions.json'), 'utf8')).sources;
const row = (id) => perms.find((r) => r.id === id);

test('permission rows: OSM static image quoted (unverified until owner approval), Esri still and DriveBC pictures restricted', () => {
  assert.match(row('openstreetmap').imagePermission.quote, /static image/);
  assert.equal(row('esri-world-imagery-arcgis-online-tile-service').imagePermission.status, 'restricted');
  assert.equal(row('drivebc-cameras').imagePermission.status, 'restricted');
});

// 12-17 Open Waters (email): link "Vessel positions: Open Waters AIS" to https://openwaters.io/ais/ on the Ships and Sources pages.
test('the Sources page carries the linked Open Waters credit', () => {
  for (const p of ['sources/index.html']) {
    const html = readFileSync(resolve(DIST, p), 'utf8');
    assert.match(html, /<a href="https:\/\/openwaters\.io\/ais\/"[^>]*>Vessel positions: Open Waters AIS<\/a>/, p);
  }
});
