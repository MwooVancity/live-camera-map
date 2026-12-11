// Owner 2026-12-11: "how else are we going to keep track and have extreme guardrails that we actually show every layer
// and have nothing missed". data/layer-index.json is THE layer list (data job -> tracker row). Every layer must pass
// every step below; a new data job without a full set fails here before it can ship.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PARTS } from '../../ops/importers/layers.mjs';
import { GLOBE, SILOS, MAX_AGE_H, ODBL } from '../../site/src/lib/layer-pages.mjs';
import { buildRegistry } from '../../site/src/lib/layer-registry.mjs';

const INDEX = JSON.parse(readFileSync('data/layer-index.json', 'utf8')).layers;
const g = JSON.parse(readFileSync('data/gap-candidates.json', 'utf8'));
const TRACK = new Map((Array.isArray(g) ? g : Object.values(g).find(Array.isArray)).map((r) => [r.id, r]));
const PERMS = new Map(JSON.parse(readFileSync('data/source-permissions.json', 'utf8')).sources.map((r) => [r.id, r]));
const DATA = JSON.parse(readFileSync('data/conditions/layers.json', 'utf8')).parts;
const pagesSrc = readFileSync('site/src/lib/layer-pages.mjs', 'utf8');
const TABLES = new Set([...pagesSrc.matchAll(/if \(id === '([a-z_0-9]+)'\)/g)].map((m) => m[1]));
const CARDS = buildRegistry([...TRACK.values()]);
// a layer with no rows yet must say why (key held, feed empty this season); everything else must have data
const NO_DATA = { airquality: 'OpenAQ key held until the owner adds OPENAQ_API_KEY', evocm: 'first fetch needs OCM_KEY, which only CI has (stored 2026-12-11); filled by the next production run' };
const ids = Object.keys(PARTS);

test('layer index lists every data job, and nothing else', () => {
  assert.deepEqual(Object.keys(INDEX).sort(), [...ids].sort());
});

for (const id of ids) {
  test(`layer ${id}: tracker, licence, shown on a globe page, freshness, data, share-alike`, () => {
    const t = TRACK.get(INDEX[id]);
    assert.ok(t, `${id}: tracker row ${INDEX[id]} missing from data/gap-candidates.json`);
    assert.ok(t.status === 'built' || NO_DATA[id], `${id}: tracker row ${t.id} is "${t.status}", not built`);
    const card = CARDS.find((c) => c.members.includes(t.id));
    if (t.category !== 'cameras' && !NO_DATA[id]) assert.ok(card && card.name !== card.id, `${id}: tracker row ${t.id} has no readable name on /layers/ (add it to NAMES in layer-registry.mjs)`);
    for (const p of PARTS[id].perm) {
      const r = PERMS.get(p);
      assert.ok(r, `${id}: licence row ${p} missing`);
      assert.ok(r.enabled && !r.mustNotShip, `${id}: licence row ${p} is not enabled`);
    }
    const silos = SILOS.filter((s) => s.parts.includes(id));
    assert.equal(silos.length, 1, `${id}: on ${silos.length} topic globe pages (must be exactly 1)`);
    assert.ok(GLOBE[id] || TABLES.has(id), `${id}: neither a globe card nor a table: its data is never shown`);
    assert.ok(id in MAX_AGE_H || TABLES.has(id), `${id}: no freshness rule in MAX_AGE_H`);
    assert.ok((DATA[id]?.rows?.length ?? 0) > 0 || NO_DATA[id], `${id}: no rows in data/conditions/layers.json`);
    const lic = PARTS[id].perm.map((p) => PERMS.get(p)?.licence || '').join(' ');
    if (/odbl|open database licen|by-sa|share-?alike/i.test(lic)) assert.ok(ODBL.includes(id), `${id}: share-alike licence but not offered as a download (ODBL list)`);
  });
}
