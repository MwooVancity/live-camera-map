// The REAL nginx running the repo's ops/proxy/nginx.allowlist.conf (a few lines changed: port, upstream, paths) in front of a stub
// that echoes the raw request line it receives. Needs an nginx binary: NGINX_BIN, else `nginx` on PATH. A missing binary FAILS (never a silent pass).
// CI: tests.yml installs nginx with apt. Laptop: set NGINX_BIN to an nginx.exe. Run: node --test tests/security/real-nginx.test.mjs
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import http from 'node:http';
import net from 'node:net';

const NGX = process.env.NGINX_BIN || 'nginx', PORT = 18480, UP = 18481;
const dir = mkdtempSync(join(tmpdir(), 'nginx-allow-'));
let proc, stub, hits = 0, planes = null, big = null;
const raw = (text) => new Promise((res) => { const s = net.connect(PORT, '127.0.0.1'); let d = ''; s.on('data', (c) => (d += c)); s.on('close', () => res(d)); s.on('error', () => res(d)); s.write(text); setTimeout(() => s.destroy(), 1500); });
const get = async (path, method = 'GET') => { const d = await raw(`${method} ${path} HTTP/1.1\r\nHost: t\r\nConnection: close\r\n\r\n`); return { st: /^HTTP\/1\.1 (\d+)/.exec(d)?.[1], d }; };
const enc = (u) => '/api/gbfs/' + encodeURIComponent(u); // exactly what the engine's bike share layer sends

