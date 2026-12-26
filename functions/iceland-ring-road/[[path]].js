// Cloudflare Pages Function: puts the latest readings into the built Iceland page, so visitors and search engines get them in the HTML,
// and passes on the listed camera pictures (CC BY 4.0, data/source-permissions.json iceland-road-cameras). The agency's feeds allow no
// browser calls from other sites. Each answer is kept 5 minutes at Cloudflare, so many visitors cost the agency one request.
// ponytail: the free plan has a daily limit on function calls; pictures load only on a tap to stay under it.
import { STOPS, readings } from '../../site/src/lib/iceland.mjs';

const FEEDS = 'https://gagnaveita.vegagerdin.is/api/', PICTURES = 'https://www.vegagerdin.is/vgdata/vefmyndavelar/';
const ask = (url) => fetch(url, { signal: AbortSignal.timeout(3000), cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 300, '300-599': 60 } } });
const feed = async (name) => { try { const r = await ask(FEEDS + name), d = r.ok ? await r.json() : null; return Array.isArray(d) ? d : null; } catch { return null; } };
const text = (value) => ({ element: (e) => { e.setInnerContent(value); } });

export async function onRequest({ request, env, next }) {
  const url = new URL(request.url), picture = /^\/iceland-ring-road\/cam\/([a-z_]+\d)\.jpg$/.exec(url.pathname)?.[1];
  if (picture && STOPS.some((s) => s.cam === picture)) {
    const r = await ask(`${PICTURES}${picture}.jpg`).catch(() => null);
    if (!r?.ok || !/^image\/jpeg/.test(r.headers.get('content-type'))) return new Response('Picture not available', { status: 502 });
    return new Response(r.body, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex' } });
  }
  if (url.pathname !== '/iceland-ring-road/') return next();
  // a fresh request: the visitor's If-None-Match would answer 304 and keep yesterday's road state on their screen
  const [page, weather, roads] = await Promise.all([env.ASSETS.fetch(new Request(url)), feed('vedur2014_1'), feed('faerd2017_1')]);
  let live;
  try { live = readings(weather, roads, Date.now()); } catch { live = readings(null, null, Date.now()); } // a feed that changed shape: the honest fallback, not an error page
  const out = new HTMLRewriter().on('#board', { element: (e) => { e.setAttribute('data-live', live.live ? 'yes' : 'no'); } }); // 'no' hides the empty rows and tells live-check.mjs that this code ran
  if (live.summary) out.on('#summary', text(live.summary)).on('#checked', text(live.checked));
  const level = (value) => ({ element: (e) => { e.setAttribute('data-level', value); } });
  live.stops.forEach((s, i) => out.on(`#dot-${i}`, level(s.level)).on(`#stop-${i}`, level(s.level)).on(`#road-${i}`, text(s.road)).on(`#surface-${i}`, text(s.surface)).on(`#gust-${i}`, text(s.gust)).on(`#wx-${i}`, text(s.weather)));
  const res = new Response(page.body, page);
  res.headers.delete('ETag');
  return out.transform(res);
}
