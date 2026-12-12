// Speed plan (a), 12-12: the deploy builds the site ONCE (indexable, every gate runs on it), then this makes the hidden
// copy that is uploaded while LAUNCH is not "live": the same pages with the same noindex,nofollow tag, robots.txt and empty
// sitemap that PUBLIC_NOINDEX=1 builds produce (site/src/layouts/Base.astro, pages/robots.txt.js, pages/sitemap.xml.js).
// ops/harness/deploy-noindex.mjs still checks the uploaded copy. Usage: node ops/deploy/noindex-copy.mjs <from> <to> <LAUNCH>
import { cpSync, readdirSync, readFileSync, writeFileSync, statSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const TAG = '<meta name="robots" content="noindex,nofollow" />';
export function hidePage(html) {
  const s = html.replace(/<meta[^>]+name=["']robots["'][^>]*>/gi, '');
  if (!/<head[^>]*>/i.test(s)) throw new Error('page has no <head>: cannot hide it');
  return s.replace(/<head[^>]*>/i, (h) => h + TAG);
}
export function noindexCopy(from, to, launch) {
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
  if (launch === 'live') return 0;
  let n = 0;
  const walk = (d) => { for (const e of readdirSync(d)) { const f = join(d, e); if (statSync(f).isDirectory()) walk(f); else if (e.endsWith('.html')) { writeFileSync(f, hidePage(readFileSync(f, 'utf8'))); n++; } } };
  walk(to);
  writeFileSync(join(to, 'robots.txt'), 'User-agent: *\nAllow: /\n');
  writeFileSync(join(to, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
  return n;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const n = noindexCopy(process.argv[2], process.argv[3], process.argv[4]);
  console.log(`noindex copy: ${n} pages hidden (LAUNCH=${JSON.stringify(process.argv[4])})`);
}
