import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { FOOTAGE, FOOTAGE_READ } from '../src/lib/guides.mjs';
import { PASSES, passCams, stations, side } from '../src/lib/passes.mjs';

test('footage guide: every row has the agency quote and an official https page; read in the last 180 days', () => {
  for (const [st, ag, rec, q, url, ask] of FOOTAGE) { assert.ok(st && ag && q.length > 25, st); assert.match(url, /^https:\/\//); assert.ok((rec === 'No') === (ask === null), st + ': a state that records needs a place to ask'); }
  assert.equal(new Set(FOOTAGE.map((r) => r[0])).size, FOOTAGE.length);
  const days = (Date.now() - Date.parse(FOOTAGE_READ)) / 86400000;
  assert.ok(days > -1.5 && days < 180, 'the agency pages must be read again');
});
test('pass cameras: same road only, west to east, poles counted once, both sides have cameras', () => {
  const p = PASSES[0], cam = (id, lon, road = 'I-80') => ({ id, lat: 39.3, lon, road, regionSlug: 'california' });
  assert.deepEqual(passCams(p, [cam('b', -120.2), cam('a', -120.5), cam('x', -120.3, 'SR-89'), cam('y', -121.5)]).map((c) => c.id), ['a', 'b']);
  assert.equal(stations([cam('a', -120.5), cam('b', -120.5), cam('c', -120.2)]).length, 2);
  const reg = JSON.parse(readFileSync(new URL('../../data/camera-registry/cameras.json', import.meta.url), 'utf8')), all = reg.cameras || reg;
  for (const q of PASSES) { const l = passCams(q, all); assert.ok(l.length >= 3); for (const k of [0, 1]) assert.ok(l.some((c) => side(q, c) === k), q.slug); }
  const html = new URL('../dist/passes/donner-pass/index.html', import.meta.url);
  if (existsSync(html)) { const h = readFileSync(html, 'utf8'); assert.equal((h.match(/data-camera=/g) || []).length, passCams(p, all).length); assert.ok(!/pass is (open|clear|safe)[.<]/i.test(h.replace('never say that a pass is open, clear or safe', ''))); }
});
test('footage table becomes cards on a phone; the pass list can be turned round', () => {
  assert.match(readFileSync(new URL('../src/styles/terminal.css', import.meta.url), 'utf8'), /table\.stack td \{ display: block/);
  assert.match(readFileSync(new URL('../src/pages/passes/[pass].astro', import.meta.url), 'utf8'), /reverse\(\)/);
});
