// Licence 12-17: no <img> for a source whose imagePermission is "restricted" (DriveBC), OSM globe still with credit, one search on home.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { imageDenied, pictureHosts } from '../../ops/harness/page-gate.mjs';
import { readPages, DIST } from './helpers.mjs';
const perms = JSON.parse(readFileSync(resolve(process.cwd(), '../data/source-permissions.json'), 'utf8')).sources;
const row = (id) => perms.find((r) => r.id === id);
const reg = (n) => JSON.parse(readFileSync(resolve(process.cwd(), '../data/camera-registry', n), 'utf8'));

test('permission rows: OSM static image quoted (unverified until owner approval), Esri still and DriveBC pictures restricted', () => {
  assert.match(row('openstreetmap').imagePermission.quote, /static image/);
  assert.equal(row('esri-world-imagery-arcgis-online-tile-service').imagePermission.status, 'restricted');
  assert.equal(row('drivebc-cameras').imagePermission.status, 'restricted');
  assert.ok(imageDenied('drivebc') && imageDenied('caltrans'), 'unverified or missing row = no picture');
  assert.ok(imageDenied('x', [{ id: 'x-cameras', imagePermission: { status: 'restricted' } }]) && imageDenied('x', [{ id: 'x', imagePermission: { status: 'unverified' } }]) && imageDenied('x', []));
  assert.ok(!imageDenied('x', [{ id: 'x-cameras', imagePermission: { status: 'allowed' } }]), 'allowed row = picture');
});

test('built site: every camera <img> host belongs only to sources whose imagePermission is "allowed"', () => {
  const cams = reg('cameras.json'), list = Array.isArray(cams) ? cams : cams.cameras;
  const bad = new Set(); for (const c of list) if (imageDenied(c.sourceId)) for (const k of ['officialUrl', 'imageUrl', 'snapshotUrl']) try { bad.add(new URL(c[k]).hostname); } catch { /* not a URL */ }
  for (const [route, html] of readPages()) for (const m of html.matchAll(/<img [^>]*?src="([^"]+)"/g)) { let h = ''; try { h = new URL(m[1].replace(/&amp;/g, '&')).hostname; } catch { /* own picture */ } assert.ok(!bad.has(h), `${route}: ${m[1]} (source not "allowed")`); }
});

test('built site: no <img> from a denied source host; DriveBC cameras still linked', () => {
  const cams = reg('cameras.json'), list = Array.isArray(cams) ? cams : cams.cameras;
  const denied = new Set(); for (const c of list) if (imageDenied(c.sourceId)) try { denied.add(new URL(c.officialUrl).hostname); } catch { /* not a URL */ }
  assert.ok(denied.has('www.drivebc.ca'));
  assert.ok(!pictureHosts(list, reg('sources.json')).some((h) => denied.has(h)), 'gate allows no denied host');
  let links = 0;
  for (const [route, html] of readPages()) {
    for (const m of html.matchAll(/<img [^>]*?src="([^"]+)"/g)) { let h = ''; try { h = new URL(m[1].replace(/&amp;/g, '&')).hostname; } catch { /* own picture */ } assert.ok(!denied.has(h), `${route}: ${m[1]}`); }
    for (const m of html.matchAll(/data-pool="([^"]*)"/g)) assert.ok(![...denied].some((h) => m[1].includes(h)), `${route}: denied picture in a live-wall pool`);
    links += (html.match(/href="https:\/\/www\.drivebc\.ca\//g) || []).length;
  }
  assert.ok(links > 0, 'DriveBC cameras stay as links to the agency');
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

// 12-17: Iceland's permission row is named iceland-road-cameras, its camera source iceland-vegagerdin; cameraSourceId links them.
test('a permission row covers a differently named camera source through cameraSourceId', async () => {
  const { imageDenied } = await import('../../ops/harness/page-gate.mjs');
  const perms = [{ id: 'iceland-road-cameras', cameraSourceId: 'iceland-vegagerdin', imagePermission: { status: 'allowed' } }];
  assert.equal(imageDenied('iceland-vegagerdin', perms), false);
  assert.equal(imageDenied('drivebc', perms), true);
});

// 12-17: a picture needs the credit its licence asks for; a source without an approved credit shows no picture.
test('pictureCredit returns the approved credit, or null', async () => {
  const { pictureCredit } = await import('../../ops/harness/page-gate.mjs');
  const perms = [{ id: 'iceland-road-cameras', cameraSourceId: 'iceland-vegagerdin', imagePermission: { status: 'allowed', credit: 'Source: IRCA, CC BY 4.0' } }, { id: 'drivebc-cameras', imagePermission: { status: 'restricted', credit: 'x' } }];
  assert.equal(pictureCredit('iceland-vegagerdin', perms), 'Source: IRCA, CC BY 4.0');
  assert.equal(pictureCredit('drivebc', perms), null);
  assert.ok(pictureCredit('hongkong-traffic'), 'real Hong Kong row has its credit');
});

// 12-17 Open Waters (email): link "Vessel positions: Open Waters AIS" to https://openwaters.io/ais/ on the Ships and Sources pages.
test('Ships and Sources pages carry the linked Open Waters credit', () => {
  for (const p of ['layers/ships/index.html', 'sources/index.html']) {
    const html = readFileSync(resolve(DIST, p), 'utf8');
    assert.match(html, /<a href="https:\/\/openwaters\.io\/ais\/"[^>]*>Vessel positions: Open Waters AIS<\/a>/, p);
  }
});

// 12-17: the Live wall shows Hong Kong and Iceland pictures; each needs its licence credit (Iceland: CC BY 4.0 link + date).
// A page that shows picture tiles must print the credit. CI has no health file, so no tiles render there; the rule still holds (no picture, no credit needed).
test('Live wall pages print each picture licence credit', () => {
  const cases = [
    ['cameras/hong-kong/hong-kong/index.html', /Transport Department, The Government of the Hong Kong Special Administrative Region, via DATA\.GOV\.HK, retrieved \d{4}-\d\d-\d\d/],
    ['cameras/iceland/iceland/index.html', /Icelandic Road and Coastal Administration[^<]*<a href="https:\/\/creativecommons\.org\/licenses\/by\/4\.0\/"[^>]*>CC BY 4\.0<\/a>[^<]*retrieved \d{4}-\d\d-\d\d/],
  ];
  assert.match(readFileSync(new URL("../src/components/LiveWall.astro", import.meta.url), "utf8"), /class="lw-tile"/, "tile class renamed: this test would skip silently");
  for (const [page, credit] of cases) {
    const html = readFileSync(resolve(DIST, page), 'utf8');
    if (html.includes('class="lw-tile"')) assert.match(html, credit, page);
  }
});

// 12-17: the footer said 'shows no camera images: link-out only' on every page while Hong Kong and Iceland show pictures
test('footer never claims no camera pictures while any page shows one', () => {
  const home = readFileSync(resolve(DIST, 'index.html'), 'utf8');
  assert.doesNotMatch(home, /shows no camera images|link-out only/);
  assert.match(home, /camera pictures only where the agency.{0,6}s licence allows it/);
});
