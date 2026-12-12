// P1 visual parity matrix (data/visual-parity.json, made by ops/reports/visual-parity.mjs). Edge cases, each fails without its guard:
// E1 a new layer with no matrix row; E2 a dot-only layer (not in ENGINE, not a Data Library entry) marked done;
// E3 "engine-drawn" without desktop AND phone browser results; E4 a row missing one of Prompt 1's 7 answers; E5 a matrix with no run id.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { ENGINE, ENGINE_LIB } from '../../site/src/lib/layer-looks.mjs';

const root = new URL('../../', import.meta.url);
const json = (p) => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const m = json('data/visual-parity.json');
const ids = Object.keys(json('data/layer-index.json').layers);
const ee = json('ops/deploy/engine-entries.json');
const lib = new Set(ee.entries.map((e) => e.id.replace(/^ga-/, '').replace(/-/g, '_')));
const STATUS = new Set(['engine-drawn', 'engine-empty', 'not-browser-checked', 'broken', 'limited-preview']);

assert.ok(Array.isArray(m.runs) && m.runs.length && m.runs.every((r) => Number.isInteger(r) && r > 0), 'E5: matrix names no browser-layers run');
const byId = new Map(m.rows.map((r) => [r.id, r]));
for (const id of ids) assert.ok(byId.has(id), `E1: layer "${id}" has no visual-parity row: rerun ops/reports/visual-parity.mjs`);
for (const r of m.rows) {
  for (const k of ['gevRenders', 'siteRenders', 'sourceSupports', 'gevPrimitive', 'missing', 'path', 'proof']) assert.ok(String(r[k] || '').trim(), `E4: ${r.id} has no "${k}"`);
  assert.ok(STATUS.has(r.status), `${r.id}: unknown status ${r.status}`);
  const inEngine = r.id in ENGINE || r.id in ENGINE_LIB || lib.has(r.id);
  if (!inEngine) assert.equal(r.status, 'limited-preview', `E2: ${r.id} is only our dot globe, so it can never count as done`);
  if (r.status === 'engine-drawn') {
    assert.ok(inEngine, `E2: ${r.id} engine-drawn but not in the engine`);
    assert.match(r.proof, /desktop ok/, `E3: ${r.id} engine-drawn without a desktop browser result`);
    assert.match(r.proof, /phone ok/, `E3: ${r.id} engine-drawn without a phone browser result`);
  }
}
const c = {}; for (const r of m.rows) c[r.status] = (c[r.status] || 0) + 1;
console.log('visual-parity:', m.rows.length, 'rows', JSON.stringify(c));
