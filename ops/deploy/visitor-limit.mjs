// 01-01: every visitor shared ONE allowance. The engine counts requests by the sender of the connection (server/providers/common/rate-limit.js
// clientKey), and behind our nginx that is always nginx: one visitor with cameras on over London used up the 90 ground heights a minute of
// everybody, and so for the library (30), routes, bike share, flight trails and about fifteen more. At image build this adds one line to the engine's copy inside
// the image (never to gev/): a request from the trusted proxy counts for the address that proxy names. nginx writes that header itself, from
// Cloudflare's own, and nobody can reach the server another way. The site-wide caps of the engine (3 to 20 visitors' worth)
// stay and can now be reached: library 600 a minute instead of 30, heights 270 instead of 90, Overpass 300 instead of 90, flight trails 90 instead of 30.
// Below: how often we ask adsbdb.com, how many cameras play at once, and how long a visitor waits for the fires.
// Usage: node visitor-limit.mjs <engine folder>; stops the build when the engine no longer looks like this.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const FILE = 'server/providers/common/rate-limit.js';
const KEY = /(export function clientKey\(req\) \{\r?\n  const address = String\(req\.socket\?\.remoteAddress \|\| 'local'\);\r?\n)/;
// one home has endless IPv6 addresses: the engine's own clientNetworkKey makes them one (its /64)
// an address of this machine must never come in from outside: the engine gives those a lane of their own
const LINE = `  const gaVisitor = String(req.headers?.['x-forwarded-for'] || ''), gaProxy = address.replace(/^::ffff:/i, '');
  if ((process.env.GEV_TRUSTED_PROXY_IPS || '').split(',').some((ip) => ip.trim() === gaProxy) && (isIPv6(gaVisitor) || /^\\d{1,3}(\\.\\d{1,3}){3}$/.test(gaVisitor)) && !isLoopbackPeer(gaVisitor))
    return isIPv6(gaVisitor) ? clientNetworkKey({ socket: { remoteAddress: gaVisitor } }) : gaVisitor;
`;
export function perVisitor(source) {
  if (!KEY.test(source) || source.includes('gaVisitor') || !source.includes('export function clientNetworkKey(req)') || !/import \{[^}]*\bisIPv6\b[^}]*\} from 'node:net';/.test(source)) throw new Error(`${FILE}: clientKey is not as we know it; look whether the engine counts visitors itself now, then delete or re-aim visitor-limit.mjs`);
  return source.replace(KEY, (_, head) => head + LINE);
}

// plane types: adsbdb.com refuses our whole server at 512 a minute and blocks it from 1,024 (its src/db/redis/ratelimit.rs). The engine's own limiter counts
// what browsers ask, also what its 24-hour memory answers; this counts only what really goes out, for all visitors together. Over it: 503, and the browser
// asks again after a minute. The refusal has to come through the await, like a real one: thrown before it, the engine would remember it for ever (review of d923e56e)
export const PLANE_FILE = 'server/providers/aircraft/enrichment.js';
const STORE = '  const inflight = new Map();\n', ASK = 'const res = await fetch(url, { signal });';
export function planeTypes(source) {
  const text = source.replaceAll('\r\n', '\n');
  if (text.split(STORE).length !== 2 || text.split(ASK).length !== 2) throw new Error(`${PLANE_FILE}: the plane lookup is not as we know it; look whether the engine limits what it asks adsbdb.com itself now`);
  return text.replace(STORE, `${STORE}  const gaAsk = makeRateLimiter({ windowMs: 60_000, max: 480 });\n`).replace(ASK, ASK.replace('fetch(url, { signal })', "(gaAsk('adsbdb.com') ? fetch(url, { signal }) : Promise.reject(new Error('adsbdb: our minute is full')))"));
}

// camera video: the engine relays two cameras at once for everybody together, eight viewers each; one visitor with a docked and an open camera took both
// and the next one saw no video. Each camera holds at most 24 MB and one 8 MB download, which exists twice for a moment: about 320 MB for eight, 300 measured
// with a fake camera (review of 2c2a562e). nginx holds pieces for slow viewers in memory on top. The server has 1.87 GB and 2 GB swap, the map uses 242 MB (01-01)
export const VIDEO_FILE = 'server/providers/cctv/stream.js';
export function moreVideo(source) {
  const now = /  sessions: 2,(\r?\n)  leasesPerSession: 8,\r?\n/;
  if (!now.test(source) || !source.includes('  segmentBytes: 8 * 1024 * 1024,') || !source.includes('  sessionBytes: 24 * 1024 * 1024,')) throw new Error(`${VIDEO_FILE}: the video limits are not as we know them; work out the memory again`);
  return source.replace(now, '  sessions: 8,$1  leasesPerSession: 16,$1');
}

// fires: NASA's list is fresh for 30 minutes (TTL_MS); the first visitor after that waited until the server had three new ones, up to 13 MB each, one after the other: 9 to 90 seconds.
// The list we have now goes out at once, marked old, so its row says Updated 35 min ago; the new ones are fetched meanwhile and the map takes them at its next look. Never one over 40 minutes: the engine itself
// calls a list LIVE that long, 30 on the server and 10 on the screen until it looks again (layers/firms/policy.js). Older, or none: wait as before. NASA down: as before, the age goes on rising.
export const FIRES_FILE = 'server/providers/firms.js';
const WAIT = 'const fresh = await pending;';
export function firesAtOnce(source) {
  if (source.split(WAIT).length !== 2 || !source.includes('  const TTL_MS = 30 * 60_000;') || !/\} else if \(entry\) \{\r?\n\s+await sendPayload\(entry, true\);/.test(source)) throw new Error(`${FIRES_FILE}: the fire list is not as we know it; look whether the engine sends the old list at once itself now`);
  return source.replace(WAIT, 'const fresh = entry && Date.now() - entry.at < TTL_MS + 600_000 ? null : await pending;');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const [name, change] of [[FILE, perVisitor], [PLANE_FILE, planeTypes], [VIDEO_FILE, moreVideo], [FIRES_FILE, firesAtOnce]]) {
    const file = join(process.argv[2], name);
    writeFileSync(file, change(readFileSync(file, 'utf8')));
  }
  console.log('visitor-limit: each visitor has an allowance of their own; adsbdb.com is asked at most 480 times a minute; eight cameras can play at once; a fire list of up to 40 minutes goes out at once');
}
