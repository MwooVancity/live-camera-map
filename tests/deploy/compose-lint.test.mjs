// Offline lint of ops/deploy/docker-compose.yml (no Docker, no YAML dependency).
// Fails if gev publishes a port, trusted peers is not none, a secret-looking value is present, or the proxy is missing.
// Run: node --test tests/deploy/compose-lint.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

// Parser for the YAML subset the compose file uses: nested maps, "- scalar" lists, JSON flow lists, comments.
// Anything else throws, so an unsupported edit fails loudly instead of being silently skipped.
export function parse(text) {
  const lines = text.split(/\r?\n/).map((l) => l.replace(/(^|\s)#.*$/, '')).filter((l) => l.trim());
  let i = 0;
  const scalar = (s) => {
    s = s.trim();
    if (s.startsWith('[')) return JSON.parse(s);
    if (s === '{}') return {};
    if (/^(".*"|'.*')$/.test(s)) return s.slice(1, -1);
    return s;
  };
  function block(indent) {
    const first = lines[i];
    if (first.trim().startsWith('- ')) {
      const arr = [];
      while (i < lines.length && lines[i].search(/\S/) === indent && lines[i].trim().startsWith('- ')) {
        const item = lines[i].trim().slice(2);
        if (/^[\w.-]+:(\s|$)/.test(item) && !/^"/.test(item)) throw new Error(`unsupported list-of-maps: ${item}`);
        arr.push(scalar(item));
        i++;
      }
      return arr;
    }
    const obj = {};
    while (i < lines.length) {
      const ind = lines[i].search(/\S/);
      if (ind < indent) break;
      if (ind > indent) throw new Error(`bad indent: ${lines[i]}`);
      const m = lines[i].trim().match(/^([^:\s][^:]*):(?:\s+(.*))?$/);
      if (!m) throw new Error(`unsupported line: ${lines[i]}`);
      i++;
      if (m[2] !== undefined && m[2] !== '') obj[m[1]] = scalar(m[2]);
      else if (i < lines.length && lines[i].search(/\S/) > ind) obj[m[1]] = block(lines[i].search(/\S/));
      else obj[m[1]] = null;
    }
    return obj;
  }
  return block(0);
}

const SECRET_NAME = /(KEY|SECRET|TOKEN|PASSW(OR)?D|PASS|CREDENTIAL)/i;
const SECRET_VALUE = /(sk-[A-Za-z0-9]{16,}|AKIA[0-9A-Z]{12,}|gh[pousr]_[A-Za-z0-9]{20,}|-----BEGIN|[A-Za-z0-9+/_-]{40,})/;
const isPlaceholder = (v) => /^\$\{[A-Z_]+(:?[-?][^}]*)?\}$/.test(v) || v === '' || /example/i.test(v);

// returns a list of problems (empty = clean)
export function lint(compose, extraEnvTexts = []) {
  const bad = [];
  const svc = compose.services || {};
  if (!svc.proxy) bad.push('proxy service is missing');
  else {
    const ports = svc.proxy.ports || [];
    if (ports.length !== 1 || !/^127\.0\.0\.1:8080:8080$/.test(ports[0])) bad.push(`proxy must publish only 127.0.0.1:8080:8080, got ${JSON.stringify(ports)}`);
    const vols = (svc.proxy.volumes || []).join(' ');
    if (!/nginx\.allowlist\.conf/.test(vols)) bad.push('proxy does not mount nginx.allowlist.conf');
  }
  const gev = svc.gev;
  if (!gev) bad.push('gev service is missing');
  else {
    if (gev.ports) bad.push(`gev publishes ports: ${JSON.stringify(gev.ports)}`);
    if (gev.network_mode) bad.push(`gev uses network_mode ${gev.network_mode}`);
    if (gev.environment?.GEV_KEY_SETUP_TRUSTED_PEERS !== 'none') bad.push(`GEV_KEY_SETUP_TRUSTED_PEERS must be none, got ${gev.environment?.GEV_KEY_SETUP_TRUSTED_PEERS}`);
  }
  for (const [name, s] of Object.entries(svc)) {
    if (name !== 'proxy' && name !== 'gev' && name !== 'tunnel') bad.push(`unexpected service ${name}`);
    // The tunnel dials out to Cloudflare; it must never open a port on the server.
    if (name === 'tunnel' && s.ports) bad.push('tunnel publishes ports');
    if (s.privileged) bad.push(`${name} is privileged`);
    const env = s.environment || {};
    for (const [k, v] of Object.entries(env)) {
      if (k !== 'GEV_KEY_SETUP_TRUSTED_PEERS' && SECRET_NAME.test(k) && !isPlaceholder(String(v))) bad.push(`${name}: literal value for secret-looking var ${k}`);
      if (SECRET_VALUE.test(String(v)) && !isPlaceholder(String(v))) bad.push(`${name}: secret-looking value in ${k}`);
    }
  }
  for (const t of extraEnvTexts) {
    for (const line of t.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)=(.*)$/);
      if (!m) continue;
      if (m[1] !== 'GEV_KEY_SETUP_TRUSTED_PEERS' && SECRET_NAME.test(m[1]) && m[2] && !isPlaceholder(m[2])) bad.push(`env file: literal value for ${m[1]}`);
      if (SECRET_VALUE.test(m[2]) && m[1] !== 'GEV_LIBRARY_DISABLE' && !isPlaceholder(m[2])) bad.push(`env file: secret-looking value in ${m[1]}`);
    }
  }
  return bad;
}

