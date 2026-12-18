// 12-17 launch re-review (critic): Oulu showed the raw road code "vt4". Wording matches lib/corridors.mjs ('Highway 4 (vt4)').
import test from 'node:test';
import assert from 'node:assert/strict';
import { cameras, roadText } from '../src/lib/data.mjs';

test('Finnish road codes read as road classes, code kept', () => {
  assert.equal(roadText('vt4'), 'Highway 4 (vt4)');
  assert.equal(roadText('kt50'), 'Road 50 (kt50)');
  assert.equal(roadText('st101'), 'Road 101 (st101)');
  assert.equal(roadText('I-5'), 'I-5', 'other roads untouched');
  assert.deepEqual(cameras.filter((c) => c.regionSlug === 'finland' && /^(vt|kt|st|yt)\d+$/.test(c.road || '')), []);
});

// 12-18 bug review (lib B): a crafted /map/?lib=&name= never shows the old brand (rule 9); storm wind has its unit; 0 kt is a value
test('map name from the URL is scrubbed; storm wind text', async () => {
  const { layerOf } = await import('../src/lib/layers.mjs');
  assert.doesNotMatch(layerOf("?lib=ab&name=God's Eye View").name, /god.?s\s*eye/i);
  const { GLOBE } = await import('../src/lib/layer-pages.mjs');
  const lines = (w) => GLOBE.cyclones.item({ lat: 0, lon: 0, name: 'X', kind: 'Hurricane', wind: w, at: '2026-12-18T00:00:00Z' }, [], Date.parse('2026-12-18T01:00:00Z'))[4];
  assert.ok(lines(120).includes('Wind 120 kt (222 km/h)'));
  assert.ok(lines(0).includes('Wind 0 kt (0 km/h)'));
  assert.ok(lines(null).includes('Wind not reported'));
});
