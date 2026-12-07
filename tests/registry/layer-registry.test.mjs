// The layer registry (site/src/lib/layer-registry.mjs) must show every built or approved layer once, in one of the six
// categories, and never an OFF row (ChatGPT structure answer 2026-12-06, Release 0).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildRegistry, layerRegistry, CATEGORIES } from '../../site/src/lib/layer-registry.mjs';

const rows = JSON.parse(readFileSync('data/gap-candidates.json', 'utf8')).rows;
const cats = new Set(CATEGORIES.map((c) => c.id));

test('real tracker: every built/approved non-camera row is in exactly one card, every card in a known category', () => {
  const reg = layerRegistry();
  const seen = reg.flatMap((c) => c.members);
  assert.equal(seen.length, new Set(seen).size, 'a row in two cards');
  const want = rows.filter((r) => (r.status === 'built' || r.status === 'approved') && (r.category !== 'cameras' || r.id === 'street-level-extra')).map((r) => r.id);
  assert.deepEqual([...want].sort(), [...seen].sort());
  for (const c of reg) assert.ok(cats.has(c.category), `${c.id} category ${c.category}`);
  for (const c of reg) assert.ok(!/^[a-z0-9-]+$/.test(c.name) || c.name.includes(' '), `${c.id} has no display name`);
});

test('OFF and candidate rows never become cards; aerial photo sets fold into one card', () => {
  const reg = buildRegistry([
    { id: 'x-off', status: 'off', category: 'transport' },
    { id: 'x-cand', status: 'candidate', category: 'transport' },
    { id: 'lib-zz-statewide-imagery', status: 'built', category: 'library' },
    { id: 'lib-yy-ortho', status: 'built', category: 'library' },
    { id: 'idaho-cams', status: 'approved', category: 'cameras' },
  ]);
  assert.deepEqual(reg.map((c) => [c.id, c.members.length]), [['aerial-imagery', 2]]);
});
