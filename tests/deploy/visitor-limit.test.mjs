// 01-01: one visitor must not use up the allowance of the next. Runs the engine's own module, changed as the image build changes it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FILE, FIRES_FILE, PLANE_FILE, VIDEO_FILE, firesAtOnce, moreVideo, perVisitor, planeTypes } from '../../ops/deploy/visitor-limit.mjs';

const root = new URL('../../', import.meta.url), read = (p) => readFileSync(new URL(p, root), 'utf8');
const source = read('gev/' + FILE);
// imports made absolute, so the module runs from memory and nothing is written beside the engine
const url = (code, file = FILE) => 'data:text/javascript,' + encodeURIComponent(code.replace(/from '(\.[^']+)'/g, (_, p) => `from '${new URL(p, new URL('gev/' + file, root))}'`)).replaceAll("'", '%27');
const load = (code) => import(url(code));
const PROXY = /GEV_TRUSTED_PROXY_IPS: (\S+)/.exec(read('ops/deploy/docker-compose.yml'))[1];
const from = (peer, visitor) => ({ socket: { remoteAddress: peer }, headers: visitor === undefined ? {} : { 'x-forwarded-for': visitor } });

test('behind our proxy each visitor has an allowance of their own; the site-wide cap stays', async () => {
  process.env.GEV_TRUSTED_PROXY_IPS = PROXY;
  const engine = await load(source), ours = await load(perVisitor(source));
  const second = (m) => { const allow = m.makeRateLimiter({ windowMs: 60_000, max: 90, globalMax: 270 }); for (let i = 0; i < 95; i++) allow(m.clientKey(from(PROXY, '203.0.113.10'))); return allow(m.clientKey(from(PROXY, '198.51.100.20'))); };
  assert.equal(second(engine), false); // the engine's fault: the first visitor empties it for the second
  assert.equal(second(ours), true);
  const allow = ours.makeRateLimiter({ windowMs: 60_000, max: 90, globalMax: 270 }); let passed = 0;
  for (let v = 0; v < 10; v++) for (let i = 0; i < 90; i++) passed += allow(ours.clientKey(from(PROXY, `203.0.113.${v}`))) ? 1 : 0;
  assert.equal(passed, 270, 'ten greedy visitors together never pass the whole-site cap');
});

test('nobody but our proxy can name an address, and no named address becomes this machine', async () => {
  process.env.GEV_TRUSTED_PROXY_IPS = `10.0.0.9, ${PROXY}`;
  const engine = await load(source), ours = await load(perVisitor(source));
  for (const peer of ['198.51.100.7', '127.0.0.1', '::1', '172.31.250.33', '2001:db8::7', undefined]) for (const named of ['203.0.113.10', undefined])
    assert.equal(ours.clientKey(from(peer, named)), engine.clientKey(from(peer, named)), `${peer} naming ${named}`);
  for (const named of [undefined, '', '127.0.0.1', '127.9.9.9', '::1', '::ffff:127.0.0.1', 'local', 'proxied:127.0.0.1', '203.0.113.10, 198.51.100.2', 'a'.repeat(5000)]) {
    assert.equal(ours.clientKey(from(PROXY, named)), PROXY, `named ${String(named).slice(0, 30)}`);
    assert.equal(ours.isLoopbackPeer(ours.clientKey(from(PROXY, named))), false);
  }
  for (const end of ['3:4:5:6', 'ffff::1', ':9']) assert.equal(ours.clientKey(from(PROXY, '2001:db8:1:2:' + end)), '2001:db8:1:2::/64', 'one home, one allowance, whichever of its addresses it uses');
  assert.equal(ours.clientKey(from(PROXY, '2001:db8:1:3::1')), '2001:db8:1:3::/64', 'the neighbour has their own');
  assert.equal(ours.clientKey(from(PROXY, '::ffff:203.0.113.10')), '203.0.113.10');
  assert.equal(ours.clientNetworkKey(from(PROXY, '2001:db8:1:2:3:4:5:6')), '2001:db8:1:2::/64', 'one house, one allowance');
  assert.equal(ours.clientKey(from('::ffff:' + PROXY, '203.0.113.10')), '203.0.113.10');
  process.env.GEV_TRUSTED_PROXY_IPS = '';
  assert.equal(ours.clientKey(from(PROXY, '203.0.113.10')), PROXY, 'no proxy named in the setup: as the engine');
});

