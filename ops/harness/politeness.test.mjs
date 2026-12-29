import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decide } from './hook-pretool.mjs';

test('public Overpass (owner 12-12) needs RATE-OK in commands, like every Overpass', () => {
  assert.ok(decide('Bash', { command: 'curl https://overpass-api.de/api/interpreter' }));
  assert.equal(decide('Bash', { command: 'curl https://overpass-api.de/api/status # RATE-OK: 1 query, wiki.openstreetmap.org/wiki/Overpass_API' }), null);
});
test('the second operator (kumi) only with RATE-OK, the banned main server never', () => {
  assert.ok(decide('Bash', { command: 'curl https://overpass.kumi.systems/api/interpreter' }));
  assert.equal(decide('Bash', { command: 'curl https://overpass.kumi.systems/api/status # RATE-OK: 1 query, limit https://overpass.kumi.systems' }), null);
});
test('looped downloads need RATE-OK', () => {
  assert.ok(decide('Bash', { command: 'for w in 1 2 3; do curl -s https://example.org/a?$w; done' }));
  assert.equal(decide('Bash', { command: 'for w in 1 2; do curl -s https://example.org/$w; sleep 5; done # RATE-OK: 1/s https://example.org/terms' }), null);
});
test('prose with the word for is not a loop', () => {
  assert.equal(decide('Bash', { command: 'git commit -m "fix fetch for https://example.org"' }), null);
});
test('single requests and local loops pass', () => {
  assert.equal(decide('Bash', { command: 'curl -s https://query.wikidata.org/sparql' }), null);
  assert.equal(decide('Bash', { command: 'for f in *.json; do node x.mjs $f; done' }), null);
});

