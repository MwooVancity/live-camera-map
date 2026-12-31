// Checks site/public/_headers (Cloudflare Pages format): well-formed, security basics present, caching right, and no CSP that would break the /map/ frame or Astro's inline scripts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const FILE = new URL('../../site/public/_headers', import.meta.url);
const NAME = /^[A-Za-z][A-Za-z0-9-]*$/;
const MAP_HOST = 'https://live.godsatlas.com', ANALYTICS = 'https://static.cloudflareinsights.com';

// Returns { rules: [{ path, set: [[name, value]], detach: [name] }], problems: [] }.
export function parseHeaders(text) {
  const rules = [], problems = [];
  let cur = null;
  text.split(/\r?\n/).forEach((raw, n) => {
    const at = `line ${n + 1}`;
    if (raw.length > 2000) problems.push(`${at}: longer than 2000 characters`);
    if (!raw.trim() || raw.trim().startsWith('#')) return;
    if (!/^\s/.test(raw)) { // a path line
      if (!/^(\/\S*|https:\/\/\S+)$/.test(raw.trim())) { problems.push(`${at}: rule path must start with / : ${raw}`); cur = null; return; }
      cur = { path: raw.trim(), set: [], detach: [] };
      if (rules.some((r) => r.path === cur.path)) problems.push(`${at}: duplicate rule for ${cur.path}`);
      rules.push(cur);
      return;
    }
    if (!cur) { problems.push(`${at}: header before any path: ${raw.trim()}`); return; }
    const t = raw.trim();
    if (t.startsWith('!')) { const nm = t.slice(1).trim(); if (!NAME.test(nm)) problems.push(`${at}: bad detach name ${t}`); else cur.detach.push(nm.toLowerCase()); return; }
    const i = t.indexOf(':');
    if (i < 1 || !NAME.test(t.slice(0, i)) || !t.slice(i + 1).trim()) { problems.push(`${at}: malformed header line: ${t}`); return; }
    cur.set.push([t.slice(0, i).toLowerCase(), t.slice(i + 1).trim()]);
  });
  if (rules.length > 100) problems.push('more than 100 rules (Pages limit)');
  for (const r of rules) if (!r.set.length && !r.detach.length) problems.push(`${r.path}: rule with no headers`);
  return { rules, problems };
}

// Would this Content-Security-Policy break the map frame or Astro's inline scripts? Returns reasons (empty = fine).
export function cspBreaks(csp) {
  const d = new Map(csp.split(';').map((s) => s.trim()).filter(Boolean).map((s) => { const [k, ...v] = s.split(/\s+/); return [k.toLowerCase(), v]; }));
  const out = [];
  const frame = d.get('frame-src') ?? d.get('child-src') ?? d.get('default-src');
  if (frame && !frame.some((v) => ['https:', '*', MAP_HOST].includes(v))) out.push(`frame-src/child-src/default-src does not allow ${MAP_HOST} (the /map/ frame)`);
  const script = d.get('script-src') ?? d.get('default-src');
  if (script && !script.includes("'unsafe-inline'")) out.push("script-src/default-src lacks 'unsafe-inline' (Astro emits inline scripts)");
  if (script && !script.includes("'self'")) out.push("script-src lacks 'self' (Astro bundles in /_astro/)");
  if (script && !script.some((v) => v === '*' || v === 'https:' || v === ANALYTICS)) out.push(`script-src lacks ${ANALYTICS} (Cloudflare Web Analytics, injected by Pages)`);
  return out;
}

