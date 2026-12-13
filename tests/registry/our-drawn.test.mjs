// Hard rule R16 (owner 12-13: "when we draw shit that's drawn by us, that's the last worst case scenario, because the engine
// is so much better... before you draw it, design it, test it, screenshot it"). Every ga- entry we ship has a complete design
// row in data/our-drawn.json, or sits in its backlog, which may only shrink.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const BACKLOG_MAX = 64; // 12-13: every entry made before the rule; lower this as rows are written, never raise it
const D = JSON.parse(readFileSync('data/our-drawn.json', 'utf8'));
const raw = JSON.parse(readFileSync('ops/deploy/engine-entries.json', 'utf8'));
const entries = (Array.isArray(raw) ? raw : raw.entries).filter((e) => /^ga-/.test(e.id));
const ids = entries.map((e) => e.id);
// owner 12-13 "I don't want to keep auditing over and over": a row is checked once and stays valid until its layer changes;
// entryHash = fingerprint of the engine entry when it was checked (copy it from fingerprint(entry) at check time)
export const fingerprint = (e) => createHash('sha256').update(JSON.stringify(e)).digest('hex').slice(0, 16);

export const incomplete = (r) => ['engineSearched', 'whyOurs', 'design', 'screenshot', 'checked'].filter((k) => !String(r?.[k] || '').trim())
  .concat(r?.screenshot && !existsSync(r.screenshot) ? ['screenshot file missing'] : [])
  .concat(r?.checked && !/^\d{4}-\d\d-\d\d$/.test(r.checked) ? ['checked is not a date'] : []);

test('every layer we supply has a complete design row (engine searched, why ours, design, screenshot, date) or is in the shrinking backlog', () => {
  const rows = new Map(D.rows.map((r) => [r.id, r]));
  const missing = ids.filter((id) => !rows.has(id) && !D.backlog.includes(id));
  assert.deepEqual(missing, [], 'new ga- entry without a design row: design it, test it, screenshot it first (R16)');
  const bad = D.rows.map((r) => [r.id, incomplete(r)]).filter(([, p]) => p.length);
  assert.deepEqual(bad, []);
  assert.ok(D.backlog.length <= BACKLOG_MAX, `backlog grew to ${D.backlog.length}`);
});
test('a checked row goes stale when its layer\'s engine entry changed since the check', () => {
  const stale = D.rows.filter((r) => { const e = entries.find((x) => x.id === r.id); return e && r.entryHash !== fingerprint(e); }).map((r) => r.id);
  assert.deepEqual(stale, [], 'these layers changed after they were checked: check them again and update entryHash');
});
test('control: a row without a screenshot or design is refused', () => {
  assert.deepEqual(incomplete({ engineSearched: 'x', whyOurs: 'y', design: '', screenshot: '', checked: '2026-12-13' }), ['design', 'screenshot']);
});
