// Monthly: hiking routes and power lines from OpenStreetMap (ODbL) via Overpass, as simplified LINES (not dots).
// Run by .github/workflows/osm-lines.yml (3rd of each month). Writes data/reference/osm-lines.json; ops/importers/layers.mjs reads it.
// Server: Private.coffee Overpass. Its listing on https://wiki.openstreetmap.org/wiki/Overpass_API (read 2026-12-12) says
// "Feel free to use our service in any project, there is no rate limit in place". overpass-api.de is NOT used: the same page
// says it is "for use by the OSM community only" and website use "is strongly discouraged".
// Politeness: one query at a time, PAUSE between regions, the whole run stops on any non-200 answer (429, 403, 502 queue full...)
// with no retry (next month tries again). A region that fails or comes back empty keeps its old rows.
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { writeJsonAtomic, readJsonOrNull } from './lib/registry.mjs';
import { UA } from './lib/conditions.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const OUT = join(ROOT, 'data', 'reference', 'osm-lines.json');
// owner 2026-12-12: use overpass-api.de (worked from the new IP: Luxembourg 621 power-line ways, 483 hiking routes). One query at a time, stop on any refusal.
export const ENDPOINT = 'https://overpass-api.de/api/interpreter';
// ponytail: Luxembourg only so the first live run is tiny; more countries = more ISO codes here (owner decision)
export const REGIONS = ['LU'];
export const PAUSE_MS = 30000;
export const query = (iso) => `[out:json][timeout:180];area["ISO3166-1"="${iso}"][admin_level=2]->.a;(relation["route"="hiking"](area.a);way["power"="line"](area.a););out body geom;`;

// one line: 3-decimal points (about 100 m), repeats dropped, at most 120 points (every k-th kept, ends kept)
export function thin(geom) {
  const pts = []; for (const p of geom || []) { if (!Number.isFinite(p?.lat) || !Number.isFinite(p?.lon)) continue; const q = [+p.lon.toFixed(3), +p.lat.toFixed(3)]; if (!pts.length || pts.at(-1)[0] !== q[0] || pts.at(-1)[1] !== q[1]) pts.push(q); }
  if (pts.length < 2) return null;
  const k = Math.ceil(pts.length / 120), kept = pts.filter((_, i) => i % k === 0); if ((pts.length - 1) % k) kept.push(pts.at(-1));
  return kept.flat();
}
const s = (v, n = 80) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '');

export function rowsOf(elements) {
  const trails = [], power = [];
  for (const e of elements || []) {
    const t = e.tags || {};
    const lines = (e.type === 'relation' ? (e.members || []).filter((m) => m.type === 'way').map((m) => thin(m.geometry)) : [thin(e.geometry)]).filter(Boolean).slice(0, 200);
    if (!lines.length) continue;
    const row = { osm: e.type[0] + e.id, name: s(t['name:en'] || t.name) || null, lat: lines[0][1], lon: lines[0][0], lines };
    if (e.type === 'relation' && t.route === 'hiking') trails.push({ ...row, network: s(t.network, 12) || null, km: Number.isFinite(+t.distance) ? +t.distance : null });
    else if (e.type === 'way' && t.power === 'line') power.push({ ...row, kv: /^\d+(;\d+)*$/.test(t.voltage || '') ? Math.max(...t.voltage.split(';').map(Number)) / 1000 : null, operator: s(t.operator) || null });
  }
  return { trails, power };
}

export async function run({ fetch = globalThis.fetch, regions = REGIONS, out = OUT, pause = PAUSE_MS, now = new Date(), log = console.log } = {}) {
  const old = readJsonOrNull(out) || {}, got = { ...(old.regions || {}) };
  let fresh = 0, stopped = null;
  for (const [i, iso] of regions.entries()) {
    if (i) await new Promise((r) => setTimeout(r, pause));
    const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'User-Agent': UA, 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(query(iso)), signal: AbortSignal.timeout(240000) }).catch((e) => ({ status: 0, text: async () => String(e.message) }));
    const body = await r.text();
    // stop the whole run, no retry: refused (429/403), busy (502/504, "queue full"), timed out, or a server-side error remark
    if (r.status !== 200 || /queue full|rate_limited/i.test(body)) { stopped = `${iso}: HTTP ${r.status}${/queue full/i.test(body) ? ' queue full' : ''}`; break; }
    let d; try { d = JSON.parse(body); } catch { stopped = `${iso}: not JSON: ${s(body, 100)}`; break; }
    if (d.remark && /error|timed out/i.test(d.remark)) { stopped = `${iso}: ${s(d.remark, 120)}`; break; }
    const x = rowsOf(d.elements);
    if (!x.trails.length && !x.power.length) { log(`osm-lines ${iso}: empty answer, old rows kept`); continue; }
    got[iso] = { fetched: now.toISOString(), ...x }; fresh++;
    log(`osm-lines ${iso}: ${x.trails.length} hiking routes, ${x.power.length} power-line ways`);
  }
  if (stopped) log(`osm-lines: stopped, not retried: ${stopped}`);
  if (fresh) writeJsonAtomic(out, { source: 'OpenStreetMap contributors (ODbL), via the Overpass API (overpass-api.de): hiking route relations and power=line ways, lines thinned to 3 decimals', regions: got });
  return { fresh, stopped };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) { const r = await run(); process.exit(r.stopped && !r.fresh ? 1 : 0); }
