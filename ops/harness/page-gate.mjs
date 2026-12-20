// Page gate over the BUILT site. Usage: node ops/harness/page-gate.mjs [distDir]
// Checks: no agency camera picture or video on a page, no orphan page, depth, block proof (data-block needs data-source + data-asof), search box.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Pages show no picture, video or frame from another site (camera pictures are the engine's job, on the globe).
const outside = (url) => /^\s*(?:https?:)?\/\//i.test(url) && !/^\s*(?:https?:)?\/\/(?:[a-z0-9-]+\.)*godsatlas\.com(?:[/:?#]|\s|$)/i.test(url);
// a srcset is a list: every address in it counts
const anyOutside = (v) => v.split(',').some(outside);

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
    for (const t of p.html.matchAll(/<(img|video|source|iframe|embed|object|picture|image|input)\b((?:"[^"]*"|'[^']*'|[^>"'])*)>/gi)) for (const a of t[2].matchAll(/(?:^|\s)(?:src|srcset|data|poster|(?:xlink:)?href)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi)) {
      const url = a[1] ?? a[2] ?? a[3];
      if (anyOutside(url)) errors.push(`${route}: outside media on page (${t[1]} ${url.slice(0, 60)}) breaks link-out only`);
      if (t[1].toLowerCase() === 'video') errors.push(`${route}: <video> tag breaks link-out only`);
    }
  }

  // 1b) a CSS url() in a style attribute is a way to show a picture without an <img> (B8)
  for (const [route, p] of pages) for (const m of p.html.matchAll(/\sstyle=["']([^"']*url\([^"']*)["']/gi)) errors.push(`${route}: style attribute uses url( (${m[1].slice(0, 60)}) breaks link-out only`);

  for (const [route, p] of pages) for (const s of p.html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) for (const m of s[1].matchAll(/url\(\s*["']?([^"')]+)/gi)) if (outside(m[1])) errors.push(`${route}: <style> loads ${m[1].slice(0, 60)}, which breaks link-out only`);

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