test('the image build does it and stops when the engine changed; nginx alone writes the address', () => {
  assert.match(read('ops/deploy/map.Dockerfile').replaceAll('\r', ''), /^RUN node \/ga\/ops\/deploy\/visitor-limit\.mjs \/app$/m);
  assert.throws(() => perVisitor(source.replace('remoteAddress', 'peerAddress')), /clientKey is not as we know it/);
  assert.throws(() => perVisitor(source.replace("import { isIPv6 } from 'node:net';", '')), /clientKey/, 'without it every counted request would fail');
  assert.throws(() => perVisitor(source.replaceAll('clientNetworkKey', 'homeKey')), /clientKey/);
  assert.throws(() => perVisitor(perVisitor(source)), /clientKey/, 'never twice');
  const nginx = read('ops/proxy/nginx.allowlist.conf');
  assert.match(nginx, /proxy_set_header X-Forwarded-For \$visitor;/);
  assert.match(nginx, /map \$http_cf_connecting_ip \$visitor \{ "" \$remote_addr; default \$http_cf_connecting_ip; \}/);
  assert.match(read('ops/deploy/docker-compose.yml'), /ports:\s*\n(?:\s*#[^\n]*\n)*\s*- "127\.0\.0\.1:8080:8080"/); // no way in but the tunnel
});

test('the command of the image build really changes all four files in the engine folder it is given', () => {
  const d = mkdtempSync(join(tmpdir(), 'visitor-')), run = () => execFileSync(process.execPath, [fileURLToPath(new URL('ops/deploy/visitor-limit.mjs', root)), d], { stdio: 'pipe' });
  try {
    for (const f of [FILE, PLANE_FILE, VIDEO_FILE, FIRES_FILE]) { mkdirSync(dirname(join(d, f)), { recursive: true }); cpSync(new URL('gev/' + f, root), join(d, f)); }
    run();
    assert.equal(readFileSync(join(d, FILE), 'utf8'), perVisitor(source));
    assert.equal(readFileSync(join(d, PLANE_FILE), 'utf8'), planeTypes(read('gev/' + PLANE_FILE)));
    assert.equal(readFileSync(join(d, VIDEO_FILE), 'utf8'), moreVideo(read('gev/' + VIDEO_FILE)));
    assert.equal(readFileSync(join(d, FIRES_FILE), 'utf8'), firesAtOnce(read('gev/' + FIRES_FILE)));
    assert.throws(run, 'a file it does not know stops the build');
  } finally { rmSync(d, { recursive: true, force: true }); }
});

test('plane types: adsbdb.com is asked at most 480 times a minute for all visitors together, and a plane already known is free', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1_800_000_000_000 });
  process.env.GEV_TRUSTED_PROXY_IPS = PROXY;
  const code = planeTypes(read('gev/' + PLANE_FILE)), both = code.replace("'../common/rate-limit.js'", () => `'${url(perVisitor(source))}'`), { adsbdbProxy } = await import(url(both, PLANE_FILE)), real = globalThis.fetch;
  const d = mkdtempSync(join(tmpdir(), 'visitor-')); // the engine saves its memory every 15 seconds: never into a folder the next run reads
  let asked = 0, handler; const hex = (n) => n.toString(16).padStart(6, '0');
  globalThis.fetch = async (_, { signal }) => { assert.ok(signal instanceof AbortSignal, 'a provider that never answers is given up'); asked++; return new Response(JSON.stringify({ response: { aircraft: { icao_type: 'B738', type: '737', manufacturer: 'Boeing', registration: 'X' } } })); };
  const ask = (visitor, n) => new Promise((done) => { let status; handler({ ...from(PROXY, visitor), url: '/type/' + hex(n) }, { writeHead: (s) => { status = s; }, end: () => done(status) }); });
  try {
    adsbdbProxy({ cachePath: join(d, 'planes.json') }).configureServer({ middlewares: { use: (_, h) => { handler = h; } } });
    for (let n = 0; n < 300; n++) assert.equal(await ask('203.0.113.1', n), 200, 'one visitor alone gets every type of a first minute');
    for (const v of [2, 3, 4, 5]) for (let n = 0; n < 300; n++) assert.equal(await ask('203.0.113.' + v, n), 200, 'the same planes for the next visitors');
    assert.equal(asked, 300, 'the provider was asked once for each plane');
    const more = []; for (let n = 1000; n < 1400; n++) more.push(await ask('203.0.113.6', n));
    assert.equal(asked, 480); assert.deepEqual([more.filter((s) => s === 200).length, more.filter((s) => s === 503).length], [180, 220]);
    assert.equal(await ask('203.0.113.7', 5), 200, 'a known plane still answers when the minute is full');
    t.mock.timers.tick(59_000);
    assert.equal(await ask('203.0.113.6', 1399), 503, 'a full minute lasts a minute');
    t.mock.timers.tick(2_000);
    for (let n = 1180; n < 1400; n++) assert.equal(await ask('203.0.113.6', n), 200, 'a plane refused in a full minute gets its type in the next one');
    assert.equal(asked, 700);
  } finally { globalThis.fetch = real; rmSync(d, { recursive: true, force: true }); }
  assert.equal(planeTypes(read('gev/' + PLANE_FILE).replace(/\r?\n/g, '\r\n')), code, 'Windows line ends change nothing');
  assert.throws(() => planeTypes(code), /not as we know it/, 'never twice');
  assert.throws(() => planeTypes(read('gev/' + PLANE_FILE).replace('await fetch(url', 'await get(url')), /not as we know it/);
  assert.throws(() => planeTypes(read('gev/' + PLANE_FILE).replace('const inflight = new Map()', 'const waiting = new Map()')), /not as we know it/, 'without it every lookup would fail');
});

