// Live check of the deployed site (attacker findings 12-16: a brand leak and a wrong noindex state reached godsatlas.com unseen).
// Fetches a few real pages ONE AT A TIME, no retries. Usage: node ops/deploy/live-check.mjs [base] (env LAUNCH: "live" or not)
import { fileURLToPath } from 'node:url';

export const PAGES = ['/', '/map/', '/layers/', '/sources/'];
export const NEVER_INDEXED = ['/map/']; // only forwards to the globe (site/src/lib/pages.mjs); the test keeps the two lists equal
export const MISSING = '/live-check-no-such-page-404/';
const BRAND = /god.?s\s*eye/i; // covers text, attributes and iframe title="..."
const NOINDEX = /<meta[^>]+name=["']robots["'][^>]*content=["'][^"']*noindex/i;

export function pageProblems(path, status, html, launch) {
  const p = [];
  if (status !== 200) p.push(`${path}: status ${status}`);
  if (BRAND.test(html)) p.push(`${path}: shows the banned brand words (${html.match(BRAND)[0]})`);
  const hidden = NOINDEX.test(html);
  const keepOut = NEVER_INDEXED.includes(path);
  if (launch === 'live' && hidden && !keepOut) p.push(`${path}: noindex meta while LAUNCH is live`);
  if (launch === 'live' && status === 200 && !hidden && keepOut) p.push(`${path}: open to search, it must stay out`);
  if (launch !== 'live' && status === 200 && !hidden) p.push(`${path}: no noindex meta while hidden`);
  return p;
}
export function siteProblems(robots, sitemap, missingStatus, launch) {
  const p = [];
  if (missingStatus !== 404) p.push(`${MISSING}: expected 404, got ${missingStatus}`);
  const urls = /<loc>/i.test(sitemap);
  if (launch === 'live') {
    if (/^\s*Disallow:\s*\/\s*$/im.test(robots)) p.push('robots.txt blocks everything while live');
    if (!urls) p.push('sitemap.xml lists no pages while live');
  } else {
    if (/^\s*Sitemap:/im.test(robots)) p.push('robots.txt offers a Sitemap while hidden');
    if (urls) p.push('sitemap.xml lists pages while hidden');
  }
  return p;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const base = (process.argv[2] || 'https://godsatlas.com').replace(/\/$/, '');
  const launch = process.env.LAUNCH;
  const get = async (path) => {
    try { const r = await fetch(base + path, { redirect: 'follow', signal: AbortSignal.timeout(30000) }); return { status: r.status, text: await r.text() }; }
    catch (e) { return { status: 0, text: String(e.message) }; }
  };
  const p = [];
  for (const path of PAGES) { const r = await get(path); p.push(...pageProblems(path, r.status, r.text, launch)); }
  const miss = await get(MISSING);
  if (BRAND.test(miss.text)) p.push(`${MISSING}: shows the banned brand words`);
  const robots = await get('/robots.txt'), sitemap = await get('/sitemap.xml');
  p.push(...siteProblems(robots.text, sitemap.text, miss.status, launch));
  for (const x of p) console.log('LIVE FAIL ' + x);
  console.log(`live-check ${base} (LAUNCH=${JSON.stringify(launch)}): ${p.length ? p.length + ' problem(s)' : 'OK'}`);
  process.exit(p.length ? 1 : 0);
}