before(async () => {
  for (const port of [PORT, UP]) await new Promise((ok, no) => { const c = net.connect(port, '127.0.0.1'); c.on('connect', () => { c.destroy(); no(new Error('port ' + port + ' is already in use: a leftover server would answer instead of this config')); }); c.on('error', ok); });
  for (const d of ['conf', 'logs', 'temp']) mkdirSync(join(dir, d), { recursive: true });
  let conf = readFileSync(new URL('../../ops/proxy/nginx.allowlist.conf', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  for (const [a, b] of [['listen 8080;', `listen ${PORT};`], ['proxy_pass http://172.31.250.2:4173;', `proxy_pass http://127.0.0.1:${UP};`], ['access_log /dev/stdout;', 'access_log logs/access.log;'], ['proxy_cache_path /var/cache/nginx/frames', 'proxy_temp_path temp/proxy; proxy_cache_path temp/frames'], ['proxy_cache_path /var/cache/flights', 'proxy_cache_path temp/flights'], ['proxy_cache_valid 200 95s;', 'proxy_cache_valid 200 1s;']]) { assert.ok(conf.includes(a), 'conf line moved: ' + a); conf = conf.replaceAll(a, b); }
  writeFileSync(join(dir, 'conf/nginx.conf'), 'pid logs/nginx.pid;\nerror_log logs/error.log;\n' + conf);
  stub = http.createServer((q, r) => { hits++; r.setHeader('x-raw-url', q.url); if (planes && q.url.startsWith('/api/flights')) return planes(q, r); if (big && q.url.startsWith('/api/cctv/media/')) return big(r); if (q.url === '/cesium/Cesium.js') { r.writeHead(200, { 'Content-Type': 'text/javascript', 'Content-Encoding': 'br', Vary: 'Accept-Encoding', ETag: 'W/"9-1"', 'Content-Length': 2000 }); return r.end('P'.repeat(2000)); } r.end('UPSTREAM'); }).listen(UP);
  execFileSync(NGX, ['-p', dir, '-c', 'conf/nginx.conf', '-t'], { stdio: 'pipe' }); // throws when the binary is missing or the config is bad
  proc = spawn(NGX, ['-p', dir, '-c', 'conf/nginx.conf', '-g', 'daemon off;'], { stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 1500));
});
after(() => { try { execFileSync(NGX, ['-p', dir, '-c', 'conf/nginx.conf', '-s', 'stop'], { stdio: 'ignore' }); } catch { /* already gone */ } proc?.kill(); stub?.close(); });

for (const u of ['https://gbfs.lyft.com/gbfs/2.3/bkn/en/station_information.json', 'https://toronto.publicbikesystem.net/customer/gbfs/v2/en/station_status.json', 'https://api.entur.io/mobility/v2/gbfs/v2/kolumbus/station_status.json'])
  test(`real nginx serves bike share and hands the engine the raw address: ${u.slice(8, 40)}`, async () => {
    const g = await get(enc(u)); assert.equal(g.st, '200'); assert.ok(g.d.includes('x-raw-url: ' + enc(u)), 'the upstream must see the encoded path unchanged');
    assert.equal((await get(enc(u), 'HEAD')).st, '200'); assert.equal((await get(enc(u), 'POST')).st, '403');
  });
const good = 'https://gbfs.lyft.com/gbfs/2.3/bkn/en/station_information.json';
for (const [why, uri] of [
  ['an unlisted host', enc('https://evil.example/x/station_information.json')], ['encoded dot segments', '/api/gbfs/https%3A%2F%2Fgbfs.lyft.com%2Fa%2F%2e%2e%2Fstation_information.json'],
  ['a query string', enc(good) + '?a=b'], ['an encoded newline at the end', enc(good) + '%0a'], ['double encoding', '/api/gbfs/https%253A%252F%252Fgbfs.lyft.com%252Fx%252Fstation_information.json'],
  ['an encoded CRLF', enc(good) + '%0d%0aX:1'], ['lowercase hex of the colon', '/api/gbfs/https%3a%2F%2Fgbfs.lyft.com%2Fx%2Fstation_information.json'], ['an encoded backslash', enc(good).replace('%2Fbkn', '%5Cbkn')],
  ['the bare route', '/api/gbfs'], ['a percent in another route', '/api/weather%2Fx'],
]) test(`real nginx denies: ${why}`, async () => { const r = await get(uri); assert.ok(r.st === '403' || r.st === '400', `${uri} -> ${r.st}`); assert.ok(!/UPSTREAM/.test(r.d), 'the stub upstream must never see it'); });
for (const u of ['/api/military/track?hex=abc123', '/api/overpass/status', '/api/geocode/status', '/api/transit/trail/mbta/y%3A12%20b%2B'])
  test(`real nginx serves ${u}`, async () => { assert.equal((await get(u)).st, '200'); assert.equal((await get(u, 'POST')).st, '403'); });
for (const id of ['%2e%2e', '%2E', 'a%2Fb', 'a%5Cb', 'a%252e', 'a%0a', 'a%00', 'a%7F', 'a%2f', '..', 'a/%41', 'a%4'])
  test(`real nginx denies transit trail id ${id}`, async () => { const r = await get('/api/transit/trail/mbta/' + id); assert.ok(r.st === '403' || r.st === '400', r.st); assert.ok(!/UPSTREAM/.test(r.d)); });
for (const u of ['/api/adsbdb/route/BAW1', '/api/cctv/frame/drivebc-1', '/api/cctv/media/nyc-1', '/api/library/tile/lee-county-fl/1/1/1', '/api/google/tiles-token'])
  test(`real nginx denies (licence) ${u}`, async () => { assert.equal((await get(u)).st, '403'); });
for (const u of ['/api/cctv/frame/austin-1', '/api/cctv/media/tfl-1/seg_1.ts', '/api/flights/track?icao24=abc123', '/api/geocode?q=a', '/api/library/tile/ngmdb-mapview-detail/1/1/1'])
  test(`real nginx serves (opened 12-23) ${u}`, async () => { assert.equal((await get(u)).st, '200'); });
test('real nginx: POST reaches overpass and nothing else new', async () => {
  const post = (p) => raw(`POST ${p} HTTP/1.1\r\nHost: t\r\nContent-Length: 2000\r\nConnection: close\r\n\r\n${'x'.repeat(2000)}`);
  assert.match(await post('/api/overpass'), /^HTTP\/1\.1 200 /);
  for (const p of ['/api/geocode', '/api/setup/keys', '/api/overpass/x']) assert.match(await post(p), /^HTTP\/1\.1 403 /, p);
});
// 12-30: the engine holds an abandoned video about 15 s and has few places for the whole site (two, eight since 01-01), so closing one must reach it.
test('real nginx: closing a camera video reaches the engine, and DELETE reaches nothing else', async () => {
  const close = '/api/cctv/media/tfl-1?lease=0a1b2c3d-0000-4000-8000-000000000000';
  const r = await get(close, 'DELETE'); assert.equal(r.st, '200'); assert.ok(r.d.includes('x-raw-url: ' + close));
  for (const p of ['/', '/api/cctv/media/', '/api/cctv/media/tfl-1/seg_1.ts', '/api/cctv/media/nyc-1', '/api/cctv/frame/tfl-1', '/api/cctv/stream/tfl-1', '/api/setup/keys', '/api/library']) assert.equal((await get(p, 'DELETE')).st, '403', p);
});
// 01-01: nginx kept what a slow viewer had not taken yet in its temp folder, which is memory on the server. Now the engine waits for him.
test('real nginx: a viewer who does not read is not stored for', async () => {
  const size = 40 * 1024 * 1024; let sent = false, slow;
  big = (r) => { r.writeHead(200, { 'Content-Length': size }); r.end(Buffer.alloc(size), () => { sent = true; }); };
  try {
    slow = net.connect(PORT, '127.0.0.1'); slow.on('error', () => {}); slow.pause();
    slow.write('GET /api/cctv/media/tfl-1/seg_1.ts?session=a HTTP/1.1\r\nHost: t\r\nConnection: close\r\n\r\n');
    await new Promise((r) => setTimeout(r, 2000)); assert.equal(sent, false, 'the engine still holds the piece');
    let got = 0; slow.on('data', (c) => { got += c.length; }); slow.resume();
    await new Promise((r) => slow.on('close', r)); assert.ok(got > size, 'and he gets all of it once he reads');
  } finally { big = null; slow?.destroy(); }
});
// 12-30: the engine has its own limits on these routes; ours were tighter and refused visitors it would have answered.
test('real nginx: one busy visitor is not refused by us where the engine would answer', async () => {
  for (const [p, method, n] of [['/api/overpass', 'POST', 90], ['/api/geocode?q=a', 'GET', 30], ['/api/flights/track?icao24=abc123', 'GET', 30], ['/api/mapillary/tiles/coverage/14/1/1', 'GET', 600]])
    for (let i = 0; i < n; i += 30) for (const r of await Promise.all(Array.from({ length: 30 }, () => get(p, method)))) assert.equal(r.st, '200', p);
});
test('real nginx: one camera picture is fetched once for two viewers, cache-buster ignored', async () => {
  const before = hits;
  for (const t of [1, 2]) assert.equal((await get('/api/cctv/frame/hk-cache?t=' + t)).st, '200');
  assert.equal(hits - before, 1);
});
test('real nginx: planes are asked for once for everyone, a refusal shows the last good copy, a regional stand-in is never kept', async () => {
  const answer = (status, reason, body) => (q, r) => { r.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Accept-Encoding', 'X-OpenSky-Auth-Reason': reason, 'x-asked-encoding': q.headers['accept-encoding'] ?? 'none' }); r.end(body); };
  const ask = (q, enc = '') => raw(`GET /api/flights${q} HTTP/1.1\r\nHost: t\r\n${enc && `Accept-Encoding: ${enc}\r\n`}Connection: close\r\n\r\n`);
  const expire = () => new Promise((r) => setTimeout(r, 2100));
  try {
    planes = answer(200, 'opensky_cooldown_regional_fallback', 'REGION'); // cold start into a refusal: nothing good to keep yet
    assert.match(await ask('?lat=1&lon=1'), /REGION/);
    planes = answer(200, 'oauth_ok', 'WORLD');
    const before = hits;
    for (const d of [await ask('?lat=1&lon=2'), await ask('?lat=50&lon=9'), await ask('')]) assert.match(d, /^HTTP\/1\.1 200 [\s\S]*x-asked-encoding: none[\s\S]*WORLD/);
    assert.match(await ask('', 'gzip, br'), /^HTTP\/1\.1 200 /);
    assert.equal(hits - before, 1, 'one request for four visitors, whatever they look at or accept');
    await expire();
    planes = answer(429, 'rate_limited', 'REFUSED');
    assert.match(await ask('?lat=1&lon=2'), /^HTTP\/1\.1 200 [\s\S]*WORLD/);
    planes = answer(200, 'opensky_cooldown_regional_fallback', 'REGION');
    assert.match(await ask('?lat=1&lon=2'), /REGION/);
    planes = answer(502, 'proxy_error', 'DOWN');
    assert.match(await ask('?lat=70&lon=70'), /WORLD/, 'the stand-in did not replace the worldwide copy');
    planes = answer(200, 'oauth_ok', 'NEWER');
    assert.match(await ask(''), /NEWER/);
    assert.match(await raw('POST /api/flights HTTP/1.1\r\nHost: t\r\nContent-Length: 0\r\nConnection: close\r\n\r\n'), /^HTTP\/1\.1 403 /);
    planes = answer(200, 'oauth_ok', 'TRACK');
    assert.match(await raw('GET /api/flights/track?icao24=abc123 HTTP/1.1\r\nHost: t\r\nConnection: close\r\n\r\n'), /TRACK/, 'one plane\'s track is not the shared copy');
    const head = await ask('');
    for (const h of [/^strict-transport-security:/gim, /^x-robots-tag:/gim, /^content-security-policy:/gim]) assert.equal((head.match(h) || []).length, (await raw('GET / HTTP/1.1\r\nHost: t\r\nConnection: close\r\n\r\n')).match(h)?.length ?? 0, String(h));
  } finally { planes = null; }
});
// Every path in data/exclusion-map.json and data/proxy-allowlist.json through the real nginx, all 7 methods, then ways to dress up a refused path.
const data = (f) => JSON.parse(readFileSync(new URL('../../data/' + f, import.meta.url), 'utf8'));
const refused = async (path, method = 'GET') => { const r = await get(path, method); assert.ok(['400', '403', '405'].includes(r.st) && !/x-raw-url|UPSTREAM/i.test(r.d), `${method} ${path} -> ${r.st}`); };
const METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'];
test('real nginx refuses every restricted path with every method', async () => {
  const allow = data('proxy-allowlist.json');
  const paths = new Set([...data('exclusion-map.json').groups.flatMap((g) => g.probePaths), ...allow.deny.map((d) => d.probe), '/api/setup/status', '/api/setup/keys', '/mcp', '/mcp.json',
    '/api/openai/chat', '/api/gemini/chat', '/api/realtime/token', '/@fs/etc/passwd', '/@fs/app/.env', '/.env', '/.git/config', '/vite.config.js', '/package.json', '/api', '/api/does-not-exist']);
  for (const p of paths) for (const m of METHODS) await refused(p, m);
});
test('real nginx serves every allowed route with its listed methods only', async () => {
  const { routes } = data('proxy-allowlist.json');
  for (const { probe } of routes) for (const m of METHODS) {
    if (!routes.some((r) => r.methods.includes(m) && new RegExp(r.pattern).test(probe))) { await refused(probe, m); continue; }
    const r = await get(probe, m); assert.equal(r.st, '200', `${m} ${probe} -> ${r.st}`);
  }
});
test('real nginx refuses a restricted path however it is dressed up', async () => {
  for (const t of ['/api/setup/keys', '/mcp', '/api/library/data/cctv-florida-fl511', '/@fs/etc/passwd', '/api/regional-brief']) {
    const s = t.slice(1), last = (x) => t.replace(/\/([^/]+)$/, x);
    for (const p of [t.replace(/^\/(.)/, (_, c) => '/%' + c.charCodeAt(0).toString(16)), t.replace(/\//g, '%2f'), t.replace(/\/(?!$)/g, '%2F'), '/' + t, last('//$1'), last(';a=b/$1'), t + '/', t.toUpperCase(), t + ';x=1',
      t + '%00', t + '%00.js', t + '%3f', t + '%23', t + '#/share/', t + '%e2%80%8b', '/./' + s, '/share/../' + s, '/share/%2e%2e/' + s, '/share/..%2f' + s, '/share/%2e%2e%2f' + s, '/share/.%2e/' + s, '/api/weather/../' + s,
      '/api/weather/%2e%2e/' + s, '/api/weather;/../' + s, '/icons/%2e%2e/' + s, '/icons/%5c..%5c' + s, '/icons\\..\\' + s, t + '?/api/weather', t + '?x=/', 'http://evil.example' + t, s]) for (const m of ['GET', 'POST', 'HEAD']) await refused(p, m);
  }
  for (const a of ['/api/weather', '/api/cctv/sources', '/share/AQc', '/api/library'])
    for (const p of [a.toUpperCase(), '/' + a, a + '/', a + '/x/..', a + ';x=1', a.replace(/^\/(.)/, (_, c) => '/%' + c.charCodeAt(0).toString(16))]) await refused(p);
  assert.equal((await get('/?/../api/setup/keys')).st, '200', 'a query cannot change the route, so it is not refused');
});
test('real nginx denies a dot feed before an encoded trail id', async () => { assert.equal((await get('/api/transit/trail/../a%3Ab')).st, '403'); });
test('real nginx: a raw newline cannot smuggle a second path past the allowlist', async () => {
  const d = await raw(`GET /api/gbfs/x\nGET ${enc(good)} HTTP/1.1\r\nHost: t\r\nConnection: close\r\n\r\n`);
  assert.ok(!/UPSTREAM/.test(d), d.slice(0, 80));
});
test('real nginx: refused and served answers each carry HSTS and X-Robots-Tag exactly once', async () => {
  for (const [path, method, st] of [['/api/adsbdb/route/BAW1', 'GET', '403'], ['/', 'POST', '403'], ['/a//b', 'GET', '403'], ['/', 'GET', '200']]) {
    const r = await get(path, method); assert.equal(r.st, st, path);
    for (const h of [/^strict-transport-security:/gim, /^x-robots-tag:/gim]) assert.equal((r.d.match(h) || []).length, 1, `${method} ${path} ${h}`);
  }
});
test('real nginx: about, privacy and sources go to our own site, any other unknown address gets a page with a way back, and neither reaches the engine', async () => {
  const once = (d, name) => assert.equal(d.split(new RegExp(`\\r\\n${name}:`, 'i')).length, 2, name), before = hits;
  for (const name of ['about', 'privacy', 'sources']) for (const tail of ['', '/', '?x=1']) { const r = await get(`/${name}${tail}`); assert.equal(r.st, '302'); assert.match(r.d, new RegExp(`\\r\\nLocation: https://godsatlas\\.com/${name}/\\r\\n`)); once(r.d, 'strict-transport-security'); once(r.d, 'x-robots-tag'); assert.equal((await get(`/${name}${tail}`, 'HEAD')).st, '302'); }
  for (const [path, method] of [['/nothing'], ['/privacy/x'], ['/privacyx'], ['/src/'], ['/mcp'], ['/api/privacy'], ['/privacy', 'POST'], ['/nothing', 'POST']]) { const r = await get(path, method); assert.equal(r.st, '403', path); assert.match(r.d, /PROXY_DENY not-allowlisted/); assert.match(r.d, /<a [^>]*href=\/>Open the map<\/a>/); assert.match(r.d, /\r\nContent-Type: text\/html\r\n/); once(r.d, 'strict-transport-security'); once(r.d, 'x-robots-tag'); }
  for (const [path, said] of [['/privacy/../api', 'non-canonical-path'], ['//about', 'non-canonical-path'], ['/api/cctv/frame/drivebc-1', 'restricted-asset']]) { const r = await get(path); assert.equal(r.st, '403'); assert.match(r.d, new RegExp(`PROXY_DENY ${said}`)); assert.doesNotMatch(r.d, /Open the map/, 'the other refusals stay as they are'); }
  assert.equal(hits, before, 'nothing of this reached the engine');
});
test('real nginx: a 403 of the engine stays the engine\'s own answer', async () => {
  planes = (q, r) => { r.statusCode = 403; r.end('ENGINE SAYS NO'); };
  try { const r = await get('/api/flights/track?icao24=abc123'); assert.equal(r.st, '403'); assert.match(r.d, /ENGINE SAYS NO/); assert.doesNotMatch(r.d, /PROXY_DENY|Open the map/); } finally { planes = null; }
});

test('real nginx: plain http through the tunnel is redirected to https; https and no header (health checks) are served', async () => {
  const ask = (proto) => raw(`GET /?a=1 HTTP/1.1\r\nHost: t\r\n${proto ? `X-Forwarded-Proto: ${proto}\r\n` : ''}Connection: close\r\n\r\n`);
  assert.match(await ask('http'), /^HTTP\/1\.1 301 [\s\S]*\r\nLocation: https:\/\/t\/\?a=1\r\n/);
  for (const p of ['https', '']) assert.match(await ask(p), /^HTTP\/1\.1 200 /);
});
// 01-01, batch 22: the engine sends files packed with brotli; nginx must hand them on as they are, never pack them a second time.
test('real nginx: a file that comes packed goes through untouched', async () => {
  const d = await raw('GET /cesium/Cesium.js HTTP/1.1\r\nHost: t\r\nAccept-Encoding: br, gzip\r\nConnection: close\r\n\r\n');
  assert.match(d, /^HTTP\/1\.1 200 /); assert.deepEqual(d.match(/^content-encoding: .*$/gim), ['Content-Encoding: br']); assert.match(d, /^vary: accept-encoding\r$/im); assert.match(d, /^etag: W\/"9-1"\r$/im); assert.ok(d.endsWith('P'.repeat(2000)));
});
