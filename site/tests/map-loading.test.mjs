// 12-16: /map/ hid its cover after 30 s whether or not the engine was ready, so a dead server showed a grey box.
// Stages move only on real events; no 'gev:ready' in 45 s shows an error with retry and list links.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadState, watchLoading, TIMEOUT_MS } from '../src/lib/map-loading.mjs';

const ev = () => { const h = {}; return { h, addEventListener: (t, f) => { (h[t] ||= []).push(f); }, fire: (t, e = {}) => h[t]?.forEach((f) => f(e)) }; };
function rig() {
  let ms = 0, tick;
  const lis = [{ dataset: {} }, { dataset: {} }, { dataset: {} }], btn = ev();
  const cover = { dataset: {}, removed: false, remove() { this.removed = true; }, querySelector: (q) => (q === 'ol' ? { querySelectorAll: () => lis } : btn) };
  const frame = Object.assign(ev(), { contentWindow: {}, parentNode: { insertBefore() {} }, nextSibling: null, remove() {} });
  const win = ev();
  watchLoading({ frame, cover, origin: 'https://live.example', win, now: () => ms, every: (f) => (tick = f, 1), stop: () => {} });
  return { cover, frame, win, lis, btn, wait: (t) => { ms += t; tick(); } };
}

test('the old 30 s blind hide is gone', () => {
  assert.doesNotMatch(readFileSync(new URL('../src/pages/map/index.astro', import.meta.url), 'utf8'), /setTimeout\(done, 30000\)/);
});
test('a dead server never removes the cover: it turns into the error after 45 s', () => {
  const r = rig();
  r.wait(30000); assert.equal(r.cover.removed, false); assert.equal(r.cover.dataset.state, 'loading');
  r.wait(TIMEOUT_MS - 30000); assert.equal(r.cover.dataset.state, 'failed'); assert.equal(r.cover.removed, false);
  r.btn.fire('click'); assert.equal(r.cover.dataset.state, 'loading'); // retry restarts the clock
});
test('stages tick only on real events, and only our frame\'s gev:ready removes the cover', () => {
  const r = rig();
  assert.deepEqual(r.lis.map((l) => l.dataset.done), ['true', 'false', 'false']);
  r.frame.fire('load'); assert.deepEqual(r.lis.map((l) => l.dataset.done), ['true', 'true', 'false']);
  r.win.fire('message', { source: {}, origin: 'https://live.example', data: { type: 'gev:ready' } }); assert.equal(r.cover.removed, false);
  r.win.fire('message', { source: r.frame.contentWindow, origin: 'https://evil.example', data: { type: 'gev:ready' } }); assert.equal(r.cover.removed, false);
  r.win.fire('message', { source: r.frame.contentWindow, origin: 'https://live.example', data: { type: 'gev:ready' } }); assert.equal(r.cover.removed, true);
});
test('loadState has no percentage, only stages', () => assert.deepEqual(Object.keys(loadState(new Set(['page']), 0)), ['state', 'done']));
