// Loaded before the engine (NODE_OPTIONS --import in docker-compose.preview.yml). adsb.lol gave us a free key (12-22); the engine has
// no setting for one, so it is added here, to requests for api.adsb.lol only. The key is never logged.
export function withKey(fetchFn, key) {
  // a pasted line break or odd character would make Headers throw an error that quotes the key, and the engine logs errors
  if (!/^[\x21-\x7e]+$/.test(key)) return fetchFn;
  return (input, init) => {
    let url;
    try { url = new URL(input instanceof Request ? input.url : input); } catch { return fetchFn(input, init); }
    if (url.protocol !== 'https:' || url.hostname !== 'api.adsb.lol') return fetchFn(input, init);
    const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
    headers.set('x-api-key', key);
    // a followed redirect would carry the key to another host
    return fetchFn(input, { ...init, headers, redirect: 'error' });
  };
}

// The free key allows 300 an hour and 1,000 a day, and repeated 429s can revoke it (its key page, 12-22). The engine asks every 12 s, so:
// one answer per address is shared for 3 minutes; requests go one at a time; an hour stops at 250 and a day at 700 (a restart
// forgets both counts, hence the margin); after a 429 or 403 nothing is asked until it allows; after an error, nothing for a minute.
export function withBrake(fetchFn, { ttl = 180_000, perHour = 250, perDay = 700, waiting = 6, now = Date.now } = {}) {
  const kept = new Map(); // address -> { until, answer: Promise<{ body, status, headers }> }
  let day = '', spent = 0, hour = [], shut = 0, queued = 0, line = Promise.resolve();
  const reply = ({ body, status, headers }) => new Response([204, 205, 304].includes(status) ? null : body, { status, headers });
  const refused = (seconds) => new Response('adsb.lol budget', { status: 429, headers: { 'Retry-After': String(seconds) } });

  const ask = async (input, init) => {
    const t = now(), today = new Date(t).toISOString().slice(0, 10);
    if (today !== day) { day = today; spent = 0; }
    hour = hour.filter((x) => t - x < 3_600_000);
    if (t < shut || spent >= perDay || hour.length >= perHour) return { body: 'adsb.lol budget', status: 429, headers: [['retry-after', String(Math.max(60, Math.ceil((shut - t) / 1000)))]] };
    spent++; hour.push(t);
    try {
      // not tied to one visitor's cancel signal: the answer is shared
      const r = await fetchFn(input, { ...init, signal: AbortSignal.timeout(10_000) });
      if (r.status === 429 || r.status === 403) shut = now() + Math.max(Number(r.headers.get('retry-after')) || 3600, 60) * 1000;
      else if (r.status >= 500) shut = now() + 60_000;
      // the bytes are kept, not the Response: a clone nobody cancels hangs the engine's body.cancel() (20760d7d check)
      return { body: await r.arrayBuffer(), status: r.status, headers: [...r.headers].filter(([k]) => !/^(content-encoding|content-length|transfer-encoding)$/.test(k)) };
    } catch (e) { shut = Math.max(shut, now() + 60_000); throw e; }
  };

  return async (input, init) => {
    let url;
    try { url = new URL(input instanceof Request ? input.url : input); } catch { return fetchFn(input, init); }
    if (url.hostname !== 'api.adsb.lol') return fetchFn(input, init);
    const t = now();
    for (const [k, v] of kept) if (t >= v.until) kept.delete(k);
    const hit = kept.get(url.href);
    if (hit) return reply(await hit.answer);
    if (queued >= waiting || kept.size >= 100) return refused(60);
    queued++;
    const answer = line.then(() => ask(input, init)).finally(() => { queued--; });
    line = answer.catch(() => {});
    kept.set(url.href, { until: t + ttl, answer });
    answer.then((a) => { if (a.status !== 200) kept.delete(url.href); }, () => kept.delete(url.href));
    return reply(await answer);
  };
}

// The secret may hold just the key or the whole key page as pasted (owner 12-22: the page is confusing); the key starts sk-lol-.
export const keyFrom = (secret = '') => /sk-lol-[\w-]+/.exec(secret)?.[0] ?? secret.trim();
// The engine signs its requests to Nominatim, FOSSGIS, Overpass and others with its own name and project link, so a complaint about our
// traffic would go to its author. Any header that names it is rewritten to ours. fetch only: the node:https callers (FIRMS, radio) are not covered.
const ENGINE_NAME = /gods[- ]?eye|god's eye|bilawalsidhu/i;
const OURS = { 'user-agent': 'godsatlas/1.0 (+https://godsatlas.com/about/)', referer: 'https://godsatlas.com/' };
export function withIdentity(fetchFn) {
  return (input, init) => {
    const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
    const theirs = [...headers].filter(([, v]) => ENGINE_NAME.test(v));
    if (!theirs.length) return fetchFn(input, init);
    for (const [k] of theirs) headers.set(k, OURS[k] ?? 'godsatlas');
    return fetchFn(input, { ...init, headers });
  };
}
globalThis.fetch = withIdentity(withBrake(withKey(globalThis.fetch, keyFrom(process.env.ADSBLOL_API_KEY))));
