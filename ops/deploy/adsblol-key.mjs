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
// the pasted secret may carry spaces or a line break
globalThis.fetch = withKey(globalThis.fetch, (process.env.ADSBLOL_API_KEY || '').trim());
