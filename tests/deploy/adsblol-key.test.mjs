import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { withKey, withBrake, keyFrom } from '../../ops/deploy/adsblol-key.mjs';

const read = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');

test('the adsb.lol key goes to api.adsb.lol only, keeping the other headers', async () => {
  const seen = [];
  const f = withKey(async (u, init) => { seen.push([String(u), init?.headers && new Headers(init.headers)]); }, 'K');
  await f('https://api.adsb.lol/v2/mil', { headers: { 'User-Agent': 'x' } });
  await f('https://api.adsb.lol.evil.net/v2/mil');
  await f('http://api.adsb.lol/v2/mil');
  await f('https://opensky-network.org/api/states/all');
  assert.equal(seen[0][1].get('x-api-key'), 'K');
  assert.equal(seen[0][1].get('user-agent'), 'x');
  for (const [, h] of seen.slice(1)) assert.equal(h, undefined);
  const plain = async () => 1;
  assert.equal(withKey(plain, ''), plain);
});

test('the brake: shared answer, daily stop, and silence after a 429', async () => {
  let calls = 0, status = 200, t = Date.UTC(2027, 0, 1);
  const f = withBrake(async () => { calls++; return new Response('x', { status, headers: { 'retry-after': '120' } }); }, { perDay: 3, now: () => t });
  const mil = 'https://api.adsb.lol/v2/mil';
  assert.equal(await (await f(mil)).text(), 'x'); assert.equal(await (await f(mil)).text(), 'x');
  assert.equal(calls, 1);
  t += 181_000; status = 429; await f(mil); assert.equal(calls, 2);
  t += 60_000; assert.equal((await f(mil)).status, 429); assert.equal(calls, 2);
  t += 61_000; status = 200; await f(mil); assert.equal(calls, 3);
  t += 181_000; assert.equal((await f(mil)).status, 429); assert.equal(calls, 3);
  t += 86_400_000; await f(mil); assert.equal(calls, 4);
});

test('a bad secret is never put in a header, and the key never follows a redirect', async () => {
  const plain = async () => 1;
  assert.equal(withKey(plain, 'A\nB'), plain);
  assert.equal(withKey(plain, 'A\u{1F600}'), plain);
  let init;
  await withKey(async (u, i) => { init = i; }, 'K')('https://api.adsb.lol/v2/mil');
  assert.equal(init.redirect, 'error');
});

test('the brake: a refused answer can be cancelled, the hour is capped, a burst of 429s costs one request', async () => {
  let calls = 0;
  const refusing = withBrake(async () => { calls++; return new Response('x', { status: 429 }); });
  const all = await Promise.all([1, 2, 3, 4, 5].map((n) => refusing(`https://api.adsb.lol/v2/lat/${n}`)));
  assert.equal(calls, 1);
  for (const r of all) { assert.equal(r.status, 429); await r.body?.cancel(); }
  let sent = 0;
  const hourly = withBrake(async () => { sent++; return new Response('x'); }, { perHour: 2 });
  for (const n of [1, 2, 3, 4]) await hourly(`https://api.adsb.lol/v2/lat/${n}`);
  assert.equal(sent, 2);
  const one = await hourly('https://api.adsb.lol/v2/lat/1');
  await one.body.cancel();
  assert.equal(await (await hourly('https://api.adsb.lol/v2/lat/1')).text(), 'x');
});

test('the key reaches the engine: deploy, compose and the preload are wired', () => {
  assert.match(read('.github/workflows/server-deploy.yml'), /ADSBLOL_API_KEY: \$\{\{ secrets\.ADSBLOL_API_KEY \}\}/);
  assert.match(read('ops/deploy/docker-compose.yml'), /ADSBLOL_API_KEY: \$\{ADSBLOL_API_KEY:-\}/);
  assert.match(read('ops/deploy/docker-compose.preview.yml'), /NODE_OPTIONS: .*--import \/ga\/ops\/deploy\/adsblol-key\.mjs/);
});

test('the whole pasted key page works as the secret', () => {
  assert.equal(keyFrom("Key\n…x_9\ncurl \\\n  -H 'x-api-key: sk-lol-Ab-C_9' \\\n  'x'\nOn a 429 $PATH"), 'sk-lol-Ab-C_9');
  assert.equal(keyFrom(' sk-lol-Ab-C_9\n'), 'sk-lol-Ab-C_9');
  assert.equal(keyFrom(' other '), 'other');
  assert.equal(keyFrom(undefined), '');
});
