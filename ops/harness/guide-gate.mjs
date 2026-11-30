// The guide gate (owner 2026-11-29: all old guides deleted; "the gates for deployment is a serious issue"). Fail closed: a guide with one error is not built, linked or in the sitemap.
// A guide is site/guides/<slug>/guide.json + review.json; its pictures and clips are site/public/guide-media/<slug>/. Approval is for the exact bytes (hash); any edit cancels it.
// Cannot see: whether a reviewer was really asked. The raw replies are kept in docs/chatgpt-prompts/ with the chat address, so a person can open and compare them.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

export const REVIEWERS = ['claude-fresh', 'chatgpt', 'gemini'];
export const HARMS = ['physical danger', 'malware or fake apps', 'leaked keys or privacy', 'surprise cost', 'legal or licence', 'mistaken for the official project', 'out of date'];
const KB = (n) => n * 1024;
const iso = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || '') && !Number.isNaN(Date.parse(d));
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
// Words that promise what no test of ours can show. A question in a heading is allowed.
const BANNED = /\b(?:100%|guarantee[ds]?|risk[- ]free|completely safe|perfectly safe|it is safe|is safe to (?:use|install|download)|is legal|always works|never fails|best ever|number one|official god'?s eye view site|undetectable|bypass|crack(?:ed)?|apk download)\b/i;
const FILLER = /\b(?:in today's (?:fast-paced|digital) world|delve|game[- ]changer|unlock the (?:power|potential)|whether you're a|look no further|in conclusion|it'?s important to note)\b/i;

export function mediaFiles(root, slug) { const d = join(root, 'site/public/guide-media', slug); return existsSync(d) ? readdirSync(d).sort() : []; }
export function guideHash(root, slug) {
  const h = createHash('sha256').update(readFileSync(join(root, 'site/guides', slug, 'guide.json'), 'utf8').replaceAll('\r\n', '\n'));
  for (const f of mediaFiles(root, slug)) h.update(f).update(readFileSync(join(root, 'site/public/guide-media', slug, f)));
  return h.digest('hex').slice(0, 16);
}
// Every piece of text a reader sees, with the claims it rests on.
export function texts(g) {
  const out = [{ t: g.answer, c: g.answerClaims || [] }];
  for (const b of g.blocks || []) {
    if (b.h) out.push({ t: b.h, c: b.c || [], heading: true });
    for (const k of ['p', 'note', 'caption']) if (b[k]) out.push({ t: b[k], c: b.c || [] });
    for (const s of b.steps || []) out.push({ t: typeof s === 'string' ? s : s.t, c: (typeof s === 'string' ? null : s.c) || b.c || [] });
    for (const r of b.rows || []) out.push({ t: r.cells.join(' '), c: r.c || b.c || [] });
  }
  return out;
}
const grams = (g) => { const w = norm(texts(g).map((x) => x.t).join(' ')).split(' '), s = new Set(); for (let i = 0; i + 5 <= w.length; i++) s.add(w.slice(i, i + 5).join(' ')); return s; };
export function overlap(a, b) { const A = grams(a), B = grams(b); let n = 0; for (const x of A) if (B.has(x)) n++; return n / Math.max(1, Math.min(A.size, B.size)); }

export function guideErrors(root, slug, now = new Date(), others = []) {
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
  if ((g.serp || []).length < 5 || opened.length < 3) e.push('serp: five results, at least three opened, with what each has and lacks');
  if (!g.gain?.length || g.gain.some((x) => !x.text || !x.claim)) e.push('gain: what no rival has, each tied to a claim');
  // claims
  const ids = new Map((g.claims || []).map((c) => [c.id, c]));
  if (ids.size !== (g.claims || []).length || ids.size < 5) e.push('claims: at least five, unique ids');
  for (const c of ids.values()) {
    if (!/^https:\/\/|^data\/gev-install\//.test(c.source || '')) e.push(`claim ${c.id}: source must be an https page or our stored test result`);
    if (/wikipedia|reddit\.com|quora|medium\.com|chatgpt|gemini\.google/i.test(c.source || '')) e.push(`claim ${c.id}: not a primary source`);
    if ((c.quote || '').length < 12) e.push(`claim ${c.id}: no quote`); if (!iso(c.read)) e.push(`claim ${c.id}: no read date`);
    if (/^data\//.test(c.source || '')) { const p = join(root, c.source); if (!existsSync(p)) e.push(`claim ${c.id}: ${c.source} is not stored`); else if (!readFileSync(p, 'utf8').includes(c.quote)) e.push(`claim ${c.id}: quote is not in ${c.source}`); }
    if (!texts(g).some((x) => x.c.includes(c.id)) && !g.gain?.some((x) => x.claim === c.id)) e.push(`claim ${c.id}: used nowhere`);
  }
  for (const x of texts(g)) {
    for (const id of x.c) if (!ids.has(id)) e.push(`unknown claim ${id}`);
    const t = String(x.t || '');
    if (BANNED.test(t) && !(x.heading && /\?$/.test(t))) e.push(`promises too much: "${t.match(BANNED)[0]}"`);
    if (FILLER.test(t)) e.push(`filler: "${t.match(FILLER)[0]}"`);
    if (/—/.test(t)) e.push('long dash in text');
    if (!x.heading && !x.c.length && /\d/.test(t)) e.push(`a number without a source: "${t.slice(0, 60)}"`);
  }
  for (const x of g.gain || []) if (x.claim && !ids.has(x.claim)) e.push(`gain: unknown claim ${x.claim}`);
  if (!g.job?.did || !g.job?.machine || !g.job?.version || !iso(g.job?.date) || !g.job?.failures?.length || !g.job?.notTested?.length) e.push('job: what was really done, machine, version, date, failures, what was not tested');
  // pictures and clips
  const files = mediaFiles(root, slug), used = new Set();
  for (const b of g.blocks || []) {
    const v = b.video, i = b.img;
    if (v) { for (const k of ['webm', 'mp4', 'poster']) { used.add(v[k]); if (!files.includes(v[k])) e.push(`video: ${k} file missing`); } if (!(v.alt?.length > 20) || !(b.caption?.length > 10)) e.push('video: needs alt text and a caption'); if (!(v.seconds > 1 && v.seconds <= 30)) e.push('video: 1 to 30 seconds'); if (!(v.width && v.height)) e.push('video: width and height'); if (!b.steps?.length) e.push('video: the same steps in words beside it'); }
    if (i) { used.add(i.file); if (!files.includes(i.file)) e.push('img: file missing'); if (!(i.alt?.length > 20) || !(b.caption?.length > 10)) e.push('img: needs alt text and a caption'); if (!(i.width && i.height)) e.push('img: width and height'); }
    if ((v || i) && !b.credit) e.push('picture or clip: no credit line');
  }
  for (const f of files) { if (!used.has(f)) e.push(`media not used: ${f}`); const n = statSync(join(root, 'site/public/guide-media', slug, f)).size; if (n > (/\.(webm|mp4)$/.test(f) ? KB(2560) : KB(260))) e.push(`${f}: too big (${Math.round(n / 1024)} KB)`); if (!n) e.push(`${f}: empty`); }
  if (!used.size) e.push('no picture or clip');
  // reviews of exactly these bytes
  if (r.hash !== hash) e.push(`approval is for ${r.hash}, the guide is now ${hash}`);
  const packet = r.packet && /^docs\/chatgpt-prompts\/[\w.-]+\.md$/.test(r.packet) && existsSync(join(root, r.packet)) ? readFileSync(join(root, r.packet), 'utf8') : '';
  if (!packet) e.push('review packet with the raw replies is missing');
  for (const who of REVIEWERS) {
    const v = r.reviews?.find((x) => x.by === who);
    if (!v) { e.push(`no review by ${who}`); continue; }
    if (v.verdict !== 'PUBLISH') e.push(`${who}: ${v.verdict}`);
    if (v.hash !== hash) e.push(`${who} reviewed other bytes (${v.hash})`);
    if (!(v.reply?.length > 200) || !packet.includes(v.reply.slice(0, 120))) e.push(`${who}: the raw reply is not in the packet`);
    if (!packet.includes(`REVIEWER: ${who} | HASH: ${hash} | VERDICT: PUBLISH`)) e.push(`${who}: no verdict line in the packet`);
    if (!v.objections?.length) e.push(`${who}: a review with no objection at all is not a review`);
    for (const o of v.objections || []) if (!o.text || !['fixed', 'disproved'].includes(o.how) || !(o.proof?.length > 10)) e.push(`${who}: open objection "${String(o.text).slice(0, 50)}"`);
    if (!iso(v.date) || v.date < g.date) e.push(`${who}: date`);
  }
  if (new Set((r.reviews || []).map((x) => norm(x.reply).slice(0, 300))).size !== (r.reviews || []).length) e.push('two reviews have the same text');
  for (const h of HARMS) if (!(r.harm?.[h]?.length > 20)) e.push(`harm not answered: ${h}`);
  const firsts = (r.blind || []).filter((x) => x.rank === 1 && x.of >= 4 && REVIEWERS.includes(x.by) && x.reason?.length > 20);
  if (new Set(firsts.map((x) => x.by)).size < 2) e.push('blind test: two reviewers must put it first of at least four');
  if ((r.blind || []).some((x) => x.rank > 1 && !x.fixed)) e.push('blind test: a lost round is not fixed');
  if (!(r.visual?.verdict === 'PASS' && r.visual.hash === hash && r.visual.by && r.visual.phone && r.visual.desktop)) e.push('visual review of phone and desktop');
  const q = r.quotes;
  if (!q || q.hash !== hash || !iso(q.date)) e.push('quotes not checked against the live sources'); else for (const c of ids.values()) if (q.ok?.[c.id] !== true) e.push(`claim ${c.id}: quote not found at its source`);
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
