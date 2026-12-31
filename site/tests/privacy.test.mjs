// Pins every claim on /privacy/ to the code and the built site. Run `npm run build` first. If one of these fails, the facts changed: update the page (and its date), not the test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { DIST, SITE_URL } from './helpers.mjs';
import { MAP_BROWSER_HOSTS } from '../src/lib/privacy-facts.mjs';

const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const privacy = readFileSync(join(DIST, 'privacy', 'index.html'), 'utf8');
const OWN = new URL(SITE_URL).hostname;
// Format identifiers, not requests.
const NAMESPACES = ['schema.org', 'www.w3.org', 'www.sitemaps.org'];
// Hosts inside the built site, excluding <a> tags (links the visitor clicks are not requests) and the CSV downloads (they list official camera links as data).
export function externalHosts(dist) {
  const found = new Map();
  for (const f of walk(dist)) {
    if (!/\.(html|js|mjs|css|xml|txt|svg|webmanifest)$/i.test(f)) continue; // .json and .csv are data: search shards and downloads hold official camera links, which a visitor only follows by clicking
    if (/[\\/]fonts[\\/]LICENSE-(Inter|JetBrainsMono)\.txt$/.test(f)) continue; // licence text: plain words, no request
    let t = readFileSync(f, 'utf8');
    // links and the globe's card data (JSON: link targets a visitor clicks) are not requests
    if (f.endsWith('.html')) t = t.replace(/<a\s[^>]*>/gi, '').replace(/<script type="application\/json"[^>]*>[\s\S]*?<\/script>/gi, '');
    for (const m of t.matchAll(/https?:\/\/([a-z0-9.-]+)/gi)) {
      const h = m[1].toLowerCase().replace(/[.-]+$/, ''); // a sentence's full stop after an address is not part of the host
      if (h !== OWN && !NAMESPACES.includes(h)) found.set(h, f);
    }
  }
  return found;
}

test('no cookie is written by any built page or script', () => {
  for (const f of walk(DIST)) {
    if (!/\.(html|js|mjs)$/i.test(f)) continue;
    const t = readFileSync(f, 'utf8');
    assert.ok(!/document\s*\.\s*cookie\s*=/.test(t) && !/set-cookie/i.test(t), `${f}: writes a cookie`);
  }
});

