// Page gate over the BUILT site. Usage: node ops/harness/page-gate.mjs [distDir]
// Checks: no agency camera picture or video on a page, no orphan page, depth, block proof (data-block needs data-source + data-asof), search box.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const CAMERA_HOSTS = ['cwwp2.dot.ca.gov', 'wzmedia.dot.ca.gov', 'drivebc.ca', 'weathercam.digitraffic.fi', 'quebec511.info', 'opendata.toronto.ca', 'trafficcam.calgary.ca', 'tdcctv.data.one.gov.hk', 'www.vegagerdin.is', 'cctv.austinmobility.io']; // drivebc.ca covers www.drivebc.ca picture addresses; the last four are the Finland, Quebec, Toronto and Calgary link-out hosts

// B8: camera hosts = the fixed list above plus every host the registry names (officialUrl, imageUrl, streamUrl), so a new importer widens the rule by itself.
function registryHosts() {
  const f = fileURLToPath(new URL('../../data/camera-registry/cameras.json', import.meta.url));
  if (!existsSync(f)) return [];
  const j = JSON.parse(readFileSync(f, 'utf8'));
  const hosts = new Set();
  for (const c of Array.isArray(j) ? j : j.cameras || []) for (const k of ['officialUrl', 'imageUrl', 'streamUrl']) { try { if (c[k]) hosts.add(new URL(c[k]).hostname); } catch { /* not a URL */ } }
  return [...hosts];
}
const REG_HOSTS = registryHosts();
// Owner 2026-12-05: a camera picture may show in an <img> only when its host belongs ONLY to sources whose sources.json
// permissions.image_display is "allowed" (a host shared with a non-allowed source stays refused). Video, iframe and CSS stay refused.
// Licence gate (12-17, tightened): a camera picture (<img>) shows only when the source's data/source-permissions.json row
// (id = sourceId or sourceId-cameras) says imagePermission "allowed"; unverified, restricted or no row = text link to the official camera.
// This gate uses it. Globe/OSM stills are not camera pictures (governed separately).
// the site build bundles this file (import.meta.url moves), so also try ../data from site/; missing file = throw, never "nothing denied"
const PERMS = (() => { const p = [fileURLToPath(new URL('../../data/source-permissions.json', import.meta.url)), resolve(process.cwd(), '../data/source-permissions.json'), resolve(process.cwd(), 'data/source-permissions.json')].find(existsSync); if (!p) throw new Error('data/source-permissions.json not found'); return JSON.parse(readFileSync(p, 'utf8')).sources; })();
// 12-17: the credit the licence asks for under each picture (Iceland CC BY 4.0 needs licensor, dataset, date, licence), from the same row.
export const pictureCredit = (sourceId, perms = PERMS) => perms.find((r) => (r.id === sourceId || r.id === sourceId + '-cameras' || r.cameraSourceId === sourceId) && r.imagePermission?.status === 'allowed')?.imagePermission?.credit || null;
export const imageDenied = (sourceId, perms = PERMS) => { const rows = perms.filter((r) => r.id === sourceId || r.id === sourceId + '-cameras' || r.cameraSourceId === sourceId); /* 12-17: rows named differently from the camera source say which one they cover */ return !rows.length || rows.some((r) => r.imagePermission?.status !== 'allowed'); };
export function pictureHosts(cams, sources, perms = PERMS) {
  const ok = new Set((sources || []).filter((s) => s && s.permissions && s.permissions.image_display === 'allowed' && !imageDenied(s.id, perms)).map((s) => s.id));
  const yes = new Set(), no = new Set();
  for (const c of cams || []) { try { (ok.has(c.sourceId) ? yes : no).add(new URL(c.officialUrl).hostname); } catch { /* not a URL */ } }
  return [...yes].filter((h) => !no.has(h));
}
const readReg = (n) => { const p = fileURLToPath(new URL('../../data/camera-registry/' + n, import.meta.url)); return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : []; };
const PIC_HOSTS = new Set(pictureHosts(readReg('cameras.json'), readReg('sources.json')));
const isPictureHost = (url) => { if (/\s|,/.test(url.trim())) return false; /* a srcset list: refuse */ try { return PIC_HOSTS.has(new URL(url).hostname); } catch { return false; } };
const isCameraHost = (url) => { try { const h = new URL(url, 'https://own.invalid/').hostname; return REG_HOSTS.some((x) => h === x || h.endsWith('.' + x)); } catch { return false; } };

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out); else if (f.endsWith('.html')) out.push(p);
  }
  return out;
}
const toRoute = (dist, file) => {
  let r = file.slice(dist.length).replace(/\\/g, '/').replace(/index\.html$/, '');
  return r.startsWith('/') ? r : '/' + r;
};
const normalize = (href, from) => {
  if (!href || /^(https?:|mailto:|tel:|#|javascript:)/i.test(href)) return null;
  let h = href.split('#')[0].split('?')[0];
  if (!h) return null;
  if (!h.startsWith('/')) { const base = from.endsWith('/') ? from : from.replace(/[^/]*$/, ''); h = base + h; }
  const parts = [];
  for (const s of h.split('/')) { if (s === '..') parts.pop(); else if (s && s !== '.') parts.push(s); }
  return '/' + parts.join('/') + (parts.length ? '/' : '');
};
const textOf = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();

export const MAX_BLOCK_AGE_H = 24;
// Max clicks from /: layers hub (1), topic (2), layer (3).
export const MAX_DEPTH = 3;
export function gate(dist, now = new Date()) {
  const errors = [];
  const files = walk(dist);
  const pages = new Map(); // route -> {html, links:Set, noindex}
  for (const f of files) {
    const html = readFileSync(f, 'utf8');
    const route = toRoute(dist, f);
    const links = new Set(); // links inside <noscript> (the search fallback) are not site navigation, so they are not counted
    for (const m of html.replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ').matchAll(/<a\s[^>]*href=["']([^"']+)["']/gi)) { const n = normalize(m[1], route); if (n) links.add(n); }
    pages.set(route, { html, links, noindex: /<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html) });
  }
  if (!pages.has('/')) errors.push('no / page built');

  // 1) link-out only
  for (const [route, p] of pages) {
    // every tag of these kinds whole (a quoted > does not end it), then each of its address attributes, quoted or not
    for (const t of p.html.matchAll(/<(img|video|source|iframe|embed|object|picture)\b((?:"[^"]*"|'[^']*'|[^>"'])*)>/gi)) for (const a of t[2].matchAll(/(?:^|\s)(?:src|srcset|data|poster)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi)) {
      const m = t, url = a[1] ?? a[2] ?? a[3];
      if (m[1].toLowerCase() === 'img' && isPictureHost(url)) continue; // owner 2026-12-05: pictures of image_display-allowed sources, <img> only
      if (CAMERA_HOSTS.some((h) => url.includes(h)) || isCameraHost(url) || (m[1].toLowerCase() === 'img' && /cctv|\/camera\//i.test(url))) errors.push(`${route}: camera media on page (${m[1]} ${url.slice(0, 60)}) breaks link-out only`);
      if (m[1].toLowerCase() === 'video' && !(/^\/guides\/[a-z0-9-]+\/$/.test(route) && /^\/guide-media\/[a-z0-9-]+\/[\w.-]+$/.test(url))) errors.push(`${route}: <video> tag breaks link-out only`);
    }
  }

  // 1b) a CSS url() in a style attribute is a way to show a picture without an <img> (B8)
  for (const [route, p] of pages) for (const m of p.html.matchAll(/\sstyle=["']([^"']*url\([^"']*)["']/gi)) errors.push(`${route}: style attribute uses url( (${m[1].slice(0, 60)}) breaks link-out only`);

  for (const [route, p] of pages) for (const s of p.html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) for (const m of s[1].matchAll(/url\(\s*["']?([^"')]+)/gi)) if (CAMERA_HOSTS.some((h) => m[1].includes(h)) || isCameraHost(m[1])) errors.push(`${route}: <style> loads ${m[1].slice(0, 60)}, which breaks link-out only`);

  // 2) silo: reachability and depth from /
  const depth = new Map([['/', 0]]);
  const queue = ['/'];
  while (queue.length) {
    const r = queue.shift();
    for (const l of pages.get(r)?.links || []) if (pages.has(l) && !depth.has(l)) { depth.set(l, depth.get(r) + 1); queue.push(l); }
  }
  for (const route of pages.keys()) {
    if (route === '/404/' || route === '/404.html') continue;
    if (!depth.has(route)) errors.push(`${route}: orphan, not reachable from /`);
    else if (depth.get(route) > MAX_DEPTH) errors.push(`${route}: ${depth.get(route)} clicks from /, max ${MAX_DEPTH}`);
  }
  // 3) block proof
  for (const [route, p] of pages) {
    for (const m of p.html.matchAll(/<(\w+)\s([^>]*data-block=["'][^"']+["'][^>]*)>/gi)) {
      const a = m[2];
      if (!/data-source=["'][^"']+["']/.test(a)) errors.push(`${route}: block ${a.match(/data-block=["']([^"']+)/)[1]} has no data-source`);
      if (!/data-asof=["'][^"']+["']/.test(a)) errors.push(`${route}: block ${a.match(/data-block=["']([^"']+)/)[1]} has no data-asof`);
    }
    // stale block: a data-asof older than 24 h at build is a failure unless the block is registry-based (data-basis="registry")
    for (const m of p.html.matchAll(/<(\w+)\s([^>]*data-block=["'][^"']+["'][^>]*)>/gi)) {
      const a = m[2];
      if (/data-basis=["']registry["']/.test(a)) continue;
      const t = Date.parse((a.match(/data-asof=["']([^"']+)["']/) || [])[1]);
      if (!Number.isNaN(t) && (new Date(now).getTime() - t) / 3600000 > MAX_BLOCK_AGE_H) errors.push(`${route}: block ${a.match(/data-block=["']([^"']+)/)[1]} data is older than ${MAX_BLOCK_AGE_H} h at build`);
    }
  }

  // 6) search box on EVERY page (rule 'search-box'): a role=search region, a search input, and a <noscript> fallback linking /layers/
  for (const [route, p] of pages) {
    const ns = (p.html.match(/<noscript[\s\S]*?<\/noscript>/gi) || []).join(' ');
    if (!/role=["']search["']/.test(p.html) || !/<input\b[^>]*type=["']search["']/i.test(p.html)) errors.push(`${route}: no search box (role="search" with an input type="search")`);
    else if (!/href=["']\/layers\/["']/.test(ns)) errors.push(`${route}: search box has no <noscript> fallback linking /layers/`);
  }

  // (owner 2026-12-08: the per-page "Beats Argos by" line was deleted; only /argos-atlas-alternative/ compares with Argos)
  return errors;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const dist = resolve(process.argv[2] || 'site/dist');
  if (!existsSync(dist)) { console.error(`PAGE GATE: ${dist} not built`); process.exit(2); }
  const errors = gate(dist);
  if (errors.length) { console.error(`PAGE GATE FAIL (${errors.length})\n` + errors.join('\n')); process.exit(1); }
  console.log('PAGE GATE OK');
}
