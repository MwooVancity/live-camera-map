// The scoreboard itself is tested with deliberately broken layers (ChatGPT 12-12: "who verifies the verifier?").
import test from 'node:test';
import assert from 'node:assert/strict';
import { score } from '../../ops/reports/scoreboard.mjs';

const spec = [
  { id: 'good', engine: { target: 'ga-good' }, done: { licence: true } },
  { id: 'thin', engine: { target: 'ga-thin' }, done: { licence: true } },
  { id: 'empty', engine: { target: 'ga-empty' }, done: { licence: true } },
  { id: 'nolic', engine: { target: 'ga-nolic' }, done: { licence: false } },
  { id: 'unk', engine: { target: 'ga-unk' }, done: { licence: true } },
];
const cov = { min: 0.9, layers: {
  good: { kind: 'known', live: 95, total: 100 }, thin: { kind: 'known', live: 5, total: 5000 }, empty: { kind: 'known', live: 0, total: 121 },
  nolic: { kind: 'known', live: 100, total: 100 }, unk: { kind: 'unknown', live: 300 } } };
const ok = { views: { desktop: { status: 'ok', card: true }, phone: { status: 'ok', card: true } }, card: true };
const proof = { runId: 1, layers: { 'ga-good': ok, 'ga-thin': ok, 'ga-empty': { views: { desktop: { status: 'empty', why: 'clicked 0 points, no card' }, phone: { status: 'empty' } }, card: false }, 'ga-nolic': ok, 'ga-unk': ok } };
const by = (o) => Object.fromEntries(o.rows.map((r) => [r.id, r.status]));

test('only a layer passing every check is PASS', () => assert.equal(by(score(cov, proof, spec)).good, 'PASS'));
test('5 of 5,000 (the air-quality case) is never green', () => assert.equal(by(score(cov, proof, spec)).thin, 'PARTIAL'));
test('0 rows and an empty browser view is FAIL', () => assert.equal(by(score(cov, proof, spec)).empty, 'FAIL'));
test('a missing licence is FAIL even with full data', () => assert.equal(by(score(cov, proof, spec)).nolic, 'FAIL'));
test('an unknown source total is UNKNOWN, not PASS', () => assert.equal(by(score(cov, proof, spec)).unk, 'UNKNOWN'));
test('no browser run at all: nothing is PASS', () => assert.ok(!Object.values(by(score(cov, null, spec))).includes('PASS')));
test('grouped (every source row counted into a group) passes coverage; an empty group layer fails', () => {
  const s = score({ min: 0.9, layers: { g: { kind: 'grouped', live: 401, total: 118916 }, z: { kind: 'grouped', live: 0, total: 5 } } }, null, []);
  assert.equal(s.rows.find((r) => r.id === 'g').checks.coverage, 'PASS');
  assert.equal(s.rows.find((r) => r.id === 'z').checks.coverage, 'FAIL');
});
// 12-12: a hand-written total measured hours after the deploy compared two different moments (dwdwarn 156 live vs 921
// an hour later). A part that reads the source's own total from the SAME response (layers.json sourceTotal) wins.
test('sourceTotal from the same fetch makes coverage known; live = rows kept', () => {
  const parts = { a: { sourceTotal: 100, rows: new Array(95).fill({}) }, b: { sourceTotal: 100, rows: new Array(10).fill({}) }, z: { sourceTotal: 0, rows: [] } };
  const s = score({ min: 0.9, layers: { a: { kind: 'unknown', live: 1 }, b: { kind: 'unknown', live: 1 }, z: { kind: 'unknown', live: 0 } } }, null, [], parts);
  const c = (id) => s.rows.find((r) => r.id === id);
  assert.equal(c('a').checks.coverage, 'PASS'); assert.equal(c('a').live, 95); assert.equal(c('a').total, 100);
  assert.equal(c('b').checks.coverage, 'PARTIAL');
  assert.equal(c('z').checks.coverage, 'PASS', 'source has 0 now and we show 0: nothing missing');
});
test('no sourceTotal: the hand row stays as it was', () => {
  const s = score({ min: 0.9, layers: { u: { kind: 'unknown', live: 3 } } }, null, [], { u: { rows: [{}] } });
  assert.equal(s.rows[0].checks.coverage, 'UNKNOWN');
});
test('whole-product and engine-drawn layers pass coverage only with a written reason', () => {
  const s = score({ min: 0.9, layers: { w: { kind: 'whole', why: 'one daily NASA picture of the whole globe' }, e: { kind: 'engine', why: 'x' } } }, null, []);
  assert.equal(s.rows.find((r) => r.id === 'w').checks.coverage, 'PASS');
  assert.equal(s.rows.find((r) => r.id === 'e').checks.coverage, 'UNKNOWN');
});
test('12-13: a card the browser saw paint but whose engine card shows no facts is PARTIAL, not PASS', () => {
  const cov = { min: 0.9, layers: { a: { kind: 'known', live: 5, total: 5 } } };
  const proof = { layers: { a: { card: true, views: { d: { status: 'ok' }, p: { status: 'ok' } } } } };
  const spec = [{ id: 'a', done: { licence: true } }];
  assert.equal(score(cov, proof, spec, {}, { a: false }).rows[0].checks.card, 'PARTIAL');
  assert.equal(score(cov, proof, spec, {}, { a: true }).rows[0].checks.card, 'PASS');
});
