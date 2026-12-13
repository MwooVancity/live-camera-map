// Owner 12-12: air quality shipped 5 stations of thousands and was called "done" because it had > 0 rows.
// data/coverage.json holds, per layer, our live count next to the SOURCE's own total. Ratchets only go down:
// a thin layer, an unknown total or an unapproved narrow scope can be fixed, never added.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const THIN_MAX = 0; // 12-13: the 5 capped layers carry every item via zoom-in entries (feaafd7, parks seen drawn); was 6 // 12-12: 20000 cap x5 (spread over globe, bc212c2); wrecks fixed in code (engine draws its own feed); inat + fuelfr live
const UNKNOWN_MAX = 30; // 12-12 overnight: 8 stable totals measured, travel + borderwait fixed (was 59) // 12-12: no source total checked yet (fuelfr, wrecks, evde, wind_us, radio, datacenters, dams measured)
const NARROW_MAX = 5; // 12-12: cityplanes bikes transitus ships imocams, scope not approved by the owner
const read = (p) => JSON.parse(readFileSync(new URL('../../' + p, import.meta.url), 'utf8'));
const cov = read('data/coverage.json'), ids = Object.keys(read('data/layer-index.json').layers);

test('every layer has a coverage row', () => {
  assert.deepEqual(ids.filter((id) => !cov.layers[id]), []);
});
test('a known total needs its source named and a number', () => {
  for (const [id, l] of Object.entries(cov.layers)) if (l.kind === 'known') assert.ok(l.total > 0 && l.from, id);
});
test('thin layers (live under min x source total) only go down', () => {
  const thin = Object.entries(cov.layers).filter(([, l]) => l.kind === 'known' && !(l.live >= cov.min * l.total)).map(([id]) => id);
  assert.ok(thin.length <= THIN_MAX, `thin: ${thin.join(' ')} (${thin.length} > ${THIN_MAX})`);
});
test('unknown totals and unapproved narrow scopes only go down', () => {
  const n = (k) => Object.values(cov.layers).filter((l) => l.kind === k && !l.ownerApproved).length;
  assert.ok(n('unknown') <= UNKNOWN_MAX, `unknown ${n('unknown')} > ${UNKNOWN_MAX}`);
  assert.ok(n('by-design') <= NARROW_MAX, `by-design ${n('by-design')} > ${NARROW_MAX}`);
});
