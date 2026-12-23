// The 12-23 launch blockers: privacy link, https, a reason for a refused camera picture, no "LOAD FAILED".
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { rebrand, rebrandDist, OPEN_PICTURES, NO_PICTURE } from '../../ops/deploy/rebrand-dist.mjs';

const read = (p) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');

test('the built map links to the privacy page, once, and the site has that page', () => {
  const d = mkdtempSync(join(tmpdir(), 'lb-'));
  try {
    writeFileSync(join(d, 'index.html'), '<html><head></head><body></body></html>');
    rebrandDist(d); rebrandDist(d);
    const html = readFileSync(join(d, 'index.html'), 'utf8');
    assert.equal(html.split('href="https://godsatlas.com/privacy/"').length, 2);
    assert.ok(existsSync(new URL('../../site/src/pages/privacy/index.astro', import.meta.url)));
  } finally { rmSync(d, { recursive: true, force: true }); }
});

test('plain http through the tunnel is sent to https; a request without the header is not', () => {
  assert.match(read('ops/proxy/nginx.allowlist.conf'), /if \(\$http_x_forwarded_proto = "http"\) \{ return 301 https:\/\/\$host\$request_uri; \}/);
});

test('a refused camera gets a drawing with the reason and no request; an open one keeps its address', () => {
  // the shape the minifier really emits (59305665 check)
  const built = 'function f(e,o){const s=new URLSearchParams;return o&&s.set("liveOnly","1"),`${P}/${encodeURIComponent(e.id)}?${s.toString()}`}';
  const url = new Function('P', `${rebrand(built)};return f`)('/api/cctv/frame');
  assert.equal(url({ id: 'hk-1' }), '/api/cctv/frame/hk-1?');
  assert.equal(url({ id: 'tfl-1' }), '/api/cctv/frame/tfl-1?');
  assert.equal(url({ id: 'drivebc-1' }), NO_PICTURE);
  assert.match(decodeURIComponent(NO_PICTURE), /Picture not shown: not licensed/);
  assert.ok(!NO_PICTURE.includes('?') && NO_PICTURE.endsWith('#'));
  assert.ok(read('ops/proxy/nginx.allowlist.conf').includes(`/api/cctv/(frame|stream|media)/(${OPEN_PICTURES.slice(4, -1)})`), 'picture list differs from the proxy');
  const kind = new Function('r', 'return ' + rebrand('r.headers.get(`x-cctv-source`)'));
  assert.equal(kind({ url: 'data:x', headers: new Headers() }), 'synthetic');
  assert.equal(kind({ url: 'https://x/', headers: new Headers() }), null);
});

test('a provider that does not answer reads as temporarily unavailable, key and value alike', () => {
  assert.equal(rebrand('{error:"LOAD FAILED"},{"LOAD FAILED":`LOAD FAILED`}'), '{error:"TEMPORARILY UNAVAILABLE"},{"TEMPORARILY UNAVAILABLE":`TEMPORARILY UNAVAILABLE`}');
});