test('camera video: eight cameras play at once with sixteen viewers each, and hold at most 256 MB of finished pieces and downloads', async () => {
  const before = read('gev/' + VIDEO_FILE), code = moreVideo(before), never = (_, { signal }) => new Promise((_, no) => signal.addEventListener('abort', () => no(signal.reason)));
  const places = async (m) => {
    const puller = m.createHlsPuller({ fetchImpl: never }); let cameras = 0, viewers = 0;
    try {
      for (; cameras < 50; cameras++) await puller.ensure('cam' + cameras, 'https://example.test/a.m3u8', 'v0');
    } catch (e) { assert.ok(e instanceof m.HlsCapacityError, String(e)); }
    try {
      for (; viewers < 50; viewers++) await puller.ensure('cam0', 'https://example.test/a.m3u8', 'v' + viewers);
    } catch (e) { assert.ok(e instanceof m.HlsCapacityError, String(e)); }
    await puller.shutdown();
    return [cameras, viewers];
  };
  const ours = await import(url(code, VIDEO_FILE));
  assert.deepEqual(await places(await import(url(before, VIDEO_FILE))), [2, 8]);
  assert.deepEqual(await places(ours), [8, 16]);
  const { sessions, sessionBytes, segmentBytes } = ours.HLS_LIMITS;
  assert.ok(sessions * (sessionBytes + segmentBytes) <= 256 * 1024 * 1024);
  assert.throws(() => moreVideo(code), /not as we know them/);
  for (const size of ['segmentBytes: 8', 'sessionBytes: 24']) assert.throws(() => moreVideo(before.replace(size, size + '0')), /work out the memory again/);
});