const read = (p) => readFileSync(resolve(root, p), 'utf8').replaceAll('\r\n', '\n'); // Windows checkouts are CRLF
const envFiles = ['ops/deploy/.env.example', 'ops/deploy/gev-exclusion.env'].map(read);

test('real compose file is clean', () => {
  assert.deepEqual(lint(parse(read('ops/deploy/docker-compose.yml')), envFiles), []);
});

const GOOD = `services:
  gev:
    environment:
      GEV_KEY_SETUP_TRUSTED_PEERS: none
  proxy:
    volumes:
      - ../proxy/nginx.allowlist.conf:/etc/nginx/nginx.conf:ro
    ports:
      - "127.0.0.1:8080:8080"
`;

test('fixture: good minimal file passes (the linter is not just always failing)', () => {
  assert.deepEqual(lint(parse(GOOD)), []);
});

test('failing fixture: every violation is caught', () => {
  const bad = GOOD
    .replace('GEV_KEY_SETUP_TRUSTED_PEERS: none', 'GEV_KEY_SETUP_TRUSTED_PEERS: 172.18.0.1\n      OPENAI_API_KEY: sk-abcdefghijklmnopqrstuvwx')
    .replace('  gev:\n', '  gev:\n    ports:\n      - "4173:4173"\n');
  const problems = lint(parse(bad));
  assert.ok(problems.some((p) => /gev publishes ports/.test(p)), 'published port');
  assert.ok(problems.some((p) => /must be none/.test(p)), 'trusted peers');
  assert.ok(problems.some((p) => /secret-looking var OPENAI_API_KEY/.test(p)), 'secret var');
  const noProxy = parse(GOOD.slice(0, GOOD.indexOf('  proxy:')));
  assert.ok(lint(noProxy).some((p) => /proxy service is missing/.test(p)), 'proxy missing');
  assert.ok(lint(parse(GOOD), ['GEMINI_API_KEY=AIzaSyAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA']).some((p) => /env file/.test(p)), 'secret in env file');
});

