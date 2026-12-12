// layers.spec.json must cover every data job, name only real engine targets, claim browser proof only with a file, and match its generator.
import { readdirSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { build, matrixProblems, acceptance, geometryOf } from '../../ops/deploy/layers-spec.mjs';

const root = new URL('../../', import.meta.url);
const committed = readFileSync(new URL('layers.spec.json', root), 'utf8').replace(/\r\n/g, '\n'); // Windows checkouts are CRLF
const spec = JSON.parse(committed);
const index = JSON.parse(readFileSync(new URL('data/layer-index.json', root), 'utf8')).layers;
const ids = new Set(spec.map((r) => r.id));
for (const id of Object.keys(index)) assert.ok(ids.has(id), `layers.spec.json has no record for data job "${id}"`);
const { REGISTERED_LAYER_IDS } = await import(new URL('gev/src/data/layerState.js', root).href);
const native = new Set(REGISTERED_LAYER_IDS);
const lib = new Set([...JSON.parse(readFileSync(new URL('ops/deploy/engine-entries.json', root), 'utf8')).entries.map((e) => e.id), ...readdirSync(new URL('gev/src/library/entries/', root)).map((f) => f.replace(/\.json$/, ''))]);
for (const r of spec) {
  const { mode, target } = r.engine;
  if (mode === 'native') assert.ok(native.has(target), `${r.id}: unknown engine target "${target}"`);
  else if (mode === 'library') assert.ok(lib.has(target), `${r.id}: unknown library entry "${target}"`);
  else assert.equal(target, null, `${r.id}: mode none must have no target`);
}
// P2 integration matrix + D1 checklist. Edge cases, each a fixture that must fail without its guard:
assert.equal(spec.length, Object.keys(index).length, 'matrix must have exactly one row per data job (78 on 12-12)');
assert.deepEqual(matrixProblems(spec), [], 'integration matrix problems');
const row = (id, target, url, done = { data: 1, licence: 1, engineDrawn: target !== null, route: !!url, browserProof: 0, phoneProof: 0 }) =>
  ({ id, engine: { mode: target ? 'native' : 'none', target }, url, done });
assert.equal(matrixProblems([row('a', 'x', null)]).length, 1, 'guard: engine target without a one-click link');
assert.equal(matrixProblems([row('a', 'x', '/m'), row('b', 'x', '/m')]).length, 1, 'guard: two jobs silently share one engine layer');
assert.equal(matrixProblems([row('a', 'flights', '/m'), row('b', 'flights', '/m')]).length, 0, 'SHARED reason allows flights');
assert.equal(matrixProblems([{ ...row('a', 'x', '/m'), done: { data: 1 } }]).length, 1, 'guard: D1 checklist keys missing');
assert.equal(matrixProblems([{ ...row('a', null, '/m') }]).length, 1, 'guard: no target but claims a link');
// A8 acceptance edges: each fails without its guard in acceptance()
const ok = (id, view, extra = {}) => ({ id, view, status: 'ok', card: true, ...extra });
assert.deepEqual(acceptance([ok('x', 'desktop'), ok('x', 'phone')], 'x'), { browserProof: true, phoneProof: true }, 'own entry, both views = done');
assert.deepEqual(acceptance([ok('open-globe', 'desktop'), ok('open-globe', 'phone')], 'x'), { browserProof: false, phoneProof: false }, 'guard: open-globe 4/4 never counts for a layer');
assert.deepEqual(acceptance([ok('x', 'desktop')], 'x'), { browserProof: true, phoneProof: false }, 'guard: desktop alone is not phone proof');
assert.equal(acceptance([ok('x', 'desktop', { card: undefined })], 'x').browserProof, false, 'guard: drawn without a card seen is not done');
assert.equal(acceptance([ok('x', 'desktop', { status: 'empty' })], 'x').browserProof, false, 'guard: empty entry is not done');
assert.equal(acceptance([ok('x', 'desktop', { status: 'broken' })], 'x').browserProof, false, 'guard: broken entry is not done');
assert.equal(acceptance([ok(null, 'desktop')], null).browserProof, false, 'guard: layer with no engine target is never done');
for (const r of spec) if (r.done.browserProof || r.done.phoneProof) assert.ok(r.engine.target, `${r.id}: proof claimed with no engine target`);
// T12 geometry edges: each fails without its branch in geometryOf()
assert.equal(geometryOf('x', { tiles: true }), 'area', 'guard: picture (tile) layer with no rows is an area');
assert.equal(geometryOf('x', { chart: true }), 'point', 'guard: chart layer draws Point features');
assert.equal(geometryOf('x', { item: true, rows: [] }), 'point', 'guard: GLOBE item layer with 0 rows today is still points');
assert.equal(geometryOf('x', { engine: { target: 'drone-airspace' } }), 'area', 'guard: native polygon layer is an area');
assert.equal(geometryOf('x', { rows: [{ line: [0, 0, 1, 1] }] }), 'line', 'guard: rows with a line are a line');
assert.equal(geometryOf('x', { engine: { target: 'nope' } }), 'unknown', 'guard: an unread layer stays unknown, never guessed');
for (const r of spec) assert.notEqual(r.geometry, 'unknown', `${r.id}: shape unknown (set geometry from the source data)`);
assert.equal(committed, await build(), 'layers.spec.json differs from generator: run node ops/deploy/layers-spec.mjs');
console.log(`layers-spec: ${spec.length} records OK`);

// Owner 12-12 option 2: layers switched to the engine's own library entry open exactly that entry, by the engine's own share code
{
  const { ENGINE_LIB } = await import(new URL('site/src/lib/layer-looks.mjs', root).href);
  const gevLedger = new Map(JSON.parse(readFileSync(new URL('gev/src/library/ledger.json', root), 'utf8')));
  assert.ok(ENGINE_LIB && Object.keys(ENGINE_LIB).length >= 3, 'engine-entry switch missing');
  for (const [part, gid] of Object.entries(ENGINE_LIB)) {
    const r = spec.find((x) => x.id === part);
    assert.equal(r.engine.target, gid, `${part} must open the engine's ${gid}`);
    assert.ok(JSON.stringify(r).includes(`lib=${gevLedger.get(gid)}`), `${part}: link must use the engine code ${gevLedger.get(gid)}`);
  }
}
