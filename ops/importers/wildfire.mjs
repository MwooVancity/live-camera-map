// NIFC WFIGS current wildfire perimeters, via the engine, (US public domain row in data/source-permissions.json), kept only near our California city and road pages.
// Run: node ops/importers/wildfire.mjs      Writes data/conditions/wildfire.json from our copy of the engine's fire-perimeters route.
// A run that errors, returns HTML, an empty list or under half the previous count refuses and keeps the old file.
// Beats Argos by: the city and road page show the fires near that place with distance from the nearest edge of the perimeter, acres and
// percent contained, and hide the block when the file is older than 6 hours.
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { readFileSync } from 'node:fs';
import { writeJsonAtomic, readJsonOrNull } from './lib/registry.mjs';
import { UA } from './lib/conditions.mjs';
import { pageUrl, buildDoc, WILDFIRE_SOURCE_ID } from './lib/wildfire.mjs';
import { centroid } from './nws.mjs';
import { curatedCities, curatedRoads } from '../../site/src/lib/pages.mjs';
import { roadSlug } from './lib/registry.mjs';
import { isEnabled } from '../../tests/licensing/gate.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const OUT_FILE = join(ROOT, 'data', 'conditions', 'wildfire.json');

export async function fetchJson(url) {
  const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/geo+json, application/json' }, signal: AbortSignal.timeout(60000) });
  const body = await r.text();
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  try { return JSON.parse(body); } catch (e) { throw new Error(`invalid JSON (HTML or cut-off body?): ${e.message}`); }
}

// Engine way (ARCHITECTURE.md rule 1): our copy of the engine's /api/fire-perimeters (gev-snapshots.mjs); the engine pages NIFC, caches and backs off.
export const ENGINE_URL = 'https://worldtrafficcameras-map.pages.dev/api/fire-perimeters';
// Engine rows -> the NIFC feature shape buildDoc checks; a FeatureCollection passes through (fixtures).
export function toCollection(d) {
  if (!d || !Array.isArray(d.rows)) return d;
  return { type: 'FeatureCollection', features: d.rows.map((r) => ({ type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: r.polygons }, properties: {
    attr_UniqueFireIdentifier: r.stableId, poly_IncidentName: r.name, attr_POOState: r.state, attr_IncidentSize: r.acres, attr_PercentContained: r.containedPct,
    attr_IncidentTypeCategory: r.category, attr_FireDiscoveryDateTime: r.discoveredTime, poly_DateCurrent: r.polygonTime ?? r.updatedTime } })) };
}

// Page places: California city centres plus one point per 0.1 degree cell of every camera on a road page (the road block measures from its cameras).
export function placesOf(cams) {
  const ca = cams.filter((c) => c.regionSlug === 'california');
  const pts = curatedCities(ca).map((city) => centroid(ca, city)).filter(Boolean).map((c) => ({ lat: c.lat, lon: c.lon }));
  const slugs = new Set(curatedRoads(ca).map(roadSlug)), seen = new Set();
  for (const c of ca) {
    if (!slugs.has(roadSlug(c.road))) continue;
    const k = `${Math.round(c.lat * 10)},${Math.round(c.lon * 10)}`;
    if (!seen.has(k)) { seen.add(k); pts.push({ lat: c.lat, lon: c.lon }); }
  }
  return pts;
}

export async function run({ fetcher = fetchJson, outFile = OUT_FILE, now = new Date(), cams, perms, log = console.log } = {}) {
  cams ??= JSON.parse(readFileSync(join(ROOT, 'data', 'camera-registry', 'cameras.json'), 'utf8'));
  perms ??= JSON.parse(readFileSync(join(ROOT, 'data', 'source-permissions.json'), 'utf8')).sources;
  if (!isEnabled(perms.find((s) => s.id === WILDFIRE_SOURCE_ID), now)) { log('wildfire: NOT FETCHED: licence row is not enabled'); return { written: false, reason: 'licence closed' }; }
  const prev = readJsonOrNull(outFile);
  try {
    const doc = buildDoc({ collection: toCollection(await fetcher(ENGINE_URL)), places: placesOf(cams), prev, now });
    writeJsonAtomic(outFile, doc); // only after every page and every check passed
    const r = { written: true, reason: null, fetched: doc.fetchedCount, kept: doc.items.length, drop: doc.drop };
    log(`wildfire: ${JSON.stringify(r)}`);
    return r;
  } catch (e) {
    const r = { written: false, reason: String(e.message || e), keptOld: Boolean(prev) };
    log(`wildfire: ${JSON.stringify(r)}`);
    return r;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = await run();
  process.exit(r.written ? 0 : 1);
}
