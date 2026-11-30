// Fetch every source of a guide again and look for the quote, word for word. Writes the result into review.json (the gate reads it). Run: node ops/harness/guide-quotes.mjs [slug]
import { readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { allGuides, guideHash } from './guide-gate.mjs';

const root = process.cwd(), cache = new Map();
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', ndash: '-', mdash: '-' };
// tags, entities, escaped JSON, typographic quotes, markdown line breaks and spaces are evened out; the words are not
export const plain = (s) => String(s).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<(del|s|strike)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ').replace(/<\/(?:p|div|li|tr|td|th|h[1-6]|section)>/gi, ' \u00b6 ').replace(/<[^>]+>/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&(\w+);/g, (m, n) => ENT[n] ?? m).replace(/\\r|\\n|\\t/g, ' ').replace(/\\"/g, '"').replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, '"').replace(/[‐-―]/g, '-').replace(/[​‌‍﻿]/g, '').replace(/```\w*/g, ' ').replace(/\s*\n\s*>\s*/g, ' ').replace(/[\s ]+/g, ' ').trim();
const pdf = (b) => { const p = join(tmpdir(), `q-${process.pid}.pdf`); writeFileSync(p, b); try { return execFileSync('pdftotext', ['-layout', p, '-'], { encoding: 'utf8' }); } finally { rmSync(p, { force: true }); } };
async function text(u) {
  if (!cache.has(u)) {
    let t = '';
    for (let i = 0; i < 2 && !t; i++) try { const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; quote check)', accept: u.includes('api.github.com') ? 'application/vnd.github+json' : '*/*' }, signal: AbortSignal.timeout(30000) }); t = !r.ok ? '' : /pdf/.test(r.headers.get('content-type') || '') || u.endsWith('.pdf') ? pdf(Buffer.from(await r.arrayBuffer())) : await r.text(); if (!t) console.log(`  ${r.status} ${u}`); } catch (e) { console.log(`  ${e.message} ${u}`); }
    cache.set(u, t ? plain(t) + (/\/\/(?:api\.github|raw\.githubusercontent)\.com/.test(u) ? '\n' + t : '') : '');
  }
  return cache.get(u);
}
if (process.argv[1]?.replaceAll('\\', '/').endsWith('guide-quotes.mjs')) {
  for (const { slug, g } of allGuides(root)) {
    if (process.argv[2] && process.argv[2] !== slug) continue;
    const ok = {};
    for (const c of g.claims) { const t = /^https:/.test(c.source) ? await text(c.source) : readFileSync(join(root, c.source), 'utf8'); ok[c.id] = [t, plain(t)].some((x) => x.includes(plain(c.quote)) || x.includes(c.quote)); if (!ok[c.id]) console.log(`  NOT FOUND ${slug} ${c.id}: "${c.quote.slice(0, 80)}" ${c.source}`); }
    const f = join(root, 'site/guides', slug, 'review.json'), r = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {};
    r.quotes = { hash: guideHash(root, slug), date: new Date().toISOString().slice(0, 10), ok }; writeFileSync(f, JSON.stringify(r, null, 1) + '\n');
    console.log(`${slug}: ${Object.values(ok).filter(Boolean).length} of ${g.claims.length} quotes found`);
  }
}
