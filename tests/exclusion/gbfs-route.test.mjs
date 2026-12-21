// Bike share (/api/gbfs): the engine sends an encoded feed address in the path, so our proxy exempts that ONE shape from its percent rule.
// Runs the REAL regex lines of ops/proxy/nginx.allowlist.conf. Run: node --test tests/exclusion/gbfs-route.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const nginx = readFileSync(new URL('../../ops/proxy/nginx.allowlist.conf', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const lines = (header) => { const a = nginx.indexOf(header); assert.ok(a >= 0, header); return nginx.slice(a, nginx.indexOf('\n  }', a)).split('\n').map((l) => /^\s*"~(.*)"\s+1;\s*$/.exec(l)).filter(Boolean).map((m) => new RegExp(m[1])); };
const bad = lines('map $request_uri $bad_path {'), route = lines('map "$request_method $request_uri" $route_ok {');
const allowed = (method, uri) => uri.startsWith('/') && !bad.some((re) => re.test(uri)) && route.some((re) => re.test(`${method} ${uri}`));
const enc = (u) => '/api/gbfs/' + encodeURIComponent(u); // exactly what gev/src/layers/bikeshare/source.js sends

for (const u of ['https://gbfs.lyft.com/gbfs/2.3/bkn/en/station_information.json', 'https://gbfs.bcycle.com/bcycle_indego/station_status.json', 'https://toronto.publicbikesystem.net/customer/gbfs/v2/en/station_information.json',
  'https://gbfs.urbansharing.com/oslobysykkel.no/station_status.json', 'https://api.entur.io/mobility/v2/gbfs/v2/kolumbus/station_status.json', 'https://api.cyclocity.fr/contracts/valence/gbfs/station_information.json', 'https://gbfs.nextbike.net/maps/gbfs/v2/nextbike_bs/en/station_status.json'])
  test(`allowed: ${u}`, () => { assert.ok(allowed('GET', enc(u))); assert.ok(allowed('HEAD', enc(u))); assert.ok(!allowed('POST', enc(u))); });

for (const [why, uri] of [
  ['an unlisted host', enc('https://evil.example/gbfs/station_information.json')],
  ['a lookalike host', enc('https://gbfs.lyft.com.evil.net/x/station_information.json')],
  ['userinfo in the address', enc('https://gbfs.lyft.com@evil.net/x/station_information.json')],
  ['a host with a port', enc('https://gbfs.lyft.com:8443/x/station_information.json')],
  ['http, not https', enc('http://gbfs.lyft.com/x/station_information.json')],
  ['a file that is not a station file', enc('https://gbfs.lyft.com/gbfs/2.3/bkn/en/system_information.json')],
  ['a dot segment', enc('https://gbfs.lyft.com/gbfs/../admin/station_information.json')],
  ['an encoded dot segment', '/api/gbfs/https%3A%2F%2Fgbfs.lyft.com%2Fgbfs%2F%2e%2e%2Fstation_information.json'],
  ['a double slash', enc('https://gbfs.lyft.com//x/station_information.json')],
  ['a query string', enc('https://gbfs.lyft.com/x/station_information.json') + '?a=b'],
  ['a query inside the address', enc('https://gbfs.lyft.com/x/station_information.json?a=1')],
  ['a host that is not in the approved family (Bluebikes)', enc('https://gbfs.bluebikes.com/gbfs/en/station_information.json')],
  ['a lowercase-hex escape of a letter', '/api/gbfs/https%3A%2F%2Fgbfs.lyft.com%2Fgbfs%2F%62kn%2Fstation_information.json'],
  ['Bicing (no licence published)', enc('https://barcelona.publicbikesystem.net/customer/gbfs/v2/en/station_information.json')],
  ['Buenos Aires Ecobici (no licence published, plan item 3)', enc('https://buenosaires.publicbikesystem.net/customer/gbfs/v2/en/station_information.json')],
  ['Zaragoza (no licence published)', enc('https://zaragoza.publicbikesystem.net/customer/gbfs/v2/en/station_information.json')],
  ['a nested publicbikesystem subdomain', enc('https://a.b.publicbikesystem.net/x/station_information.json')],
  ['a trailing newline (PCRE $ would let it pass)', enc('https://gbfs.lyft.com/x/station_information.json') + '\n'],
  ['an encoded newline at the end', enc('https://gbfs.lyft.com/x/station_information.json') + '%0a'],
  ['double encoding', '/api/gbfs/https%253A%252F%252Fgbfs.lyft.com%252Fx%252Fstation_information.json'],
  ['an encoded NUL', enc('https://gbfs.lyft.com/x/station_information.json').replace('station', '%00station')],
  ['lowercase hex of the colon', '/api/gbfs/https%3a%2F%2Fgbfs.lyft.com%2Fx%2Fstation_information.json'],
  ['an encoded CRLF', enc('https://gbfs.lyft.com/x/station_information.json') + '%0d%0aX:1'],
  ['an encoded backslash', enc('https://gbfs.lyft.com/x/station_information.json').replace('%2Fx', '%5Cx')],
  ['the bare route', '/api/gbfs'], ['the bare route with a slash', '/api/gbfs/'],
  ['a percent in another route', '/api/weather%2Fx'], ['an encoded slash after the gbfs route name', '/api%2Fgbfs/https%3A%2F%2Fgbfs.lyft.com%2Fx%2Fstation_information.json'],
]) test(`denied: ${why}`, () => { assert.ok(!allowed('GET', uri), uri); assert.ok(!allowed('HEAD', uri), uri); });
