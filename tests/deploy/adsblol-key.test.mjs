import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { withKey, withBrake } from '../../ops/deploy/adsblol-key.mjs';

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

test('the key reaches the engine: deploy, compose and the preload are wired', () => {
  assert.match(read('.github/workflows/server-deploy.yml'), /ADSBLOL_API_KEY: \$\{\{ secrets\.ADSBLOL_API_KEY \}\}/);
  assert.match(read('ops/deploy/docker-compose.yml'), /ADSBLOL_API_KEY: \$\{ADSBLOL_API_KEY:-\}/);
  assert.match(read('ops/deploy/docker-compose.preview.yml'), /NODE_OPTIONS: .*--import \/ga\/ops\/deploy\/adsblol-key\.mjs/);
});