export function headerProblems(text) {
  const { rules, problems } = parseHeaders(text);
  const out = [...problems];
  const all = rules.find((r) => r.path === '/*');
  const val = (r, n) => r?.set.find(([k]) => k === n)?.[1];
  if (!all) return [...out, 'no /* rule'];
  if (!/(^|,\s*)nosniff(\s*,|$)/i.test(val(all, 'x-content-type-options') || '')) out.push('/* has no X-Content-Type-Options: nosniff');
  if (!val(all, 'referrer-policy')) out.push('/* has no Referrer-Policy');
  const pp = val(all, 'permissions-policy') || '';
  if (!/geolocation=\(self\)/.test(pp)) out.push('Permissions-Policy must allow geolocation=(self) (the near-me button)');
  if (!/camera=\(\)/.test(pp) || !/microphone=\(\)/.test(pp)) out.push('Permissions-Policy must deny camera and microphone');
  for (const r of rules) {
    const csp = val(r, 'content-security-policy');
    if (csp) for (const why of cspBreaks(csp)) out.push(`${r.path}: CSP would break the site: ${why}`);
    const xfo = val(r, 'x-frame-options');
    if (xfo && /deny/i.test(xfo) && r.path !== '/*') out.push(`${r.path}: X-Frame-Options DENY`);
    if (r.path !== '/*' && r.set.some(([k]) => k === 'cache-control') && !r.detach.includes('cache-control')) out.push(`${r.path}: sets Cache-Control without "! Cache-Control" (Pages would join it with the /* value)`);
  }
  const cc = (p) => val(rules.find((r) => r.path === p), 'cache-control') || '';
  for (const p of ['/_astro/*', '/fonts/*']) if (!(/immutable/.test(cc(p)) && Number((/max-age=(\d+)/.exec(cc(p)) || [])[1]) >= 31536000)) out.push(`${p}: needs a one-year immutable cache`);
  const csp = val(all, 'content-security-policy') || '';
  if (!/(^|;)\s*frame-src [^;]*https:\/\/live\.godsatlas\.com/.test(csp)) out.push('/* CSP needs frame-src https://live.godsatlas.com (allowlist, 12-16)');
  if (!/(^|;)\s*script-src /.test(csp)) out.push('/* CSP needs a script-src allowlist (12-16)');
  if (!(/max-age=0/.test(cc('/*')) && /must-revalidate/.test(cc('/*')))) out.push('/* (HTML) needs max-age=0, must-revalidate');
  return out;
}

test('site/public/_headers is well formed and has the required headers', () => {
  assert.deepEqual(headerProblems(readFileSync(FILE, 'utf8')), []);
  assert.match(readFileSync(FILE, 'utf8'), /; script-src 'self' 'unsafe-inline' https:\/\/static\.cloudflareinsights\.com https:\/\/www\.googletagmanager\.com\r?\n/); // exactly these, nothing wider
});

test('failing fixtures: each defect is caught', () => {
  const good = readFileSync(FILE, 'utf8').replace(/\r\n/g, '\n'); // Windows checkouts are CRLF
  const bad = (re, to) => headerProblems(good.replace(re, to)).length;
  assert.ok(bad(/  X-Content-Type-Options: nosniff\n/, '') > 0, 'missing nosniff');
  assert.ok(bad(/  X-Content-Type-Options: nosniff/, '  X-Content-Type-Options') > 0, 'header with no value');
  assert.ok(bad(/^\/fonts\/\*/m, 'fonts/*') > 0, 'path without leading slash');
  assert.ok(bad(/geolocation=\(self\)/, 'geolocation=()') > 0, 'geolocation blocked');
  assert.ok(bad(/  ! Cache-Control\n  Cache-Control: public, max-age=31536000, immutable\n\n\/fonts/, '  Cache-Control: public, max-age=31536000, immutable\n\n/fonts') > 0, 'no detach');
  assert.ok(bad(/\/_astro\/\*\n  ! Cache-Control\n  Cache-Control: [^\n]*/, '/_astro/*\n  ! Cache-Control\n  Cache-Control: public, max-age=60') > 0, 'hashed assets not immutable');
  assert.ok(bad(/^\/\*\n/m, '/*\n  Content-Security-Policy: default-src \'self\'\n') > 0, "default-src 'self' blocks the map frame");
  assert.ok(cspBreaks("script-src 'self'").length > 0, 'script-src without unsafe-inline');
  assert.ok(bad(/; frame-src [^;\n]*/, '') > 0, 'no frame-src allowlist');
  assert.ok(bad(/; script-src [^\n]*/, '') > 0, 'no script-src allowlist');
  assert.ok(bad(/ https:\/\/static\.cloudflareinsights\.com/, '') > 0, 'analytics script blocked');
  assert.ok(bad(/frame-src https:\/\/live\.godsatlas\.com/, 'frame-src https://example.com') > 0, 'map frame host blocked');
  assert.deepEqual(cspBreaks("frame-ancestors 'self'"), [], 'frame-ancestors alone breaks nothing');
  assert.deepEqual(cspBreaks(`frame-src https:; script-src 'self' 'unsafe-inline' ${ANALYTICS}`), []);
  assert.ok(parseHeaders('  X: y\n').problems.length > 0, 'header before a path');
});

