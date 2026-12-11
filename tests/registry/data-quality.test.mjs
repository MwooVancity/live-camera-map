// Hard rule R5 (ops/harness/hard-rules.json): validate layer data before publishing.
// Every row with a position: lat/lon in range, not 0,0. No two identical rows. KNOWN = today's failures, may only shrink.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const parts = JSON.parse(readFileSync(new URL('../../data/conditions/layers.json', import.meta.url), 'utf8')).parts || {};
const KNOWN = {}; // filled below from the first run; each entry: 'part:check'
const problems = [];
for (const [id, p] of Object.entries(parts)) {
  const rows = Array.isArray(p?.rows) ? p.rows.filter((r) => r && typeof r === 'object' && !Array.isArray(r)) : [];
  let bad = 0, zero = 0;
  const seen = new Set(); let dup = 0;
  for (const r of rows) {
    if ('lat' in r || 'lon' in r) {
      if (!(Math.abs(r.lat) <= 90 && Math.abs(r.lon) <= 180)) bad++;
      else if (r.lat === 0 && r.lon === 0) zero++;
    }
    const k = JSON.stringify(r);
    if (seen.has(k)) dup++; else seen.add(k);
  }
  if (bad) problems.push(`${id}:range ${bad}`);
  if (zero) problems.push(`${id}:zero ${zero}`);
  if (dup) problems.push(`${id}:dup ${dup}`);
}
console.log('data-quality:', problems.join(', ') || 'clean');
const keyOf = (s) => s.split(' ')[0];
const fresh = problems.filter((s) => !(keyOf(s) in KNOWN));
assert.deepEqual(fresh, [], `new data problems (fix the importer; never add to KNOWN): ${fresh.join(', ')}`);
