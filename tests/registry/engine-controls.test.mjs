// P4 (ChatGPT master prompt 4): which layer controls the engine's Data Library manifest can express, and proof ours work.
// Edge cases (each assert below fails without its guard):
// 1 a feature's level falls outside colorBy.colors (NaN size, size > 1) -> engine draws it in the "Other" group, legend lies.
// 2 two levels share a colour -> the colour control changes nothing visible.
// 3 an entry drops colorBy/rank/label/fields -> layer loses its only supported controls.
// 4 upstream adds a filter/slider/switch display key -> our BLOCKED verdict is stale; this test names it so we build it.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { engineEntries } from '../../ops/deploy/engine-layers.mjs';
process.chdir(fileURLToPath(new URL('../../site/', import.meta.url))); // the site's data files resolve from site/
const { level } = await import('../../site/src/pages/engine-data/[id].geojson.js');

const src = readFileSync(new URL('../../gev/src/library/manifest.js', import.meta.url), 'utf8');
const keys = [...src.match(/const DISPLAY_KEYS = new Set\(\[([^\]]*)\]/)[1].matchAll(/'(\w+)'/g)].map((m) => m[1]).sort();
// ponytail: the whole control vocabulary of a dataset entry; anything else (sub-layer switches, filters, sliders, ranges) is native-only = BLOCKED by immutable gev/
assert.deepEqual(keys, ['aerial', 'color', 'colorBy', 'fields', 'label', 'legend', 'noDataColor', 'opacity', 'outline', 'rank'],
  'engine manifest display keys changed: re-audit P4 (a new control may now be expressible)');

const { entries } = engineEntries();
for (const e of entries) {
  if (e.kind === 'tiles') continue; // imagery tiles (no2, seaice): no features, so no colorBy/rank/label
  const d = e.display;
  for (const k of ['colorBy', 'rank', 'label', 'fields']) assert.ok(d[k], `${e.id}: missing ${k}`);
  for (const s of [NaN, -1, 0, 0.24, 0.25, 0.49, 0.5, 1, 7]) assert.ok(Object.hasOwn(d.colorBy.colors, level(s)), `${e.id}: level(${s}) not coloured`);
  // 12-13: same legend label = same colour (the engine merges same-label groups); different label = different colour
  for (const x of ['high', 'mid', 'low']) for (const y of ['high', 'mid', 'low']) if (x < y) assert.equal(d.colorBy.colors[x] === d.colorBy.colors[y], d.colorBy.labels[x] === d.colorBy.labels[y], `${e.id}: ${x}/${y} colour must match exactly when the label matches`);
  assert.equal(d.colorBy.field, '__gevLevel'); // hidden from the engine's full card (gev/src/data/entityContext.js:367)
}
console.log(`engine-controls: ${entries.length} entries; manifest keys ${keys.join(',')}; switches/filters/sliders BLOCKED (not in manifest)`);
