// Cloudflare Pages Function: puts the latest readings into the built Iceland page, so visitors and search engines get them in the HTML,
// and passes on the listed camera pictures (CC BY 4.0, data/source-permissions.json iceland-road-cameras). The agencies' feeds allow no
// browser calls from other sites. Each answer is kept 5 minutes at Cloudflare, so many visitors cost the agencies one request.
// ponytail: the free plan has a daily limit on function calls; pictures load only on a tap to stay under it.
import { AHEAD, AT, CAMS, TOWNS, age, answer, card, forecast, ring, rows, slim, warnings, watch } from '../../site/src/lib/iceland.mjs';
import { LINES, map } from '../../site/src/lib/iceland-map.mjs';

const ROADS = 'https://gagnaveita.vegagerdin.is/api/', WARNINGS = 'https://api.vedur.is/cap/capbroker/active/detailed/all', PICTURES = 'https://www.vegagerdin.is/vgdata/vefmyndavelar/';
const AHEAD_URL = `https://xmlweather.vedur.is/?op_w=xml&type=forec&lang=en&view=xml&params=F;D&time=3h&ids=${AHEAD.map((p) => p.id).join(';')}`;
const ask = (url, keep = 300) => fetch(url, { signal: AbortSignal.timeout(3000), cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': keep, '300-599': 60 } } });
const xml = async (url) => { try { const r = await ask(url, 1800); return r.ok ? await r.text() : null; } catch { return null; } }; // its issue time is on the page
const feed = async (url) => { try { const r = await ask(url), d = r.ok ? await r.json() : null; return Array.isArray(d) ? d : null; } catch { return null; } };
const fill = (value) => ({ element: (e) => { e.setInnerContent(value, { html: true }); } }); // every feed word in these strings is escaped in iceland.mjs

export async function onRequest({ request, env, next }) {
  const url = new URL(request.url), picture = /^\/iceland-ring-road\/cam\/([a-z_]+\d)\.jpg$/.exec(url.pathname)?.[1];
  if (picture && Object.values(CAMS).includes(picture)) {
    const r = await ask(`${PICTURES}${picture}.jpg`).catch(() => null);
    if (!r?.ok || !/^image\/jpeg/.test(r.headers.get('content-type'))) return new Response('Picture not available', { status: 502 });
    return new Response(r.body, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex' } });
  }
  if (url.pathname !== '/iceland-ring-road/') return next();
  // a fresh request: the visitor's If-None-Match would answer 304 and keep yesterday's road state on their screen
  const [page, weather, roads, notices, cap, later] = await Promise.all([env.ASSETS.fetch(new Request(url)), feed(`${ROADS}vedur2014_1`), feed(`${ROADS}faerd2017_1`), feed(`${ROADS}faerdpunktar2017_1`), feed(WARNINGS), xml(AHEAD_URL)]);
  const now = Date.now(), out = new HTMLRewriter();
  let live = false, parts = {};
  try {
    const sections = ring(weather, roads, notices, now), alerts = warnings(cap, LINES, now), data = { now, sections: sections.map(slim), alerts, ahead: forecast(later, now) };
    const said = answer(data.sections, alerts && alerts.filter((a) => a.on.length), { at: AT[0], name: TOWNS[0] }, now, data.ahead);
    parts = { '#asof': age(now, now).text, '#card': card(said), '#watch': watch(said), '#map': map(sections), '#legs': rows(sections), '#data': JSON.stringify(data).replace(/</g, '\\u003c') };
    live = sections.some((s) => s.level !== 'none' || s.wx.length) || !!alerts?.some((a) => a.on.length); // a red warning still shows when the road agency is down
  } catch { live = false; } // a feed that changed shape: the honest fallback, not an error page
  if (live) for (const [id, html] of Object.entries(parts)) out.on(id, fill(html));
  out.on('#board', { element: (e) => { e.setAttribute('data-live', live ? 'yes' : 'no'); } }); // 'no' keeps the built fallback and tells live-check.mjs that this code ran
  const res = new Response(page.body, page);
  res.headers.delete('ETag');
  res.headers.set('Cache-Control', 'no-store'); // Back must fetch again, not show the copy from an hour ago
  return out.transform(res);
}
