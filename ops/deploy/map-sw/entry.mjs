// Service worker of the static map: GEV's own, unchanged request handlers answer these /api/ paths inside the visitor's browser and ask
// the sources directly, only sources that let any website read them (CORS). No server, no Cloudflare quota. gev/ is never edited.
// Beats Argos by: live rain radar, clouds, lightning, bikes and trains on a free globe with no account.
import { weatherProxy } from 'gev/server/providers/weather.js';
import { gbfsProxy } from 'gev/server/providers/gbfs.js';
import { installRouteMiddleware } from 'gev/server/providers/places/routes.js';
import { createTransitService } from 'gev/src/sources/transitService.js';
import { createRailService } from 'gev/src/sources/railService.js';
import { directFetch, feedsWithin, newsPage } from './rules.mjs';

const real = self.fetch.bind(self);
const direct = directFetch(real, __HOSTS__);
globalThis.__gevDirect = direct;
const handlers = new Map();
const mount = { use: (path, fn) => handlers.set(path, fn) };
weatherProxy({ fetchImpl: direct }).configurePreviewServer({ middlewares: mount });
gbfsProxy().configurePreviewServer({ middlewares: mount });
// Directions: GEV's own handler keeps FOSSGIS's one request a second. Terms: commercial sites only while directions are not a main part, never a high-traffic site (plan.md).
installRouteMiddleware(mount, { fetchImpl: direct });
const services = { transit: createTransitService({ fetchImpl: direct }), rail: createRailService({ fetchImpl: direct }) };
const json = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

// a connect-style handler answered as a Response
function run(fn, path, request) {
  return new Promise((resolve, reject) => {
    let status = 200, close = () => {};
    const headers = new Headers();
    const res = {
      destroyed: false, headersSent: false,
      once(event, f) { if (event === 'close') close = f; }, removeListener() {}, setHeader(k, v) { headers.set(k, v); },
      writeHead(s, h = {}) { status = s; this.headersSent = true; for (const [k, v] of Object.entries(h)) headers.set(k, v); return this; },
      end(body) { resolve(new Response(body ?? null, { status, headers })); },
    };
    request.signal?.addEventListener('abort', () => { res.destroyed = true; close(); reject(new DOMException('aborted', 'AbortError')); }, { once: true });
    Promise.resolve(fn({ method: request.method, url: path, headers: {}, socket: { remoteAddress: '127.0.0.1' }, once() {} }, res)).catch(reject);
  });
}

// News is a saved copy made by GEV's own handler at build time; the page's rows are picked out of it here.
async function news(path, q) {
  if (path === '/outline') return json({ polygons: [], borders: [], disputed: [], area: null });
  // Local news needs a paid key: say so, as GEV does, instead of showing world news as local.
  if (path === '/feed' && q.has('at')) return json({ error: 'no_key', key: 'worldnewsapi' }, 503);
  const r = await real(`/api/news${path}`, { cache: 'no-cache' });
  return r.ok && path === '/feed' ? json(newsPage(await r.json(), q)) : r;
}

// null = not ours: the browser asks the host as usual
export function route(url, request) {
  const p = url.pathname;
  if (p.startsWith('/api/radio/click/')) return async () => new Response(null, { status: 204 }); // GEV's server counts a listen; we count nothing
  for (const [path, fn] of handlers) if (p === path || p.startsWith(`${path}/`)) return () => run(fn, p.slice(path.length) + url.search, request);
  if (request.method !== 'GET') return null;
  for (const kind of ['transit', 'rail']) if (p.startsWith(`/api/${kind}/`)) return async () => {
    const r = await services[kind].handle({ url: url.href, method: 'GET', headers: {} });
    // Only operators a browser may read are offered, so a feed that can never load is not shown as out of order.
    return p === `/api/${kind}/feeds` ? json(feedsWithin(await r.json(), __FEEDS__[kind])) : r;
  };
  if (p.startsWith('/api/news/')) return () => news(p.slice('/api/news'.length), url.searchParams);
  return null;
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url), go = u.origin === self.location.origin && u.pathname.startsWith('/api/') ? route(u, e.request) : null;
  if (go) e.respondWith(go().catch(() => json({ error: 'unavailable' }, 503)));
});
