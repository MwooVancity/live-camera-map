// Builds layers.spec.json: one record per data job in data/layer-index.json. Run: node ops/deploy/layers-spec.mjs
// Checked by tests/registry/layers-spec.test.mjs (committed file must equal this output).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = new URL('../../', import.meta.url);
const json = (p) => JSON.parse(readFileSync(new URL(p, root), 'utf8'));

export async function build() {
  const index = json('data/layer-index.json').layers;
  const { ENGINE } = await import(new URL('site/src/lib/layer-looks.mjs', root).href);
  const { PARTS } = await import(new URL('ops/importers/layers.mjs', root).href);
  const { LAYER_PAGES, layerPageRoute } = await import(new URL('site/src/lib/layer-single.mjs', root).href);
  const { MAX_AGE_H } = await import(new URL('site/src/lib/layer-pages.mjs', root).href);
  const ee = json('ops/deploy/engine-entries.json');
  const lib = new Map(ee.entries.map((e) => [e.id.replace(/^ga-/, '').replace(/-/g, '_'), e.id]));
  const entry = new Map(ee.entries.map((e) => [e.id, e]));
  const token = new Map(ee.ledger);
  const { LAYERS, layerUrl } = await import(new URL('site/src/lib/layers.mjs', root).href);
  const routes = new Map(LAYERS.map((l) => [l.id, l]));
  const perms = new Map(json('data/source-permissions.json').sources.map((s) => [s.id, s.commercialStatus]));
  const parts = json('data/conditions/layers.json').parts;
  const proofFile = new URL('data/browser-proof.json', root); // committed copy of a browser-layers report.json (results[])
  const results = existsSync(proofFile) ? JSON.parse(readFileSync(proofFile, 'utf8')).results || [] : [];
  const out = [];
  for (const [id, tracker] of Object.entries(index)) {
    const p = PARTS[id] || {};
    const engine = id in ENGINE ? { mode: 'native', target: ENGINE[id] } : lib.has(id) ? { mode: 'library', target: lib.get(id) } : { mode: 'none', target: null };
    const rows = parts[id]?.rows || [];
    // ponytail: geometry from the importer's code (keeps rings = area) and its committed rows (lat/lon = point); the rest "unknown"
    const geometry = /rings/.test(String(p.read)) ? 'area' : rows.some((r) => Number.isFinite(r?.lat) && Number.isFinite(r?.lon)) ? 'point' : 'unknown';
    // MAX_AGE_H null = never goes stale (static); a number = observed data with a max age; no entry = owner decides
    const time = !(id in MAX_AGE_H) ? 'owner-to-decide' : MAX_AGE_H[id] === null ? 'static' : 'observed';
    const perm = p.perm || [];
    const page = LAYER_PAGES.find((x) => x.id === id);
    let route = null;
    try { route = page ? layerPageRoute(page) : null; } catch { route = null; }
    // P2 matrix: the exact link a visitor clicks, whose data the engine draws, and what the card shows
    const e = entry.get(engine.target);
    const url = engine.mode === 'native' ? (routes.has(engine.target) ? layerUrl(routes.get(engine.target)) : null)
      : engine.mode === 'library' ? (token.has(engine.target) ? `/map/?lib=${token.get(engine.target)}` : null) : null;
    const feeds = engine.mode === 'native' ? 'engine-own-fetch' : engine.mode === 'library' ? (String(e.source?.url).includes(`/engine-data/`) ? 'our-job' : 'other') : null;
    const fields = Object.keys(rows[0] || {}).sort();
    const card = e?.display?.fields || null;
    out.push({ id, tracker, engine, geometry, time, perm, page: route, url, feeds, fields, card, done: {
      data: rows.length > 0,
      licence: perm.length > 0 && perm.every((k) => String(perms.get(k)).startsWith('allowed')),
      engineDrawn: engine.mode !== 'none', // same rule as tests/registry/layer-looks.test.mjs
      route: url !== null,
      ...acceptance(results, engine.target),
    } });
  }
  return JSON.stringify(out, null, 1) + '\n';
}

// A8 (round2-attack): a layer is accepted only by ITS OWN browser-layers entry (id = engine target), drawn ok AND its card seen,
// per view. A shared smoke test (open-globe 4/4), a file name under tests/browser/, an empty or broken entry never counts.
export function acceptance(results, target) {
  const seen = (view) => !!target && results.some((r) => r.id === target && r.view === view && r.status === 'ok' && r.card === true);
  return { browserProof: seen('desktop'), phoneProof: seen('phone') };
}

// D1: every job carries this checklist; P2: every engine job has a working link, and no two jobs share a target unless listed here.
export const DONE_KEYS = ['data', 'licence', 'engineDrawn', 'route', 'browserProof', 'phoneProof'];
export const SHARED = { flights: 'flights and cityplanes are the same ADS-B aircraft feed', rail: 'trains and trainsus are both live train positions' };
export function matrixProblems(spec, shared = SHARED) {
  const bad = [], by = {};
  for (const r of spec) {
    if (JSON.stringify(Object.keys(r.done || {})) !== JSON.stringify(DONE_KEYS)) bad.push(`${r.id}: done checklist keys must be ${DONE_KEYS}`);
    if (r.engine.mode !== 'none' && !r.url) bad.push(`${r.id}: engine target ${r.engine.target} has no one-click link`);
    if (r.engine.mode === 'none' && (r.url || r.done?.engineDrawn)) bad.push(`${r.id}: no engine target but claims a link or engineDrawn`);
    if (r.engine.target) (by[r.engine.target] ||= []).push(r.id);
  }
  for (const [t, ids] of Object.entries(by)) if (ids.length > 1 && !shared[t]) bad.push(`${ids.join(' + ')} share engine target ${t} with no reason in SHARED`);
  return bad;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(fileURLToPath(new URL('layers.spec.json', root)), await build());
  console.log('layers.spec.json written');
}
