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
// 12-12 engine way (owner: "everything how the engine works"; the engine's Overpass code is in its server/providers/overpass):
// - only servers the operator lists in OVERPASS_UPSTREAMS (engine constants.js); none listed = skip, never a public default.
//   The workflow lists overpass-api.de (owner choice 12-12).
// - no "whole country area" query (the engine rejects area[...] queries as the abuse case): small boxes instead, each at most
//   2 x 2 degrees (engine feature search: at most 4 square degrees), query timeout 30 s (engine maximum).
// - one query at a time with a pause; any refusal or busy answer stops the run (the engine cools down; a monthly job just stops).
export const upstreams = (env = process.env) => String(env.OVERPASS_UPSTREAMS || '').split(',').map((u) => u.trim()).filter((u) => /^https:\/\/\S+$/.test(u)).slice(0, 8);
// [south, west, north, east]; ponytail: Luxembourg only; more countries = more boxes (they are tiled below)
export const BOXES = { LU: [49.44, 5.73, 50.19, 6.53] };
export const REGIONS = Object.keys(BOXES);
export const PAUSE_MS = 30000;
export function tiles([s, w, n, e], step = 2) {
  const out = [];
  for (let a = s; a < n; a += step) for (let b = w; b < e; b += step) out.push([a, b, Math.min(a + step, n), Math.min(b + step, e)].map((x) => +x.toFixed(4)));
  return out;
}
export const query = (box) => { const bb = box.join(','); return `[out:json][timeout:30];(relation["route"="hiking"](${bb});way["power"="line"](${bb}););out body geom;`; };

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

export async function run({ fetch = globalThis.fetch, regions = REGIONS, out = OUT, pause = PAUSE_MS, now = new Date(), log = console.log, endpoint = upstreams()[0], boxes = BOXES } = {}) {
  const old = readJsonOrNull(out) || {}, got = { ...(old.regions || {}) };
  if (!endpoint) { log('osm-lines: no OVERPASS_UPSTREAMS set: skipped, old data kept (engine rule: never a public default)'); return { fresh: 0, stopped: null, skipped: true }; }
  let fresh = 0, stopped = null, n = 0;
  for (const iso of regions) {
    const merged = { trails: [], power: [] }, seen = new Set();
    for (const box of tiles(boxes[iso] || [])) {
    if (n++) await new Promise((r) => setTimeout(r, pause));
    const r = await fetch(endpoint, { method: 'POST', headers: { 'User-Agent': UA, 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(query(box)), signal: AbortSignal.timeout(60000) }).catch((e) => ({ status: 0, text: async () => String(e.message) }));
    const body = await r.text();
    // stop the whole run, no retry: refused (429/403), busy (502/504, "queue full"), timed out, or a server-side error remark
    if (r.status !== 200 || /queue full|rate_limited/i.test(body)) { stopped = `${iso}: HTTP ${r.status}${/queue full/i.test(body) ? ' queue full' : ''}`; break; }
    let d; try { d = JSON.parse(body); } catch { stopped = `${iso}: not JSON: ${s(body, 100)}`; break; }
    if (d.remark && /error|timed out/i.test(d.remark)) { stopped = `${iso}: ${s(d.remark, 120)}`; break; }
    const x = rowsOf(d.elements);
    for (const k of ['trails', 'power']) for (const row of x[k]) if (!seen.has(row.osm)) { seen.add(row.osm); merged[k].push(row); }
    }
    if (stopped) break;
    if (!merged.trails.length && !merged.power.length) { log(`osm-lines ${iso}: empty answer, old rows kept`); continue; }
    got[iso] = { fetched: now.toISOString(), ...merged }; fresh++;
    log(`osm-lines ${iso}: ${merged.trails.length} hiking routes, ${merged.power.length} power-line ways`);
  }
  if (stopped) log(`osm-lines: stopped, not retried: ${stopped}`);
  if (fresh) writeJsonAtomic(out, { source: 'OpenStreetMap contributors (ODbL), via the Overpass API (overpass-api.de): hiking route relations and power=line ways, lines thinned to 3 decimals', regions: got });
  return { fresh, stopped };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) { const r = await run(); process.exit(r.stopped && !r.fresh ? 1 : 0); }
