// Owner 12-13 one-pass layer check: what the ENGINE'S OWN code shows for each layer we supply, from our real entry and
// real features: short card (presentLibraryProperties), full card facts (recordFacts), legend (colorByLegend), credit,
// description, and the entry fingerprint the R16 row must store. Read next to the browser screenshots; no network.
// Usage: node ops/reports/layer-checks.mjs  -> data/layer-checks.json
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../../', import.meta.url);
const { presentLibraryProperties } = await import('../../gev/src/library/formats.js');
const { colorByLegend } = await import('../../gev/src/library/layers.js');
const { recordFacts } = await import('../../gev/src/data/entityContext.js');
const { fingerprint } = await import('../../tests/registry/our-drawn-fingerprint.mjs');
process.chdir(fileURLToPath(new URL('site/', root)));
const { layerFeatures } = await import('../../site/src/pages/engine-data/[id].geojson.js');
const raw = JSON.parse(readFileSync(new URL('ops/deploy/engine-entries.json', root), 'utf8'));
const out = {};
for (const e of raw.entries.filter((x) => /^ga-/.test(x.id))) {
  const row = { kind: e.kind, title: e.title, description: e.description, credit: e.attribution?.text || '', legend: colorByLegend(e.display || {}), entryHash: fingerprint(e) };
  if (e.kind === 'dataset' && !/-all$/.test(e.id)) {
    try {
      const fs = layerFeatures(e.id.slice(3).replace(/-/g, '_')).features;
      const f = fs.find((x) => x.properties.facts) || fs[0];
      if (f) { const p = presentLibraryProperties(f.properties, e.display); row.sample = p.name; row.card = p.__gevDetails; row.full = recordFacts(p).facts.map((x) => `${x.label}: ${x.value}`); row.features = fs.length; }
      else row.features = 0;
    } catch (err) { row.error = String(err.message).slice(0, 120); }
  }
  out[e.id] = row;
}
writeFileSync(new URL('data/layer-checks.json', root), JSON.stringify(out, null, 1) + '\n');
const ids = Object.keys(out);
console.log(`layer-checks: ${ids.length} layers; no card facts: ${ids.filter((i) => out[i].card && !out[i].card.some((l) => /^(facts|note):/.test(l))).join(', ') || 'none'}; errors: ${ids.filter((i) => out[i].error).join(', ') || 'none'}`);
