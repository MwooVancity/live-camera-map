// Finland road-condition observations and forecasts (Fintraffic / Digitraffic forecast sections, CC BY 4.0), kept only for the road section at each camera.
// Run: node ops/importers/fi-roads.mjs   Writes data/conditions/fi-roads.json. Any error, HTML, or a file with under half the previous rows keeps the old file.
// Beats Argos by: the camera list says which roads are icy now and which are forecast to be in 2 to 12 hours, from the road authority, with its time.
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { readFileSync } from 'node:fs';
import { writeJsonAtomic, readJsonOrNull } from './lib/registry.mjs';
import { UA } from './lib/conditions.mjs';
import { isEnabled } from '../../tests/licensing/gate.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const FI_ID = 'fintraffic-forecast-sections';
export const FI_MAX_AGE_MIN = 240;
export const MATCH_KM = 1; // a camera gets a section only on its own road number and this close
const BASE = 'https://tie.digitraffic.fi/api/weather/v2/forecast-sections';
export const CONDITIONS = { DRY: 'dry', MOIST: 'moist', WET: 'wet', SLUSH: 'slush', FROST: 'frost', PARTLY_ICY: 'partly icy', ICE: 'ice', SNOW: 'snow' };

export const roadNumber = (road) => Number((String(road || '').match(/^(?:vt|kt|st|yt)(\d+)$/) || [])[1]) || null;

// Kilometres from a point to a MultiLineString / LineString (flat earth is enough at 1 km).
export function kmToLine(lat, lon, g) {
  const lines = !g ? [] : g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : [];
  const k = Math.cos(lat * Math.PI / 180) * 111.32;
  let best = Infinity;
  for (const l of lines) for (let i = 1; i < l.length; i++) {
    const [ax, ay, bx, by] = [(l[i - 1][0] - lon) * k, (l[i - 1][1] - lat) * 111.32, (l[i][0] - lon) * k, (l[i][1] - lat) * 111.32];
    const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
  }
  return best;
}

export function buildDoc({ sections, forecasts, cams, prev = null, now = new Date() }) {
  if (!sections || !Array.isArray(sections.features) || !sections.features.length) throw new Error('no sections');
  if (!forecasts || !Array.isArray(forecasts.forecastSections) || !forecasts.forecastSections.length) throw new Error('no forecasts');
  const updated = Date.parse(forecasts.dataUpdatedTime);
  if (!(updated <= now.getTime() + 300000) || now.getTime() - updated > FI_MAX_AGE_MIN * 60000) throw new Error(`forecast file is not current: ${forecasts.dataUpdatedTime}`);
  const byRoad = new Map();
  for (const f of sections.features) { const r = f.properties?.roadNumber; if (!byRoad.has(r)) byRoad.set(r, []); byRoad.get(r).push(f); }
  const fc = new Map(forecasts.forecastSections.map((s) => [s.id, s.forecasts]));
  const items = [];
  for (const c of cams) {
    const n = roadNumber(c.road);
    if (!n) continue;
    const near = (byRoad.get(n) || []).map((f) => ({ f, km: kmToLine(c.lat, c.lon, f.geometry) })).filter((x) => x.km <= MATCH_KM).sort((a, b) => a.km - b.km || String(a.f.id).localeCompare(String(b.f.id)));
    for (const { f } of near) {
      const steps = (fc.get(f.id) || []).filter((x) => CONDITIONS[x.roadCondition] && !Number.isNaN(Date.parse(x.time)))
        .map((x) => ({ time: x.time, observed: x.type === 'OBSERVATION', condition: x.roadCondition, poor: x.overallRoadCondition !== 'NORMAL_CONDITION', roadTemp: Number.isFinite(x.roadTemperature) ? x.roadTemperature : null }));
      if (!steps.length) continue;
      items.push({ cameraId: c.id, lat: c.lat, lon: c.lon, road: c.road, section: String(f.properties.description || '').slice(0, 80), steps });
      break;
    }
  }
  if (!items.length) throw new Error('no camera matched a section');
  if (prev && Array.isArray(prev.items) && items.length < prev.items.length / 2) throw new Error(`only ${items.length} rows, previous ${prev.items.length}`);
  return { feed: 'fi-roads', sourceId: FI_ID, generatedAt: new Date(updated).toISOString(), items };
}

async function getJson(url) {
  const r = await fetch(url, { headers: { 'User-Agent': UA, 'Digitraffic-User': 'GodsEyeView/CameraDirectory', Accept: 'application/json' }, signal: AbortSignal.timeout(90000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return JSON.parse(await r.text());
}

export async function run({ fetcher = getJson, outFile = join(ROOT, 'data', 'conditions', 'fi-roads.json'), now = new Date(), cams, perms, log = console.log } = {}) {
  cams ??= JSON.parse(readFileSync(join(ROOT, 'data', 'camera-registry', 'cameras.json'), 'utf8')).filter((c) => c.sourceId === 'digitraffic');
  perms ??= JSON.parse(readFileSync(join(ROOT, 'data', 'source-permissions.json'), 'utf8')).sources;
  if (!isEnabled(perms.find((s) => s.id === FI_ID), now)) { log('fi-roads: NOT FETCHED: licence row is not enabled'); return { written: false }; }
  const prev = readJsonOrNull(outFile);
  try {
    const doc = buildDoc({ sections: await fetcher(BASE), forecasts: await fetcher(`${BASE}/forecasts`), cams, prev, now });
    writeJsonAtomic(outFile, doc);
    log(`fi-roads: ${doc.items.length} cameras of ${cams.length} have a road section, updated ${doc.generatedAt}`);
    return { written: true };
  } catch (e) { log(`fi-roads: kept the old file: ${e.message}`); return { written: false, reason: e.message }; }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit((await run()).written ? 0 : 1);
