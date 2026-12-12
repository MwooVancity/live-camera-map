// Hard rule (owner 12-12 "do what the engine does... unless we can do it better"): any layer part that fetches a host the engine
// also fetches must be switched to the engine or have a measured row in data/engine-deviations.json. "todo" may only shrink.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { PARTS } from '../../ops/importers/layers.mjs';

const D = JSON.parse(readFileSync('data/engine-deviations.json', 'utf8'));
const TODO_MAX = 8;
const hosts = new Set();
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) { if (!/node_modules|fixtures|test/.test(f)) walk(p); } else if (/\.(js|json|mjs)$/.test(f) && !/test/.test(f)) for (const m of readFileSync(p, 'utf8').matchAll(/https?:\/\/([a-z0-9.-]+\.[a-z]{2,})/gi)) hosts.add(m[1].toLowerCase()); } };
for (const d of ['server/providers', 'src/library/entries', 'src/layers', 'src/data']) walk(join('gev', d));

test('every layer fetching an engine source is switched, measured, or in the shrinking todo list', () => {
  const overlap = Object.entries(PARTS).filter(([, p]) => { try { const u = new URL(p.url); return !u.host.endsWith('pages.dev') && hosts.has(u.host); } catch { return false; } }).map(([id]) => id);
  const ok = new Set([...D.rows.map((r) => r.id), ...D.todo]);
  assert.deepEqual(overlap.filter((id) => !ok.has(id)), [], 'new layer re-fetches an engine source: use the engine or measure it');
  assert.ok(D.todo.length <= TODO_MAX, `todo grew to ${D.todo.length}`);
});

test('every deviation row has numbers from both sides', () => {
  for (const r of D.rows) {
    assert.ok(r.id && r.engine && r.why, JSON.stringify(r));
    if (r.engineHasNone === true || (typeof r.engineBlocked === 'string' && r.engineBlocked.length > 20)) continue; // engine has no such thing, or its version is licence-closed
    assert.ok(Number.isFinite(r.ours) && Number.isFinite(r.engineCount) && r.unit && /^\d{4}-\d{2}-\d{2}$/.test(r.measured), JSON.stringify(r));
    assert.ok(r.ours > r.engineCount, `${r.id}: ours is not better than the engine`);
  }
});
