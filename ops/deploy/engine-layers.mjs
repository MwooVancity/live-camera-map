// Our layers as 3D-engine Data Library entries (owner 2026-12-11: every layer in the real engine; additive only).
// The engine's own add-a-layer path is one manifest per layer (gev/src/library/catalog.js). We add them at BUILD time
// through gev-static.vite.config.mjs, so no file in gev/ changes and tests/immutability/check.mjs stays green.
// Data: https://<site>/engine-data/<id>.geojson (site/src/pages/engine-data/[id].geojson.js).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PARTS } from '../importers/layers.mjs';
import { SILOS, GLOBE } from '../../site/src/lib/layer-pages.mjs';
import { ENGINE, ENGINE_LIB, ZOOM_ALL, ZOOM_ALL_ALT_M } from '../../site/src/lib/layer-looks.mjs';
import { CHARTS } from '../../site/src/lib/engine-charts.mjs';
import { LAYER_PAGES } from '../../site/src/lib/layer-single.mjs';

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
// R6: what High / Medium / Low means per layer, worked out from its size formula in site/src/lib/layer-pages.mjs GLOBE
// (level: high = size 0.5+, mid = 0.25+, see engine-data/[id].geojson.js). The engine draws the legend from colorBy.labels.
export const LEGEND = {
  quakes: ['Magnitude 4.8+', 'Magnitude 3.7 to 4.7', 'Below 3.7'],
  emscfelt: ['32+ people felt it', '6 to 31 people', 'Under 6 people'],
  fires: ['317+ acres', '18 to 316 acres', 'Under 18 acres'],
  aqhi: ['Index 5+', 'Index 2.5 to 5', 'Below 2.5'],
  caalerts: ['Red alert', 'Orange alert', 'Yellow or other'],
  airquality: ['PM2.5 37.5+ µg/m³', '18.8 to 37.5 µg/m³', 'Below 18.8 µg/m³'],
  alerts: ['Extreme or severe', 'Moderate', 'Minor or unknown'],
  dwdwarn: ['Extreme or severe', 'Moderate', 'Minor or unknown'],
  tsunami: ['Warning, watch or advisory', 'Other message', 'Other message'],
  floodeng: ['Flood warning', 'Flood alert', 'Flood alert'],
  safecast: ['50+ counts per minute', '25 to 49 cpm', 'Under 25 cpm'],
  pegel: ['High water', 'Low water', 'Normal'],
  milair: ['Emergency code 7500/7600/7700', 'No emergency', 'No emergency'],
  nuclear: ['4,000+ MW', '667 to 3,999 MW or unknown', 'Under 667 MW'],
  meteors: ['Magnitude -3 or brighter', 'Magnitude -1.5 to -3', 'Fainter'],
  powerplants: ['244+ MW', '6 to 243 MW', 'Under 6 MW'],
  peaks: ['6,195 m+', '2,508 to 6,194 m', 'Below 2,508 m'],
  snowdepth: ['17+ inches', '1.3 to 16 inches', 'Under 1.3 inches'],
  nukeout: ['70%+ offline', '20% to 69% offline', 'Under 20% offline'],
  parks: ['National park', 'National park', 'Park'],
  gvp: ['Erupted since year 0', 'Erupted since year 0', 'Older or unknown'],
  airports: ['Large airport', 'Large airport', 'Medium airport'],
  evocm: ['150 kW+', '150 kW+', 'Under 150 kW'],
  whales: ['11+ animals', '11+ animals', 'Under 11 animals'],
  news: ['64+ reports', '26 to 63 reports', 'Under 26 reports'],
  bikes: ['12+ bikes free', '12+ bikes free', 'Under 12 bikes'],
  evfr: ['70+ stations', '3 to 69 stations', 'Under 3 stations'],
  evde: ['56+ stations', '3 to 55 stations', 'Under 3 stations'],
  mines: ['22+ km²', '0.17 to 22 km²', 'Under 0.17 km²'],
  wind_us: ['32+ turbines', '2 to 31 turbines', '1 turbine'],
  sondes: ['22,500+ m up', '3,750 to 22,499 m', 'Under 3,750 m'],
  travel: ['Level 3 or 4', 'Level 2', 'Level 1'],
  ports: ['Large or medium harbour', 'Small or unknown harbour', 'Small or unknown harbour'],
  jmawarn: ['Warning or stronger', 'Advisory', 'Advisory'],
  faastatus: ['Delay or closure listed', 'Listed, no detail', 'Listed, no detail'],
  wmowarn: ['17+ warnings', '1 to 16 warnings', '1 to 16 warnings'],
};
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

