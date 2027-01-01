// 12-14: say when a live feed stops answering. Kept apart from healthcheck.mjs, because that one picks which map copy visitors
// get and a feed outage must not switch it. Usage: node live-feeds.mjs <baseUrl>
// 12-31: also looks once at NASA's own list of streams: NASA restarts them under new ids, and a visitor then gets no video.
// Exit 1 with one "FEED FAIL" line per empty feed. It says "refused" apart from "empty": never restart the engine on a refusal (CLAUDE.md 5).
// RATE-OK: one request per address to our own server and one a run to YouTube's page; a second try only when the first got no answer at all, never after a refusal.
// Not checked: satellites (CelesTrak blocks repeat fetchers, a restart refetches), launches and OpenAQ (provider quota),
// cyclones, fire perimeters and whale sightings (empty can be true), and every layer that needs a viewport, a city or a feed id.
import { fileURLToPath } from 'node:url';

const len = (v) => (Array.isArray(v) ? v.length : 0);
// min: flights/vessels 100 (12-14); cameras 5000 (server-deploy.yml "Camera count"); the rest only "not empty".
const feed = (path, min, count) => ({ path, min, count });
const counted = (id, min) => ({ path: 'layer-counts', min, count: (j) => j?.counts?.find((r) => r.layerId === id)?.count ?? 0, warming: (j) => !!j?.warming?.includes(id) });
export const FEEDS = {
  flights: feed('flights', 100, (j) => len(j?.states)),
  vessels: feed('vessels', 100, (j) => len(j?.rows)),
  military: feed('military', 1, (j) => len(j?.ac)),
  cameras: counted('cctv', 5000),
  fires: counted('local-firms', 1),
  airspace: feed('drone-airspace', 1, (j) => len(j?.rows)),
  shipwrecks: feed('shipwrecks', 1, (j) => len(j?.records)),
  radio: feed('radio/stations', 1, (j) => len(j?.stations)),
};
const REFUSED = /rate.?limit|too many requests|forbidden|unauthori[sz]ed|cooling down|(bad|invalid|no)[ _-]?(api[ _-]?|map[ _-]?)?key|HTTP (401|403|429)/i;
const isRefusal = (s) => s === 401 || s === 403 || s === 429;
// flights: the engine names OpenSky's refusal in a header, also on a 200 with an old or empty snapshot (opensky.js).
const OPENSKY_REFUSED = /rate_limited|429|401|403|oauth_invalid|missing_oauth|auth_required|cooldown|stale|fallback/;
// ships: the feed's refusal arrives as 200 + status/error, in the provider's own words ("Bounding Box Not Allowed For This Key").
// So the list is of harmless errors; any other text counts as a refusal.
const SHIP_FAULT = /delivered no data|websocket error|upgrade failed \(HTTP 5\d\d\)|ECONN|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|socket hang up|handshake has timed out/i;
const shipRefused = (j) => j?.status === 'auth-failed' || (!!j?.error && !SHIP_FAULT.test(j.error));

/** res = {status, body, upstream} or {error} when there was no answer. -> {state: ok|warming|empty|error|refused|unreachable, why, full?} */
export function judge(name, res) {
  // 52x/530 is Cloudflare saying it could not reach our server
  if (res.error || res.status >= 520) return { state: 'unreachable', why: res.error || `HTTP ${res.status}` };
  const f = FEEDS[name];
  let j; try { j = JSON.parse(res.body); } catch { j = undefined; }
  const n = res.status === 200 && j !== undefined ? f.count(j) : 0;
  const full = n >= f.min;
  const why = res.status !== 200 ? `HTTP ${res.status}` : j === undefined ? 'not JSON' : `${n} rows (need ${f.min})`;
  // Refusals first: old or fallback rows can arrive while the provider refuses. full = rows are fine, so the check still passes.
  // stale: airspace, shipwrecks and radio serve the last good copy without saying why the refresh failed. Body words: not-ok only.
  if (isRefusal(res.status) || isRefusal(Number(res.upstream)) || OPENSKY_REFUSED.test(res.reason || '') || j?.stale === true
    // our proxy shows the last good planes while OpenSky refuses (12-26): full, but over 10 minutes old
    || (name === 'flights' && full && Date.now() / 1000 - j.time > 600)
    || (name === 'vessels' && shipRefused(j)) || (!full && REFUSED.test(res.body.slice(0, 2000)))) return { state: 'refused', why, full };
  if (full) return { state: 'ok', why: `${n}` };
  // the military proxy answers 502/5xx when adsb.lol times out or fails: asking again is not ours to force
  if (name === 'military' && res.status !== 200) return { state: 'error', why };
  if (j !== undefined && f.warming?.(j)) return { state: 'warming', why };
  return { state: 'empty', why };
}

// the ids our map plays; the same two stand in ops/deploy/rebrand-dist.mjs (a test holds them together)
export const NASA_STREAMS = ['1NnJYU17ulc', '-7rurBIgjgw'];
/** Which of our streams NASA's page no longer shows as LIVE, also when nothing at all is live. null = not the list of videos with their badges (no answer, a consent or robot page, a new layout): that says nothing about the streams. */
export function endedStreams(res) {
  const videos = (res.body ?? '').split('"richItemRenderer"').slice(1).filter((item) => item.includes('_BADGE_STYLE_'));
  return res.status === 200 && videos.length ? NASA_STREAMS.filter((id) => !videos.some((item) => item.includes('BADGE_STYLE_LIVE') && item.includes(`"videoId":"${id}"`))) : null;
}

async function ask(url) {
  let error;
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(45000) });
      return { status: r.status, upstream: r.headers.get('x-ads-b-upstream-status'), reason: r.headers.get('x-opensky-auth-reason'), body: await r.text() };
    } catch (e) { error = e.message; }
  }
  return { error };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const base = (process.argv[2] || 'https://live.godsatlas.com').replace(/\/$/, '');
  const answers = {}, results = {};
  for (const [name, f] of Object.entries(FEEDS)) {
    const url = `${base}/api/${f.path}`;
    const r = (results[name] = judge(name, await (answers[url] ??= ask(url))));
    console.log(r.state === 'ok' || r.state === 'warming' || r.full ? `FEED ${r.state.toUpperCase()} ${name}: ${r.why}` : `::error::FEED FAIL ${name}: ${r.state}, ${r.why} (${url})`);
  }
  const bad = Object.values(results).filter((r) => r.state !== 'ok' && r.state !== 'warming' && !r.full);
  const page = process.env.NASA_STREAMS_PAGE || 'https://www.youtube.com/@NASA/streams', ended = endedStreams(await ask(page));
  console.log(!ended ? `::warning::NASA STREAMS: could not tell, no list of videos on ${page}` : ended.length ? `::error::NASA STREAMS ended: ${ended.join(', ')}. Take the new ids from ${page} (here and in ops/deploy/rebrand-dist.mjs)` : 'NASA STREAMS live');
  process.exit(bad.length || ended?.length ? 1 : 0);
}
