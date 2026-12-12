// P1 (ChatGPT master answer Prompt 1): per-layer visual parity matrix vs the REAL engine renderer, not vs LayerGlobe.astro.
// Writes data/visual-parity.json from: data/layer-index.json, layer-looks ENGINE, ops/deploy/engine-entries.json, and the
// browser-layers run report (R2, tests/browser/engine-layers.browser.test.mjs). Checked by tests/registry/visual-parity.test.mjs.
// Usage: gh run download <run> -n browser-layers -D <dir>; node ops/reports/visual-parity.mjs <dir>/report.json=<run> [...] (later runs win)
import { readFileSync, writeFileSync } from 'node:fs';
import { ENGINE } from '../../site/src/lib/layer-looks.mjs';
import { GLOBE } from '../../site/src/lib/layer-pages.mjs';

const root = new URL('../../', import.meta.url);
const json = (p) => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const args = process.argv.slice(2).map((a) => a.split('='));
if (!args.length || args.some(([p, r]) => !p || !/^\d+$/.test(r || ''))) throw new Error('usage: visual-parity.mjs <report.json>=<run id> ...');
const byKey = new Map();
for (const [p, run] of args) for (const r of [JSON.parse(readFileSync(p, 'utf8'))].flatMap((j) => j.results || j)) byKey.set(r.id + ' ' + r.view, { ...r, run: Number(run) });
const report = [...byKey.values()];
const ids = Object.keys(json('data/layer-index.json').layers).sort();
const ee = json('ops/deploy/engine-entries.json');
const live = new Set(ee.entries.map((e) => e.id));
const lib = new Map(ee.ledger.filter(([id]) => live.has(id)).map(([id, tok]) => [id.replace(/^ga-/, '').replace(/-/g, '_'), { id, tok }]));
const seen = (rid) => Object.fromEntries(report.filter((r) => r.id === rid).map((r) => [r.view, { status: r.status, features: r.data?.features ?? null, run: r.run, shot: `${rid}-${r.view}.png` }]));

// What the source data can carry (ops/importers/layers.mjs: only fires keeps outline rings; GLOBE overlays are raster tiles)
const shape = (id) => (!GLOBE[id] ? 'table only (no positions on our pages)' : GLOBE[id].overlay ? 'raster image (satellite / density tiles)' : id === 'fires' ? 'polygons (fire perimeters) and points' : 'points with name, level and up to 3 facts');
const LIB_PRIM = 'Data Library GeoJSON: draw.points 6 px dots coloured by level, polygons draw.shapes 45% fill, lines draped (gev src/library/layers.js L770-822); click card = name + info1-3 + link';

const rows = ids.map((id) => {
  const site = GLOBE[id] ? (GLOBE[id].overlay ? 'LayerGlobe.astro image overlay (limited preview)' : 'LayerGlobe.astro dots (limited preview)') : 'table only';
  let gev, prim, browser = null, status, missing, path, proof;
  if (ENGINE[id]) {
    gev = `built-in engine layer "${ENGINE[id]}"`; prim = `engine's own renderer for ${ENGINE[id]} (gev src/data/layerState.js REGISTERED_LAYER_IDS)`;
    browser = seen(ENGINE[id]);
  } else if (lib.has(id)) {
    gev = `Data Library entry ${lib.get(id).id} (lib=${lib.get(id).tok})`; prim = LIB_PRIM; browser = seen(lib.get(id).id);
  } else { gev = 'nothing: the engine does not draw this layer'; prim = shape(id).startsWith('raster') ? 'imagery layer (raster tiles)' : shape(id).startsWith('table') ? 'none (Data Library table or chart)' : LIB_PRIM; }
  const views = browser ? Object.values(browser) : [];
  if (!browser) status = 'limited-preview';
  else if (views.length < 2) status = 'not-browser-checked';
  else if (views.some((v) => v.status !== 'ok' && v.status !== 'empty')) status = 'broken';
  else if (views.some((v) => v.status === 'empty')) status = 'engine-empty';
  else status = 'engine-drawn';
  if (status === 'limited-preview') { missing = 'not in the real engine; only our dot/image preview'; path = prim.startsWith('imagery') ? 'add a GIBS/tile imagery entry to the engine (licence row first)' : prim.startsWith('none') ? 'Data Library table entry, or keep as page table' : 'add a Data Library entry in ops/deploy/engine-layers.mjs'; }
  else if (status === 'engine-empty') { missing = 'engine route works but 0 features at the check'; path = 'fix the feed or show the S15 empty reason'; }
  else if (status === 'not-browser-checked') { missing = 'no desktop + phone result in the browser run'; path = 'rerun browser-layers for this id'; }
  else if (status === 'broken') { missing = 'browser run reported an error'; path = 'read report.json errors and fix'; }
  else { missing = gev.startsWith('Data Library') ? 'generic 6 px dots: no layer-specific icon, size or trend; per-view drawing seen only by data arrival, not pixel check' : 'none known; drawing seen by route load, not pixel check'; path = 'pixel check of the screenshot (follow-up)'; }
  proof = views.length ? `browser-layers: ${Object.entries(browser).map(([v, b]) => `run ${b.run} ${v} ${b.status}${b.features != null ? ' ' + b.features + ' features' : ''} (${b.shot})`).join('; ')}` : browser ? 'not in the browser runs read' : 'none: not in the engine';
  return { id, gevRenders: gev, siteRenders: site, sourceSupports: shape(id), gevPrimitive: prim, status, missing, path, proof };
});
const out = { _note: 'P1 visual parity matrix, made by ops/reports/visual-parity.mjs; test tests/registry/visual-parity.test.mjs. "limited-preview" = only our hand-made dot globe: never counted as done (M11).', runs: args.map(([, r]) => Number(r)), rows };
writeFileSync(new URL('data/visual-parity.json', root), JSON.stringify(out, null, 1) + '\n');
const c = {}; for (const r of rows) c[r.status] = (c[r.status] || 0) + 1;
console.log('visual-parity:', rows.length, 'layers', JSON.stringify(c));
