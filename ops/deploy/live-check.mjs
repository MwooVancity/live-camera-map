// Live check of the deployed site (attacker findings 12-16: a brand leak and a wrong noindex state reached godsatlas.com unseen).
// Fetches a few real pages ONE AT A TIME, no retries. Usage: node ops/deploy/live-check.mjs [base] (env LAUNCH: "live" or not)
import { fileURLToPath } from 'node:url';

export const PAGES = ['/sources/', '/about/', '/privacy/', '/iceland-ring-road/'];
export const FRONT_DOOR = 'https://live.godsatlas.com/'; // "/" forwards to the engine (site/public/_redirects)
export const MISSING = '/live-check-no-such-page-404/';
const BRAND = /god.?s\s*eye/i; // covers text, attributes and iframe title="..."
const NOINDEX = /<meta[^>]+name=["']robots["'][^>]*content=["'][^"']*noindex/i;

export function pageProblems(path, status, html, launch) {
  const p = [];
  if (status !== 200) p.push(`${path}: status ${status}`);
  if (BRAND.test(html)) p.push(`${path}: shows the banned brand words (${html.match(BRAND)[0]})`);
  const hidden = NOINDEX.test(html);
  if (launch === 'live' && hidden) p.push(`${path}: noindex meta while LAUNCH is live`);
  if (launch !== 'live' && status === 200 && !hidden) p.push(`${path}: no noindex meta while hidden`);
  // the page's own code writes data-live (yes, or no when the road agency is down, as on 12-26): an outage there is not our fault
  if (path === '/iceland-ring-road/' && !/<div id="board"[^>]* data-live="(yes|no)"/.test(html)) p.push(`${path}: the function that adds live readings did not run`);
  return p;
}
export const frontDoorProblems = (status, location) => (status === 301 && location === FRONT_DOOR ? [] : [`/: expected 301 to ${FRONT_DOOR}, got ${status} ${location}`]);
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
  try { const r = await fetch(base + '/', { redirect: 'manual', signal: AbortSignal.timeout(30000) }); p.push(...frontDoorProblems(r.status, r.headers.get('location'))); }
  catch (e) { p.push('/: ' + e.message); }
  const miss = await get(MISSING);
  if (BRAND.test(miss.text)) p.push(`${MISSING}: shows the banned brand words`);
  const robots = await get('/robots.txt'), sitemap = await get('/sitemap.xml');
  p.push(...siteProblems(robots.text, sitemap.text, miss.status, launch));
  for (const x of p) console.log('LIVE FAIL ' + x);
  console.log(`live-check ${base} (LAUNCH=${JSON.stringify(launch)}): ${p.length ? p.length + ' problem(s)' : 'OK'}`);
  process.exit(p.length ? 1 : 0);
}
