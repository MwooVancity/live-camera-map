// RICHEST CARD (CLAUDE.md hard rule, owner 2026-12-08 "Stop hiding content."): when a layer row carries a picture,
// video, stream or GIF, its globe card must show it. A card that drops media the row already has fails here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { GLOBE } from '../../site/src/lib/layer-pages.mjs';

const MEDIA = /^(img|image|images|photo|photos|picture|pic|pics|thumb|thumbnail|video|videoUrl|stream|streamUrl|gif|snapshot|cam|camera|webcam|camUrl|liveUrl|hls|m3u8|embed|youtube|webm|mp4)$/i;
const hasMedia = (r) => Object.entries(r || {}).some(([k, v]) => MEDIA.test(k) && v && (typeof v !== 'object' || Object.keys(v).length));
const pics = (it) => (Array.isArray(it?.[7]) && it[7].length > 0) || /^https:\/\//.test(it?.[8] || ''); // pictures, or a live sound/video address

export function hiddenMedia(parts, now = new Date()) {
  const bad = [];
  for (const [id, g] of Object.entries(GLOBE)) {
    const rows = parts[id]?.rows || parts[id]?.pts || [];
    for (const r of rows) {
      if (!hasMedia(r) || !Number.isFinite(r.lat) || !Number.isFinite(r.lon)) continue;
      if (!pics(g.item(r, [], now))) { bad.push(id); break; }
    }
  }
  return bad;
}

test('the check bites: a row with a photo whose card shows none fails', () => {
  const r = { lat: 1, lon: 1, id: 'Q1', name: 'Plant', country: 'X', status: 'operating', mw: 900, photo: { url: 'https://example.org/a.jpg' } };
  assert.deepEqual(hiddenMedia({ nuclear: { rows: [r] } }), ['nuclear']);
});

test('real layers: no card hides a picture, video or stream its row carries', { skip: !existsSync('data/conditions/layers.json') }, () => {
  const parts = JSON.parse(readFileSync('data/conditions/layers.json', 'utf8')).parts || {};
  assert.deepEqual(hiddenMedia(parts), [], 'cards drop media the source gave; show it (CLAUDE.md RICHEST CARD)');
});

// Cameras: a video camera whose agency gives an HLS stream on its own https host must carry it (pages play it in place).
test('road cameras: DelDOT video cameras carry their live stream address', { skip: !existsSync('data/camera-registry/cameras.json') }, () => {
  const all = JSON.parse(readFileSync('data/camera-registry/cameras.json', 'utf8'));
  const del = (all.cameras || all).filter((c) => c.sourceId === 'delaware-deldot' && c.feedType === 'video');
  const bad = del.filter((c) => !/^https:\/\/video\.deldot\.gov\/\S+\.m3u8$/.test(c.videoUrl || ''));
  assert.ok(del.length > 0, 'no DelDOT video cameras in the registry');
  assert.ok(bad.length <= del.length * 0.05, bad.length + ' of ' + del.length + ' DelDOT video cameras have no stream (CLAUDE.md Media)');
});

// T10 (P6, M9): the engine globe card gets the same media. Every engine-data layer whose card has an https picture
// (or live stream) must hand one to its engine features as `photo` (or `video`); else the engine card is bare.
test('engine features carry the picture/stream their card has', { skip: !existsSync('data/conditions/layers.json') || !existsSync('data/camera-registry/cameras.json') }, async () => {
  const parts = JSON.parse(readFileSync('data/conditions/layers.json', 'utf8')).parts || {};
  const back = process.cwd(); process.chdir('site'); // site/src/lib/data.mjs reads ../data from cwd
  try {
    const { GET, getStaticPaths } = await import('../../site/src/pages/engine-data/[id].geojson.js');
    const bad = [];
    for (const { params } of getStaticPaths()) {
      const fs = (await GET({ params }).json()).features;
      if (!fs.length) continue; // stale or empty layer: nothing drawn, nothing to lose
      const its = (parts[params.id]?.rows || parts[params.id]?.pts || []).filter((r) => Number.isFinite(r.lat) && Number.isFinite(r.lon)).map((r) => GLOBE[params.id].item(r, [], new Date()));
      if (its.some((it) => /^https:\/\//.test(it[7]?.[0]?.[0] || '')) && !fs.some((f) => /^https:\/\//.test(f.properties.photo || ''))) bad.push(params.id + ':photo');
      if (its.some((it) => /^https:\/\//.test(it[8] || '')) && !fs.some((f) => /^https:\/\//.test(f.properties.video || ''))) bad.push(params.id + ':video');
    }
    assert.deepEqual(bad, [], 'engine cards drop media the page card shows (CLAUDE.md Media)');
  } finally { process.chdir(back); }
});
