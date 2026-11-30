// Video gate (owner 2026-11-30: "I need gates and edge cases and bug reviews"). Fail closed. A video is ops/video/<slug>.json (words, shots, probe, reviews); the file itself stays in research-private/video.
// Run: node ops/harness/video-gate.mjs [--post]. --post also asks whether it may be posted (never before go-live).
// Cannot see: whether the picture matches the words (a person or an outside reviewer must watch it), or whether a reviewer was really asked.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { motionErrors } from '../video/motion.mjs';
import { urlErrors } from '../video/url.mjs';

const norm = (s) => String(s ?? '').normalize('NFKD').replace(/[\p{Cf}\p{M}]/gu, '').toLowerCase().replace(/\b([a-z])\.(?=[a-z]\b)/g, '$1').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
// what a video of ours may never say, shown or spoken
// A list of bad words is never complete: the two reviewers who watch the frames are the real check.
const BANNED = [[/\bsp(?:y\w*|ies|ied)\b|\bstalk\w*|\bwatch\w* (?:people|someone|anyone|your)|\bsecretly\b/, 'spy'], [/\bsurveil/, 'surveillance'], [/\blive (?:\w+ ){0,2}(?:video|feed|stream|cam\w*|view\w*)|\blivestream|\breal ?time\b/, 'live video'], [/\bhack(?:s|ed|ing|ers?)?\b/, 'hacking'], [/\bnumber one\b|\bbest\b|\btop site\b|\bno 1\b/, 'number one'], [/\bguarantee/, 'guarantee'], [/\b(?:whole|entire) (?:planet|world|earth)\b|\bworldwide\b|\beverywhere\b|\banywhere\b|\b(?:any|every)(?: single)? (?:camera|road|city|place|country)\b/, 'covers everything'], [/\b(?:roads?|pass|highway(?: \d+)?|it)(?: s)? (?:is |are )?(?:now |currently )?(?:open|safe|clear)\b|\bsafe to drive\b/, 'road is open or safe'], [/\btraffic jams?\b|\bcrash(?:es|ed)?\b|\baccidents?\b/, 'an event we did not check'], [/\b(?:israelis?|israel|palestin(?:e|ians?)|gaza|hamas|ukrain(?:e|ians?)|russia(?:ns?)?|iran(?:ians?)?|china|chinese|jews?|jewish|muslims?|islam(?:ic)?|christians?|wars?|genocide|trump|putin)\b/, 'politics, war or religion'], [/\b(?:presents|brought to you by) ?(?:drivebc|caltrans|dot)?|\b(?:drivebc|caltrans|dot)(?: \w+)? (?:presents|app)\b/, 'an agency made it']];
const CLOSING = /^(?:search for a public road camera|what is the funniest road near you|visit god s eye view dot c a|godseyeview ca)/;
const ROADNAME = /\b(?:I|US|SR|Hwy|Highway)[- ]?\d+\b/gi, NUM = /\d{1,3}(?:,\d{3})+|\b\d+(?:\.\d+)?\s*(?:[km]\b|miles?|mi\b|%)|\b\d{2,}(?:\.\d+)?\b|\b(?:ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|twenty|thirty|forty|fifty|hundreds?|thousands?|millions?)\b/gi;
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
    for (const n of w.replace(ROADNAME, ' ').match(NUM) || []) if (!m.numbers?.some((x) => x.text === n && /^https:\/\/|^(?:docs|data|ops)\//.test(x.source) && iso(x.date) && days(today, x.date) >= 0 && days(today, x.date) <= 30)) e.push(`a number with no source: "${n}"`);
  }
  // every name shown is in the registry today, word for word, in the region named
  for (const [i, s] of m.shots.entries()) {
    if (s.page) { const r = live.find((x) => x.path === s.page.path && x.text === s.page.text); if (!/^\/[\w/-]*$/.test(s.page.path || '') || !(norm(s.page.text).length >= 5)) e.push(`shot ${i + 1}: page and the words shown`); else if (!r || r.found !== true || !iso(r.date) || days(today, r.date) < 0 || days(today, r.date) > 1) e.push(`shot ${i + 1}: "${s.page.text}" not read on the live page today`); continue; }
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
  for (const w of ['not', 'never', 'no', 'while', 'driving']) if (A.filter((x) => x === w).length !== B.filter((x) => x === w).length) e.push(`spoken words do not match the script: "${w}"`);
  e.push(...motionErrors(p.motion), ...urlErrors(p.url, p.seconds));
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
    if (post) for (const x of (Array.isArray(m?.shots) ? m.shots : []).filter((s) => s?.page)) { let found = false; try { const h = await (await fetch('https://godseyeview.ca' + x.page.path, { signal: AbortSignal.timeout(20000) })).text(); found = norm(h.replace(/<[^>]+>/g, ' ')).includes(norm(x.page.text)); } catch {} m.liveSearch = (m.liveSearch || []).filter((y) => !(y.path === x.page.path && y.text === x.page.text)).concat({ path: x.page.path, text: x.page.text, date: today, found }); }
    const e = videoErrors(m, { cameras: reg.cameras || reg, today, live: m?.liveSearch || [], post, onDisk, goLive: goLiveProblems(root, 'live').length === 0, packet: (x) => /^docs\/chatgpt-prompts\/[\w.-]+\.md$/.test(x || '') && existsSync(join(root, x)) ? readFileSync(join(root, x), 'utf8').replaceAll('\r\n', '\n') : '' });
    if (onDisk && onDisk !== m?.probe?.hash) e.push('the film on disk is not the one that was checked');
    console.log(`${e.length ? 'REFUSED' : 'PASS'} ${f}${e.length ? '\n  ' + e.join('\n  ') : ''}`); if (e.length) bad++;
  }
  if (process.argv.includes('--post') && !(existsSync(d) && readdirSync(d).some((x) => x.endsWith('.json')))) { console.log('REFUSED: no film to post'); bad++; }
  process.exit(bad ? 1 : 0);
}
