// 12-15: a sign-up was started for a site where the owner already had an account. data/accounts.json is the one list
// of owner accounts; each row needs proof (an email or page read), and no password or key value may be stored in it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const f = JSON.parse(readFileSync(new URL('../../data/accounts.json', import.meta.url), 'utf8'));
test('every account row has a service and proof; no secrets stored', () => {
  assert.match(f._rule, /search the owner Gmail/);
  for (const a of f.accounts) {
    assert.ok(a.service && a.proof, `row needs service + proof: ${JSON.stringify(a)}`);
    assert.doesNotMatch(JSON.stringify(a), /@(gmail|outlook|hotmail|yahoo|icloud)\./i, `this repo is public, write 'owner': ${a.service}`);
    assert.doesNotMatch(JSON.stringify(a), /password"\s*:|[A-Za-z0-9]{32,}/, `no password or key value: ${a.service}`);
  }
});
