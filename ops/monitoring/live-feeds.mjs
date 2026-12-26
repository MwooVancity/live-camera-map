// 12-14: say when a live feed stops answering. Kept apart from healthcheck.mjs, because that one picks which map copy visitors
// get and a feed outage must not switch it. Usage: node live-feeds.mjs <baseUrl> [--repair]
// Exit 1 with one "FEED FAIL" line per empty feed. --repair (12-25, feed-watch.yml): empty flights, military or ships sets the
// step output restart=true (the workflow then restarts the engine container), unless decide() says no.
// RATE-OK: one request per address to our own server; a second try only when the first got no answer at all, never after a refusal.
// Not checked: satellites (CelesTrak blocks repeat fetchers, a restart refetches), launches and OpenAQ (provider quota),
// cyclones, fire perimeters and whale sightings (empty can be true), and every layer that needs a viewport, a city or a feed id.
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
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
// Only these may restart the engine; every other feed is only logged.
export const REPAIR = ['flights', 'vessels', 'military'];
const REFUSED = /rate.?limit|too many requests|forbidden|unauthori[sz]ed|cooling down|(bad|invalid|no)[ _-]?(api[ _-]?|map[ _-]?)?key|HTTP (401|403|429)/i;
const isRefusal = (s) => s === 401 || s === 403 || s === 429;
// flights: the engine names OpenSky's refusal in a header, also on a 200 with an old or empty snapshot (opensky.js).
const OPENSKY_REFUSED = /rate_limited|429|401|403|oauth_invalid|missing_oauth|auth_required|cooldown|stale|fallback/;
// ships: the feed's refusal arrives as 200 + status/error, in the provider's own words ("Bounding Box Not Allowed For This Key").
// So the list is of harmless errors; any other text holds the restart.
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
  // Refusals first: old or fallback rows can arrive while the provider refuses. full = rows are fine, only the restart is held.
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

export const DEPLOY_HOLD_MS = 6 * 3600_000, RESTART_HOLD_MS = 24 * 3600_000;
/** results = {name: judge()}; lastDeploy / lastRestart = ISO time of the newest one, '' for none, null when GitHub did not say. */
export function decide(results, lastDeploy, lastRestart, now = Date.now()) {
  const all = Object.entries(results);
  const names = (s) => all.filter(([, r]) => r.state === s).map(([n]) => n);
  const no = (why) => ({ restart: false, why });
  if (!names('empty').some((n) => REPAIR.includes(n))) return no('no flights, military or ships to repair');
  // one restart re-asks every provider, so one refusal anywhere holds it (CLAUDE.md 5: never retry a 429/403)
  if (names('refused').length) return no(`a provider refused (${names('refused')}): no retry`);
  if (names('unreachable').length) return no(`no answer twice (${names('unreachable')}): not a feed fault`);
  if (lastDeploy === null || lastRestart === null) return no('could not read the run history');
  if (lastDeploy && now - Date.parse(lastDeploy) < DEPLOY_HOLD_MS) return no(`server deployed ${lastDeploy}, under 6 h ago`);
  if (lastRestart && now - Date.parse(lastRestart) < RESTART_HOLD_MS) return no(`restarted ${lastRestart}, under 24 h ago`);
  return { restart: true, why: 'restarting the engine' };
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

const gh = (...args) => {
  try { return execFileSync('gh', args, { encoding: 'utf8', timeout: 30000 }).trim(); } catch (e) { console.log(e.message); return null; }
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const base = (process.argv[2] || 'https://live.godsatlas.com').replace(/\/$/, '');
  const answers = {}, results = {};
  const repair = process.argv.includes('--repair');
  // a deploy checks flights and ships only; the hourly watch checks all
  for (const [name, f] of Object.entries(FEEDS).filter(([n]) => repair || n === 'flights' || n === 'vessels')) {
    const url = `${base}/api/${f.path}`;
    const r = (results[name] = judge(name, await (answers[url] ??= ask(url))));
    console.log(r.state === 'ok' || r.state === 'warming' || r.full ? `FEED ${r.state.toUpperCase()} ${name}: ${r.why}` : `::error::FEED FAIL ${name}: ${r.state}, ${r.why} (${url})`);
  }
  const bad = Object.entries(results).filter(([, r]) => r.state !== 'ok' && r.state !== 'warming' && !r.full);
  if (repair && bad.length) {
    const d = decide(results,
      gh('run', 'list', '--workflow', 'server-deploy.yml', '--limit', '1', '--json', 'updatedAt', '-q', '.[0].updatedAt // ""'),
      gh('api', 'repos/{owner}/{repo}/actions/artifacts?name=feed-restart&per_page=100', '-q', '[.artifacts[].created_at] | max // ""'));
    if (d.restart) appendFileSync(process.env.GITHUB_OUTPUT, 'restart=true\n');
    console.log(`::warning::FEED WATCH not ok: ${bad.map(([n, r]) => `${n} (${r.state}, ${r.why})`).join('; ')}. Action: ${d.restart ? 'restart' : 'none'}, ${d.why}.`);
  }
  process.exit(bad.length ? 1 : 0);
}
