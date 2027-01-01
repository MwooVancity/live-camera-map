// 01-01: every visitor shared ONE allowance. The engine counts requests by the sender of the connection (server/providers/common/rate-limit.js
// clientKey), and behind our nginx that is always nginx: one visitor with cameras on over London used up the 90 ground heights a minute of
// everybody, and so for the library (30), routes, bike share, flight trails and about fifteen more. At image build this adds one line to the engine's copy inside
// the image (never to gev/): a request from the trusted proxy counts for the address that proxy names. nginx writes that header itself, from
// Cloudflare's own, and nobody can reach the server another way. The site-wide caps of the engine (3 to 20 visitors' worth)
// stay and can now be reached: library 600 a minute instead of 30, heights 270 instead of 90, Overpass 300 instead of 90, flight trails 90 instead of 30.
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

// plane types: adsbdb.com refuses our whole server at 512 a minute, so docker-compose.yml allows 480. The engine lets everybody together make 3 times
// one visitor's number; with 1 a lone visitor may use all 480 (he needs about 300 in his first minute) and a crowd still never passes it
export const PLANE_FILE = 'server/providers/aircraft/enrichment.js';
export function planeTypesTogether(source) {
  if (source.split('const ADSBDB_GLOBAL_MULTIPLE = 3;').length !== 2) throw new Error(`${PLANE_FILE}: ADSBDB_GLOBAL_MULTIPLE is not as we know it; look what the engine allows everybody together now`);
  return source.replace('const ADSBDB_GLOBAL_MULTIPLE = 3;', 'const ADSBDB_GLOBAL_MULTIPLE = 1;');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const [name, change] of [[FILE, perVisitor], [PLANE_FILE, planeTypesTogether]]) {
    const file = join(process.argv[2], name);
    writeFileSync(file, change(readFileSync(file, 'utf8')));
  }
  console.log('visitor-limit: each visitor has an allowance of their own');
}
