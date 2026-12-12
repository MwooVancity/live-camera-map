// A8 edges for ops/reports/browser-proof.mjs and the committed data/browser-proof.json.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { buildProof } from '../../ops/reports/browser-proof.mjs';

const row = (id, view, extra) => ({ id, view, status: 'ok', ...extra });
const rep = (results) => ({ map: 'https://live.godsatlas.com', checkedAt: '2026-12-12T00:00:00Z', results });

test('edge: old report with no card field never counts as card:true', () => {
  const p = buildProof(rep([row('a', 'desktop'), row('a', 'phone')]), 48969899659);
  assert.equal(p.layers.a.card, false);
});
test('edge: one view without card fails the layer (desktop alone is not proof)', () => {
  const p = buildProof(rep([row('a', 'desktop', { card: true }), row('a', 'phone', { card: false, cardWhy: 'no-clickable-point' })]), 48969899659);
  assert.equal(p.layers.a.card, false);
  assert.equal(p.layers.a.views.phone.why, 'no-clickable-point');
});
test('edge: card seen on a broken/empty view does not count', () => {
  const p = buildProof(rep([row('a', 'desktop', { card: true, status: 'empty' }), row('a', 'phone', { card: true })]), 48969899659);
  assert.equal(p.layers.a.card, false);
});
test('edge: no run id or a made-up one is refused', () => {
  assert.throws(() => buildProof(rep([row('a', 'desktop', { card: true })]), undefined));
  assert.throws(() => buildProof(rep([row('a', 'desktop', { card: true })]), 'local'));
});
test('edge: empty report (run died) never writes a proof', () => {
  assert.throws(() => buildProof(rep([]), 48969899659));
});
test('committed data/browser-proof.json names a real run and matches its own counts', { skip: !existsSync('data/browser-proof.json') }, () => {
  const p = JSON.parse(readFileSync('data/browser-proof.json', 'utf8'));
  assert.match(String(p.runId), /^\d{6,}$/);
  assert.equal(p.cardTrue, Object.values(p.layers).filter((l) => l.card).length);
  for (const l of Object.values(p.layers)) if (l.card) assert.ok(Object.values(l.views).every((v) => v.card && v.status === 'ok'));
});
