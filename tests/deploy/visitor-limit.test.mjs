// 01-01: one visitor must not use up the allowance of the next. Runs the engine's own module, changed as the image build changes it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FILE, PLANE_FILE, perVisitor, planeTypesTogether } from '../../ops/deploy/visitor-limit.mjs';

const root = new URL('../../', import.meta.url), read = (p) => readFileSync(new URL(p, root), 'utf8');
const source = read('gev/' + FILE);
// imports made absolute, so the module runs from memory and nothing is written beside the engine
const load = (code) => import('data:text/javascript,' + encodeURIComponent(code.replace(/from '(\.[^']+)'/g, (_, p) => `from '${new URL(p, new URL('gev/' + FILE, root))}'`)));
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

test('the command of the image build really changes both files in the engine folder it is given', () => {
  const d = mkdtempSync(join(tmpdir(), 'visitor-')), run = () => execFileSync(process.execPath, [fileURLToPath(new URL('ops/deploy/visitor-limit.mjs', root)), d], { stdio: 'pipe' });
  try {
    for (const f of [FILE, PLANE_FILE]) { mkdirSync(dirname(join(d, f)), { recursive: true }); cpSync(new URL('gev/' + f, root), join(d, f)); }
    run();
    assert.equal(readFileSync(join(d, FILE), 'utf8'), perVisitor(source));
    assert.equal(readFileSync(join(d, PLANE_FILE), 'utf8'), planeTypesTogether(read('gev/' + PLANE_FILE)));
    assert.throws(run, 'a file it does not know stops the build');
  } finally { rmSync(d, { recursive: true, force: true }); }
});

test('plane types: all visitors together stay under the 512 a minute at which adsbdb.com refuses our server, and one visitor alone gets the 300 his first minute needs', () => {
  const map = read('ops/deploy/docker-compose.yml').replaceAll('\r', '').split(/\n  (?=[a-z-]+:\n)/).find((s) => s.startsWith('gev:'));
  const each = Number(/^ {6}GEV_RATELIMIT_ADSBDB_PER_MIN: "(\d+)"$/m.exec(map)?.[1]), ours = planeTypesTogether(read('gev/' + PLANE_FILE));
  assert.match(ours, /globalMax: perClientMax \* ADSBDB_GLOBAL_MULTIPLE,/);
  const together = each * Number(/ADSBDB_GLOBAL_MULTIPLE = (\d+);/.exec(ours)[1]);
  assert.ok(each >= 300 && together < 512, `${each} each, ${together} together`);
  assert.throws(() => planeTypesTogether(ours), /not as we know it/);
});
