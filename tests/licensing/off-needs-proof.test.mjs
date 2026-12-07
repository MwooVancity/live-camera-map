// OFF needs proof (CLAUDE.md, owner 2026-12-07 after EONET was wrongly switched off for "no licence on this page"):
// every disabled source must quote the restricting sentence ("...") in statusReason or name an owner decision.
// RECHECK lists rows switched off before this rule without a quote; it may only shrink.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const RECHECK = [
  'Google Street View', 'Google Map Tiles API', 'OpenSky Network', 'S2 Underground GhostMaps', 'Liveuamap', 'World News API',
  'iNaturalist API', 'TomTom Traffic API', 'Google News RSS', 'FL511 (Florida DOT)', 'NYC DOT Traffic Management Center',
  'Houston TranStar', 'Florida cameras (FL511)', 'New York City cameras (NYC DOT TMC)', 'Biodiversity records (GBIF)',
  'Holocene volcanoes (Smithsonian GVP)', 'TeleGeography Submarine Cable Map', 'Bhote Koshi event pack',
];
export const proven = (s) => /"[^"]{12,}"/.test(s.statusReason || '') || /owner/i.test(s.statusReason || '');

test('every OFF source quotes the sentence that restricts it (or an owner decision)', () => {
  const off = JSON.parse(readFileSync('data/source-permissions.json', 'utf8')).sources.filter((s) => !s.enabled);
  const bad = off.filter((s) => !proven(s) && !RECHECK.some((n) => s.name.startsWith(n))).map((s) => s.name);
  assert.deepEqual(bad, [], 'switch these back on or quote the restricting sentence + URL');
  const stale = RECHECK.filter((n) => !off.some((s) => s.name.startsWith(n) && !proven(s)));
  assert.deepEqual(stale, [], 'proven or back on: remove from RECHECK');
});

test('control: a bare "no licence" reason fails, a quoted sentence passes', () => {
  assert.equal(proven({ statusReason: 'no licence stated' }), false);
  assert.equal(proven({ statusReason: 'Terms: "For any commercial reuse, email us for permission." (x.org)' }), true);
});
