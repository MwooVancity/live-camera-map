import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { passedGuides } from '../../ops/harness/guide-gate.mjs';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PASSES, passCams, stations, side } from '../src/lib/passes.mjs';

test('only guides that pass the gate are in the built site, and no other page carries prose under /guides/', () => {
  const d = new URL('../dist/guides/', import.meta.url);
  const walk = (p) => readdirSync(p, { withFileTypes: true }).flatMap((x) => x.isDirectory() ? walk(new URL(x.name + '/', p)) : [new URL(x.name, p).pathname.split('/dist/guides/')[1]]);
  if (existsSync(d)) for (const f of walk(d)) assert.match(f, /^(?:[a-z0-9-]+\/)?index\.html$/, f);
  const md = new URL('../dist/guide-media/', import.meta.url), media = existsSync(md) ? readdirSync(md) : [];
  const built = existsSync(d) ? readdirSync(d, { withFileTypes: true }).filter((x) => x.isDirectory()).map((x) => x.name).sort() : [];
  assert.deepEqual(built, passedGuides(fileURLToPath(new URL('../../', import.meta.url))).map((x) => x.slug).sort());
  assert.deepEqual(media.sort(), built, 'only passed guides may publish media');
});
test('chain controls never stand without the warning that the codes are internal', () => {
  for (const f of ['LiveBlock', 'RoadBlock']) { const s = readFileSync(new URL(`../src/components/${f}.astro`, import.meta.url), 'utf8'); assert.ok(s.includes('internal codes, not the driver rule') && s.includes('dot.ca.gov/travel/winter-driving-tips/chain-controls'), f); }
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
