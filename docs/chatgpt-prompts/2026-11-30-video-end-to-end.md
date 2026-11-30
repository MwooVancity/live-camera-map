# Attack our entire video pipeline, end to end

## 0. Restate in 3 lines. Say if the goal conflicts with a constraint.
## 1. OWNER SAID (verbatim, 2026-11-30)
> Im just still worried ur gonna fuck up the video. We have the full end to end figured out? Nothing more to add from chztgpt or u?
> Give chatgp tnour entire end to end to attack
> Make sure it's video clips not video of stitched screenshot. Yes we need absolute gaurdrail gates and proper pipeline before we upload videos. This frame doesn't show what this project really does tho. How is this going to cause human viral traffic
## 2. GOAL AND WHO IT SERVES
One true, helpful, moving, well edited 15 to 20 s vertical video for people planning to drive Donner Pass, made from godseyeview.ca, fit to post after go-live. Real visits, not views. Viral cannot be promised.
## 3. SITUATION
- Site: independent, free, 23,361 traffic camera links, 31 public sources, 15 countries; links only, no camera pictures. Donner page: official Caltrans report first, 14 cameras west to east, gaps with no camera (14.8 miles straight line), links open at cwwp2.dot.ca.gov. Hidden from search. Name is a known trademark risk the owner accepts.
- Owner: solo non-coder on a phone, no following, no budget, uploads from own account.
- Films so far: 8 measured, all refused for stillness (36 to 87 percent still, longest stop 1.6 to 5.8 s). Reviewers (Gemini frames, fresh Claude) found captions ahead of the picture, text cut off, covered text, product not shown. Ninth: one continuous 22 s take of the live site; first version had 3 s still; second passed the motion check but the opening is nearly still to the eye (a tiny globe drift fooled the check).
- Tool choice: HyperFrames (heygen-com/hyperframes, Apache-2.0, 93,130 stars read from GitHub today) to edit, Playwright (Apache-2.0) to film, Kokoro-82M (Apache-2.0) AI voice. HyperFrames is NOT installed or proven on this Windows laptop.
- Latest commit blocked: 1 of 58 project self-checks failed, cause not yet read.
## 4. CONSTRAINTS
No agency picture without owner approval. Never say or show: live video, real time, spy, anywhere, best, official (unless "not the official"), road open or safe, politics, war, religion, a country as the joke. "Not while driving" spoken and shown. AI voice labelled, independent shown. No paid tools, no unlicensed music. Nothing posted before: server running, a fresh ChatGPT GO, owner says "go live".
## 5. THE WHOLE CHAIN, IN ORDER
1 Idea: one reader, one promise (Donner driver: official report, cameras in order, gaps).
2 Facts: every name, number and link checked on the live page the same day.
3 Script: hook in 2 s, 5 beats, end card. Voice lines: "Driving over Donner Pass this winter?" / "Search for it on gods eye view, dot c a." / "The official road report comes first." / "Then fourteen cameras, in order, west to east." / "It even shows where no camera in our list is looking." / "Each camera opens at the road agency." / "Send this to whoever is driving. Then put the phone down." End: godseyeview.ca, Independent directory, Not while driving, It never says a pass is open or safe, Not the official God's Eye View project, AI computer voice, Globe NASA EOSDIS GIBS.
4 Test each action on the live site; stop if one fails.
5 Film real clips with Playwright: the page is live; agency addresses blocked; address bar drawn by us; clean profile.
6 Edit (HyperFrames): zoom, captions at the moment things happen, voice, loudness -15 LUFS.
7 Machine gate (code below): words, names in registry, live search, script equals speech recognition, size, length, loudness, black start, private data, AI voice and independence lines, motion.
8 Two reviewers (Gemini, ChatGPT, fresh Claude) who saw frames of these exact bytes, reply stored, last line VERDICT: PASS.
9 Five real route users: 4 can say what the page helps them do and that it links out.
10 Go-live, then owner uploads: Reddit (disclosed) first, Shorts and TikTok after.
11 Measure 7 days: completion, shares, visits, camera clicks. Keep or drop.
## 6. EXACT EVIDENCE: GATE CODE
```js
// Video gate (owner 2026-11-30: "I need gates and edge cases and bug reviews"). Fail closed. A video is ops/video/<slug>.json (words, shots, probe, reviews); the file itself stays in research-private/video.
// Run: node ops/harness/video-gate.mjs [--post]. --post also asks whether it may be posted (never before go-live).
// Cannot see: whether the picture matches the words (a person or an outside reviewer must watch it), or whether a reviewer was really asked.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const norm = (s) => String(s ?? '').normalize('NFKD').replace(/[\p{Cf}\p{M}]/gu, '').toLowerCase().replace(/\b([a-z])\.(?=[a-z]\b)/g, '$1').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
// what a video of ours may never say, shown or spoken
// A list of bad words is never complete: the two reviewers who watch the frames are the real check.
const BANNED = [[/\bsp(?:y\w*|ies|ied)\b|\bstalk\w*|\bwatch\w* (?:people|someone|anyone|your)|\bsecretly\b/, 'spy'], [/\bsurveil/, 'surveillance'], [/\blive (?:\w+ ){0,2}(?:video|feed|stream|cam\w*|view\w*)|\blivestream|\breal ?time\b/, 'live video'], [/\bhack(?:s|ed|ing|ers?)?\b/, 'hacking'], [/\bnumber one\b|\bbest\b|\btop site\b|\bno 1\b/, 'number one'], [/\bguarantee/, 'guarantee'], [/\b(?:whole|entire) (?:planet|world|earth)\b|\bworldwide\b|\beverywhere\b|\banywhere\b|\b(?:any|every)(?: single)? (?:camera|road|city|place|country)\b/, 'covers everything'], [/\b(?:roads?|pass|highway(?: \d+)?|it)(?: s)? (?:is |are )?(?:now |currently )?(?:open|safe|clear)\b|\bsafe to drive\b/, 'road is open or safe'], [/\btraffic jams?\b|\bcrash(?:es|ed)?\b|\baccidents?\b/, 'an event we did not check'], [/\b(?:israelis?|israel|palestin(?:e|ians?)|gaza|hamas|ukrain(?:e|ians?)|russia(?:ns?)?|iran(?:ians?)?|china|chinese|jews?|jewish|muslims?|islam(?:ic)?|christians?|wars?|genocide|trump|putin)\b/, 'politics, war or religion'], [/\b(?:presents|brought to you by) ?(?:drivebc|caltrans|dot)?|\b(?:drivebc|caltrans|dot)(?: \w+)? (?:presents|app)\b/, 'an agency made it']];
const CLOSING = /^(?:search for a public road camera|what is the funniest road near you)/;
const OFFICIAL = /\bofficial\b/, MAY = /\bnot (?:the |an? )?official\b|\b(?:check|open|links? to) (?:the |its )?official source\b|\bnot live video\b/g;
const lcs = (a, b) => { let p = new Array(b.length + 1).fill(0); for (const x of a) { const n = [0]; for (let k = 0; k < b.length; k++) n.push(x === b[k] ? p[k] + 1 : Math.max(p[k + 1], n[k])); p = n; } return p[b.length]; };
export const fileHash = (f) => createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 16);
const days = (a, b) => (Date.parse(a) - Date.parse(b)) / 864e5;
const iso = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || '') && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;

export function videoErrors(m, ctx) { try { return check(m, ctx); } catch (x) { return [`crashed: ${x.message}`]; } }
function check(m, { cameras, today, packet = () => '', live = [], post = false, goLive = false, onDisk = null }) {
  const e = [], p = m.probe || {}, ids = new Map(cameras.map((c) => [c.id, c]));
  const words = [...m.shots.flatMap((s) => [s.say, s.caption]), ...(m.end || []), m.title, m.description, ...(m.tags || []), m.heard, m.shots.map((s) => s.say).join(' '), m.shots.map((s) => s.caption).join(' ')];
  const names = m.shots.filter((s) => s.search && ids.get(s.camera?.id)?.name === s.camera?.name).map((s) => norm(s.camera.name));
  for (const w of words) {
    if (typeof w !== 'string' || !w.trim()) { e.push('empty or non-text words'); continue; }
    if (/[\p{Script=Cyrillic}\p{Script=Greek}­​-‏]/u.test(w)) e.push('hidden or look-alike letters');
    let t = norm(w).replace(MAY, ' '); for (const n of names) t = t.replaceAll(n, ' '); for (const [re, why] of BANNED) if (re.test(t)) e.push(`says ${why}: "${w.slice(0, 50)}"`);
    if (OFFICIAL.test(t)) e.push(`looks official: "${w.slice(0, 50)}"`);
    for (const n of w.match(/\d{1,3}(?:,\d{3})+|\b\d{3,}\b|\b\d+(?:\.\d+)?\s*[km]\b|\b(?:hundreds?|thousands?|millions?)\b/gi) || []) if (!m.numbers?.some((x) => x.text === n && /^https:\/\/|^(?:docs|data|ops)\//.test(x.source) && iso(x.date) && days(today, x.date) >= 0 && days(today, x.date) <= 30)) e.push(`a number with no source: "${n}"`);
  }
  // every name shown is in the registry today, word for word, in the region named
  for (const [i, s] of m.shots.entries()) {
    if (!s.search) { if (s.camera || s.region) e.push(`shot ${i + 1}: a camera needs its search`); if (i !== m.shots.length - 1 || !CLOSING.test(norm(s.say)) || !CLOSING.test(norm(s.caption))) e.push(`shot ${i + 1}: only the fixed closing shot may have no camera`); continue; }
    if (norm(s.search).length < 3) e.push(`shot ${i + 1}: search too short`); if (!s.region) e.push(`shot ${i + 1}: region`);
    if (!norm(s.caption).includes(norm(s.search))) e.push(`shot ${i + 1}: the caption does not name "${s.search}"`);
    const c = ids.get(s.camera?.id);
    if (!c) { e.push(`shot ${i + 1}: camera ${s.camera?.id} is not in the registry`); continue; }
    if (c.name !== s.camera.name) e.push(`shot ${i + 1}: the registry says "${c.name}"`);
    if (!norm(c.name).includes(norm(s.search))) e.push(`shot ${i + 1}: searching "${s.search}" does not name this camera`);
    if (s.region && s.region !== c.regionSlug) e.push(`shot ${i + 1}: region is ${c.regionSlug}`);
    const r = live.find((x) => x.search === s.search);
    if (!r || !iso(r.date) || days(today, r.date) < 0 || days(today, r.date) > 14 || !r.results?.some((x) => String(x).split(/\s*\/ (?=Camera|Place|Road)/)[0] === c.name)) e.push(`shot ${i + 1}: live search not tested for "${s.search}"`);
  }
  const end = (m.end || []).map(norm);
  if (!end.includes('godseyeview ca')) e.push('end card: address');
  if (!end.some((x) => /^independent directory\b/.test(x)) || !end.some((x) => /^not the official god s eye view project\b/.test(x))) e.push('end card: independent, not the official project');
  if (!end.some((x) => /^ai computer voice\b/.test(x))) e.push('end card: AI voice not labelled');
  const DRIVE = /\b(?:not|never)(?: use (?:it|this))? while driving\b/;
  if (!m.shots.some((s) => DRIVE.test(norm(s.say))) || ![...m.shots.map((s) => s.caption), ...m.end].some((x) => DRIVE.test(norm(x)))) e.push('"not while driving" must be spoken and shown');
  if (m.showsAgencyPicture !== false) e.push('must declare that no agency picture is shown');
  if (m.drawnAddressBar !== undefined && m.drawnAddressBar !== true && m.drawnAddressBar !== false) e.push('drawnAddressBar: true or false');
  if (!['vertical', 'landscape'].includes(m.kind)) e.push('kind');
  if (m.music && !/^(?:apache-2\.0|mit|cc0-1\.0)$/i.test(m.musicLicence || '')) e.push('music without a licence');
  if (!/^(?:apache-2\.0|mit|cc0-1\.0)$/i.test(m.voice?.licence || '') || !m.voice?.model) e.push('voice: model and licence');
  // the file itself
  const V = m.kind === 'vertical';
  if (!/^[0-9a-f]{16}$/.test(p.hash || '')) e.push('probe: no file hash');
  if (p.width !== (V ? 1080 : 1920) || p.height !== (V ? 1920 : 1080)) e.push('probe: wrong size');
  if (!(p.seconds >= 8 && p.seconds <= (V ? 59 : 90))) e.push('probe: length');
  if (p.audio !== true || !(p.lufs >= -18 && p.lufs <= -12)) e.push('probe: voice missing, too quiet or too loud');
  if (!(p.mb <= 60)) e.push('probe: over 60 MB'); if (!(p.blackStart <= 0.5)) e.push('probe: starts black'); if (!Array.isArray(p.tags) || p.tags.length) e.push(`probe: private data in the file (${p.tags})`);
  // what speech recognition heard is what was written
  const A = norm(m.heard).split(' '), B = norm(m.shots.map((s) => s.say).join(' ')).split(' ');
  if (!m.heard || lcs(A, B) / Math.max(A.length, B.length) < 0.85) e.push('spoken words do not match the script');
  if (!iso(m.filmed) || m.filmed > today) e.push('filmed: date');
  // reviews of these exact bytes; a text-only review is not a review of a film
  const pk = packet(m.packet), seen = new Set(), who = new Set();
  for (const r of m.reviews || []) {
    const by = norm(r.by), said = [...String(r.reply).matchAll(/^VERDICT: *(.*)$/gm)].at(-1)?.[1].trim();
    if (r.hash !== p.hash) continue;
    if (r.verdict !== 'PASS' || said !== 'PASS') { e.push(`${by}: ${r.verdict === 'PASS' ? said : r.verdict}`); continue; }
    if (!REVIEWERS.includes(by) || !iso(r.date) || r.date > today || r.date < m.filmed || r.saw !== 'frames' || !(r.reply.length > 200) || !(r.worst?.length >= 15) || seen.has(norm(r.reply)) || !pk.includes(`## REPLY ${r.by} ${p.hash}\n${r.reply}`)) { e.push(`${by}: review not usable (who, date, frames, worst objection, own reply kept under its heading)`); continue; }
    seen.add(norm(r.reply)); who.add(by);
  }
  if (who.size < 2) e.push('two reviewers must pass these exact bytes, having seen the frames');
  if (post) { if (!goLive) e.push('not posted before go-live'); if (days(today, m.filmed) > 14) e.push('older than 14 days: film again'); if (!/^[\w.-]+\.mp4$/.test(m.file || '') || onDisk !== p.hash) e.push('the checked film is not on disk'); }
  return e;
}
const REVIEWERS = ['gemini', 'chatgpt', 'claude fresh'];

