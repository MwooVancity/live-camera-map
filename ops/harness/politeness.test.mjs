import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decide } from './hook-pretool.mjs';

test('public Overpass is refused in commands and written code', () => {
  assert.ok(decide('Bash', { command: 'curl https://overpass-api.de/api/interpreter' }));
  assert.ok(decide('Write', { file_path: 'ops/importers/x.mjs', content: "fetch('https://overpass.kumi.systems/api/interpreter')" }));
});
test('looped downloads need RATE-OK', () => {
  assert.ok(decide('Bash', { command: 'for w in 1 2 3; do curl -s https://example.org/a?$w; done' }));
  assert.equal(decide('Bash', { command: 'for w in 1 2; do curl -s https://example.org/$w; sleep 5; done # RATE-OK: 1/s https://example.org/terms' }), null);
});
test('prose with the word for is not a loop', () => {
  assert.equal(decide('Bash', { command: 'git commit -m "fix fetch for https://example.org"' }), null);
});
test('single requests and local loops pass', () => {
  assert.equal(decide('Bash', { command: 'curl -s https://query.wikidata.org/sparql' }), null);
  assert.equal(decide('Bash', { command: 'for f in *.json; do node x.mjs $f; done' }), null);
});
