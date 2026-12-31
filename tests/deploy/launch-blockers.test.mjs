// The 12-23 launch blockers: privacy link, https, a reason for a refused camera picture, a red banner that says what failed.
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

test('the red banner names the layer with nothing to show, and stays away from a layer that still draws', () => {
  // the engine's banner, as built 12-31 (gev/src/loadingFeedback.js, presentLoadingFeedback)
  const built = 'if(!(e!=null&&e.visible))return null;if(e.phase===`terminal`){var s;if(e.terminal===`cancelled`)return null;let t=e.operation===`disabling`&&e.terminal===`complete`?`LIVE DATA OFF`:e.terminal===`complete`&&((s=e.activeIds)==null?void 0:s.length)===1&&e.activeIds[0]===`military-installations`?`MAPPED SITES LOADED`:{complete:`LOAD COMPLETE`,cancelled:`LOAD CANCELLED`,"key-required":`KEY REQUIRED`,error:`LOAD FAILED`}[e.terminal]||`LOAD COMPLETE`;return{state:e.terminal,label:t,detail:``}}let c=t.active;return c';
  const banner = (code, terminal, records, failedEventIds) => new Function('e', 't', code)({ visible: true, phase: 'terminal', terminal, activeIds: records.map((r) => r.id), failedEventIds }, { active: [], records });
  const gnss = { id: 'gnss', label: 'GNSS Integrity', count: 0, error: 'HTTP 503' }, planes = { id: 'military', label: 'Military Flights', count: 21, error: 'HTTP 503' }, ok = { id: 'flights', label: 'Live Flights', count: 6000 };
  assert.deepEqual(banner(built, 'error', [planes]), { state: 'error', label: 'LOAD FAILED', detail: '' }); // the engine's fault
  const ours = rebrand(built);
  assert.deepEqual(banner(ours, 'error', [ok, planes, gnss]), { state: 'error', label: 'UNAVAILABLE', detail: 'GNSS Integrity' });
  assert.equal(banner(ours, 'error', [gnss, { ...gnss, id: 'x' }]).detail, 'GNSS Integrity +1');
  assert.equal(banner(ours, 'error', [{ id: 'tfr', label: 'TFR', count: 0 }], ['tfr']).detail, 'TFR'); // failed without a note in its stats
  assert.equal(banner(ours, 'error', [ok, planes]), null);
  assert.equal(banner(ours, 'complete', [ok]).label, 'LOAD COMPLETE');
  assert.equal(banner(ours, 'key-required', [{ ...gnss, keyRequired: true }]).label, 'KEY REQUIRED');
  assert.equal(rebrand('{"LOAD FAILED":`LOAD FAILED`}'), '{"UNAVAILABLE":`UNAVAILABLE`}'); // key and value alike, so translations still match
  // a fault left over from a layer that was not part of this load is not named
  assert.equal(new Function('e', 't', ours)({ visible: true, phase: 'terminal', terminal: 'error', activeIds: ['flights'] }, { active: [], records: [ok, gnss] }), null);
  // Cyclones with no storm is healthy: 0 items and no error is never named
  const storms = { id: 'cyclones', label: 'Cyclones', count: 0 };
  assert.equal(banner(ours, 'error', [storms, gnss]).detail, 'GNSS Integrity');
  assert.equal(banner(ours, 'error', [storms]), null);
  // unavailable without an error text is a failure too
  assert.equal(banner(ours, 'error', [{ id: 'buoys', label: 'Buoys', count: 0, unavailable: true }]).detail, 'Buoys');
  // a layer that only lacks its key is not the one that failed
  assert.equal(banner(ours, 'error', [{ id: 'fires', label: 'Fires', count: 0, error: 'no key', keyRequired: true }, gnss], ['fires']).detail, 'GNSS Integrity');
});

test('the built page shows the failed name, which the engine hides, and keeps the banner off Close and Privacy on a phone', () => {
  const engine = read('gev/src/ui/styles/status.css');
  assert.match(engine, /\[data-state='error'\]\s*\)\s*#global-loading-detail \{\s*display: none;/); // no longer hidden there = delete our rule
  const d = mkdtempSync(join(tmpdir(), 'lb-'));
  try {
    writeFileSync(join(d, 'index.html'), '<html><head></head><body></body></html>');
    rebrandDist(d);
    const html = readFileSync(join(d, 'index.html'), 'utf8');
    assert.ok(html.includes('#global-loading-status[data-state=error] #global-loading-detail:not(:empty){display:inline!important}'));
    assert.ok(html.includes('@media (min-height:501px){body.mobile-shell #global-loading-status[data-state=error]{top:58px;max-width:264px}}'));
  } finally { rmSync(d, { recursive: true, force: true }); }
});
