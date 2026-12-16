// Pure rules of the map service worker (tested in tests/deploy/map-sw.test.mjs).
export const hostAllowed = (host, hosts) => hosts.some((h) => (h.startsWith('*.') ? host.endsWith(h.slice(1)) : host === h));

// The name operators ask every client to send; each allows the header from a browser (read 2026-11-30). No other custom header is
// sent: it makes the browser ask first and most feeds refuse.
const NAME_HEADER = { 'api.entur.io': 'ET-Client-Name', 'gbfs.urbansharing.com': 'Client-Identifier', 'rata.digitraffic.fi': 'Digitraffic-User' };
export const named = (host) => (NAME_HEADER[host] ? { [NAME_HEADER[host]]: 'godsatlas-com' } : {});
// FOSSGIS asks for the page's address where possible; the other sources get none. Only the site name is sent, never the view.
export const referrer = (host) => (host === 'routing.openstreetmap.de' || host === 'valhalla1.openstreetmap.de' ? 'strict-origin' : 'no-referrer');
// Only listed hosts, https only, no cookies.
export function directFetch(real, hosts) {
  return async (url, opts = {}) => {
    const u = new URL(String(url));
    if (u.protocol !== 'https:' || !hostAllowed(u.hostname, hosts)) throw new Error(`not a listed source: ${u.hostname}`);
    return real(u.href, { signal: opts.signal, credentials: 'omit', redirect: 'error', referrerPolicy: referrer(u.hostname), headers: named(u.hostname) });
  };
}

export function feedsWithin(body, ids) {
  const ok = new Set(ids);
  return { ...body, feeds: (body.feeds || []).filter((f) => ok.has(f.id)) };
}

// Same filters and paging as GEV's page() (gev/server/providers/news/keyed.js), over the saved copy.
export function newsPage(saved, q, now = Date.now()) {
  const list = (k) => (q.get(k) ? new Set(q.get(k).split(',').filter(Boolean)) : null), cat = list('category'), rel = list('relevance'), hot = q.get('hotspot');
  const kept = (saved.reports || []).filter((r) => (!hot || hot === 'all' || r.hotspotIds.includes(hot)) && (!q.get('since') || r.publishedAt >= q.get('since')) && (!q.get('before') || r.publishedAt < q.get('before'))
    && (!q.has('today') || r.publishedAt >= new Date(now - 864e5).toISOString()) && (!q.has('geo') || r.geo) && (!cat || cat.has(r.category)) && (!rel || rel.has(r.relevance)));
  const shown = kept.slice(0, Number(q.get('limit')) || 50);
  while (shown.length < kept.length && kept[shown.length].publishedAt === shown.at(-1).publishedAt) shown.push(kept[shown.length]);
  return { reports: q.has('events') ? shown : shown.map(({ event, ...r }) => r), nextBefore: kept.length > shown.length ? shown.at(-1).publishedAt : null };
}
