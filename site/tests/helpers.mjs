// Shared helpers for tests over the built site (dist/).
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const DIST = resolve(process.cwd(), 'dist');
export const SITE_URL = (process.env.PUBLIC_SITE_URL || 'https://godsatlas.com').replace(/\/$/, '');
export const CAMERA_HOSTS = ['cwwp2.dot.ca.gov', 'wzmedia.dot.ca.gov', 'drivebc.ca', 'weathercam.digitraffic.fi', 'quebec511.info'];
// Owner 2026-12-05: a CamPic figure whose picture host belongs only to image_display-allowed sources is allowed; strip those
// (and only those) before a no-picture check, so a picture of any other source still fails the test.
import { pictureHosts } from '../../ops/harness/page-gate.mjs';
const reg = (n) => JSON.parse(readFileSync(resolve(process.cwd(), '../data/camera-registry', n), 'utf8'));
export const PIC_HOSTS = new Set(pictureHosts(reg('cameras.json'), reg('sources.json')));
const allowedPic = (all, src) => { try { return PIC_HOSTS.has(new URL(src.replace(/&amp;/g, '&')).hostname) ? '' : all; } catch { return all; } };
// approved agency pictures: CamPic figures and LiveWall tiles; a picture from any other host stays in the page and fails the caller's check
export const stripPics = (html) => html
  .replace(/<figure class="campic"[^>]*><img [^>]*?src="([^"]+)"[^>]*>[\s\S]*?<\/figure>/g, allowedPic)
  .replace(/<a class="lw-tile"[^>]*><img [^>]*?src="([^"]+)"[^>]*>[\s\S]*?<\/a>/g, allowedPic)
  .replace(/<a class="hl-cam"[^>]*><img [^>]*?src="([^"]+)"[^>]*>[\s\S]*?<\/a>/g, allowedPic); // home layer sections: nearest live camera (owner 12-07)

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out); else if (f.endsWith('.html')) out.push(p);
  }
  return out;
}

// Map of route -> html for every built page.
export function readPages(dist = DIST) {
  const pages = new Map();
  for (const f of walk(dist)) {
    const route = f.slice(dist.length).replace(/\\/g, '/').replace(/index\.html$/, '');
    const r = route.startsWith('/') ? route : '/' + route;
    pages.set(r === '/404.html' ? '/404/' : r, readFileSync(f, 'utf8'));
  }
  return pages;
}

export const isNoindex = (html) => /<meta[^>]+name="robots"[^>]+noindex/i.test(html);
export const titleOf = (html) => (html.match(/<title>([^<]*)<\/title>/) || [])[1];
export const sitemapRoutes = (dist = DIST) => {
  const f = join(dist, 'sitemap.xml');
  if (!existsSync(f)) return [];
  return [...readFileSync(f, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE_URL, ''));
};

// Returns violations: a noindex page listed in the sitemap, or an indexable page missing from it.
export function sitemapViolations(dist = DIST) {
  const pages = readPages(dist);
  const listed = new Set(sitemapRoutes(dist));
  const v = [];
  for (const [route, html] of pages) {
    if (route === '/404/') { if (listed.has(route)) v.push(`${route} is in the sitemap`); continue; }
    if (isNoindex(html) && listed.has(route)) v.push(`noindex page ${route} is in the sitemap`);
    if (!isNoindex(html) && !listed.has(route)) v.push(`indexable page ${route} is missing from the sitemap`);
  }
  for (const r of listed) if (!pages.has(r)) v.push(`sitemap lists ${r} which was not built`);
  return v;
}

// Scratch output dir for a test build. It must sit INSIDE site/: when --outDir is outside the cwd, astro writes its
// prerender temp files to the shared site/.astro, so two builds at once collide. Inside the cwd every build is independent
// (this is what lets the build-spawning test files run in parallel). Removed when the test process exits.
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs';
const created = [];
process.on('exit', () => { for (const d of created) try { rmSync(d, { recursive: true, force: true }); } catch {} });
export function buildOutDir(prefix) {
  const base = join(process.cwd(), '.test-builds');
  mkdirSync(base, { recursive: true });
  const d = mkdtempSync(join(base, prefix));
  created.push(d);
  return d;
}
