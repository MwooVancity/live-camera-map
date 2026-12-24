// Google Analytics only after Accept (Mike 12-23): the real script is run against a small stand-in page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { rebrandDist, FIRST_VISIT_JS } from '../../ops/deploy/rebrand-dist.mjs';

const read = (p) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

function page({ stored = null, search = '', cookies = [] } = {}) {
  const added = [], jar = new Set(cookies), store = new Map(stored ? [['ga:consent', stored]] : []), buttons = {};
  let bar = null, reloads = 0;
  const el = (tag) => ({ tag, setAttribute() {}, append(...kids) { for (const k of kids) if (k.tag === 'button') buttons[k.textContent] = k; }, addEventListener(_, f) { this.click = f; }, remove() { bar = null; } });
  const document = {
    readyState: 'complete', createElement: el, addEventListener() {},
    head: { appendChild: (e) => added.push(e) }, body: { appendChild: (e) => { bar = e; } },
    getElementById: () => bar,
    get cookie() { return [...jar].map((n) => n + '=1').join('; '); },
    set cookie(v) { assert.match(v, /max-age=0/, 'the script only ever deletes cookies'); jar.delete(v.split('=')[0]); },
  };
  const window = {}; window.top = window;
  const location = { search, origin: 'https://live.godsatlas.com', pathname: '/', hostname: 'live.godsatlas.com', reload: () => reloads++ };
  new Function('window', 'document', 'location', 'localStorage', read('site/public/ga-consent.js'))(window, document, location, { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) });
  return { window, added, jar, store, asked: () => !!bar, press: (l) => buttons[l].click(), reloads: () => reloads };
}

test('nothing is loaded before Accept, Google loads after it, and the choice is remembered', () => {
  const p = page();
  assert.ok(p.asked());
  assert.equal(p.added.length, 0, 'no request before Accept');
  assert.equal(p.window.dataLayer, undefined);
  p.press('Accept');
  assert.deepEqual(p.added.map((s) => s.src), ['https://www.googletagmanager.com/gtag/js?id=G-JHTDLK1698']);
  assert.equal(p.store.get('ga:consent'), 'yes');
  assert.ok(!p.asked());
  const again = page({ stored: 'yes' });
  assert.ok(!again.asked() && again.added.length === 1);
});

test('No thanks loads nothing, then and on the next visit', () => {
  const p = page();
  p.press('No thanks');
  const again = page({ stored: 'no' });
  assert.equal(p.added.length + again.added.length, 0);
  assert.ok(!again.asked());
});

test('?analytics=ask withdraws: Google cookies deleted, others kept, nothing loaded', () => {
  const p = page({ stored: 'yes', search: '?analytics=ask', cookies: ['_ga', '_ga_JHTDLK1698', 'other'] });
  assert.ok(p.asked());
  p.press('No thanks');
  assert.deepEqual([...p.jar], ['other']);
  assert.equal(p.added.length, 0);
  assert.equal(p.store.get('ga:consent'), 'no');
});

test('the built map carries the same file, before the engine runs', () => {
  const d = mkdtempSync(join(tmpdir(), 'ga-'));
  try {
    writeFileSync(join(d, 'index.html'), '<html><head></head><body></body></html>');
    rebrandDist(d); rebrandDist(d);
    assert.ok(existsSync(join(d, 'ga-consent.js')));
    assert.equal(readFileSync(join(d, 'index.html'), 'utf8').split('<script src="/ga-consent.js"></script>').length, 2);
  } finally { rmSync(d, { recursive: true, force: true }); }
  assert.match(read('ops/deploy/map.Dockerfile'), /COPY [^\n]*site\/public\/ga-consent\.js/);
  assert.match(read('ops/deploy/map.Dockerfile.dockerignore'), /^!site\/public\/ga-consent\.js$/m);
  assert.match(read('ops/proxy/nginx.allowlist.conf'), /ga-consent\[\.\]js/);
});

test('answering the bar does not stop the first-visit layer list from opening', () => {
  assert.match(FIRST_VISIT_JS, /closest\?\.\('#ga-consent'\)\) return/);
});

test('the proxy adds the Google script host to the engine page policy and leaves the /api/ policy alone', () => {
  const m = /map \$upstream_http_content_security_policy \$page_csp \{[\s\S]*?"~(\^[^"]+)" "([^"]+)";/.exec(read('ops/proxy/nginx.allowlist.conf'));
  assert.ok(m, 'policy rule present');
  const apply = (csp) => csp.replace(new RegExp(m[1]), m[2].replace(/\$(csp_\w+)/g, '$<$1>'));
  const engine = /"(script-src [^"]+)"/.exec(read('gev/build/vite.js'))[1];
  assert.match(apply(`default-src 'self'; ${engine}; connect-src 'self' https:`), /^default-src 'self'; script-src 'self' https:\/\/www\.googletagmanager\.com 'unsafe-eval' [^;]+; connect-src 'self' https:$/);
  assert.equal(apply("default-src 'none'; sandbox"), "default-src 'none'; sandbox");
});

test('the previous address is cut to its site, and the privacy page names every Google host seen', () => {
  const src = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
  assert.match(src('site/public/ga-consent.js'), /page_referrer: from/);
  assert.match(src('site/src/pages/privacy/index.astro'), /<code>www\.google\.com<\/code>/);
});

test('run for real: a share link and a map referrer give Google no position', async () => {
  const { runInNewContext } = await import('node:vm');
  const js = readFileSync(new URL('../../site/public/ga-consent.js', import.meta.url), 'utf8');
  const window = {};
  window.top = window;
  const document = { readyState: 'complete', referrer: 'https://live.godsatlas.com/?lat=49.28&q=me', cookie: '', head: { appendChild() {} }, createElement: () => ({}), addEventListener() {}, getElementById: () => null };
  runInNewContext(js, { window, document, URL, location: { search: '', origin: 'https://live.godsatlas.com', pathname: '/share/Abc123lat49', hostname: 'live.godsatlas.com' }, localStorage: { getItem: () => 'yes' } });
  const set = window.dataLayer.map((a) => [...a]).find((a) => a[0] === 'set')[1];
  assert.deepEqual({ ...set }, { page_location: 'https://live.godsatlas.com/share', page_referrer: 'https://live.godsatlas.com/' });
});
