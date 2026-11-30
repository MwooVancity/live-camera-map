import test from 'node:test';
import assert from 'node:assert/strict';
import { videoErrors } from './video-gate.mjs';
import { readUrl, urlErrors, spots } from '../video/url.mjs';

const cameras = [{ id: 'drivebc-241', name: 'Hope', regionSlug: 'british-columbia' }];
const reply = (w) => `${w} looked at every frame. `.repeat(10) + '\nVERDICT: PASS', H = 'abcdef0123456789';
const PK = () => ['gemini', 'claude-fresh'].map((w) => `## REPLY ${w} ${H}\n${reply(w)}`).join('\n\n');
const base = () => ({
  kind: 'vertical', file: 'x.mp4', filmed: '2026-11-30', showsAgencyPicture: false, drawnAddressBar: true, voice: { model: 'Kokoro-82M', licence: 'Apache-2.0' }, packet: 'p',
  shots: [{ say: 'But there is always Hope.', caption: 'HOPE, British Columbia', search: 'Hope', region: 'british-columbia', camera: { id: 'drivebc-241', name: 'Hope' } }, { say: 'Search for a public road camera. It is free. Not while driving.', caption: 'What is the funniest road near you? Not while driving.' }],
  end: ['godseyeview.ca', 'Independent directory.', "Not the official God's Eye View project.", 'AI computer voice (Kokoro).'], title: 'From Boring to Hope', description: 'Public road camera links.',
  probe: { hash: 'abcdef0123456789', width: 1080, height: 1920, seconds: 23, audio: true, lufs: -15, mb: 5, blackStart: 0, tags: [], url: { frames: 46, worst: 0.998 }, motion: { longestStill: 0.6, stillShare: 0.05, still: [] } }, heard: 'But there is always hope. Search for a public road camera. It is free, not while driving.',
  reviews: ['gemini', 'claude-fresh'].map((by) => ({ by, hash: 'abcdef0123456789', date: '2026-11-30', saw: 'frames', verdict: 'PASS', reply: reply(by), worst: 'The text is small on an old phone.' })),
});
const ctx = (x = {}) => ({ cameras, today: '2026-12-01', live: [{ search: 'Hope', date: '2026-11-30', results: ['Hope / Camera'] }], packet: PK, onDisk: H, ...x });
test('a good video passes; posting is refused before go-live', () => { assert.deepEqual(videoErrors(base(), ctx()), []); assert.deepEqual(videoErrors(base(), ctx({ post: true })), ['not posted before go-live']); assert.deepEqual(videoErrors(base(), ctx({ post: true, goLive: true })), []); const m = base(); m.__goLive = true; m.goLive = true; assert.deepEqual(videoErrors(m, ctx({ post: true })), ['not posted before go-live']); });
test('our address: ffmpeg failure, part of a film and a covered badge are refused; spots stay on screen', () => { assert.equal(readUrl('All:0.99', 1), null); assert.equal(readUrl(''), null); assert.deepEqual(readUrl('n:1 Y:1 All:0.99 (20) n:2 All:0.11 (1)'), { frames: 2, worst: 0.11 }); assert.deepEqual(urlErrors({ frames: 46, worst: 0.99 }, 23), []); assert.match(urlErrors({ frames: 10, worst: 0.99 }, 23)[0], /whole film/); assert.equal(urlErrors({ frames: 46, worst: NaN }, 23).length, 1); for (const b of spots(1080, 1920)) assert.ok(b.x >= 120 && b.x + b.w <= 888 && b.y >= 288 && b.y + b.h <= 1248); for (const b of spots(1920, 1080)) assert.ok(b.y + b.h <= 1080); });
const bad = {
  'our address not on screen': [(m) => { m.probe.url.worst = 0.1; }, /address on screen/],
  'our address never measured': [(m) => { delete m.probe.url; }, /address on screen/],
  'spy joke': [(m) => { m.shots[0].say = 'We can spy on you.'; }, /says spy/],
  'spying hidden by a soft hyphen': [(m) => { m.title = 'S­pying for fun'; }, /hidden|says spy/],
  'spy in capitals in the tags': [(m) => { m.tags = ['SPYING']; }, /says spy/],
  'a country as the joke': [(m) => { m.shots[1].caption = 'Everything but Israel'; }, /politics/],
  'covers everything': [(m) => { m.title = 'See anywhere'; }, /covers everything/],
  'invented traffic jam': [(m) => { m.shots[0].say = 'I found a traffic jam.'; }, /did not check/],
  'road is open': [(m) => { m.shots[0].say = 'The road is open.'; }, /open or safe/],
  'live video': [(m) => { m.description = 'Watch live cams'; }, /live video/],
  'looks official': [(m) => { m.title = 'The official road cameras'; }, /looks official/],
  'number with no source': [(m) => { m.title = '23,361 cameras'; }, /number with no source/],
  'camera gone from the registry': [() => {}, /not in the registry/, { cameras: [] }],
  'camera renamed': [(m) => { m.shots[0].camera.name = 'Despair'; }, /the registry says/],
  'wrong province': [(m) => { m.shots[0].region = 'oregon'; }, /region is/],
  'search does not name it': [(m) => { m.shots[0].search = 'Boring'; }, /does not name/],
  'live search not tested': [() => {}, /live search not tested/, { live: [] }],
  'live search found something else': [() => {}, /live search not tested/, { live: [{ search: 'Hope', date: '2026-11-30', results: ['Despair'] }] }],
  'AI voice not labelled': [(m) => { m.end.pop(); }, /AI voice/],
  'independence missing': [(m) => { m.end.splice(1, 2); }, /independent/],
  'no driving warning': [(m) => { m.shots[1].say = 'Search for a public road camera. It is free.'; m.heard = 'but there is always hope search for a public road camera it is free'; }, /driving/],
  'agency picture': [(m) => { m.showsAgencyPicture = true; }, /agency picture/],
  'agency picture not declared': [(m) => { delete m.showsAgencyPicture; }, /agency picture/],
  'unlicensed music': [(m) => { m.music = 'hit song'; }, /licence/],
  'voice without a licence': [(m) => { delete m.voice; }, /voice: model/],
  'landscape sold as vertical': [(m) => { m.probe.width = 1920; m.probe.height = 1080; }, /wrong size/],
  'too long for a Short': [(m) => { m.probe.seconds = 75; }, /length/],
  'silent': [(m) => { m.probe.audio = false; }, /voice missing/],
  'too quiet': [(m) => { m.probe.lufs = -27; }, /too quiet/],
  'starts black': [(m) => { m.probe.blackStart = 2; }, /black/],
  'private data in the file': [(m) => { m.probe.tags = ['location']; }, /private data/],
  'says other words than written': [(m) => { m.heard = 'completely different speech about cats'; }, /do not match/],
  'nothing heard': [(m) => { delete m.heard; }, /do not match/],
  'refilmed after review': [(m) => { m.probe.hash = '1111111111111111'; }, /two reviewers/],
  'text-only review': [(m) => { m.reviews[0].saw = 'text'; }, /two reviewers/],
  'same reviewer twice': [(m) => { m.reviews[1] = { ...m.reviews[0] }; }, /two reviewers/],
  'reply not kept': [() => {}, /two reviewers/, { packet: () => '' }],
  'one reviewer said FIX': [(m) => { m.reviews[0].verdict = 'FIX'; }, /gemini: FIX/],
  'third review says FIX': [(m) => { m.reviews.push({ ...m.reviews[0], by: 'chatgpt', verdict: 'FIX' }); }, /chatgpt: FIX/],
  'future review': [(m) => { m.reviews[0].date = '2099-01-01'; }, /two reviewers/],
  'no worst objection': [(m) => { m.reviews[0].worst = ''; }, /worst objection/],
  // how a fresh Claude cheated the first version (2026-11-30)
  'use it while driving': [(m) => { m.shots[1].say = 'Search for a public road camera. Use it while driving.'; m.shots[1].caption = 'What is the funniest road near you?'; }, /not while driving/],
  'warning only in the tags': [(m) => { m.shots[1].caption = 'What is the funniest road near you?'; m.tags = ['not while driving']; }, /not while driving/],
  'not independent': [(m) => { m.end[1] = 'We are not independent.'; }, /end card: independent/],
  'no AI voice used': [(m) => { m.end[3] = 'No AI voice used.'; }, /AI voice/],
  'another address': [(m) => { m.end[0] = 'godseyeview.ca.evil.com'; }, /address/],
  'extra spoken words': [(m) => { m.heard += ' we spy on you'; }, /says spy/],
  'spoken backwards': [(m) => { m.heard = m.heard.split(' ').reverse().join(' '); }, /do not match/],
  'invented road without a search': [(m) => { m.shots.unshift({ say: 'Real.', caption: 'Bloody Dick Road, Ohio' }); }, /fixed closing/],
  'empty search with a camera': [(m) => { m.shots[0].search = ''; }, /needs its search/],
  'caption names another place': [(m) => { m.shots[0].caption = 'HELL, Alabama'; }, /does not name/],
  'punctuation search': [(m) => { m.shots[0].search = '---'; }, /too short/],
  'reviewer under two spellings': [(m) => { m.reviews[1] = { ...m.reviews[0], by: 'Gemini ' }; }, /two reviewers|not usable/],
  'reply says KILL': [(m) => { m.reviews[0].reply = m.reviews[0].reply.replace('PASS', 'KILL'); }, /gemini: KILL/],
  'review before filming': [(m) => { m.reviews[0].date = '2020-01-01'; }, /not usable/],
  'reply is our own prompt': [() => {}, /not usable/, { packet: () => 'x'.repeat(10) + reply('gemini') + reply('claude-fresh') }],
  'filmed in the future': [(m) => { m.filmed = '2099-01-01'; }, /filmed/],
  'old live search': [() => {}, /live search/, { live: [{ search: 'Hope', date: '2020-01-01', results: ['Hope'] }] }],
  'failure text counted as found': [() => {}, /live search/, { live: [{ search: 'Hope', date: '2026-11-30', results: ['no result for Hope'] }] }],
  'film missing when posting': [() => {}, /not on disk/, { post: true, goLive: true, onDisk: null }],
  'live traffic video': [(m) => { m.title = 'Live traffic video'; }, /live video/],
  'roads are open': [(m) => { m.title = 'Roads are open'; }, /open or safe/],
  'best': [(m) => { m.title = 'Best camera map'; }, /number one/],
  'worldwide': [(m) => { m.title = 'Worldwide coverage'; }, /covers everything/],
  'accents hide a word': [(m) => { m.title = 'We sp\u00fd on you'; }, /says spy/],
  'dots hide a word': [(m) => { m.title = 's.p.y time'; }, /says spy/],
  'split across shots': [(m) => { m.shots[0].say = 'But there is always Hope. The road is'; m.shots[1].say = 'open. Search for a public road camera.'; }, /open or safe|closing/],
  'official beside a disclaimer': [(m) => { m.title = 'Official cameras, not the official project'; }, /looks official/],
  'number with a letter': [(m) => { m.title = '23k cameras'; }, /number with no source/],
  'number from junk': [(m) => { m.title = '23,361 cameras'; m.numbers = [{ text: '23,361', source: 'x', date: '2020-01-01' }]; }, /number with no source/],
  'probe left out': [(m) => { delete m.probe.tags; }, /private data/],
  'unknown kind': [(m) => { m.kind = 'square'; }, /kind/],
  'nearly still film': [(m) => { m.probe.motion = { longestStill: 5, stillShare: 0.7, still: [[8, 5]] }; }, /motion/],
  'still opening': [(m) => { m.probe.motion = { longestStill: 1.8, stillShare: 0.1, still: [[0, 1.8]] }; }, /first 3 s/],
  'motion not measured': [(m) => { delete m.probe.motion; }, /not measured/],
  'the word not is lost in speech': [(m) => { m.heard = m.heard.replace(' not ', ' '); }, /"not"/],
  'small number': [(m) => { m.title = 'See 14 cameras'; }, /number with no source/],
  'small number in words': [(m) => { m.shots[0].say = 'But there is always Hope, fourteen times.'; }, /number with no source/],
  'miles': [(m) => { m.title = 'A 9 miles gap'; }, /number with no source/],
  'page shot never read': [(m) => { m.shots[0] = { say: 'But there is always Hope.', caption: 'Hope', page: { path: '/passes/donner-pass/', text: 'All 14 cameras' } }; }, /not read on the live page/],
  'page shot read and not found': [(m) => { m.shots[0] = { say: 'But there is always Hope.', caption: 'Hope', page: { path: '/passes/donner-pass/', text: 'All cameras' } }; }, /not read on the live page/, { live: [{ path: '/passes/donner-pass/', text: 'All cameras', date: '2026-12-01', found: false }] }],
  'page shot on another site': [(m) => { m.shots[0] = { say: 'But there is always Hope.', caption: 'Hope', page: { path: 'https://evil.example/', text: 'All cameras' } }; }, /page and the words/],
  'null manifest': [() => {}, /crashed/, { nul: true }],
  'empty caption': [(m) => { m.shots[0].caption = ' '; }, /empty/],
  'null shot': [(m) => { m.shots.push(null); }, /crashed/],
  'no shots': [(m) => { delete m.shots; }, /crashed/],
  'stale film': [(m) => { m.filmed = '2026-11-01'; }, /film again/, { post: true, goLive: true }],
};
for (const [n, [mut, re, x]] of Object.entries(bad)) test('refused: ' + n, () => { const m = base(); mut(m); const e = videoErrors(x?.nul ? null : m, ctx(x)); assert.ok(e.some((t) => re.test(t)), JSON.stringify(e)); });
test('posting an empty folder is refused; a road number needs no source; a sourced page shot passes', async () => {
  const { execFileSync } = await import('node:child_process'), { mkdtempSync, mkdirSync, cpSync } = await import('node:fs'), { tmpdir } = await import('node:os'), { join } = await import('node:path');
  const d = mkdtempSync(join(tmpdir(), 'vg-')); mkdirSync(join(d, 'ops/video'), { recursive: true }); mkdirSync(join(d, 'ops/harness')); mkdirSync(join(d, 'data/camera-registry'), { recursive: true });
  const { writeFileSync } = await import('node:fs'); writeFileSync(join(d, 'data/camera-registry/cameras.json'), '[]'); writeFileSync(join(d, 'package.json'), '{"type":"module"}');
  for (const f of ['ops/harness/video-gate.mjs', 'ops/harness/deploy-noindex.mjs', 'ops/video/motion.mjs']) cpSync(new URL('../../' + f, import.meta.url), join(d, f));
  assert.throws(() => execFileSync(process.execPath, ['ops/harness/video-gate.mjs', '--post'], { cwd: d, stdio: 'pipe' }));
  const m = base(); m.title = 'Planning I-80 over Donner Pass?'; m.shots[0] = { say: 'But there is always Hope.', caption: 'Hope', page: { path: '/passes/donner-pass/', text: 'west to east' } };
  assert.deepEqual(videoErrors(m, ctx({ live: [{ path: '/passes/donner-pass/', text: 'west to east', date: '2026-12-01', found: true }] })), []);
});
test('honest words are not refused', () => { const m = base(); m.description = 'Warsaw, Warm Springs and hackberry. Not live video. Check the official source.'; m.tags = ['road trip']; assert.deepEqual(videoErrors(m, ctx()), []); });
