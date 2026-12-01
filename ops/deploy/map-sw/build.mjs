// Bundles entry.mjs with GEV's own modules (gev/ is only read) into one classic script for the static map (a service worker).
import { readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { MAP_LAYER_HOSTS } from '../../../site/src/lib/privacy-facts.mjs';
import { hostAllowed } from './rules.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
export const BROWSER_HOSTS = MAP_LAYER_HOSTS.filter((h) => h.browserServer).map((h) => h.host);

// Feeds whose every address is on a host a browser may read.
export async function browserFeeds(gevDir) {
  const load = (f) => import(pathToFileURL(join(resolve(gevDir), 'src', 'data', f)).href);
  const urls = (f) => [f.url, f.tripUpdatesUrl].filter(Boolean);
  const ids = (list) => list.filter((f) => urls(f).length && urls(f).every((u) => hostAllowed(new URL(u).hostname, BROWSER_HOSTS))).map((f) => f.id);
  return { transit: ids((await load('transitFeeds.js')).TRANSIT_ENABLED_FEEDS), rail: ids((await load('railFeeds.js')).RAIL_ENABLED_FEEDS) };
}

export async function buildMapWorker(gevDir) {
  const gev = resolve(gevDir), esbuild = createRequire(join(gev, 'package.json'))('esbuild'), feeds = await browserFeeds(gev);
  const r = await esbuild.build({
    entryPoints: [join(HERE, 'entry.mjs')], bundle: true, write: false, format: 'iife', platform: 'browser', target: 'es2022', minify: true, legalComments: 'none',
    define: { __HOSTS__: JSON.stringify(BROWSER_HOSTS), __FEEDS__: JSON.stringify(feeds), 'process.env': '{}' }, inject: [join(HERE, 'shims.mjs')],
    plugins: [{ name: 'gev', setup(b) {
      b.onResolve({ filter: /^gev[/]/ }, (a) => ({ path: join(gev, a.path.slice(4)) }));
      b.onResolve({ filter: /^node:/ }, (a) => ({ path: a.path, namespace: 'empty' }));
      b.onLoad({ filter: /.*/, namespace: 'empty' }, () => ({ contents: 'export default {}; export const isIPv6 = () => false; export const promises = {}; export const randomUUID = () => crypto.randomUUID();', loader: 'js' }));
      // gbfs.js calls the global fetch with no way to pass another: in this bundle that name is the listed-hosts-only fetch.
      b.onLoad({ filter: /[\\/]server[\\/]providers[\\/]gbfs[.]js$/ }, (a) => ({ contents: `const fetch = (u, o) => globalThis.__gevDirect(u, o);\n${readFileSync(a.path, 'utf8')}`, loader: 'js' }));
    } }],
  });
  return { code: r.outputFiles[0].text, feeds };
}