// T12 edge (server-deploy 48969321924 died: "services.gev.command.2 must be a string"): an unquoted "- item" holding ": "
// is a YAML map, not a string. Every compose file must quote such items.
export const unquotedColonItems = (text) => text.split(/\r?\n/).filter((l) => /^\s*- [^'"[{>|]/.test(l) && /: /.test(l.replace(/\s#.*$/, '')));
test('no unquoted list item with ": " in any compose file', () => {
  for (const f of ['ops/deploy/docker-compose.yml', 'ops/deploy/docker-compose.preview.yml']) assert.deepEqual(unquotedColonItems(read(f)), [], `${f}: quote these list items`);
  assert.equal(unquotedColonItems('    - echo "failed: x"').length, 1, 'guard: the 12-12 breaking line is caught');
});

// Audit 12-17 #4: the brand is rewritten once, at build time (rebrand-dist.mjs -> rebrand()). The proxy's old sub_filter copy is
// gone; these are the 17 string pairs it carried (nginx.allowlist.conf before 12-17), each must still be rewritten by rebrand().
const OLD_SUB_FILTER = [["God's Eye View", "God's Atlas"], ['content="God\'s Eye"', 'content="God\'s Atlas"'],
  ['GOD\'S EYE <span class="title-accent">VIEW</span>', 'GOD\'S <span class="title-accent">ATLAS</span>'],
  ['NO PLACE LEFT BEHIND', 'LIVE PLANES, SHIPS AND CAMERAS'], ['ENTER GOD MODE', 'EXPLORE THE MAP'], ['GEV Stories', 'Map Stories'],
  ['Talk to GEV', 'Talk to the map'], ['ask GEV', 'ask the map'], ['Ask GEV', 'Ask the map'], ['Message GEV', 'Message the map'],
  ['Open in GEV', 'Open in the map'], ['Opened in GEV', 'Opened in the map'], ['Open this moment in GEV', 'Open this moment in the map'],
  ['Back to GEV', 'Back to the map'], ['GEV CHAT', 'MAP CHAT'], ['GEV Story', 'Map Story'],
  ['Live spatial intelligence in the browser.', 'Official traffic cameras and live world data on one map.']];
test('brand: rebrand() covers every old sub_filter string, and the proxy no longer rewrites or blanks headers', async () => {
  const { rebrand } = await import('../../ops/deploy/rebrand-dist.mjs');
  for (const [from, to] of OLD_SUB_FILTER) assert.equal(rebrand(` x ${from} x `), ` x ${to} x `, from);
  const conf = read('ops/proxy/nginx.allowlist.conf');
  for (const s of ['sub_filter', 'Accept-Encoding ""', 'If-None-Match ""', 'If-Modified-Since ""']) assert.ok(!conf.includes(s), `still in nginx: ${s}`);
  assert.match(conf, /add_header X-Robots-Tag \$robots always;/);
});

// Audit 12-17 #6: the unused test stand-in nginx.conf is deleted; #5 (part): no dev-server cache rule (preview serves only dist).
test('proxy: no unused nginx.conf, no /src|@vite|@id cache rule', () => {
  assert.equal(existsSync(resolve(root, 'ops/proxy/nginx.conf')), false);
  assert.ok(!/\/\(src\|@vite\|@id\)\//.test(read('ops/proxy/nginx.allowlist.conf').split('$cache_ctl {')[1].split('}')[0]));
});

// Audit 12-17 #1, #2: a restart only serves (build guarded by a marker), a new commit recreates gev, no mem_limit until measured.
test('preview: the map is built into its image, start only serves; small serve heap, no unmeasured mem_limit, GA_BUILD written by server-setup', () => {
  const pv = read('ops/deploy/docker-compose.preview.yml'), gev = parse(pv).services.gev;
  const cmd = gev.command.join(' ');
  assert.equal(gev.build.dockerfile, 'ops/deploy/map.Dockerfile');
  assert.doesNotMatch(cmd, /vite build/); // 12-17: no build at start, so a failed build can never leave the map down
  assert.match(cmd, /^\.\/node_modules\/\.bin\/vite preview /); // no shell in between: vite gets the stop signal itself
  const heap = Number(/--max-old-space-size=(\d+)/.exec(gev.environment.NODE_OPTIONS)[1]);
  assert.ok(heap <= 1024, `serve heap ${heap} MB`);
  // mem_limit stays absent until a build's peak is measured (a cap could kill the build and loop).
  assert.equal(gev.mem_limit, undefined, `mem_limit ${gev.mem_limit} set before the build peak was measured`);
  assert.equal(gev.environment.GA_BUILD, '${GA_BUILD:-unknown}');
  const setup = read('ops/deploy/server-setup.sh');
  // 12-17: both images are built before 'up' replaces anything
  const b1 = setup.indexOf('docker-compose.yml build gev'), b2 = setup.indexOf('$files build gev'), up = setup.indexOf('$files $profile up -d --wait');
  assert.ok(b1 > 0 && b2 > b1 && up > b2, 'build base, build map, then up');
  assert.doesNotMatch(setup.slice(up, setup.indexOf('\n', up)), /--build/);
  assert.match(setup, /GA_BUILD=%s\\n' "\$host" "\$origin" "\$\(git rev-parse HEAD\)" > ops\/deploy\/\.env/);
  assert.ok(!/4 GB RAM/.test(setup) && /1\.87 GiB/.test(setup));
});

// Audit 12-17 #9: playwright-core is cached by version, installed only on a miss, and map-smoke still runs from that folder.
test('server-deploy caches playwright-core', () => {
  const y = read('.github/workflows/server-deploy.yml');
  assert.match(y, /uses: actions\/cache@[0-9a-f]{40}[^\n]*\n\s+with:\n\s+path: \$\{\{ runner\.temp \}\}\/pw\n\s+key: pw-core-1\.56\.0/);
  assert.match(y, /cd "\$RUNNER_TEMP\/pw"\n\s+\[ "\$\{\{ steps\.pw-cache\.outputs\.cache-hit \}\}" = true \] \|\| \{ npm init -y > \/dev\/null && npm i --no-audit --no-fund playwright-core@1\.56\.0; \}\n\s+node "\$GITHUB_WORKSPACE\/ops\/deploy\/map-smoke\.mjs"/);
});

// 2026-12-20 rule 1: the engine shows its own cameras. Our frozen list stayed on the globe for days after its importers were deleted.
test('the map serves the engine camera layer as it is: no camera file of ours', () => {
  const y = readFileSync(new URL('../../ops/deploy/docker-compose.preview.yml', import.meta.url), 'utf8') + readFileSync(new URL('../../ops/deploy/docker-compose.yml', import.meta.url), 'utf8');
  assert.doesNotMatch(y, /CCTV_SOURCES_FILE|CCTV_FORCE_AUSTIN|ga-cameras/);
});

// The engine writes its disk caches and server logs under /app: without volumes every recreate starts cold and loses the log.
test('gev keeps .gev-cache and .gev-logs on named volumes, and the map image makes both folders as node', () => {
  const c = parse(read('ops/deploy/docker-compose.yml')), image = read('ops/deploy/map.Dockerfile');
  for (const n of ['gev-cache', 'gev-logs']) {
    assert.ok(c.services.gev.volumes?.includes(`${n}:/app/.${n}`), `${n} not mounted`);
    assert.ok(n in (c.volumes || {}), `${n} not declared`);
    assert.match(image, new RegExp(`^RUN mkdir -p .*/app/\\.${n}`, 'm'));
  }
  assert.ok(c.services.proxy.volumes.some((v) => v.startsWith('flights-cache:/var/cache/flights')) && 'flights-cache' in c.volumes, 'a deploy would wipe the last good planes');
  assert.match(read('ops/proxy/nginx.allowlist.conf'), /proxy_cache_path \/var\/cache\/flights /);
  assert.doesNotMatch(image, /^USER /m); // inherits USER node from the engine image, so mkdir is node-owned
});

// 12-23: our own camera file silently switched off ~7,350 cameras.
test('a camera file never replaces the live camera packs', () => {
  const env = read('ops/deploy/gev-exclusion.env');
  if (/^CCTV_SOURCES_FILE=./m.test(env)) assert.match(env, /^CCTV_FORCE_AUSTIN=1\r?$/m);
});

// Old build files filled the server disk to 81% (12-24): every deploy trims them to a cap before it builds.
test('server setup caps the build cache and drops unused images before every build', () => {
  const sh = readFileSync('ops/deploy/server-setup.sh', 'utf8').replace(/^\s*#.*$/gm, '');
  const cap = sh.indexOf('docker builder prune -af --keep-storage 5GB');
  assert.ok(cap >= 0 && cap < sh.indexOf('build gev'), 'no build cache cap before the build');
  assert.match(sh, /docker image prune -f \| tail -1 \|\| true/);
  const run = readFileSync('.github/workflows/server-deploy.yml', 'utf8');
  const clean = run.indexOf('docker builder prune -af --keep-storage 5GB');
  assert.ok(clean >= 0 && clean < run.indexOf('free_kb='), 'the deploy measures free space before it cleans');
});

// 12-25: chosen-areas ship subscriptions never reconnect after silence unless the engine's timeout is set; the engine must still read it.
test('the ship feed reconnects after silence: timeout set in compose and still read by the engine', () => {
  const compose = readFileSync(resolve(root, 'ops/deploy/docker-compose.yml'), 'utf8');
  assert.match(compose, /AISSTREAM_SILENCE_TIMEOUT_MS: "[1-9]\d{4,}"/);
  const engine = resolve(root, 'gev/server/providers/vessels/ais-live.js');
  if (existsSync(engine)) assert.match(readFileSync(engine, 'utf8'), /AISSTREAM_SILENCE_TIMEOUT_MS/);
});