test('the self-hosted proxy cache rule does not touch this site\'s paths', () => {
  const nginx = readFileSync(new URL('../../ops/proxy/nginx.allowlist.conf', import.meta.url), 'utf8');
  const rule = nginx.match(/map "\$is_page \$upstream_status \$uri" \$cache_ctl \{[\s\S]*?\n  \}/)[0];
  assert.ok(!/_astro|fonts|\/data\//.test(rule), 'proxy cache map names only the map engine /assets/ files');
});

test('spare addresses are noindex in the headers file and the real domain never is', () => {
  const { rules } = parseHeaders(readFileSync(FILE, 'utf8'));
  const robots = rules.filter((r) => r.set.some(([k, v]) => k === 'x-robots-tag' && /noindex/.test(v))).map((r) => r.path);
  assert.deepEqual(robots, ['https://worldtrafficcameras.pages.dev/*', 'https://worldtrafficcameras.com/*', 'https://www.worldtrafficcameras.com/*']);
  assert.ok(!robots.some((p) => p.startsWith('/') || p.includes('godsatlas.com')));
});

// 12-17: renamed engine files (rebrand-dist adds -ga<8 hex>, a content hash) got no-cache; the year-long rule must match them.
test('nginx year-long cache rule matches renamed and plain hashed assets, not unhashed ones', () => {
  const conf = readFileSync(new URL('../../ops/proxy/nginx.allowlist.conf', import.meta.url), 'utf8');
  const m = /"~(\^0 200 \/assets\/[^"]+)" "public, max-age=31536000, immutable"/.exec(conf);
  assert.ok(m, 'cache rule present');
  const re = new RegExp(m[1].replace(/\\\\/g, '\\'));
  assert.ok(re.test('0 200 /assets/index-NDH4N-Qp-gaa5df1891.js'), 'renamed file (live 12-17)');
  assert.ok(re.test('0 200 /assets/index-NDH4N-Qp.js'), 'plain hashed file');
  assert.ok(!re.test('0 200 /assets/logo.svg'), 'unhashed file stays default');
  assert.ok(!re.test('0 404 /assets/index-NDH4N-Qp-gaa5df1891.js'), 'never cache a 404');
  assert.ok(!re.test('1 200 /assets/index-NDH4N-Qp.js'), 'never cache the app page under an asset name');
});

import('node:test').then(({ test }) => test('the map proxy tells browsers to use https only', async () => {
  const { readFileSync } = await import('node:fs');
  const conf = readFileSync(new URL('../../ops/proxy/nginx.allowlist.conf', import.meta.url), 'utf8');
  const { default: a } = await import('node:assert/strict');
  a.match(conf, /\n\s*add_header Strict-Transport-Security "max-age=\d{7,}" always;/);
}));

test('the proxy sets https-only and noindex at server level too, so its own refusals carry them', () => {
  const conf = readFileSync(new URL('../../ops/proxy/nginx.allowlist.conf', import.meta.url), 'utf8');
  const server = conf.slice(conf.indexOf('server {'), conf.indexOf('location / {'));
  assert.match(server, /add_header Strict-Transport-Security "max-age=\d{7,}" always;/);
  assert.match(server, /add_header X-Robots-Tag \$robots always;/);
});

test('go live (owner 12-23): only the map address is listed, every other host name stays hidden', () => {
  const conf = readFileSync(new URL('../../ops/proxy/nginx.allowlist.conf', import.meta.url), 'utf8');
  assert.match(conf, /map "\$host\$request_uri" \$robots \{/);
  const re = new RegExp(/"~(\^live[^"]+)" "all"; \}/.exec(conf)[1]);
  assert.ok(re.test('live.godsatlas.com/') && re.test('live.godsatlas.com/?v=2'));
  assert.ok(!re.test('live.godsatlas.com/api/cctv/frame/x') && !re.test('live.godseyeview.ca/'));
});

test('every workflow that runs the healthcheck tells it whether the site is live, and live means listed', () => {
  for (const f of ['server-deploy.yml', 'health.yml']) assert.match(readFileSync(new URL('../../.github/workflows/' + f, import.meta.url), 'utf8'), /LAUNCH: \$\{\{ vars\.LAUNCH \}\}/, f);
  assert.match(readFileSync(new URL('../../ops/monitoring/healthcheck.mjs', import.meta.url), 'utf8'), /\['listed', '\/'/);
});

test('the healthcheck step itself is told whether the site is live', () => {
  const y = readFileSync(new URL('../../.github/workflows/health.yml', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
  const step = y.split('- name: ').find((s) => s.includes('healthcheck.mjs'));
  assert.match(step, /LAUNCH: \$\{\{ vars\.LAUNCH \}\}/);
});

test('the Bing ownership file stays on the text site', () => {
  assert.match(readFileSync(new URL('../../site/public/BingSiteAuth.xml', import.meta.url), 'utf8'), /<user>EA35D6182814AEF761C92C244F68419C<\/user>/);
});