// two levels with one legend label share one colour: the engine merges same-label groups under the first colour
// (gev/src/library/layers.js colorByLegend), so a third colour would be drawn with no legend swatch (audit 12-13)
export const legendColors = (lg) => { const c = { ...LEVELS.colors }; if (!lg) return c; if (lg[1] === lg[0]) c.mid = c.high; if (lg[2] === lg[1]) c.low = c.mid; return c; };
// colours from NASA GIBS's own colour maps (ops/deploy/gibs-legend.mjs on colormaps/v1.3/OMI_Nitrogen_Dioxide_Tropo_Column.xml and
// GHRSST_Sea_Ice_Concentration.xml, read 12-13); GBIF publishes no colour scale for its density style, so it has none
export const TILE_LEGENDS = {
  no2: [{ label: '0 (clean air)', color: '#fffcab' }, { label: '5 × 10^15 molecules/cm²', color: '#ffd65d' }, { label: '1 × 10^16', color: '#ff9a29' }, { label: '1.5 × 10^16', color: '#ff5217' }, { label: '2 × 10^16 or more (heavy)', color: '#7f000e' }],
  seaice: [{ label: '0% ice', color: '#111111' }, { label: '25%', color: '#5c00ff' }, { label: '50%', color: '#00d98e' }, { label: '75%', color: '#ffd400' }, { label: '100% ice', color: '#ffffff' }],
};
export function engineEntries() {
  // Fail closed (ChatGPT review 12-10): EVERY licence row of the job must exist, be on, shippable, and name a real terms URL.
  const rows = (id) => (PARTS[id].perm || []).map((p) => permRows.find((r) => r.id === p));
  // termsUrl: the source's own terms page, opened and read before it is added (T2 2026-12-12); only https counts
  const termsUrl = (r) => r && (/^https:\/\/\S+$/.test(r.termsUrl || '') ? r.termsUrl : httpsUrl(r.statusReason || '', r.provenance || '', r.licence || ''));
  const ok = (id) => rows(id).length > 0 && rows(id).every((r) => r && r.enabled !== false && !r.mustNotShip && termsUrl(r));
  const ids = [...new Set([...Object.keys(GLOBE), ...Object.keys(CHARTS)])].filter((id) => !(id in ENGINE) && !(id in ENGINE_LIB) && (GLOBE[id]?.item || TILES[id] || CHARTS[id]) && PARTS[id] && ok(id)).sort();
  const entries = ids.map((id) => {
    const g = CHARTS[id] || GLOBE[id], silo = SILOS.find((s) => s.parts.includes(id));
    const lic = rows(id)[0];
    return {
      id: 'ga-' + id.replace(/_/g, '-'), kind: 'dataset', family: FAMILY[silo?.id || silo?.slug] || 'events',
      title: cut(g.name, 60), provider: cut(String(lic.name || 'Source').split(/[(:]/)[0].trim(), 32),
      // the layer page's own intro (what it shows), not a generic line; engine cap 240 (gev/src/library/manifest.js:694)
      description: cut(LAYER_PAGES.find((p) => p.id === id)?.lead || `${g.name}, refreshed by God's Atlas from the source.${LEGEND[id] ? '' : " Colour: red high, amber medium, blue low for this layer's main value."}`, 240),
      icon: '●', maintainer: "God's Atlas", coverage: TILES[id] ? { global: true } : coverageOf(id),
      source: { format: 'geojson', url: `${SITE}/engine-data/${id}.geojson`, fetch: 'browser-direct', cacheSeconds: 3600, maxFeatures: 20000 },
      display: { color: /^#[0-9a-f]{6}$/i.test(g.color || '') ? g.color : '#39d0ff', label: 'name', fields: ['time', 'note', 'facts'] /* engine card = first two non-empty (gev/src/library/formats.js:104) */, colorBy: { field: '__gevLevel', colors: legendColors(LEGEND[id]), labels: LEGEND[id] ? { high: LEGEND[id][0], mid: LEGEND[id][1], low: LEGEND[id][2] } : LEVELS.labels }, rank: { field: '__gevRank', order: 'desc' } },
      licence: { name: cut(String(lic.licence || 'See source').split(/[.:]/)[0], 80), url: termsUrl(lic) },
      // every licence row's credit (engine cap 200, gev/src/library/manifest.js:731); engineAttribution is a row's short form
      attribution: { text: cut(rows(id).map((r) => String(r.engineAttribution || r.attribution || r.name || 'Source').replace(/^"|"$/g, '').replace('{year}', new Date().getUTCFullYear())).join('; '), 200) },
      // the date our licence row was really reviewed, not a made-up one
      status: 'community', reviewed: String(lic.reviewedAt || '').slice(0, 10),
      ...(TILES[id] ? {
        kind: 'tiles', icon: '▦',
        description: cut(`${g.name}: the source's own newest map picture, drawn by the engine.`, 240),
        source: { format: 'xyz', url: TILES[id].url, fetch: 'browser-direct', cacheSeconds: 86400, minZoom: 0, maxZoom: TILES[id].maxZoom },
        display: { opacity: 0.8, ...(TILE_LEGENDS[id] ? { legend: TILE_LEGENDS[id] } : {}) },
      } : {}),
    };
  });
  // owner 12-12 option A: over the 20,000 limit, a second entry with every item, drawn in view once zoomed in
  for (const id of ZOOM_ALL) {
    const base = entries.find((e) => e.id === 'ga-' + id.replace(/_/g, '-'));
    if (!base) continue;
    entries.push({ ...base, id: base.id + '-all', title: cut(`${GLOBE[id].name}: all (zoom in)`, 60),
      description: cut(`Every ${GLOBE[id].name.toLowerCase()} item, not only the 20,000 spread over the world: zoom in below ${ZOOM_ALL_ALT_M / 1000} km to see all of them in view.`, 240),
      source: { format: 'geoparquet', url: `${SITE}/engine-data/${id}.parquet`, fetch: 'browser-direct', cacheSeconds: 3600, maxFeatures: 20000, view: { maxAltitudeM: ZOOM_ALL_ALT_M } } });
  }
  return { entries, ledger: ledgerFor(entries.map((e) => e.id)) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = engineEntries();
  writeFileSync(fileURLToPath(new URL('./engine-entries.json', import.meta.url)), JSON.stringify(out, null, 1) + '\n');
  console.log(`wrote ops/deploy/engine-entries.json: ${out.entries.length} entries`);
}
