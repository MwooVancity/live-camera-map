// layers.spec.json must cover every data job, name only real engine targets, claim browser proof only with a file, and match its generator.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { build } from '../../ops/deploy/layers-spec.mjs';

const root = new URL('../../', import.meta.url);
const committed = readFileSync(new URL('layers.spec.json', root), 'utf8').replace(/\r\n/g, '\n'); // Windows checkouts are CRLF
const spec = JSON.parse(committed);
const index = JSON.parse(readFileSync(new URL('data/layer-index.json', root), 'utf8')).layers;
const ids = new Set(spec.map((r) => r.id));
for (const id of Object.keys(index)) assert.ok(ids.has(id), `layers.spec.json has no record for data job "${id}"`);
const { REGISTERED_LAYER_IDS } = await import(new URL('gev/src/data/layerState.js', root).href);
const native = new Set(REGISTERED_LAYER_IDS);
const lib = new Set(JSON.parse(readFileSync(new URL('ops/deploy/engine-entries.json', root), 'utf8')).entries.map((e) => e.id));
const browserDir = new URL('tests/browser/', root);
const browserFiles = existsSync(browserDir) ? readdirSync(browserDir) : [];
for (const r of spec) {
  const { mode, target } = r.engine;
  if (mode === 'native') assert.ok(native.has(target), `${r.id}: unknown engine target "${target}"`);
  else if (mode === 'library') assert.ok(lib.has(target), `${r.id}: unknown library entry "${target}"`);
  else assert.equal(target, null, `${r.id}: mode none must have no target`);
  if (r.done.browserProof) assert.ok(browserFiles.some((f) => f.startsWith(r.id + '.')), `${r.id}: browserProof true but no file under tests/browser/`);
}
assert.equal(committed, await build(), 'layers.spec.json differs from generator: run node ops/deploy/layers-spec.mjs');
console.log(`layers-spec: ${spec.length} records OK`);
