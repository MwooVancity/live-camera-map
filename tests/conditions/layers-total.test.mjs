// Parts whose source publishes a total in the same response read it there (layers.json sourceTotal, scoreboard coverage).
// Edge: a missing or non-number total is null, never 0 (0 would read as "source empty").
import test from 'node:test';
import assert from 'node:assert/strict';
import { PARTS, sourceTotal } from '../../ops/importers/layers.mjs';

test('whole-feed parts declare how to read the source total', () => {
  for (const id of ['jmacams', 'dwdwarn', 'caalerts', 'pegel', 'trains', 'launches', 'travel', 'gvp', 'epic', 'fires', 'whales', 'heritage', 'nuclear', 'sondes', 'coral']) assert.equal(typeof PARTS[id].total, 'function', id);
  assert.equal(PARTS.jmacams.total({ features: [1, 2, 3] }), 3);
  assert.equal(PARTS.caalerts.total({ numberMatched: 52, features: [] }), 52);
});
test('sourceTotal: null when the part has no total or the response lacks it', () => {
  assert.equal(sourceTotal({}, {}), null);
  assert.equal(sourceTotal({ total: (d) => d.numberMatched }, {}), null);
  assert.equal(sourceTotal({ total: () => { throw new Error('x'); } }, {}), null);
  assert.equal(sourceTotal({ total: (d) => d.n }, { n: 7 }), 7);
});
test('heritage asks Wikidata for a name in other languages when English has none (1,884 of 3,345 had a Q-id only, 12-12)', () => {
  assert.match(decodeURIComponent(PARTS.heritage.url), /wikibase:language "en,mul,/);
  assert.equal(PARTS.heritage.total({ results: { bindings: [{ s: { value: 'a' } }, { s: { value: 'a' } }, { s: { value: 'b' } }] } }), 2);
});
test('every Wikidata query asks for names in other languages too (nuclear 373 of 383, heritage 1,884 of 3,345 had Q-ids only)', () => {
  for (const id of ['heritage', 'nuclear']) assert.match(decodeURIComponent(PARTS[id].url), /wikibase:language "en,mul,/, id);
});
