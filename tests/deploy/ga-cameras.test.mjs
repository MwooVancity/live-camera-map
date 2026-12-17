// G15 edge cases for ops/deploy/ga-cameras.mjs + docker-compose.preview.yml. Each assert fails without its guard.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { engineCameras, ENGINE_SERVES, ENGINE_FILE_CAP } from '../../ops/deploy/ga-cameras.mjs';
import { registryRows, cctvSources } from '../../ops/deploy/ga-cameras.mjs';

const cams = engineCameras(registryRows());
// 1. empty file would silently add nothing
assert.ok(cams.length > 0, 'no licensed cameras for the engine');
// 2. engine catalog ceiling is 8000 shared with ~5,500 of its own
assert.ok(cams.length <= ENGINE_FILE_CAP, `over cap: ${cams.length}`);
// 3. sources the engine already serves would show twice
const dup = cams.filter((c) => ENGINE_SERVES.includes(c.pack));
assert.equal(dup.length, 0, `duplicate engine packs: ${[...new Set(dup.map((c) => c.pack))]}`);
// 4. link-only (quebec- kind, no media url), except 12-12 picture sources whose terms quote redistribution allowed:
//    they carry their https picture url, and only those; their frame ids are the only ones nginx opens.
const sources = JSON.parse(readFileSync(new URL('../../data/camera-registry/sources.json', import.meta.url), 'utf8'));
const cleared = new Set(sources.filter((s) => s.permissions.image_redistribution === 'allowed').map((s) => s.id));
const nginx = readFileSync(new URL('../../ops/proxy/nginx.allowlist.conf', import.meta.url), 'utf8');
for (const c of cams) {
  assert.ok(c.sourceUrl.startsWith('https://'), `${c.id} has no https link`);
  if (c.sourceKind === 'ga-open-image') {
    assert.ok(cleared.has(c.pack), `${c.id}: picture for a source without redistribution evidence`);
    assert.ok(/^https:\/\//.test(c.url) && !c.snapshotUrl, `${c.id}: picture url`);
    assert.ok(nginx.includes(c.pack + '-'), `${c.id}: frame id not opened in nginx`);
  } else {
    assert.ok(c.sourceKind.startsWith('quebec-'), `${c.id} not link-only`);
    assert.ok(!c.url && !c.snapshotUrl, `${c.id} carries a media url`);
  }
}
assert.ok(cams.some((c) => c.sourceKind === 'ga-open-image'), 'cleared sources should show pictures');
assert.ok(!engineCameras(registryRows(), ENGINE_FILE_CAP, []).some((c) => c.sourceKind === 'ga-open-image'), 'no picture sources = all link-only');
// 5. a file source switches the engine's own packs OFF unless CCTV_FORCE_AUSTIN=1 (gev cctv/catalog.js needsLiveSources)
const y = readFileSync(new URL('../../ops/deploy/docker-compose.preview.yml', import.meta.url), 'utf8');
assert.match(y, /CCTV_SOURCES_FILE: \/tmp\/ga-cameras\.json/);
assert.match(y, /CCTV_FORCE_AUSTIN: "1"/, 'engine packs would vanish');
assert.match(y, /CCTV_MAX_SOURCES: "8000"/, 'default cap 7350 would trim packs');
// 6. a generator crash must not stop the map booting
assert.match(y, /\(node \/ga\/ops\/deploy\/ga-cameras\.mjs \/tmp\/ga-cameras\.json \|\| echo [^)]*\);/, 'generator failure is fatal');
console.log(`ga-cameras: ${cams.length} link-only cameras from ${new Set(cams.map((c) => c.pack)).size} sources`);
// 7. camera file shape: metadata and an https link only; a cap thins every source round-robin, drops none
const row = (id, source, url = 'https://agency.example/cam') => ({ camera_id: id, name: id, city: '', region: 'R', source_id: source, source_name: 'N', lat: 1, lon: 2, official_url: url, licence: 'L', attribution: 'A' });
const { sources: few } = cctvSources([row('a-1', 'a'), row('a-2', 'a'), row('a-3', 'a'), row('b-1', 'b'), row('c-1', 'c', 'http://agency.example/x')], 3);
assert.deepEqual(few.map((s) => s.id), ['a-1', 'b-1', 'a-2']);
for (const s of few) assert.ok(s.sourceKind.startsWith('quebec-') && s.browserMediaUrl === '' && !('url' in s) && /^https:/.test(s.sourceUrl));
// 8. the licence gate still yields the full registry (a broken gate would shrink it silently)
assert.ok(registryRows().length > 8000, `registry rows: ${registryRows().length}`);
// 9. no camera credit shows internal approval wording to visitors
for (const s of sources) assert.doesNotMatch(s.attribution || '', /site owner|owner's approval/i, s.id);
// agency-vanish: every licensed source we supply (not served by the engine itself) keeps at least one camera after cap + https filter.
{
  const { GEV_PACKS } = await import('../../ops/importers/lib/gevpacks.mjs');
  const skip = new Set([...ENGINE_SERVES, ...GEV_PACKS.map((p) => p.sourceId)]);
  const got = new Set(cams.map((c) => c.pack));
  const gone = [...new Set(registryRows().map((r) => r.source_id))].filter((s) => !skip.has(s) && !got.has(s));
  assert.deepEqual(gone, [], `agencies vanished from the engine file: ${gone}`);
}
