// Our layers as 3D-engine Data Library entries (owner 2026-12-11: every layer in the real engine; additive only).
// The engine's own add-a-layer path is one manifest per layer (gev/src/library/catalog.js). We add them at BUILD time
// through gev-static.vite.config.mjs, so no file in gev/ changes and tests/immutability/check.mjs stays green.
// Data: https://<site>/engine-data/<id>.geojson (site/src/pages/engine-data/[id].geojson.js).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PARTS } from '../importers/layers.mjs';
import { SILOS, GLOBE } from '../../site/src/lib/layer-pages.mjs';
import { ENGINE } from '../../site/src/lib/layer-looks.mjs';
import { CHARTS } from '../../site/src/lib/engine-charts.mjs';

const SITE = process.env.ENGINE_DATA_BASE || 'https://godsatlas.com';
const perms = JSON.parse(readFileSync(fileURLToPath(new URL('../../data/source-permissions.json', import.meta.url)), 'utf8'));
const permRows = Array.isArray(perms) ? perms : perms.sources || Object.values(perms);
const FAMILY = { weather: 'weather', hazards: 'events', space: 'events', infrastructure: 'infrastructure', 'sea-and-outdoors': 'environment', news: 'events', flights: 'movement', 'air-quality': 'environment', ships: 'movement', 'fuel-france': 'infrastructure' };
const LEVELS = { colors: { high: '#ff5a5f', mid: '#ffb547', low: '#39d0ff' }, labels: { high: 'High', mid: 'Medium', low: 'Low' } };
// Picture layers (page overlay, no rows with lat/lon): the engine draws the source's own tiles, browser-direct (T03 12-12).
// GIBS: WMTS capabilities read 12-12 (GoogleMapsCompatible_Level6, CORS *, Time=default = newest day).
// GBIF: the all-occurrence density map, the exact use GBIF wrote yes to (gbif-maps-api row); default srs is EPSG:3857 (T09 12-12).
// heat stays out: every GIBS fire layer is vector tiles (.mvt), none is a picture (WMTS capabilities read 12-12).
const GIBS = (layer) => `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${layer}/default/default/GoogleMapsCompatible_Level6/{z}/{y}/{x}.png`;
export const TILES = {
  no2: { url: GIBS('TROPOMI_L2_Nitrogen_Dioxide_Tropospheric_Column'), maxZoom: 6 },
  seaice: { url: GIBS('GHRSST_L4_MUR25_Sea_Ice_Concentration'), maxZoom: 6 },
  gbif: { url: 'https://api.gbif.org/v2/map/occurrence/density/{z}/{x}/{y}@1x.png?style=purpleYellow.point', maxZoom: 14 },
};
// R5: real coverage from the layer's own points (gev DATA-LIBRARY.md: global, countries and/or bbox [w, s, e, n]).
// ponytail: wide spread = global; else the points' box widened to whole degrees. No points (tiles) = global.
const LAYER_DATA = JSON.parse(readFileSync(fileURLToPath(new URL('../../data/conditions/layers.json', import.meta.url)), 'utf8')).parts || {};
export function coverageOf(id, parts = LAYER_DATA) {
  const pts = [...(parts[id]?.rows || []), ...(parts[id]?.pts || [])].filter((r) => Number.isFinite(r?.lat) && Number.isFinite(r?.lon));
  if (!pts.length) return { global: true };
  const lats = pts.map((r) => r.lat), lons = pts.map((r) => r.lon);
  const [w, s, e, n] = [Math.floor(Math.min(...lons)), Math.floor(Math.min(...lats)), Math.ceil(Math.max(...lons)), Math.ceil(Math.max(...lats))];
  return e - w >= 180 || n - s >= 100 ? { global: true } : { bbox: [w, s, e, n] };
}
const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
const httpsUrl = (...t) => (t.join(' ').match(/https:\/\/[^\s"')<>]+/) || [])[0]?.replace(/[.,;:]+$/, '');

// two-character share tokens, ours from 'w0' up (upstream counts up from '00'; at 2026-12-11 it is at '2k').
// Permanent like the engine's own ledger: an id keeps its token forever, a removed id keeps its row, new ids get the next one.
const token = (i) => (32 + Math.floor(i / 36)).toString(36) + (i % 36).toString(36);
const SAVED = fileURLToPath(new URL('./engine-entries.json', import.meta.url));
const savedLedger = () => { try { return JSON.parse(readFileSync(SAVED, 'utf8')).ledger; } catch { return []; } };
function ledgerFor(ids) {
  const rows = [...savedLedger()], have = new Set(rows.map((r) => r[0]));
  for (const id of ids) if (!have.has(id)) rows.push([id, token(rows.length)]);
  return rows;
}

export function engineEntries() {
  // Fail closed (ChatGPT review 12-10): EVERY licence row of the job must exist, be on, shippable, and name a real terms URL.
  const rows = (id) => (PARTS[id].perm || []).map((p) => permRows.find((r) => r.id === p));
  // termsUrl: the source's own terms page, opened and read before it is added (T2 2026-12-12); only https counts
  const termsUrl = (r) => r && (/^https:\/\/\S+$/.test(r.termsUrl || '') ? r.termsUrl : httpsUrl(r.statusReason || '', r.provenance || '', r.licence || ''));
  const ok = (id) => rows(id).length > 0 && rows(id).every((r) => r && r.enabled !== false && !r.mustNotShip && termsUrl(r));
  const ids = [...new Set([...Object.keys(GLOBE), ...Object.keys(CHARTS)])].filter((id) => !(id in ENGINE) && (GLOBE[id]?.item || TILES[id] || CHARTS[id]) && PARTS[id] && ok(id)).sort();
  const entries = ids.map((id) => {
    const g = CHARTS[id] || GLOBE[id], silo = SILOS.find((s) => s.parts.includes(id));
    const lic = rows(id)[0];
    return {
      id: 'ga-' + id.replace(/_/g, '-'), kind: 'dataset', family: FAMILY[silo?.id || silo?.slug] || 'events',
      title: cut(g.name, 60), provider: cut(String(lic.name || 'Source').split(/[(:]/)[0].trim(), 32),
      description: cut(`${g.name}, refreshed by God's Atlas from the source. Colour: red high, amber medium, blue low for this layer's main value.`, 240),
      icon: '●', maintainer: "God's Atlas", coverage: TILES[id] ? { global: true } : coverageOf(id),
      source: { format: 'geojson', url: `${SITE}/engine-data/${id}.geojson`, fetch: 'browser-direct', cacheSeconds: 3600, maxFeatures: 20000 },
      display: { color: /^#[0-9a-f]{6}$/i.test(g.color || '') ? g.color : '#39d0ff', label: 'name', fields: ['time', 'note'], colorBy: { field: 'level', ...LEVELS }, rank: { field: 'rank', order: 'desc' } },
      licence: { name: cut(String(lic.licence || 'See source').split(/[.:]/)[0], 80), url: termsUrl(lic) },
      attribution: { text: cut(String(lic.attribution || lic.name || 'Source'), 200) },
      // the date our licence row was really reviewed, not a made-up one
      status: 'community', reviewed: String(lic.reviewedAt || '').slice(0, 10),
      ...(TILES[id] ? {
        kind: 'tiles', icon: '▦',
        description: cut(`${g.name}: the source's own newest map picture, drawn by the engine.`, 240),
        source: { format: 'xyz', url: TILES[id].url, fetch: 'browser-direct', cacheSeconds: 86400, minZoom: 0, maxZoom: TILES[id].maxZoom },
        display: { opacity: 0.8 },
      } : {}),
    };
  });
  return { entries, ledger: ledgerFor(entries.map((e) => e.id)) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = engineEntries();
  writeFileSync(fileURLToPath(new URL('./engine-entries.json', import.meta.url)), JSON.stringify(out, null, 1) + '\n');
  console.log(`wrote ops/deploy/engine-entries.json: ${out.entries.length} entries`);
}