if (process.argv[1]?.replaceAll('\\', '/').endsWith('ops/harness/video-gate.mjs')) {
  const root = process.cwd(), d = join(root, 'ops/video'), today = new Date().toISOString().slice(0, 10), reg = JSON.parse(readFileSync(join(root, 'data/camera-registry/cameras.json'), 'utf8')); let bad = 0;
  const { goLiveProblems } = await import('./deploy-noindex.mjs');
  for (const f of existsSync(d) ? readdirSync(d).filter((x) => x.endsWith('.json')) : []) {
    let m; try { m = JSON.parse(readFileSync(join(d, f), 'utf8')); } catch { console.log(`REFUSED ${f}: not JSON`); bad++; continue; }
    const post = process.argv.includes('--post'); const file = join(root, 'research-private/video', /^[\w.-]+\.mp4$/.test(m?.file || '') ? m.file : 'none'), onDisk = existsSync(file) ? fileHash(file) : null;
    const e = videoErrors(m, { cameras: reg.cameras || reg, today, live: m?.liveSearch || [], post, onDisk, goLive: goLiveProblems(root, 'live').length === 0, packet: (x) => /^docs\/chatgpt-prompts\/[\w.-]+\.md$/.test(x || '') && existsSync(join(root, x)) ? readFileSync(join(root, x), 'utf8').replaceAll('\r\n', '\n') : '' });
    if (onDisk && onDisk !== m?.probe?.hash) e.push('the film on disk is not the one that was checked');
    console.log(`${e.length ? 'REFUSED' : 'PASS'} ${f}${e.length ? '\n  ' + e.join('\n  ') : ''}`); if (e.length) bad++;
  }
  if (process.argv.includes('--post') && !existsSync(d)) bad++;
  process.exit(bad ? 1 : 0);
}

