import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { withKey } from '../../ops/deploy/adsblol-key.mjs';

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

test('the key reaches the engine: deploy, compose and the preload are wired', () => {
  assert.match(read('.github/workflows/server-deploy.yml'), /ADSBLOL_API_KEY: \$\{\{ secrets\.ADSBLOL_API_KEY \}\}/);
  assert.match(read('ops/deploy/docker-compose.yml'), /ADSBLOL_API_KEY: \$\{ADSBLOL_API_KEY:-\}/);
  assert.match(read('ops/deploy/docker-compose.preview.yml'), /NODE_OPTIONS: .*--import \/ga\/ops\/deploy\/adsblol-key\.mjs/);
});
