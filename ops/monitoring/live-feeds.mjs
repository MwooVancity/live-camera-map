// 12-14: say when a live feed stops answering. Kept apart from healthcheck.mjs, because that one picks which map copy visitors
// get and a feed outage must not switch it. Usage: node live-feeds.mjs <baseUrl> [--repair]
// Exit 1 with one "FEED FAIL" line per empty feed. --repair (12-25, feed-watch.yml): an empty feed starts server-deploy.yml,
// which restarts the server, unless decide() says no.
// RATE-OK: one request per address to our own server; a second try only when the first got no answer at all, never after a refusal.
// Not checked: satellites (CelesTrak blocks repeat fetchers, a restart refetches), launches and OpenAQ (provider quota),
// cyclones and whale sightings (empty can be true), and every layer that needs a viewport, a city or a feed id.
import { execFileSync } from 'node:child_process';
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
  perimeters: feed('fire-perimeters', 1, (j) => len(j?.rows)),
  airspace: feed('drone-airspace', 1, (j) => len(j?.rows)),
  shipwrecks: feed('shipwrecks', 1, (j) => len(j?.records)),
  radio: feed('radio/stations', 1, (j) => len(j?.stations)),
};
const REFUSED = /rate.?limit|too many requests|forbidden|unauthori[sz]ed|cooling down|(bad|invalid|no)[ _-]?(api[ _-]?|map[ _-]?)?key|HTTP (401|403|429)/i;
const isRefusal = (s) => s === 401 || s === 403 || s === 429;

/** res = {status, body, upstream} or {error} when there was no answer. -> {state: ok|warming|empty|refused|unreachable, why} */
export function judge(name, res) {
  // 52x/530 is Cloudflare saying it could not reach our server
  if (res.error || res.status >= 520) return { state: 'unreachable', why: res.error || `HTTP ${res.status}` };
  const f = FEEDS[name];
  let j; try { j = JSON.parse(res.body); } catch { j = undefined; }
  const n = res.status === 200 && j !== undefined ? f.count(j) : 0;
  if (n >= f.min) return { state: 'ok', why: `${n}` };
  const why = res.status !== 200 ? `HTTP ${res.status}` : j === undefined ? 'not JSON' : `${n} rows (need ${f.min})`;
  if (isRefusal(res.status) || isRefusal(Number(res.upstream)) || REFUSED.test(res.body.slice(0, 2000))) return { state: 'refused', why };
  if (j !== undefined && f.warming?.(j)) return { state: 'warming', why };
  return { state: 'empty', why };
}

export const COOLDOWN_MS = 6 * 3600_000;
/** results = {name: judge()}; lastDeploy = ISO time of the newest server-deploy run, '' for none, null when GitHub did not say. */
export function decide(results, lastDeploy, now = Date.now()) {
  const all = Object.entries(results);
  const names = (s) => all.filter(([, r]) => r.state === s).map(([n]) => n);
  if (!names('empty').length) return { deploy: false, why: 'no feed to repair' };
  // one restart re-asks every provider, so one refusal anywhere holds it (CLAUDE.md 5: never retry a 429/403)
  if (names('refused').length) return { deploy: false, why: `a provider refused (${names('refused')}): no retry` };
  if (names('unreachable').length) return { deploy: false, why: `no answer twice (${names('unreachable')}): not a feed fault` };
  if (lastDeploy === null) return { deploy: false, why: 'could not read the last deploy time' };
  if (lastDeploy && now - Date.parse(lastDeploy) < COOLDOWN_MS) return { deploy: false, why: `server deployed ${lastDeploy}, under 6 h ago` };
  return { deploy: true, why: 'restarting the server' };
}

async function ask(url) {
  let error;
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(45000) });
      return { status: r.status, upstream: r.headers.get('x-ads-b-upstream-status'), body: await r.text() };
    } catch (e) { error = e.message; }
  }
  return { error };
}

const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8' }).trim();

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const base = (process.argv[2] || 'https://live.godsatlas.com').replace(/\/$/, '');
  const answers = {}, results = {};
  for (const [name, f] of Object.entries(FEEDS)) {
    const url = `${base}/api/${f.path}`;
    const r = (results[name] = judge(name, await (answers[url] ??= ask(url))));
    console.log(r.state === 'ok' || r.state === 'warming' ? `FEED ${r.state.toUpperCase()} ${name}: ${r.why}` : `::error::FEED FAIL ${name}: ${r.state}, ${r.why} (${url})`);
  }
  const bad = Object.entries(results).filter(([, r]) => r.state !== 'ok' && r.state !== 'warming');
  if (process.argv.includes('--repair') && bad.length) {
    let last = null;
    try { last = gh('run', 'list', '--workflow', 'server-deploy.yml', '--limit', '1', '--json', 'createdAt', '-q', '.[0].createdAt // ""'); } catch (e) { console.log(e.message); }
    const d = decide(results, last);
    if (d.deploy) gh('workflow', 'run', 'server-deploy.yml', '--ref', 'main', '-f', 'restart=true');
    console.log(`::warning::FEED WATCH not ok: ${bad.map(([n, r]) => `${n} (${r.state}, ${r.why})`).join('; ')}. Action: ${d.deploy ? 'started server-deploy' : 'none'}, ${d.why}.`);
  }
  process.exit(bad.length ? 1 : 0);
}