test('no external script, stylesheet, font, image, frame or media request', () => {
  for (const f of walk(DIST).filter((x) => x.endsWith('.html'))) {
    const t = readFileSync(f, 'utf8');
    for (const m of t.matchAll(/<(script|link|img|source|video|audio|embed|object|iframe)\b[^>]*?\b(?:src|href|data)="(https?:)?\/\/([^"/]+)[^"]*"/gi)) {
      if (m[1].toLowerCase() === 'link' && /rel="(canonical|alternate)"/i.test(m[0])) continue;
      assert.fail(`${f}: ${m[1]} loads from ${m[3]}`);
    }
    assert.ok(!/@import\s+url\(\s*['"]?https?:/i.test(t) && !/url\(\s*['"]?https?:/i.test(t), `${f}: CSS loads an outside url`);
  }
});

test('every external host found anywhere in the built site is named on the privacy page (today: Cloudflare and Google Analytics, named there)', () => {
  const hosts = externalHosts(DIST);
  const missing = [...hosts].filter(([h]) => !privacy.includes(h));
  assert.deepEqual(missing.map(([h, f]) => `${h} in ${f}`), []);
});

test('no page frames the map: the pages are text (12-21)', () => {
  for (const f of walk(DIST).filter((x) => x.endsWith('.html'))) assert.ok(!/<iframe/i.test(readFileSync(f, 'utf8')), f);
  assert.ok(privacy.includes('Our pages are text and load no globe'));
});

test('the privacy page lists every map-engine host, and the engine files still name them (when gev/ is present)', () => {
  for (const h of MAP_BROWSER_HOSTS) assert.ok(privacy.includes(`<code>${h.host}</code>`), `page lacks ${h.host}`);
  const gev = resolve('../gev');
  if (!existsSync(join(gev, 'index.html'))) return; // gev/ is a separate clone, absent in some CI checkouts: the page-side checks above still run
  for (const h of MAP_BROWSER_HOSTS) assert.ok(readFileSync(join(gev, h.file), 'utf8').includes(h.host), `${h.file} no longer names ${h.host}: the page may be wrong`);
});

test('no file of ours makes a network request', () => {
  const users = walk(resolve('src')).filter((x) => /\.(astro|mjs|ts|js)$/.test(x) && /\bfetch\s*\(|XMLHttpRequest|sendBeacon/.test(readFileSync(x, 'utf8').replace(/\/\/.*$/gm, '')));
  assert.deepEqual(users, [], 'a file makes network requests: say so on /privacy/');
});

test('the page is built, linked from the footer of every page, in the sitemap, and does not name the competitor', () => {
  assert.ok(!/argos/i.test(privacy));
  for (const f of walk(DIST).filter((x) => x.endsWith('.html'))) assert.ok(/<a href="\/privacy\/"[^>]*>Privacy<\/a>/.test(readFileSync(f, 'utf8')), `${f}: no footer link`);
  assert.ok(readFileSync(join(DIST, 'sitemap.xml'), 'utf8').includes(`${SITE_URL}/privacy/`), 'in the sitemap');
  // Only the owner's real forwarding address may appear, here, on /about/ and in security.txt.
  for (const f of ['privacy/index.html', 'about/index.html', '.well-known/security.txt']) {
    const found = new Set(readFileSync(join(DIST, f), 'utf8').match(/[a-z0-9._-]+@[a-z0-9-]+\.[a-z]{2,}/gi));
    assert.deepEqual([...found], ['contact@godsatlas.com'], f);
  }
  for (const f of ['privacy/index.html', 'about/index.html']) {
    const html = readFileSync(join(DIST, f), 'utf8');
    assert.equal(html.split('<!--email_off--><a href="mailto:').length - 1, html.split('href="mailto:').length - 1, `${f}: an address Cloudflare would hide behind its script`);
  }
  const expires = readFileSync(join(DIST, '.well-known/security.txt'), 'utf8').match(/^Expires: (.+)$/m)[1];
  assert.ok(Date.parse(expires) - Date.now() > 30 * 864e5, 'security.txt expires within 30 days: renew it');
});

// revenue-slots: no ad network code until the owner confirms each source's terms for data beside ads
const AD_CODE = /adsbygoogle|googlesyndication|doubleclick\.net|data-ad-slot|ezoic|mediavine|raptive|adthrive|taboola|outbrain/i;
test('no ad network code in the built site; the check catches a planted tag', () => {
  for (const f of walk(DIST).filter((x) => /\.(html|js|mjs)$/i.test(x))) assert.ok(!AD_CODE.test(readFileSync(f, 'utf8')), f);
  assert.ok(AD_CODE.test('<ins class="adsbygoogle" data-ad-slot="1">'));
});

// Mike 12-30: Google Analytics is back beside Cloudflare, still with no popup. What the file does is run in tests/deploy/rebrand-dist.test.mjs.
test('every page carries our Google Analytics file once and no other Google code; no banner; the privacy page names it, its cookies and how to refuse', () => {
  const visits = readFileSync(resolve('../ops/deploy/google-visits.js'), 'utf8').replaceAll('\r\n', '\n');
  for (const f of walk(DIST).filter((x) => x.endsWith('.html') && readFileSync(x, 'utf8').includes('id="main"'))) {
    const page = readFileSync(f, 'utf8').replaceAll('\r\n', '\n');
    assert.equal(page.split(visits).length, 2, f);
    assert.ok(!/gtag|googletagmanager\.com\/|ga-consent|ga-ask|site_search'|globe_failed/.test(page.replace(visits, '')), f);
    assert.ok(!/no cookies/i.test(page), `${f}: says no cookies`);
  }
  for (const words of ['Google Analytics', '<code>_ga</code>', 'www.googletagmanager.com', 'google-analytics.com', 'Do Not Track', 'Global Privacy Control', 'tools.google.com/dlpage/gaoptout']) assert.ok(privacy.includes(words), words);
  // 12-31: said on top and in the detail, as google-visits.js does it (run in tests/deploy/rebrand-dist.test.mjs)
  for (const words of ['is in Europe, or we cannot tell, we do not load Google Analytics at all', 'loaded only if your browser\'s time zone is clearly outside Europe', 'we do not load it and it gets nothing from your visit', 'Its fonts come from Google', 'told to set no cookie']) assert.ok(privacy.replaceAll('&#39;', "'").includes(words), words);
});

// owner 12-21: non-commercial sources are on only while the site has no ads or revenue
test('no ad or payment code while a non-commercial approval exists (data/owner-approvals.json)', () => {
  const nc = JSON.parse(readFileSync(resolve('../data/owner-approvals.json'), 'utf8')).sources.filter((a) => /no ads/.test(a.scope || ''));
  if (!nc.length) return;
  const PAID = /js\.stripe\.com|paypal\.com\/sdk|buymeacoffee|ko-fi\.com|patreon\.com/i;
  for (const f of [...walk(DIST), ...walk(resolve('src'))].filter((x) => /\.(html|js|mjs|astro|ts)$/i.test(x))) { const s = readFileSync(f, 'utf8'); assert.ok(!AD_CODE.test(s) && !PAID.test(s), `${f}: ads or payment code; first remove: ${nc.map((a) => a.id).join(', ')}`); }
});
