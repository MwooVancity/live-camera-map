// Renders chosen routes with a test env through Astro's own compiler (Vite SSR + Container API) instead of a full
// `astro build --outDir` per fixture: a build costs ~3 min, a fresh server plus a few pages ~2-5 s (CI time, 2026-12-11).
// Each call starts a fresh server, so env read at import (config.mjs NOINDEX_ALL, import.meta.env.PUBLIC_*) is read again.
// Not covered here: build-only steps (CSS inlining, the astro:build:done nofollow pass); tests that check those read site/dist.
import { createServer } from 'vite';
import { getViteConfig } from 'astro/config';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { readdirSync, statSync, mkdtempSync, mkdirSync, writeFileSync, linkSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { DIST, readPages } from './helpers.mjs';

const temps = [];
const temp = (prefix) => { const d = mkdtempSync(join(tmpdir(), prefix)); temps.push(d); return d; };
process.on('exit', () => { for (const d of temps) try { rmSync(d, { recursive: true, force: true }); } catch {} });

const PAGES = join(process.cwd(), 'src', 'pages');
const files = (d = PAGES, out = []) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) files(p, out); else out.push(p); } return out; };
// static segments first, so /cameras/canada/ is not taken by a [param] page
const PAGE_FILES = files().map((file) => {
  const rel = file.slice(PAGES.length).replace(/\\/g, '/').replace(/\.(astro|js)$/, '').replace(/\/index$/, '');
  const names = [];
  const re = rel.split('/').map((s) => s.replace(/\[\.\.\.(\w+)\]|\[(\w+)\]/g, (_, rest, one) => { names.push(rest || one); return rest ? '(.+)' : '([^/]+)'; })).join('/');
  return { file, names, re: new RegExp(`^${re}/?$`) };
}).sort((a, b) => a.names.length - b.names.length);

// The page file that builds a route by its path alone (for a sample of one route per template).
export const templateOf = (route) => (PAGE_FILES.find(({ re }) => re.test(route.replace(/\/$/, ''))) || {}).file;

// Map route -> html for each route, rendered with process.env + env. Throws when no page builds a route.
export async function renderPages(routes, env = {}) {
  const saved = Object.fromEntries(Object.keys(env).map((k) => [k, process.env[k]]));
  Object.assign(process.env, env);
  const cfg = await getViteConfig({ logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false } })({ command: 'serve', mode: 'test' });
  const server = await createServer({ ...cfg, configFile: false, cacheDir: temp('vite-') }); // own cache: test files run in parallel
  try {
    const container = await AstroContainer.create();
    const paths = new Map();
    const out = new Map();
    for (const route of routes) {
      const want = route.replace(/\/$/, '');
      let html;
      for (const { file, names, re } of PAGE_FILES) {
        const m = want.match(re);
        if (!m) continue;
        const params = Object.fromEntries(names.map((n, i) => [n, m[i + 1]]));
        const mod = await server.ssrLoadModule(file);
        let props = {};
        if (names.length) {
          if (!paths.has(file)) paths.set(file, await mod.getStaticPaths());
          const hit = paths.get(file).find((p) => names.every((n) => String(p.params[n]) === params[n]));
          if (!hit) continue;
          props = hit.props || {};
        }
        html = file.endsWith('.js')
          ? await (await container.renderToResponse(mod, { params, props, routeType: 'endpoint' })).text()
          : await container.renderToString(mod.default, { params, props, request: new Request(`https://render.test${route}`) });
        break;
      }
      if (html === undefined) throw new Error(`no page builds ${route}`);
      out.set(route, html);
    }
    return out;
  } finally {
    await server.close();
    for (const [k, v] of Object.entries(saved)) if (v === undefined) delete process.env[k]; else process.env[k] = v;
  }
}

// Built routes (from site/dist) that start with any prefix: the pages a fixture can change.
export const builtRoutes = (...prefixes) => [...readPages().keys()].filter((r) => prefixes.some((p) => r.startsWith(p)));

// The built HTML (hard links, no copy) with the rendered pages written as new files in their place, for whole-site checks such as the page gate.
export function siteWith(pages) {
  const dir = temp('site-');
  const html = (d, rel = '') => { for (const f of readdirSync(join(DIST, rel))) { const r = join(rel, f); if (statSync(join(DIST, r)).isDirectory()) html(d, r); else if (f.endsWith('.html')) { mkdirSync(join(d, rel), { recursive: true }); linkSync(join(DIST, r), join(d, r)); } } };
  html(dir);
  for (const [route, page] of pages) { const f = join(dir, route, 'index.html'); mkdirSync(dirname(f), { recursive: true }); rmSync(f, { force: true }); writeFileSync(f, page); } // rm first: writing through a link would change site/dist
  return dir;
}
