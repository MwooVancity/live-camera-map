// 12-14: say when the map's live flights (OpenSky) or ships (Open Waters AIS) stop answering. Kept apart from healthcheck.mjs,
// because that one picks which map copy visitors get and a feed outage must not switch it. Usage: node live-feeds.mjs <baseUrl>
// Exit 1 with one "FEED FAIL" line per empty feed. One request per feed, no retries (RATE-OK: 2 requests to our own server).
import { fileURLToPath } from 'node:url';
export const FEEDS = { flights: (j) => Array.isArray(j?.states) ? j.states.length : 0, vessels: (j) => Array.isArray(j?.rows) ? j.rows.length : 0 };
export const MIN = { flights: 100, vessels: 100 };
export function judge(name, body) {
  let j; try { j = JSON.parse(body); } catch { return `not JSON`; }
  const n = FEEDS[name](j);
  return n >= MIN[name] ? true : `${n} rows (need ${MIN[name]})`;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const base = (process.argv[2] || 'https://live.godsatlas.com').replace(/\/$/, '');
  let bad = 0;
  for (const name of Object.keys(FEEDS)) {
    const body = await fetch(`${base}/api/${name}`, { signal: AbortSignal.timeout(45000) }).then((r) => r.text()).catch((e) => `ERR ${e.message}`);
    const v = judge(name, body);
    if (v === true) console.log(`FEED OK ${name}`); else { bad++; console.log(`::error::FEED FAIL ${name}: ${v} (${base}/api/${name})`); }
  }
  process.exit(bad ? 1 : 0);
}
