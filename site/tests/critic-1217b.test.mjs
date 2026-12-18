// 12-17 launch re-review (critic): Oulu showed the raw road code "vt4" and the breadcrumb "Finland / Finland / Oulu".
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cameras, roadText } from '../src/lib/data.mjs';

test('Finnish road codes read as road classes, code kept', () => {
  assert.equal(roadText('vt4'), 'National road 4 (vt 4)');
  assert.equal(roadText('kt50'), 'Main road 50 (kt 50)');
  assert.equal(roadText('st101'), 'Regional road 101 (st 101)');
  assert.equal(roadText('I-5'), 'I-5', 'other roads untouched');
  assert.deepEqual(cameras.filter((c) => c.regionSlug === 'finland' && /^(vt|kt|st|yt)\d+$/.test(c.road || '')), []);
});

test('Base drops a middle breadcrumb that repeats the one before it, never the current page', () => {
  const src = readFileSync(new URL('../src/layouts/Base.astro', import.meta.url), 'utf8');
  const line = src.split('\n').find((l) => l.startsWith('const trail ='));
  const crumbs = [{ name: 'All cameras' }, { name: 'Finland' }, { name: 'Finland' }, { name: 'Oulu' }];
  const trail = new Function('crumbs', line.replace('const trail =', 'return') )(crumbs);
  assert.deepEqual(trail.map((x) => x.name), ['Home', 'All cameras', 'Finland', 'Oulu']);
  assert.deepEqual(new Function('crumbs', line.replace('const trail =', 'return'))([{ name: 'Finland' }, { name: 'Finland' }]).map((x) => x.name), ['Home', 'Finland', 'Finland'], 'current page kept');
});
