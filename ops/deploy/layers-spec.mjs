// Builds layers.spec.json: one record per data job in data/layer-index.json. Run: node ops/deploy/layers-spec.mjs
// Checked by tests/registry/layers-spec.test.mjs (committed file must equal this output).
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = new URL('../../', import.meta.url);
const json = (p) => JSON.parse(readFileSync(new URL(p, root), 'utf8'));

export async function build() {
  const index = json('data/layer-index.json').layers;
  const { ENGINE } = await import(new URL('site/src/lib/layer-looks.mjs', root).href);
  const { PARTS } = await import(new URL('ops/importers/layers.mjs', root).href);
  const { LAYER_PAGES, layerPageRoute } = await import(new URL('site/src/lib/layer-single.mjs', root).href);
  const { MAX_AGE_H } = await import(new URL('site/src/lib/layer-pages.mjs', root).href);
  const lib = new Map(json('ops/deploy/engine-entries.json').entries.map((e) => [e.id.replace(/^ga-/, '').replace(/-/g, '_'), e.id]));
  const perms = new Map(json('data/source-permissions.json').sources.map((s) => [s.id, s.commercialStatus]));
  const parts = json('data/conditions/layers.json').parts;
  const browserDir = new URL('tests/browser/', root);
  const browserFiles = existsSync(browserDir) ? readdirSync(browserDir) : [];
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
    out.push({ id, tracker, engine, geometry, time, perm, page: route, done: {
      data: rows.length > 0,
      licence: perm.length > 0 && perm.every((k) => String(perms.get(k)).startsWith('allowed')),
      engineDrawn: engine.mode !== 'none', // same rule as tests/registry/layer-looks.test.mjs
      browserProof: browserFiles.some((f) => f.startsWith(id + '.')),
      phoneProof: false,
    } });
  }
  return JSON.stringify(out, null, 1) + '\n';
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(fileURLToPath(new URL('layers.spec.json', root)), await build());
  console.log('layers.spec.json written');
}
