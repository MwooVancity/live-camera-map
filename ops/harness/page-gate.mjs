// Page gate over the BUILT site. Usage: node ops/harness/page-gate.mjs [distDir]
// Checks: no picture or video from another host on a page (the Iceland page passes on CC BY 4.0 pictures through our own host: functions/iceland-ring-road), block proof (data-block needs data-source + data-asof).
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
export const MAX_BLOCK_AGE_H = 24;
export function gate(dist, now = new Date()) {
  const errors = [];
  const files = walk(dist);
  const pages = new Map(); // route -> {html}
  for (const f of files) pages.set(toRoute(dist, f), { html: readFileSync(f, 'utf8') });
  if (!pages.size) errors.push('no page built');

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

  return errors;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const dist = resolve(process.argv[2] || 'site/dist');
  if (!existsSync(dist)) { console.error(`PAGE GATE: ${dist} not built`); process.exit(2); }
  const errors = gate(dist);
  if (errors.length) { console.error(`PAGE GATE FAIL (${errors.length})\n` + errors.join('\n')); process.exit(1); }
  console.log('PAGE GATE OK');
}