// ---- motion.mjs
// Is it a moving clip or stills in a row? Run: node ops/video/motion.mjs <ffmpeg> <film...>
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

// pure: ffmpeg text -> numbers. A cut between stills is one busy frame, so it does not hide the stillness around it.
export function readMotion(text) {
  const d = /Duration: (\d+):(\d+):([\d.]+)/.exec(text); if (!d) return null;
  const seconds = d[1] * 3600 + d[2] * 60 + +d[3], starts = [...text.matchAll(/freeze_start: ([\d.]+)/g)].map((m) => +m[1]), ends = [...text.matchAll(/freeze_end: ([\d.]+)/g)].map((m) => +m[1]);
  const still = starts.map((s, i) => [s, ends[i] ?? seconds]).map(([a, b]) => [a, +(b - a).toFixed(1)]);
  const total = still.reduce((n, x) => n + x[1], 0);
  return { seconds: +seconds.toFixed(1), longestStill: Math.max(0, ...still.map((x) => x[1])), stillShare: +(total / seconds).toFixed(2), still };
}
// whole film, end card included: no stretch over 2 s, at most a quarter of the time still
export function motionErrors(m) { const e = []; if (!m || !Number.isFinite(m.longestStill) || !Number.isFinite(m.stillShare)) return ['motion: not measured']; if (m.longestStill > 2) e.push(`motion: ${m.longestStill} s without movement`); if (m.stillShare > 0.25) e.push(`motion: ${Math.round(m.stillShare * 100)}% of the film is still`); return e; }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [ff, ...films] = process.argv.slice(2); let bad = 0;
  for (const f of films) { const r = spawnSync(ff, ['-hide_banner', '-i', f, '-vf', 'fps=15,scale=270:-2,freezedetect=n=0.0015:d=0.8', '-an', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 5e7 }); const m = readMotion(r.stderr || ''), e = motionErrors(m); console.log(`${e.length ? 'REFUSED' : 'PASS'} ${f.split(/[\\/]/).pop()} ${m ? `${m.seconds}s longest still ${m.longestStill}s, still ${Math.round(m.stillShare * 100)}%` : ''} ${e.join('; ')}`); if (e.length) bad++; }
  process.exit(bad ? 1 : 0);
}
```
Tests: video gate 80+ refusal cases pass, motion 1 test pass, controls: moving clip passes, two stills in a row refused.
## 7. QUESTION
Attack every step 1 to 11. What will still ruin the film or the result? What is missing (hook, sound design, text size, platform overlay safe areas, loop, cover, post text, hashtags, time, reply plan, correction, takedown, accessibility, rights of map and fonts)? Which steps are theatre to delete? How can the gate be cheated or wrongly refuse? Is Donner the right first film? Is the script good: rewrite it if not. My recommendation: prove HyperFrames with one 15 s film, then stop and show the owner.
## 8. ANSWER FORMAT
Table: step | worst failure | pass test with a number (say if it is your judgement) | machine or human | keep, change or delete. Then: rewritten script, second by second. Then the 5 biggest gaps. Then verdict line: VERDICT: GO or VERDICT: NOT YET with the one thing to do first. Under 900 words. "Could not verify" instead of guessing.
## 9. GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

## DECISION (2026-11-30)
ChatGPT: VERDICT: NOT YET. First: read the failing self-check; then one 18-20 s prototype; show the owner. Real holes VERIFIED in code: --post passes an existing empty folder; 85% speech match can drop "not"; two-digit numbers unchecked; motion.mjs ignores ffmpeg's exit status; motion measured on the whole frame; "official road report" in the script is refused by our own gate. Wrong claim: old rejections do not block a new film (reviews of other bytes are skipped). Rights: California terms unconfirmed on our own page; NASA GIBS promotional use UNKNOWN. Cut the globe, show the product: report, list, gaps, link.

## Uses film (HyperFrames, 2026-11-30)
Motion gate PASS (0% still). Two review rounds, Gemini FIX and fresh Claude FIX both times. Last: cropped closure lines could read as "I-80 shut", zoom cuts text, page shots look like enlarged stills, no tap or list. Gate did not catch it: motion from zooming counts as movement. Stopped (two failures).
