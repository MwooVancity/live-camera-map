// Camera health checker. Reads data/camera-registry/cameras.json, writes data/health/health.json (generated, gitignored).
// Usage: node ops/health/check.mjs [--previous <file|url>] [--registry <cameras.json>] [--out <health.json>]
//   [--limit N] [--sample N] [--max-requests 14000] [--budget-min 18] [--concurrency 6] [--host-delay-ms 100]
//   [--stale-hours 6] [--magic-all] [--source <sourceId>]   (--source checks one source only; with --sample it never writes health.json)
//   [--max-check-age-h 48] [--run-every-h 3]   (a camera's own check older than the first is unknown; the second only turns runs into hours in the report)
// Fair budget: each source gets a share of the time budget and request cap by its own polite pace; its cameras are checked oldest-last-checked first
// (never checked first); the ones a run does not reach keep their previous record from --previous. Per source the report says how many runs one full cycle takes.
// Throttling: per-source concurrency, minimum delay between requests per host, a global request cap, a hard time budget,
// exponential backoff on 429/5xx, and a per-source circuit breaker (25 consecutive transport failures: the rest of that
// source is 'unknown', never 'unavailable'). Defaults to HEAD only (headers); --magic-all also reads the 3-byte signature.
// A run that is not ok, or leaves more than 20% 'unknown' (breaker, budget, cap), is written to health.partial.json and
// never replaces a good health.json. --limit / --sample runs write health.sample.json only.
import { readFileSync, existsSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeJsonAtomic, readJsonOrNull } from '../importers/lib/registry.mjs';
import { observe, Limit } from './lib/probe.mjs';
import { classify } from './lib/classify.mjs';
import { planRun, oldestFirst, cycleText } from './lib/plan.mjs';
import { MAX_CHECK_AGE_H } from './lib/age.mjs';
import { GEV_PACKS } from '../importers/lib/gevpacks.mjs';
// Read when the checker runs, never at import (the site build imports CONFIG from here and has no file path to resolve).
export const pictureSources = () => new Set(JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../data/camera-registry/sources.json'), 'utf8')).filter((s) => s.permissions?.image_display === 'allowed').map((s) => s.id));

// Fair budget (rule 'health-fair-budget'): each source gets a share of the time budget and of the request cap by its own polite pace
// (lib/plan.mjs); inside a source the cameras checked longest ago (never checked first) go first; the cameras a run does not reach keep
// their previous record, and one whose own last check is older than maxCheckAgeH becomes 'unknown' (lib/age.mjs, also used by the site).
// runEveryHours is the staging cron spacing ('17 */3 * * *'); it only turns "runs per full cycle" into hours for the report.
export const CONFIG = { concurrency: 6, hostDelayMs: 100, maxRequests: 14000, budgetMs: 18 * 60000, breakerAt: 25, retries: 2, backoffMs: 1000, backoffMaxMs: 30000, timeoutMs: 15000, staleHours: 6, minBytes: 1000, maxUnknownShare: 0.2, maxReachableDrop: 0.3, minProbedForDrop: 20, magicAll: false,
  maxCheckAgeH: MAX_CHECK_AGE_H, runEveryHours: 3, retrySlack: 0.9,
  // Per-source overrides (concurrency, hostDelayMs = minimum gap between requests to that source's host, staleHours).
  // drivebc: www.drivebc.ca publishes no rate limit and its API terms say limits may change without notice, so it gets its own
  // gentler pace (3 workers, 300 ms between requests = at most ~3 requests/s, HEAD only) and a 4 h stale limit (see docs/archive/decisions/bc-health-stale-limit.md).
  // digitraffic (Finland): Digitraffic limits weather camera images to 60 requests a minute per IP without its Digitraffic-User header, so one worker
  // 1100 ms apart (54 a minute) is used whatever the header allows; 805 cameras take about 15 minutes, which is why the time budget is 18 minutes and the cap 7000 (raised to 9000 on 2026-11-24 when the Hong Kong list added 1,011 cameras, then to 10000 the same day when the Austin list added 823: the health test needs 1.2 x the probed cameras under the cap).
  // It answers a camera with no picture with a grey "Image not available" JPEG (200, image/jpeg, no Last-Modified, no ETag): needValidators counts that as unavailable.
  // quebec-mtmd: quebec511.info answers automated requests with a Cloudflare bot-check page (403, Cf-Mitigated: challenge); we do not work around it (CLAUDE.md),
  // so `skip` sends no request at all and every Quebec camera is unknown by design (never unavailable, and not counted in the 20% unknown limit).
  // toronto-traffic: opendata.toronto.ca publishes no rate limit and has no robots.txt of its own (it answers 302 to www.toronto.ca, whose
  // robots.txt names no /transportation/ path; read 2026-11-23). The picture files carry Cache-Control max-age=60, so a request a second
  // or two apart is far below what a browser page of them makes: 2 workers, 500 ms between requests (at most 2 a second), HEAD only.
  perSource: {
    // "Unavailable" signs served with 200, found by identical sizes across cameras and LOOKED AT one by one on 2026-11-28: Georgia "STREAM NOT AVAILABLE" (98), Washington (40), Hong Kong "No Service" (43),
    // Toronto (15), Tallinn (10), DriveBC black frame (10). The Caltrans sign carries a clock, so its size moves between about 16,775 and 16,856 bytes (477 cameras; 9 of 9 looked at in the range were the sign).
    // ponytail: a live Caltrans picture can fall in that range by chance (about 1 in 100 of those marked); a content check would need a whole picture per camera.
    'tarktee-cameras': { skip: 'link-is-a-web-page' },
    // Caltrans "Temporarily Unavailable" picture: its size moves with the date stamped on it (16,770-16,860 on 2026-11-30; 16,930-16,951
    // for 35 of 51 Los Angeles cameras on Wednesday 2026-12-02 night PST, opened and seen; the 16 real pictures were 8,119-8,717 and 17,394-31,309).
    // The band covers the longest weekday and month names; a real picture inside it would be counted as down (safe side).
    // 2026-12-04: the size moved again (13,417 and 16,614 bytes on a Friday, both outside 16,740-17,000), so size cannot work. Instead every Caltrans picture
    // is read for its first 4 KB (a ranged GET in place of the HEAD) and a picture whose first image bytes match 3+ other cameras' is the sign (sameBytesAt).
    caltrans: { prefixBytes: 4096, sameBytesAt: 2, knownScans: ['9ab14abe98adf8da75337bcdae77f793ba814b4f'] }, // knownScans: hash of the D7 "Temporarily Unavailable" sign (seen 2026-12-05), counts even when only one camera shows it
    // GEV camera packs default to no request; the ones whose picture host was read and tested on 2026-11-28 are overridden below.
    ...Object.fromEntries(GEV_PACKS.map((p) => [p.sourceId, { skip: 'picture-host-not-reviewed' }])),
    // Read and tested 2026-11-28 (UTC): robots.txt, then HEAD on 2-10 real links and one made-up id each. All: one worker, HEAD only, staleHours 6, no stated rate limit found.
    // Cap and time (2026-11-28, 24,382 cameras, 19,012 probed): the cap stays 14000 and is NOT raised; lib/plan.mjs splits 12,600 (cap x 0.9 slack) fairly, so
    // 921 a run for each big source: Georgia every 5 runs = 15 h, Caltrans 4 = 12 h, WSDOT/ODOT/MLIT/Iowa/BC/Hong Kong 2 = 6 h, the rest every run; all under maxCheckAgeH 48.
    // Hosts run side by side, so the run time is the slowest host: Finland, about 15 minutes of the 18 minute budget. Test: 'every probed source is checked within maxCheckAgeH'.
    'wsdot-cameras': { concurrency: 1, hostDelayMs: 250, staleHours: 6, placeholders: [{ contentType: 'image/jpeg', contentLength: 49783 }] }, // images.wsdot.wa.gov robots.txt disallows only /Ferries/; HEAD 200 image/jpeg with Last-Modified and ETag; made-up 005vc99999.jpg answers 404; 1,199 pictures take about 5 minutes
    'odot-tripcheck': { concurrency: 1, hostDelayMs: 250, staleHours: 6 }, // tripcheck.com robots.txt 404 (no rules); HEAD 200 image/jpeg with Last-Modified and ETag; made-up name answers 404; 1,137 pictures take about 5 minutes
    // mlit-river: cam.river.go.jp robots.txt 404 (no rules); HEAD 200 image/jpeg with a fresh Last-Modified, but a made-up id ALSO answers 200: a 30,685-byte image/png (same size on two made-up ids). That PNG is the "no camera" answer.
    // 3 of 8 sampled real cameras answered exactly 32,983 bytes of JPEG: identical sizes across different cameras mean one fixed picture, not a view (a guess from sizes only; nobody has looked at that picture yet), so it is counted as a placeholder too.
    'mlit-river': { concurrency: 1, hostDelayMs: 250, staleHours: 6, placeholders: [{ contentType: 'image/png', contentLength: 30685 }, { contentType: 'image/jpeg', contentLength: 32983 }] },
    'vegvesen-cameras': { concurrency: 1, hostDelayMs: 250, staleHours: 6 }, // kamera.atlas.vegvesen.no robots.txt 404 (no rules); HEAD 200 image/jpeg (sizes differ per camera, no Last-Modified, so stale cannot be told); made-up 9999999_9 answers 404
    'tallinn-ristmikud': { concurrency: 1, hostDelayMs: 250, staleHours: 6, placeholders: [{ contentType: 'image/jpeg', contentLength: 30251 }] }, // ristmikud.tallinn.ee robots.txt 404 (no rules); HEAD 200 image/jpeg with Last-Modified and ETag; made-up cam999.jpg answers 404
    'king-county-roads': { concurrency: 1, hostDelayMs: 250, staleHours: 6, placeholders: [{ contentType: 'image/jpeg', contentLength: 11565 }] }, // info.kingcounty.gov robots.txt disallows only /about/contact; HEAD 200 image/jpeg, no Last-Modified; three made-up ids all answer the same 11,565-byte JPEG (one real camera did too): that size is the "no picture" answer
    'medellin-simm-cameras': { concurrency: 1, hostDelayMs: 250, staleHours: 6 }, // www.medellin.gov.co robots.txt does not disallow /simm/ or /SIMM/; the link 301s to /SIMM/ (2 requests a camera), then 200 image/jpeg with Last-Modified and ETag; made-up imagen9999.jpg answers 500 (counted unavailable)
    // Kept off after the same test: taiwan-wra-cameras (fmg.wra.gov.tw answers robots.txt with a WAF "Request Rejected" page and a HEAD of a real or made-up picture with 200 text/html, so a HEAD proves nothing);
    // catalonia-transit (mct.gencat.cat answers a made-up camera name with 200 image/gif and no size or date, so it cannot be told from a real one by HEAD);
    // txdot-its, delaware-deldot, montreal-osm-cameras (the link is the agency map or an HTML page, not a picture); tarktee-cameras has no cameras in the registry.
    'taiwan-wra-cameras': { skip: 'head-proves-nothing' },
    'catalonia-transit': { skip: 'head-proves-nothing' },
    'txdot-its': { skip: 'link-is-a-web-page' },
    'delaware-deldot': { skip: 'link-is-a-web-page' },
    'montreal-osm-cameras': { skip: 'link-is-a-web-page' },
    // 511 hosts (2026-11-28): robots.txt disallows /my511/, /map/map*/, /list/getdata/ etc., not /map/Cctv/. Every HEAD answers 200 with Content-Length 0 (zeroLengthHead),
    // but a real camera carries a fresh Last-Modified and a made-up id (99999999, 77777777, abc; b1--9, nope) never does: needValidators counts the undated answer as unavailable. HEAD only, no picture is fetched.
    // Georgia goes 500 ms apart (at most 2 a second): 3,829 cameras, about 1,900 a run, the whole set every 2 runs = 6 h.
    'georgia-511': { concurrency: 1, hostDelayMs: 500, staleHours: 6, zeroLengthHead: true, needValidators: true, placeholders: [{ contentType: 'image/png', contentLength: 7574 }] },
    // Idaho 511, UDOT Traffic, OHGO (2026-12-06): picture hosts not yet tested by HEAD with a made-up id (no key here, no rows yet), so no request until someone does, like Georgia's 2026-11-28 test.
    'idaho-511': { skip: 'picture-host-not-reviewed' }, 'udot-traffic': { skip: 'picture-host-not-reviewed' }, 'ak-511': { skip: 'picture-host-not-reviewed' }, ohgo: { skip: 'picture-host-not-reviewed' },
    // 12-14 read and tested like Georgia: robots.txt does not disallow /map/Cctv/; HEAD on 2 real ids answers 200 with a fresh Last-Modified,
    // a made-up id (99999999) answers 200 image/png with none. Same platform and settings as georgia-511 (one worker, 500 ms apart, HEAD only).
    ...Object.fromEntries(['az-511', 'wi-511', 'nb-511', 'mb-511'].map((id) => [id, { concurrency: 1, hostDelayMs: 500, staleHours: 6, zeroLengthHead: true, needValidators: true }])),
    'brla-dotd': { concurrency: 1, hostDelayMs: 250, staleHours: 6, zeroLengthHead: true, needValidators: true },
    // taiwan-thb: cctv-ss01..08.thb.gov.tw answers a HEAD with 404. A GET with Range: bytes=0-0 was tested 2026-11-28: the host ignores Range and answers 200 with the
    // whole JPEG (11-24 KB), a made-up camera and every robots.txt drop the connection. No tiny request exists, and 2,354 whole pictures a run is too heavy: unknown by design.
    'taiwan-thb': { skip: 'host-ignores-range-and-head' },
    drivebc: { concurrency: 3, hostDelayMs: 300, staleHours: 4, placeholders: [{ contentType: 'image/jpeg', contentLength: 8883 }] },
    'toronto-traffic': { concurrency: 2, hostDelayMs: 500, staleHours: 6, placeholders: [{ contentType: 'image/jpeg', contentLength: 20955 }] },
    'calgary-traffic': { concurrency: 2, hostDelayMs: 500, staleHours: 6 }, // trafficcam.calgary.ca: no robots.txt (404) and no stated limit; same polite pace as Toronto, HEAD only
    'hongkong-traffic': { concurrency: 1, hostDelayMs: 250, staleHours: 6, placeholders: [{ contentType: 'image/jpeg', contentLength: 5892 }, { contentType: 'image/jpeg', contentLength: 8054 }] }, // tdcctv.data.one.gov.hk: no stated limit; one worker, 250 ms apart (at most 4 a second), HEAD only; 1,013 pictures take about 4.5 minutes
    'iceland-vegagerdin': { concurrency: 1, hostDelayMs: 250, staleHours: 6 }, // www.vegagerdin.is/vgdata/vefmyndavelar: no robots.txt (404) and no stated limit; one worker, 250 ms apart (at most 4 a second), HEAD only; about 500 pictures take about 2 minutes
    'tfl-jamcams': { concurrency: 1, hostDelayMs: 250, staleHours: 6 }, // s3-eu-west-1.amazonaws.com/jamcams.tfl.gov.uk: no stated limit; one worker, 250 ms apart (at most 4 a second), HEAD only; about 792 pictures take about 3.5 minutes
    'austin-traffic':{ concurrency: 1, hostDelayMs: 250, staleHours: 6 }, // cctv.austinmobility.io: robots.txt is an S3 AccessDenied body (no rules) and no stated limit; one worker, 250 ms apart (at most 4 a second), HEAD only; about 823 pictures take about 3.5 minutes
    digitraffic: { concurrency: 1, hostDelayMs: 1100, staleHours: 6, needValidators: true },
    'quebec-mtmd': { skip: 'host-blocks-automated-checks' },
    'nsw-live-traffic': { skip: 'host-blocks-automated-checks' }, // webcams.transport.nsw.gov.au answers our client with an HTML placeholder (0 of 15 sampled returned an image, docs/source-audits/world-feed-audit-2026-11-23.md): no request, every NSW camera unknown by design
    'singapore-lta': { skip: 'link-is-a-web-page' }, // every row links LTA's one OneMotoring camera page (the feed's picture address changes each minute), so a 200 proves nothing about one camera: unknown by design
    'a22-brennero': { skip: 'host-blocks-automated-checks' }, // www.autobrennero.it answers a HEAD or robots.txt request with a Cloudflare challenge (HTTP 403, Cf-Mitigated: challenge, 2026-11-24): no request, every A22 camera unknown by design; not worked around
    'madrid-camaras': { skip: 'host-blocks-automated-checks' }, // since 2026-12-03 informo.madrid.es (Akamai) answers our checker and curl with 403 Access Denied, even with a browser user agent, while a real browser still gets the picture (seen 2026-12-05). Rules: stop on 403, no workaround; every Madrid camera shows not checked. Before: HEAD 200 image/jpeg, made-up number 404 (2026-11-24).
    'iem-webcams': { concurrency: 1, hostDelayMs: 1000, staleHours: 24 }, // mesonet.agron.iastate.edu: the link is IEM's own camera page (not a picture), one worker, 1 s apart (2026-12-07)
    'iowa-dot': { concurrency: 1, hostDelayMs: 250, staleHours: 6 }, // atmsqf.iowadot.gov: robots.txt 404 (no rules), no stated limit, a HEAD answers 200 image/jpeg (read 2026-11-24); one worker, 250 ms apart (at most 4 a second), HEAD only; 1,253 pictures take about 5 minutes (they run beside the other hosts, so the run time is still set by Finland, about 15 minutes of the 18 minute budget). The request cap was raised from 12000 to 14000 on 2026-11-24 when this list took the planned requests to 10,037: the health test needs 1.2 x the probed cameras under the cap for retries; cycling (a source checked every 2nd or 3rd run) is the next lever, not another raise
    'cita-lu-cameras': { skip: 'link-is-a-web-page' }, // the link is an HTML page (cita.lu/webcam/map/<n>) that wraps the picture, so a 200 proves nothing about the camera; reading the picture address behind it would fetch the picture, which stays unverified (footer: all rights reserved). Unknown by design, like Quebec (read 2026-11-25)
    'maryland-chart-cameras': { skip: 'host-blocks-automated-checks' }, // chart.maryland.gov answers automated requests with a Cloudflare challenge (hunt batch 4, 2026-11-25): no request is sent, every Maryland camera is unknown by design
  } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const STATUSES = ['reachable', 'stale', 'unavailable', 'unknown'];
export const HISTORY = 56;

// st.failed is set when a previous file should exist but could not be read (network error, 5xx, cut-off JSON, unreadable local file):
// that is not a first run, so the caller runs as partial instead of wiping lastSuccess/lastChanged/consecutiveFailures. A 404 or a missing local file = first run.
export async function loadPrevious(arg, log = () => {}, st = {}) {
  let doc = null;
  try {
    if (/^https?:\/\//i.test(arg || '')) {
      const r = await fetch(arg, { headers: { 'User-Agent': 'NearbyCams-build' }, signal: AbortSignal.timeout(20000) });
      if (r.ok) doc = await r.json();
      else if (r.status !== 404 && r.status !== 410) st.failed = true;
    } else if (arg && existsSync(arg)) { doc = readJsonOrNull(arg); if (!doc) st.failed = true; }
  } catch { doc = null; st.failed = true; }
  if (!doc || typeof doc !== 'object' || !doc.cameras || typeof doc.cameras !== 'object') {
    log(arg ? `previous health file unusable (${arg}): starting fresh` : 'no previous health file: starting fresh (first run)');
    return null;
  }
  return doc;
}

// Even spread: round-robin over groups (id minus its last "-<n>", i.e. the district).
// Within a group the picks are evenly spaced (not the first N), so one source with a single group is sampled across its list.
export const spread = (l, k) => (l.length <= k ? l : Array.from({ length: k }, (_, j) => l[Math.floor((j * l.length) / k)]));
export function sampleCameras(cams, n) {
  const groups = new Map();
  for (const c of cams) { const g = c.id.replace(/-[^-]+$/, ''); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(c); }
  const lists = [...groups.values()].map((l) => spread(l, Math.ceil(n / groups.size))), out = [];
  for (let i = 0; out.length < n && lists.some((l) => i < l.length); i++) for (const l of lists) if (i < l.length && out.length < n) out.push(l[i]);
  return out;
}

export async function run(opts) {
  const cfg = { ...CONFIG, ...(opts.config || {}) };
  const log = opts.log || (() => {});
  const now = opts.now || (() => new Date());
  let cams = opts.cameras;
  if (opts.source) cams = cams.filter((c) => c.sourceId === opts.source);
  const isSample = Boolean(opts.sample || opts.limit || opts.source); // a one-source run covers only part of the registry: never health.json
  if (opts.sample) cams = sampleCameras(cams, opts.sample);
  else if (opts.limit) cams = cams.slice(0, opts.limit);
  const prev = (opts.previous && opts.previous.cameras) || {};
  const t0 = Date.now(), deadline = t0 + cfg.budgetMs, stamp = now().toISOString();

  const state = { requests: 0, hit: null, hosts: new Map() };
  const perSource = {}, rec = {}, scanOf = new Map();
  const ctxFor = (src) => ({
    ...cfg,
    async before(url) {
      if (state.requests >= cfg.maxRequests) throw new Limit('cap');
      if (Date.now() >= deadline) throw new Limit('time');
      const h = new URL(url).host, t = Math.max(Date.now(), state.hosts.get(h) || 0);
      state.hosts.set(h, t + ((cfg.perSource && cfg.perSource[src.id] && cfg.perSource[src.id].hostDelayMs) ?? cfg.hostDelayMs));
      state.requests++; src.requests++; // reserved before the sleep so concurrent workers cannot pass the cap together
      if (t > Date.now()) await sleep(t - Date.now());
      if (Date.now() >= deadline) { state.requests--; src.requests--; throw new Limit('time'); }
    },
    deadline,
  });

  const bySource = new Map();
  for (const c of cams) { if (!bySource.has(c.sourceId)) bySource.set(c.sourceId, []); bySource.get(c.sourceId).push(c); }
  // ponytail: first-bytes sign check is opt-in per source. Turned on for every picture source on 2026-12-05 it hid ~2,000 real views (Iceland, Oregon, Iowa,
  // Austin, Georgia): their pictures share a black title bar in the first bytes. A source gets it only after someone has looked at its sign.
  const ps = (id) => (cfg.perSource && cfg.perSource[id]) || {};
  const plan = planRun([...bySource].map(([id, l]) => ({ id, total: l.length, delayMs: ps(id).hostDelayMs ?? cfg.hostDelayMs, skip: ps(id).skip })), cfg);
  const stampMs = Date.parse(stamp), deferredIds = new Set();
  // A camera this run does not reach: its previous record stays (status, lastChecked), unless it was never checked or its own check is too old.
  const carry = (c) => {
    deferredIds.add(c.id);
    const p = prev[c.id], t = Date.parse((p && p.lastChecked) || '');
    if (!Number.isFinite(t)) return unknownRec(c, 'never-checked');
    if (stampMs - t > cfg.maxCheckAgeH * 3600000) return unknownRec(c, 'check-too-old');
    return { ...p };
  };

  const unknownRec = (c, reason) => {
    const p = prev[c.id] || {};
    return { status: 'unknown', httpStatus: null, contentType: null, contentLength: null, lastChecked: p.lastChecked || null, lastSuccess: p.lastSuccess || null, lastChanged: p.lastChanged || null, consecutiveFailures: p.consecutiveFailures || 0, feedKind: p.feedKind || 'unknown', fingerprint: p.fingerprint || null, unknownReason: reason };
  };

  async function checkOne(c, src, ctx) {
    if (src.skip) return unknownRec(c, src.skip); // never probed: see CONFIG.perSource
    if (src.open) { src.skipped++; return unknownRec(c, 'circuit-breaker'); }
    let o;
    try { new URL(c.officialUrl); } catch { return { ...unknownRec(c, 'bad-url'), status: 'unavailable', reason: 'bad-url', unknownReason: undefined, lastChecked: stamp }; }
    try { o = await observe(c.officialUrl, ctx); } catch (e) { if (e instanceof Limit) { if (e.reason === 'cap') state.hit = state.hit || 'cap'; else src.timedOut = true; src.skipped++; return unknownRec(c, e.reason === 'cap' ? 'request-cap' : 'time-budget'); } throw e; }
    if (o.scanHash) scanOf.set(c.id, o.scanHash);
    const k = classify(c.officialUrl, o, { staleHours: src.staleHours, minBytes: cfg.minBytes, needValidators: src.needValidators, zeroLengthHead: ps(src.id).zeroLengthHead, placeholders: ps(src.id).placeholders }, now());
    if (k.transient) { src.run.push(c); if (++src.consec >= cfg.breakerAt) src.open = true; } else { src.consec = 0; src.run = []; }
    const p = prev[c.id] || {}, ok = k.status === 'reachable' || k.status === 'stale';
    const changed = ok && k.fingerprint && k.fingerprint !== p.fingerprint;
    const lm = Date.parse(o.lastModified || '');
    return {
      status: k.status, httpStatus: o.httpStatus ?? null, contentType: o.contentType ?? null, contentLength: o.contentLength ?? null,
      lastChecked: stamp, lastSuccess: ok ? stamp : p.lastSuccess || null,
      // lastChanged: only when the header fingerprint (ETag, else Last-Modified, else size) differs from the previous run;
      // a changed one is dated by the server's Last-Modified when it gave one. An unchanged picture is not a dead camera.
      lastChanged: changed ? (Number.isFinite(lm) ? new Date(lm).toISOString() : p.fingerprint ? stamp : p.lastChanged || null) : p.lastChanged || null,
      consecutiveFailures: k.status === 'unavailable' ? (p.consecutiveFailures || 0) + 1 : ok ? 0 : p.consecutiveFailures || 0,
      feedKind: k.feedKind, ...(o.scanHash ? { scanHash: o.scanHash } : {}), fingerprint: ok ? k.fingerprint : p.fingerprint || null, ...(k.status === 'unavailable' || k.status === 'unknown' ? { reason: k.reason } : {}),
    };
  }

  await Promise.all([...bySource].map(async ([id, list]) => {
    const src = perSource[id] = { id, total: list.length, requests: 0, skipped: 0, consec: 0, run: [], open: false, staleHours: (cfg.perSource && cfg.perSource[id] && cfg.perSource[id].staleHours) || cfg.staleHours, skip: (cfg.perSource && cfg.perSource[id] && cfg.perSource[id].skip) || null, needValidators: Boolean(cfg.perSource && cfg.perSource[id] && cfg.perSource[id].needValidators) };
    // Skipped sources send nothing (every camera unknown by design). Others: the oldest-checked quota first, the rest carried forward.
    const ordered = src.skip ? list : oldestFirst(list, prev), n = src.skip ? list.length : Math.min(ordered.length, plan[id].quota);
    const ctx = { ...ctxFor(src), prefixBytes: ps(id).prefixBytes }, queue = ordered.slice(0, n);
    for (const c of ordered.slice(n)) rec[c.id] = carry(c);
    src.scheduled = n;
    const t0 = Date.now(); // per-source runtime (item 28 stage 6): which source eats the time budget
    const conc = (cfg.perSource && cfg.perSource[id] && cfg.perSource[id].concurrency) || cfg.concurrency;
    await Promise.all(Array.from({ length: conc }, async () => { for (let c; (c = queue.shift());) rec[c.id] = await checkOne(c, src, ctx); }));
    src.ms = Date.now() - t0;
    if (ps(id).sameBytesAt) { // one fixed picture behind many cameras = the "unavailable" sign, not a view
      const n = new Map(); for (const c of list) { const h = scanOf.get(c.id) || rec[c.id]?.scanHash; if (h) n.set(h, (n.get(h) || 0) + 1); }
      for (const c of list) if (((n.get(scanOf.get(c.id) || rec[c.id]?.scanHash) || 0) >= ps(id).sameBytesAt || (ps(id).knownScans || []).includes(scanOf.get(c.id) || rec[c.id]?.scanHash)) && ['reachable', 'stale'].includes(rec[c.id].status)) rec[c.id] = { ...rec[c.id], status: 'unavailable', reason: 'placeholder-signature', lastSuccess: prev[c.id]?.lastSuccess || null, fingerprint: prev[c.id]?.fingerprint || null, consecutiveFailures: (prev[c.id]?.consecutiveFailures || 0) + 1 };
    }
    // The failures that opened the breaker say the host is down, not that these cameras are: unknown like the rest of the source.
    if (src.open) for (const c of src.run) if (rec[c.id].status === 'unavailable') rec[c.id] = unknownRec(c, 'circuit-breaker');
  }));

  // One large source failing must not hold back every other source: its cameras keep their previous record (age limit in carry), the rest is published.
  const live = [...bySource].filter(([id]) => !perSource[id].skip).map(([id, l]) => { const tried = l.filter((c) => !deferredIds.has(c.id)), lost = tried.filter((c) => rec[c.id].status === 'unknown'); return { id, tried: tried.length, lost, failed: lost.length > cfg.maxUnknownShare * tried.length }; }).filter((x) => x.tried);
  if (live.some((x) => !x.failed) && !state.hit && live.reduce((n, x) => n + x.lost.length, 0) > cfg.maxUnknownShare * live.reduce((n, x) => n + x.tried, 0)) for (const x of live.filter((y) => y.failed)) { perSource[x.id].keptPrevious = x.lost.length; for (const c of x.lost) rec[c.id] = carry(c); }

  const total = cams.length, cameras = {};
  for (const c of cams) cameras[c.id] = rec[c.id];
  const summary = {};
  for (const [id, s] of Object.entries(perSource)) {
    const n = Object.fromEntries(STATUSES.map((x) => [x, 0]));
    for (const c of bySource.get(id)) n[cameras[c.id].status]++;
    const dn = bySource.get(id).filter((c) => deferredIds.has(c.id)).length;
    summary[id] = { total: s.total, ...n, requests: s.requests, ms: s.ms ?? 0, circuitOpen: s.open, ...(s.timedOut ? { timedOut: true } : {}), staleHours: s.staleHours, scheduled: s.skip ? 0 : s.scheduled, carriedForward: dn, ...(s.keptPrevious ? { keptPrevious: s.keptPrevious } : {}), cycleRuns: plan[id].runs, cycleHours: plan[id].hours, cycle: cycleText(id, s.skip ? null : plan[id], cfg.maxCheckAgeH), ...(s.skip ? { skipped: s.skip } : {}) };
  }
  const skippedIds = new Set(cams.filter((c) => perSource[c.sourceId].skip).map((c) => c.id)); // never probed on purpose: not a failure of this run
  // Failures only: breaker, budget, cap and survived-429. A camera this run never scheduled (carried forward, or never checked yet) is not a failure;
  // it is reported per source (carriedForward, cycle) and the page shows it as unknown once its own check is older than the limit.
  const unknownRun = cams.filter((c) => cameras[c.id].status === 'unknown' && !skippedIds.has(c.id) && !deferredIds.has(c.id)).length;
  const checkable = total - skippedIds.size - deferredIds.size;
  const share = checkable ? unknownRun / checkable : total ? 0 : 1;
  // Only the shared request cap fails the whole run. A source that runs out of time (A2) left its own remaining cameras unknown 'time-budget'; the unknown share still decides.
  // A8: if far fewer of the cameras probed this run are reachable than the same cameras were in the previous file, one bad run must not become the published state.
  const probed = cams.filter((c) => !deferredIds.has(c.id) && cameras[c.id].status !== 'unknown' && prev[c.id] && ['reachable', 'stale', 'unavailable'].includes(prev[c.id].status));
  const okNow = probed.filter((c) => ['reachable', 'stale'].includes(cameras[c.id].status)).length, okBefore = probed.filter((c) => ['reachable', 'stale'].includes(prev[c.id].status)).length;
  const drop = probed.length >= cfg.minProbedForDrop ? (okBefore - okNow) / probed.length : 0;
  const collapsed = drop > cfg.maxReachableDrop;
  const runOk = total > 0 && !state.hit && !collapsed && !opts.previousFailed;
  // Item 41: rolling per-source record (last HISTORY runs, about 7 days at 3 h) carried forward from the previous file, so the status page can
  // show a measured answer rate. Only a run that is ok adds a point; a source with nothing checked adds none (no invented 100 percent).
  for (const [id, s] of Object.entries(summary)) {
    const old = Array.isArray(opts.previous?.perSource?.[id]?.history) ? opts.previous.perSource[id].history : [];
    const n = Object.fromEntries(STATUSES.map((x) => [x, 0]));
    for (const c of bySource.get(id)) if (!deferredIds.has(c.id)) n[cameras[c.id].status]++; // only cameras asked in THIS run
    const checked = n.reachable + n.stale + n.unavailable;
    const h = old.slice(-(HISTORY - 1));
    if (runOk && checked > 0) h.push({ t: stamp, ok: n.reachable + n.stale, n: checked });
    s.history = runOk && checked > 0 ? h : old.slice(-HISTORY);
  }
  const doc = { generatedAt: stamp, runOk, requests: state.requests, elapsedMs: Date.now() - t0, staleHours: cfg.staleHours, maxCheckAgeHours: cfg.maxCheckAgeH, perSource: summary, cameras };
  if (!runOk) doc.incomplete = state.hit ? 'request cap reached' : opts.previousFailed ? 'previous health file could not be read (not a first run)' : collapsed ? `reachable share fell ${(drop * 100).toFixed(0)} points against the previous file (limit ${cfg.maxReachableDrop * 100})` : 'no cameras';
  // Strip our private bookkeeping key from the published record.
  for (const c of Object.values(cameras)) { if (c.unknownReason) { c.reason = c.unknownReason; } delete c.unknownReason; }

  const dir = opts.outDir;
  const partial = !runOk || share > cfg.maxUnknownShare;
  const base = opts.outName || 'health.json'; // --out names the file: its own name, with .sample / .partial before .json for runs that must not replace it
  const name = isSample ? base.replace(/\.json$/, '.sample.json') : partial ? base.replace(/\.json$/, '.partial.json') : base;
  const path = join(dir, name);
  writeJsonAtomic(path, doc);
  const line = partial && !isSample
    ? `PARTIAL run (runOk=${runOk}, ${(share * 100).toFixed(0)}% unknown from breaker/budget/cap): wrote ${name}, left health.json untouched`
    : `wrote ${name}`;
  for (const s of Object.values(summary)) log(s.cycle);
  log(`${line}; ${total} cameras, ${state.requests} requests, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  return { path, name, doc, partial, share };
}

function args(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const k = a.slice(2);
    if (k === 'magic-all') o[k] = true; else o[k] = argv[++i];
  }
  return o;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = args(process.argv.slice(2));
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
  const regFile = a.registry || join(root, 'data', 'camera-registry', 'cameras.json');
  const out = a.out ? resolve(a.out) : join(root, 'data', 'health', 'health.json');
  const num = (v, d) => (v === undefined ? d : Number(v));
  const config = { concurrency: num(a.concurrency, CONFIG.concurrency), hostDelayMs: num(a['host-delay-ms'], CONFIG.hostDelayMs), maxRequests: num(a['max-requests'], CONFIG.maxRequests), budgetMs: num(a['budget-min'], CONFIG.budgetMs / 60000) * 60000, staleHours: num(a['stale-hours'], CONFIG.staleHours), maxCheckAgeH: num(a['max-check-age-h'], CONFIG.maxCheckAgeH), runEveryHours: num(a['run-every-h'], CONFIG.runEveryHours), magicAll: Boolean(a['magic-all']) };
  if (!existsSync(regFile)) { console.error(`registry not found: ${regFile}`); process.exit(2); }
  const log = (m) => console.log(m);
  const pst = {};
  const previous = await loadPrevious(a.previous, log, pst);
  const r = await run({ cameras: JSON.parse(readFileSync(regFile, 'utf8')), previous, previousFailed: Boolean(pst.failed), outDir: dirname(out), outName: basename(out), config, log, limit: a.limit && !a.sample ? Number(a.limit) : 0, sample: a.sample ? Number(a.sample) : 0, source: a.source || '' });
  console.log(JSON.stringify(Object.fromEntries(Object.entries(r.doc.perSource).map(([k, v]) => [k, v])), null, 1));
  process.exit(0);
}
