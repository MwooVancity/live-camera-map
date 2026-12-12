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
