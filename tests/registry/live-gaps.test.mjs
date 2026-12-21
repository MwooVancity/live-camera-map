// The live gap check must fail on a refused request nobody explained, and pass on the ones we explained (owner 12-20).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isSurprise } from '../../ops/deploy/live-gaps-rules.mjs';
const allow = JSON.parse(readFileSync(new URL('../../data/proxy-allowlist.json', import.meta.url), 'utf8'));
assert.equal(isSurprise(404, '/assets/new-engine-file-abc.js', allow), true, 'a missing engine file is a surprise');
assert.equal(isSurprise(403, '/api/some-new-route', allow), true, 'a new refused route is a surprise');
assert.equal(isSurprise(500, '/api/satellites/classified', allow), true, 'an expected path with another status is a surprise');
assert.equal(isSurprise(403, '/assets/cable-geo-i2PzBJi6.json', allow), false, 'licence-blocked cables are expected');
assert.equal(isSurprise(403, '/api/inaturalist/grid', allow), false, 'deny-list routes are expected');
assert.equal(isSurprise(502, '/api/terrain/heights?points=1,2', allow), false, 'a data source failing is expected');
assert.equal(isSurprise(503, '/api/adsbdb/type/a04243', allow), false, 'a busy aircraft-type source is expected');
assert.equal(isSurprise(404, '/api/adsbdb/type/a04243', allow), true, 'a missing aircraft-type route is a surprise');
assert.equal(isSurprise(503, '/api/some-other-route', allow), true, 'a 503 elsewhere is a surprise');
assert.equal(isSurprise(429, '/api/terrain/heights?points=1,2', allow), false, 'the terrain limit is expected');
assert.equal(isSurprise(429, '/api/adsbdb/type/a5d1b9', allow), false, 'the aircraft-type lookup limit is expected');
assert.equal(isSurprise(429, '/api/adsbdb/other', allow), true, 'a 429 on another adsbdb route is a surprise');
assert.equal(isSurprise(429, '/api/news/feed', allow), true, 'a 429 on another route is a surprise');
console.log('live-gaps rules OK');
