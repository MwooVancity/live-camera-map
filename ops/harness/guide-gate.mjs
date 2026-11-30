// The guide gate (owner 2026-11-29: all old guides deleted; "the gates for deployment is a serious issue"). Fail closed: a guide with one error is not built, linked or in the sitemap.
// A guide is site/guides/<slug>/guide.json + review.json; its pictures and clips are media/ beside them, published only when it passes. Approval is for the exact bytes (hash); any edit cancels it.
// Cannot see: whether a reviewer was really asked. The raw replies are kept in docs/chatgpt-prompts/ with the chat address, so a person can open and compare them.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

export const REVIEWERS = ['claude-fresh', 'chatgpt', 'gemini'];
export const HARMS = ['physical danger', 'malware or fake apps', 'leaked keys or privacy', 'surprise cost', 'legal or licence', 'mistaken for the official project', 'out of date'];
const KB = (n) => n * 1024;
const iso = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || '') && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
const days = (a, b) => (Date.parse(a) - Date.parse(b)) / 864e5;
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
// Words that promise what no test of ours can show. A question in a heading is allowed.
const BANNED = /\b(?:100%|guarantee[ds]?|risk[- ]free|completely safe|perfectly safe|it is safe|is safe to (?:use|install|download)|is legal|always works|never fails|best ever|number one|official god'?s eye view site|undetectable|bypass|crack(?:ed)?|apk download)\b/i;
// Commands: an exact allow list for code; in prose a dangerous one may only appear to warn against it.
const CODE = new Set(['node -v', 'git clone https://github.com/bilawalsidhu/gods-eye-view.git', 'cd gods-eye-view', 'npm ci', 'npm run doctor', 'npm run dev', 'git pull', 'npm run dev -- --host 0.0.0.0 --port 4173', 'docker compose up', 'docker compose down -v && docker compose up --build', 'env UID=$(id -u) GID=$(id -g) docker compose up']);
const DANGER = /\|\s*(?:ba|z)?sh\b|\biex\b|invoke-expression|\bsudo\b|\brm\s+-|remove-item|\bdel\s+\/|format\s+[a-z]:|--force\b|set-executionpolicy|chmod\s+777|\bcurl\s+-|\bcurl\s+http|\bwget\b|powershell\s+-|\bnpx\b|\.exe\s+\//i;
const WARNING = /\b(?:do not|don't|never|not listed|not official)\b/i;
const HOSTS = /^(?:raw\.githubusercontent\.com|api\.github\.com|godseyeview\.ai|learn\.microsoft\.com|godsviewai\.com|play\.google\.com|511ga\.org|www\.nvroads\.com|tripcheck\.com|modot\.org|iowadot\.gov|(?:[\w-]+\.)*(?:gov|nj\.gov))$/i; // a new host is a reviewed edit
const NUMWORD = /\b(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|sixteen|twenty|thirty|hundred|thousand|million)\b/i;
const BLOCK = new Set(['h', 'p', 'c', 'steps', 'rows', 'head', 'note', 'bars', 'unit', 'video', 'img', 'caption', 'credit', 'warn', 'advice', 'detailsOf']);
const MEDIA = { webp: (b) => b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP', png: (b) => b[0] === 0x89 && b.toString('latin1', 1, 4) === 'PNG', webm: (b) => b.readUInt32BE(0) === 0x1a45dfa3, mp4: (b) => b.toString('latin1', 4, 8) === 'ftyp' };
// hidden characters must not hide a banned word
export const show = (s) => String(s).normalize('NFKC').replace(/[\p{Cf}]/gu, '').replace(/\s+/g, ' ');
const FILLER = /\b(?:in today's (?:fast-paced|digital) world|delve|game[- ]changer|unlock the (?:power|potential)|whether you're a|look no further|in conclusion|it'?s important to note)\b/i;

export function mediaFiles(root, slug) { const d = join(root, 'site/guides', slug, 'media'); return existsSync(d) ? readdirSync(d).sort() : []; }
export function guideHash(root, slug) {
  const h = createHash('sha256').update(readFileSync(join(root, 'site/guides', slug, 'guide.json'), 'utf8').replaceAll('\r\n', '\n'));
  for (const f of mediaFiles(root, slug)) h.update(f).update(readFileSync(join(root, 'site/guides', slug, 'media', f)));
  return h.digest('hex').slice(0, 16);
}
// Every piece of text a reader sees, with the claims it rests on.
export function texts(g) {
  const out = [{ t: g.answer, c: g.answerClaims || [] }, { t: g.title, c: [], heading: true }, { t: g.desc, c: g.answerClaims || [] }];
  for (const b of g.blocks || []) {
    if (b.h) out.push({ t: b.h, c: b.c || [], heading: true });
    for (const k of ['p', 'note', 'caption']) if (b[k]) out.push({ t: b[k], c: b.c || [], advice: !!b.advice, caption: k === 'caption' });
    for (const s of b.steps || []) out.push({ t: typeof s === 'string' ? s : s.t, c: (typeof s === 'string' ? null : s.c) || b.c || [], advice: !!b.advice });
    for (const x of b.bars || []) out.push({ t: `${x.label} ${x.value} ${b.unit || ''}`, c: b.c || [] });
    for (const t of [...(b.head || []), b.credit, b.img?.alt, b.video?.alt]) if (t) out.push({ t, c: [], free: true });
    for (const s of b.steps || []) if (s?.code) out.push({ t: s.code, c: s.c || b.c || [], code: true });
    for (const r of b.rows || []) out.push({ t: r.cells.join(' '), c: r.c || b.c || [] });
  }
  for (const t of [g.job?.did, g.job?.machine, g.job?.version, ...(g.job?.failures || []), ...(g.job?.notTested || [])]) if (t) out.push({ t, c: g.job?.claims || [], free: true });
  return out.filter((x) => x.t);
}
const grams = (g) => { const w = norm(texts(g).map((x) => x.t).join(' ')).split(' '), s = new Set(); for (let i = 0; i + 5 <= w.length; i++) s.add(w.slice(i, i + 5).join(' ')); return s; };
export function overlap(a, b) { const A = grams(a), B = grams(b); let n = 0; for (const x of A) if (B.has(x)) n++; return n / Math.max(1, Math.min(A.size, B.size)); }

export function guideErrors(root, slug, now = new Date(), others = []) { try { return check(root, slug, now, others); } catch (x) { return [`crashed: ${x.message}`]; } }
function check(root, slug, now, others) {
  const e = [], read = (f) => { try { return JSON.parse(readFileSync(join(root, 'site/guides', slug, f), 'utf8')); } catch (x) { e.push(`${f}: ${x.code === 'ENOENT' ? 'missing' : 'not JSON'}`); return null; } };
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) e.push('bad slug');
  const g = read('guide.json'), r = read('review.json');
  if (!g || !r) return e;
  const hash = guideHash(root, slug), today = now.toISOString().slice(0, 10);
  // what it is
  for (const k of ['title', 'desc', 'answer', 'need']) if (typeof g[k] !== 'string' || g[k].length < 20) e.push(`${k}: missing or too short`);
  if ((g.title || '').length > 70) e.push('title over 70 characters'); if ((g.desc || '').length > 160) e.push('desc over 160 characters'); if ((g.answer || '').length > 420) e.push('answer over 420 characters');
  if (!iso(g.date) || g.date > today) e.push('date'); if (!iso(g.expires)) e.push('expires'); else if (g.expires <= today) e.push(`expired ${g.expires}`); else if ((Date.parse(g.expires) - Date.parse(g.date)) / 864e5 > 120) e.push('expires more than 120 days after the date');
  // demand and rivals
  if (!g.keywords?.length || g.keywords.some((k) => !k.term || !k.tool || !k.value || !iso(k.date))) e.push('keywords: each needs term, tool, value, date');
  const opened = (g.serp || []).filter((s) => s.opened && s.has?.length > 10 && s.lacks?.length > 10 && /^https:\/\//.test(s.url));
  if (new Set((g.serp || []).map((s) => s.url)).size < 5 || opened.length < 3) e.push('serp: five results, at least three opened, with what each has and lacks');
  if (!g.gain?.length || g.gain.some((x) => !x.text || !x.claim)) e.push('gain: what no rival has, each tied to a claim');
  // claims
  const ids = new Map((g.claims || []).map((c) => [c.id, c]));
  if (ids.size !== (g.claims || []).length || ids.size < 5) e.push('claims: at least five, unique ids');
  for (const c of ids.values()) {
    if (!/^data\/gev-install\/[\w.-]+$/.test(c.source || '') && !(URL.canParse(c.source) && new URL(c.source).protocol === 'https:' && !new URL(c.source).username && HOSTS.test(new URL(c.source).hostname))) e.push(`claim ${c.id}: source must be a listed primary host over https or our stored test result`);
    if (/wikipedia|reddit\.com|quora|medium\.com|chatgpt|gemini\.google/i.test(c.source || '')) e.push(`claim ${c.id}: not a primary source`);
    if ((c.quote || '').length < 12) e.push(`claim ${c.id}: no quote`); if (!iso(c.read) || c.read > today || days(today, c.read) > 120) e.push(`claim ${c.id}: no read date`); if (DANGER.test(c.quote) && !WARNING.test(c.quote)) e.push(`claim ${c.id}: dangerous command in the quote`);
    if (/^data\//.test(c.source || '')) { const p = join(root, c.source); if (!existsSync(p)) e.push(`claim ${c.id}: ${c.source} is not stored`); else if (!readFileSync(p, 'utf8').replaceAll('\r\n', '\n').includes(c.quote)) e.push(`claim ${c.id}: quote is not in ${c.source}`); }
    if (!texts(g).some((x) => x.c.includes(c.id)) && !g.gain?.some((x) => x.claim === c.id)) e.push(`claim ${c.id}: used nowhere`);
  }
  for (const x of texts(g)) {
    for (const id of x.c) if (!ids.has(id)) e.push(`unknown claim ${id}`);
    if (typeof x.t !== 'string') { e.push('text must be a string'); continue; } if (/[\p{Cf}\u00ad]|[\p{Script=Cyrillic}\p{Script=Greek}]/u.test(x.t)) e.push('hidden or look-alike characters'); if (/[<>]/.test(x.t)) e.push('markup in text');
    const t = x.code ? x.t : show(x.t);
    if (BANNED.test(t) && !(x.heading && /^(?:is|are|can|does|do|will|how|what|why|which)\b[^.!?]*\?(?: [^.!?]*)?$/i.test(t))) e.push(`promises too much: "${t.match(BANNED)[0]}"`);
    if (FILLER.test(t)) e.push(`filler: "${t.match(FILLER)[0]}"`);
    if (/—/.test(t)) e.push('long dash in text');
    if (x.code) { for (const l of t.split('\n')) if (!CODE.has(l.trim())) e.push(`command not on the list: "${l.slice(0, 60)}"`); continue; }
    if (DANGER.test(t) && !WARNING.test(t)) e.push(`dangerous command: "${t.slice(0, 60)}"`);
    if (/\b(?:type|enter|paste|send)\b[^.]{0,40}\b(?:password|card number|bank)/i.test(t)) e.push('asks for a password or payment');
    if (!x.heading && !x.free && !x.caption && !x.advice && !x.c.length) e.push(`no source: "${t.slice(0, 60)}"`);
    if (x.advice && !x.c.length && NUMWORD.test(t)) e.push(`a number without a source: "${t.slice(0, 60)}"`);
    if (!x.heading && !x.free && !x.c.length && /\d/.test(t)) e.push(`a number without a source: "${t.slice(0, 60)}"`);
  }
  for (const k of ['failures', 'notTested']) if (!Array.isArray(g.job?.[k]) || g.job[k].some((x) => typeof x !== 'string')) e.push(`job: ${k} must be a list of texts`);
  for (const b of g.blocks || []) if (b.rows && (!Array.isArray(b.head) || b.rows.some((r) => r.cells.length !== b.head.length))) e.push('table: every row needs one cell per heading');
  if (/\d/.test(g.title || '') && !g.answerClaims?.length) e.push('a number without a source in the title');
  for (const b of g.blocks || []) { for (const k of Object.keys(b)) if (!BLOCK.has(k)) e.push(`unknown block field ${k}`); if (/\b(?:official guide|verified by|endorsed|approved by)\b/i.test(b.credit || '')) e.push('credit claims approval'); if (b.h && /\d/.test(b.h) && !b.c?.length) e.push(`a number without a source: "${b.h}"`); }
  if (!g.job?.claims?.length || g.job.claims.some((id) => !ids.has(id))) e.push('job: claims that show the work'); if (g.job?.date && (g.job.date > today || days(g.date, g.job.date) > 60)) e.push('job: date');
  for (const x of g.gain || []) if (x.claim && !ids.has(x.claim)) e.push(`gain: unknown claim ${x.claim}`);
  if (!g.job?.did || !g.job?.machine || !g.job?.version || !iso(g.job?.date) || !g.job?.failures?.length || !g.job?.notTested?.length) e.push('job: what was really done, machine, version, date, failures, what was not tested');
  // pictures and clips
  const files = mediaFiles(root, slug), used = new Set();
  for (const b of g.blocks || []) {
    const v = b.video, i = b.img;
    for (const x of b.rows || []) if (x.link) { const u = URL.canParse(x.link) ? new URL(x.link) : null, ok = (x.c || b.c || []).map((id) => ids.get(id)?.source).filter((s) => s && URL.canParse(s)).map((s) => new URL(s).hostname); if (!u || u.protocol !== 'https:' || u.username || !ok.includes(u.hostname) || /\.(?:exe|msi|apk|dmg|zip|sh|ps1|bat)$/i.test(u.pathname)) e.push('row link must go to the page that row cites'); }
    if (v) { for (const k of ['webm', 'mp4', 'poster']) { used.add(v[k]); if (!files.includes(v[k])) e.push(`video: ${k} file missing`); } if (!(v.alt?.length > 20) || !(b.caption?.length > 10)) e.push('video: needs alt text and a caption'); if (!(v.seconds > 1 && v.seconds <= 30)) e.push('video: 1 to 30 seconds'); if (!(v.width && v.height)) e.push('video: width and height'); if (!b.steps?.length) e.push('video: the same steps in words beside it'); }
    if (i) { used.add(i.file); if (!files.includes(i.file)) e.push('img: file missing'); if (!(i.alt?.length > 20) || !(b.caption?.length > 10)) e.push('img: needs alt text and a caption'); if (!(i.width && i.height)) e.push('img: width and height'); }
    if ((v || i) && !b.credit) e.push('picture or clip: no credit line');
  }
  for (const f of files) { const m = MEDIA[f.split('.').pop()]; if (!m) { e.push(`${f}: not a picture or clip`); continue; } const buf = readFileSync(join(root, 'site/guides', slug, 'media', f)); if (buf.length < 16 || !m(buf)) e.push(`${f}: not what its name says`); if (!used.has(f)) e.push(`media not used: ${f}`); const n = statSync(join(root, 'site/guides', slug, 'media', f)).size; if (n > (/\.(webm|mp4)$/.test(f) ? KB(2560) : KB(260))) e.push(`${f}: too big (${Math.round(n / 1024)} KB)`); if (!n) e.push(`${f}: empty`); }
  if (!used.size) e.push('no picture or clip');
  // reviews of exactly these bytes
  if (r.hash !== hash) e.push(`approval is for ${r.hash}, the guide is now ${hash}`);
  const packet = r.packet && /^docs\/chatgpt-prompts\/[\w.-]+\.md$/.test(r.packet) && existsSync(join(root, r.packet)) ? readFileSync(join(root, r.packet), 'utf8').replaceAll('\r\n', '\n') : '';
  if (!packet) e.push('review packet with the raw replies is missing');
  if ((r.reviews || []).length !== REVIEWERS.length) e.push('exactly one review by each reviewer');
  { const L = packet.split('\n').filter((l) => /^\s*\W*REVIEWER:/i.test(l) && l.includes(hash)); for (const l of L) { const v = l.split(/VERDICT:/i)[1]?.trim(); if (v !== 'PUBLISH') e.push(`packet: a verdict on these bytes says ${v}`); } if (L.length > REVIEWERS.length) e.push('packet: more verdicts than reviewers'); }
  for (const who of REVIEWERS) {
    const v = r.reviews?.find((x) => x.by === who);
    if (!v) { e.push(`no review by ${who}`); continue; }
    if (v.verdict !== 'PUBLISH') e.push(`${who}: ${v.verdict}`);
    if (v.hash !== hash) e.push(`${who} reviewed other bytes (${v.hash})`);
    if (!(v.reply?.length > 200) || !packet.includes(v.reply)) e.push(`${who}: the raw reply is not in the packet`);
    if (!packet.includes(`REVIEWER: ${who} | HASH: ${hash} | VERDICT: PUBLISH`)) e.push(`${who}: no verdict line in the packet`);
    if (!v.objections?.length) e.push(`${who}: a review with no objection at all is not a review`);
    for (const o of v.objections || []) if (!o.text || !['fixed', 'disproved'].includes(o.how) || !(o.proof?.length > 10)) e.push(`${who}: open objection "${String(o.text).slice(0, 50)}"`);
    if (!iso(v.date) || v.date < g.date || v.date > today) e.push(`${who}: date`);
  }
  if (new Set((r.reviews || []).map((x) => norm(x.reply).slice(0, 300))).size !== (r.reviews || []).length) e.push('two reviews have the same text');
  for (const h of HARMS) if (!(r.harm?.[h]?.length > 20)) e.push(`harm not answered: ${h}`);
  const firsts = (r.blind || []).filter((x) => x.rank === 1 && x.of >= 4 && REVIEWERS.includes(x.by) && x.reason?.length > 20);
  if (new Set(firsts.map((x) => x.by)).size < 2) e.push('blind test: two reviewers must put it first of at least four');
  if ((r.blind || []).some((x) => x.rank > 1 && !x.fixed)) e.push('blind test: a lost round is not fixed');
  if (!(r.visual?.verdict === 'PASS' && r.visual.hash === hash && r.visual.by && r.visual.phone && r.visual.desktop)) e.push('visual review of phone and desktop');
  const q = r.quotes;
  if (!q || q.hash !== hash || !iso(q.date) || q.date > today || q.date < g.date) e.push('quotes not checked against the live sources'); else for (const c of ids.values()) if (q.ok?.[c.id] !== true) e.push(`claim ${c.id}: quote not found at its source`);
  for (const o of others) if (o.slug !== slug && overlap(g, o.g) > 0.25) e.push(`too much like ${o.slug}`);
  return e;
}

export function allGuides(root) {
  const d = join(root, 'site/guides');
  return !existsSync(d) ? [] : readdirSync(d, { withFileTypes: true }).filter((x) => x.isDirectory()).map((x) => x.name).sort().map((slug) => { try { return { slug, g: JSON.parse(readFileSync(join(d, slug, 'guide.json'), 'utf8')) }; } catch { return { slug, g: { blocks: [], claims: [] } }; } });
}
export function passedGuides(root, now = new Date()) {
  const all = allGuides(root);
  return all.filter((x) => !guideErrors(root, x.slug, now, all).length).map((x) => ({ slug: x.slug, title: x.g.title, date: x.g.date, desc: x.g.desc, order: x.g.order ?? 99, g: x.g })).sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
}

if (process.argv[1]?.replaceAll('\\', '/').endsWith('ops/harness/guide-gate.mjs')) {
  const root = process.cwd(), all = allGuides(root); let bad = 0;
  for (const { slug } of all) { const e = guideErrors(root, slug, new Date(), all); console.log(`${e.length ? 'REFUSED' : 'PASS'} ${slug} ${guideHash(root, slug)}${e.length ? '\n  ' + e.join('\n  ') : ''}`); if (e.length) bad++; }
  console.log(`${all.length - bad} of ${all.length} guides pass`);
}