test('no video render before both video repos were opened today (owner 12-28)', async () => {
  const { VIDEO_GUIDES, videoGuides } = await import('./hook-pretool.mjs'), { mkdtempSync } = await import('node:fs'), { join } = await import('node:path'), { tmpdir } = await import('node:os');
  const f = join(mkdtempSync(join(tmpdir(), 'vg-')), 'g.json'), now = Date.now(), run = (at = now, command = 'cd x && npx remotion render src/index.ts X out.mp4') => videoGuides('Bash', { command }, at, f), open = (g) => videoGuides('Read', { file_path: `C:\\x\\${g.replaceAll('/', '\\')}` }, now, f);
  assert.ok(run(), 'nothing opened yet'); assert.match(run(), /gods-atlas-video\/STORY\.md/, 'the story guide is one of them'); assert.equal(run(now, 'echo "npx remotion render"'), null, 'text about a render is not one'); VIDEO_GUIDES.slice(1).forEach(open); assert.match(run(), /24 h: video-shotcraft\/README\.md \(/);
  open(VIDEO_GUIDES[0]); assert.equal(run(), null); videoGuides('Read', { file_path: 'C:/p/marketing-skills/2.14.65/README.md' }, now + 25 * 36e5, f); assert.doesNotMatch(run(now + 25 * 36e5), /marketing-skills\/README/, 'the version folder is ignored'); assert.ok(run(now + 25 * 36e5), 'yesterday does not count');
});
test('no video reaches the owner without a reviewer\'s PASS on that exact file (owner 12-28)', async () => {
  const { videoReview } = await import('./hook-pretool.mjs'), { mkdtempSync, writeFileSync } = await import('node:fs'), { join } = await import('node:path'), { tmpdir } = await import('node:os'), { createHash } = await import('node:crypto');
  const v = join(mkdtempSync(join(tmpdir(), 'vr-')), 'clip.mp4'), send = (files) => videoReview('SendUserFile', { files });
  writeFileSync(v, 'one'); assert.match(send([v]), /no fresh reviewer/);
  const note = (extra) => { writeFileSync(`${v}.review.txt`, `PASS ${createHash('sha256').update('one').digest('hex')}\n${extra}`); return send([v]); };
  for (const bad of ['ok', 'LAYER SEEN: none', 'no LAYER SEEN: flights']) assert.match(note(bad), /LAYER SEEN/, `owner 12-29, no real layer seen: ${bad}`);
  assert.equal(note('LAYER SEEN: flights, cockpit read-outs\nok'), null);
  writeFileSync(v, 'two'); assert.ok(send(['a.png', v]), 'a changed video needs a new review'); writeFileSync(`${v}.review.txt`, 'BLOCK'); assert.ok(send([v])); assert.equal(send(['a.png']), null);
});
test('no render before a fresh brain passed this exact plan, and the maker cannot sign it (owner 12-28)', async () => {
  const { videoPlan, reviewWriter } = await import('./hook-pretool.mjs'), { mkdtempSync, writeFileSync } = await import('node:fs'), { join } = await import('node:path'), { tmpdir } = await import('node:os'), { createHash } = await import('node:crypto');
  const p = join(mkdtempSync(join(tmpdir(), 'vp-')), 'VIDEO-PLAN.md'), go = (command = 'npx remotion render src/index.ts X o.mp4') => videoPlan('Bash', { command }, p);
  const L = 'LAYER ON SCREEN: flights from second 0\n', sign = (t) => { writeFileSync(p, t); writeFileSync(`${p}.review.txt`, `PASS ${createHash('sha256').update(t).digest('hex')}`); return go(); };
  assert.match(go(), /no real layer/, 'no plan'); writeFileSync(p, L); assert.match(go(), /no fresh brain/, 'no note'); writeFileSync(`${p}.review.txt`, 'REJECT'); assert.match(go(), /no fresh brain/);
  for (const bad of ['idea', 'LAYER ON SCREEN: esri from second 0', 'LAYER ON SCREEN: flights from second 3', 'LAYER ON SCREEN: flights']) assert.match(sign(bad), /no real layer/, `owner 12-29, even with a PASS: ${bad}`);
  assert.equal(sign(L), null); writeFileSync(p, `${L}idea 2`); assert.ok(go(), 'a changed plan needs a new pass'); assert.equal(go('npx remotion still a'), null);
  const w = (tool, input, id) => reviewWriter(tool, input, id);
  for (const [t, i] of [['Write', { file_path: 'C:/a/x.mp4.review.txt' }], ['Bash', { command: 'echo PASS > x.mp4.review.txt' }], ['Bash', { command: 'cp a x.md.review.txt' }], ['PowerShell', { command: 'Set-Content x.review.txt PASS' }]]) { assert.match(w(t, i), /sign your own/); assert.equal(w(t, i, 'agent1'), null); }
  for (const c of ['cat x.review.txt', 'head -1 x.mp4.review.txt 2>/dev/null', 'ls']) assert.equal(w('Bash', { command: c }), null, c); assert.equal(w('Write', { file_path: 'a.txt' }), null);
});
test('every ordinary way to start a render is seen, and text about one is not (review 12-28)', async () => {
  const { isRender, videoReview } = await import('./hook-pretool.mjs');
  for (const c of ['npx remotion render a', 'time npx remotion render src/index.ts GodsAtlas out/promo.mp4', 'cd x && npm run render', 'npm --prefix x run render', 'pnpm render', 'FOO=1 npx.cmd remotion render a', 'npx -p remotion remotion render', 'node_modules/.bin/remotion render a', '.\\node_modules\\.bin\\remotion.cmd render', 'timeout 600s npx Remotion Render a', 'nohup npx remotion render a &', 'cmd /c "npx remotion render a"', 'bash -c \'npx remotion render a\'', 'npx hyperframes@1.2 cloud render -o x', 'node s/plugin-cli.mjs render -o x', '"C:/x y/remotion.cmd" render a', 'x=$(npx remotion render a)']) assert.ok(isRender(c), c);
  for (const c of ['echo "a && npx remotion render b"', 'git commit -m "fix (remotion render)"', 'rg "x|remotion render" src', 'npx hyperframes render --help', 'npx remotion still a', 'npm run build', 'cat > a.md <<\'E\'\nnpx remotion render\nE', 'grep -n remotion render.mjs', 'node render.mjs']) assert.ok(!isRender(c), c);
  assert.equal(videoReview('SendUserFile', { files: {} }), null);
});
