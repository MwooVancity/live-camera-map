// Loaded before the engine (NODE_OPTIONS --import in docker-compose.preview.yml). adsb.lol gave us a free key (12-22); the engine has
// no setting for one, so it is added here, to requests for api.adsb.lol only. Nothing else about the request changes; the key is never logged.
export function withKey(fetchFn, key) {
  if (!key) return fetchFn;
  return (input, init) => {
    let url;
    try { url = new URL(input instanceof Request ? input.url : input); } catch { return fetchFn(input, init); }
    if (url.protocol !== 'https:' || url.hostname !== 'api.adsb.lol') return fetchFn(input, init);
    const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
    headers.set('x-api-key', key);
    return fetchFn(input, { ...init, headers });
  };
}
// The free key allows 300 an hour and 1,000 a day, and repeated 429s can revoke it (its key page, 12-22). The engine asks every 12 s,
// so: one answer per address is shared for 3 minutes, a 429 or 403 is not asked again until it allows, and a day stops at 900.
export function withBrake(fetchFn, { ttl = 180_000, perDay = 900, now = Date.now } = {}) {
  const kept = new Map(); // address -> { until, answer }
  let day = '', spent = 0, shut = 0;
  return async (input, init) => {
    let url;
    try { url = new URL(input instanceof Request ? input.url : input); } catch { return fetchFn(input, init); }
    if (url.hostname !== 'api.adsb.lol') return fetchFn(input, init);
    const t = now(), hit = kept.get(url.href);
    if (hit && t < hit.until) return (await hit.answer).clone();
    const today = new Date(t).toISOString().slice(0, 10);
    if (today !== day) { day = today; spent = 0; }
    if (t < shut || spent >= perDay) return new Response('adsb.lol budget', { status: 429, headers: { 'Retry-After': '3600' } });
    spent++;
    for (const [k, v] of kept) if (t >= v.until) kept.delete(k);
    // not tied to one visitor's cancel signal: the answer is shared
    const answer = Promise.resolve(fetchFn(input, { ...init, signal: AbortSignal.timeout(20_000) })).then((r) => {
      if (r.status === 429 || r.status === 403) shut = now() + Math.max(Number(r.headers.get('retry-after')) || 3600, 60) * 1000;
      if (!r.ok) kept.delete(url.href);
      return r;
    }, (e) => { kept.delete(url.href); throw e; });
    kept.set(url.href, { until: t + ttl, answer });
    return (await answer).clone();
  };
}
// the pasted secret may carry spaces or a line break
globalThis.fetch = withBrake(withKey(globalThis.fetch, (process.env.ADSBLOL_API_KEY || '').trim()));
