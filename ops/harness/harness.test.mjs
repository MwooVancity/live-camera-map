import { LAYER_STATE_REGISTRY } from '../../gev/src/data/layerState.js';
// Proves each harness gate can FAIL (and that the good fixture passes). Run: node --test ops/harness/harness.test.mjs
import test from 'node:test';
import assert from 'node:assert';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { decide, overBudget } from './hook-pretool.mjs';
import { gate } from './page-gate.mjs';

// ---- hook: gev/ immutability ----
test('hook blocks Edit and Write under gev/', () => {
  assert.ok(decide('Edit', { file_path: 'C:\\Users\\x\\live-camera-map\\gev\\src\\a.js' }));
  assert.ok(decide('Write', { file_path: 'gev/README.md' }));
});
test('hook allows Edit outside gev/ and names that merely contain gev', () => {
  assert.strictEqual(decide('Edit', { file_path: 'C:\\Users\\x\\live-camera-map\\ops\\a.js' }), null);
  assert.strictEqual(decide('Write', { file_path: 'docs/gevaluation.json' }), null);
});
test('hook blocks Bash writes in gev/, allows reads', () => {
  assert.ok(decide('Bash', { command: 'rm -rf gev/node_modules' }));
  assert.ok(decide('Bash', { command: 'cd gev && npm install' }));
  assert.ok(decide('Bash', { command: 'git -C gev checkout main' }));
  for (const command of ['rm -rf /c/Users/x/live-camera-map/gev/src', 'rm -rf "$PWD/gev/src"', 'cd ./gev; rm a', 'sed -Ei s/a/b/ gev/a', 'perl -i -pe 1 gev/a', 'npm i --prefix gev']) assert.ok(decide('Bash', { command }), command);
  // 12-21 bug hunt P6-3: a bare redirect after cd into the engine folder wrote there unseen
  for (const command of ['cd gev && echo hi > a.txt', 'cd gev; echo hi >> a.txt', 'cd ./gev/src && printf x > b.js']) assert.ok(decide('Bash', { command }), command);
  for (const command of ['cd gev && git log --oneline', 'cd gev && git log > /dev/null', 'cd gev && ls 2>&1', 'cd site && echo hi > out.txt']) assert.strictEqual(decide('Bash', { command }), null, command);
  assert.ok(decide('Edit', { file_path: 'C:/x/GEV/src/a.js' }));
  assert.strictEqual(decide('Bash', { command: 'curl https://godsatlas.com/ > out.txt; rm out.txt' }), null);
  assert.strictEqual(decide('Bash', { command: 'git -C gev status --porcelain' }), null);
  assert.strictEqual(decide('Bash', { command: 'cat gev/SECURITY.md' }), null);
  assert.strictEqual(decide('Bash', { command: 'node tests/immutability/check.mjs' }), null);
  // 12-12: words in a commit message or a heredoc are not writes into the engine folder
  assert.strictEqual(decide('Bash', { command: 'git add a.js && git commit -m "follows gev/src/app/embed.js"' }), null);
  assert.strictEqual(decide('Bash', { command: "cat > notes.txt <<'X'\nsee gev/docs/DATA-LIBRARY.md\nX" }), null);
  assert.ok(decide('Bash', { command: 'git commit -m "x" && rm gev/a' }), 'a real write after a message still blocks');
});

// ---- page gate ----
const SEARCH = '<div id="site-search" role="search"><form><input type="search"></form><noscript><a href="/layers/">l</a></noscript></div>';
const bare = (body) => `<!doctype html><html lang="en"><head><title>t</title></head><body>${body}</body></html>`;
const page = (body) => bare(SEARCH + body);
const a = (h) => `<a href="${h}">x</a>`;
const iso = (h) => new Date(Date.now() - h * 3600000).toISOString();
// a small good site: home, layers hub, topic, one layer; `over` replaces or adds pages
function site(over = {}) {
  const d = mkdtempSync(join(tmpdir(), 'pg-'));
  const pages = { '': page(a('/layers/') + a('/map/')), map: page('<p>Map.</p>'), layers: page(a('/layers/hazards/')), 'layers/hazards': page(a('/layers/hazards/quakes/')),
    'layers/hazards/quakes': page(`<section data-block="quakes" data-source="USGS" data-asof="${iso(1)}"><p>q</p></section>`), ...over };
  for (const [route, html] of Object.entries(pages)) { mkdirSync(join(d, route), { recursive: true }); writeFileSync(join(d, route, 'index.html'), html); }
  return d;
}
const bad = (over, re) => { const e = gate(site(over)); assert.ok(e.some((x) => re.test(x)), e.join('\n') || 'no error'); };
const layer = (html) => ({ 'layers/hazards/quakes': page(html) });

test('good fixture passes the page gate', () => assert.deepStrictEqual(gate(site()), []));
test('agency camera pictures and video fail: <img>, <iframe>, <video>, unquoted and poster addresses, CSS url()', () => {
  for (const h of ['<img src="https://informo.madrid.es/cameras/Camara08337.jpg">', '<img src="https://cwwp2.dot.ca.gov/x.jpg">', '<iframe src="https://webcams.transport.nsw.gov.au/livetraffic-webcams/cameras/x.jpg"></iframe>', '<img src=https://www.drivebc.ca/images/1.jpg>', '<video src="/x.mp4" poster="https://weathercam.digitraffic.fi/C1.jpg"></video>']) bad(layer(h), /link-out/);
  bad(layer('<div style="background:url(https://cwwp2.dot.ca.gov/x.jpg)">x</div>'), /url\(/);
  assert.deepStrictEqual(gate(site(layer('<img src="/logo.svg" alt="x"><div style="color:red">x</div><a href="https://www.drivebc.ca/x">link</a>'))), []);
});
test('a data block without source or time, or over 24 h old, fails; a saved-list block may be old', () => {
  bad(layer('<section data-block="w"><p>w</p></section>'), /no data-source/);
  bad(layer('<section data-block="w" data-source="s"><p>w</p></section>'), /no data-asof/);
  bad(layer(`<section data-block="w" data-source="s" data-asof="${iso(30)}"><p>w</p></section>`), /older than 24 h/);
  assert.deepStrictEqual(gate(site(layer(`<section data-block="w" data-basis="registry" data-source="s" data-asof="${iso(900)}"><p>w</p></section>`))), []);
});

// ---- prompt hook (12-12 rules audit, owner yes): no banner; the CI line prints only when it changed ----
import { execFileSync } from 'node:child_process';
test('prompt hook prints no banner, and the same CI line is not repeated', () => {
  const run = () => execFileSync(process.execPath, [new URL('./hook-prompt.mjs', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')], { encoding: 'utf8' });
  run();
  const out = run();
  assert.doesNotMatch(out, /LINE 0/);
  assert.equal(out, '', 'a second prompt with no CI change prints nothing');
});

// ---- failure log (owner 2026-11-28): every owner correction is one row naming the test that now catches it ----

// Gap check (owner 2026-11-24): every ChatGPT row in plan.md section 9 dated 2026-11-25 or later lists what was MISSING from our prompt.
// 12-14: the plan.md section 9 test was removed (section gone); its guard is tests/registry/prompt-packets.test.mjs
test('the MISSING: label check rejects a bare none', () => {
  const ok = (s) => /VERIFIED\([^)]{3,}\)|UNKNOWN|NOT MATERIAL|nothing missing; checked: \S{3,}/.test(s);
  assert.equal(ok('MISSING: none'), false);
  assert.equal(ok('MISSING: nothing missing'), false);
  assert.equal(ok('MISSING: host size = UNKNOWN'), true);
  assert.equal(ok('MISSING: file exists = VERIFIED(ops/x.mjs:3)'), true);
  assert.equal(ok('MISSING: nothing missing; checked: repo grep, CI run 123'), true);
});

// B2 (code review 2026-11-25): PowerShell, update-index and node -e fs writes reached gev/ unblocked.
test('B2 PowerShell and fs-write attacks on gev/ are blocked', () => {
  for (const [tool, command] of [
    ['PowerShell', 'Add-Content gev/package.json "x"'],
    ['PowerShell', 'Set-Content -Path .\\gev\\package.json -Value x'],
    ['PowerShell', 'Remove-Item -Recurse gev\\src'],
    ['PowerShell', '"x" | Out-File gev/a.txt'],
    ['PowerShell', 'git -C gev update-index --skip-worktree package.json'],
    ['Bash', 'git -C gev update-index --assume-unchanged package.json'],
    ['Bash', `node -e "require('fs').appendFileSync('gev/package.json','x')"`],
    ['Bash', 'git -C gev add -A'],
  ]) assert.ok(decide(tool, { command }), `${tool}: ${command}`);
  assert.strictEqual(decide('PowerShell', { command: 'Get-Content gev/package.json' }), null);
  assert.strictEqual(decide('PowerShell', { command: 'git -C gev status --porcelain' }), null);
});

// B4: a test file named in no workflow, hook or site/package.json is reported.
import { unreferencedTests } from './test-coverage.mjs';
test('B4 an unreferenced test file is reported', () => {
  const d = mkdtempSync(join(tmpdir(), 'cov-'));
  mkdirSync(join(d, 'tests'), { recursive: true }); mkdirSync(join(d, '.github/workflows'), { recursive: true }); mkdirSync(join(d, '.githooks'));
  writeFileSync(join(d, 'tests/a.test.mjs'), ''); writeFileSync(join(d, 'tests/b.test.mjs'), '');
  writeFileSync(join(d, '.github/workflows/x.yml'), 'run: node --test tests/a.test.mjs');
  assert.deepStrictEqual(unreferencedTests(d), ['tests/b.test.mjs']);
});
test('B4b selftest FAILS (exit 1) on an ungated test file; the real-repo check lives only there now (audit #44)', () => {
  const f = join(process.cwd(), 'tests', `zz-ungated-${process.pid}.test.mjs`);
  writeFileSync(f, '');
  try {
    assert.throws(() => execFileSync(process.execPath, ['ops/harness/selftest.mjs'], { encoding: 'utf8', stdio: 'pipe' }), (e) => e.status === 1 && /UNGATED/.test(e.stdout));
  } finally { rmSync(f, { force: true }); }
});

// B10: the uploaded build must be hidden unless LAUNCH is exactly "live".
import { noindexProblems, goLiveProblems } from './deploy-noindex.mjs';
test('CLAUDE.md 4: no ad code while non-commercial sources are switched on', (t) => {
  const root = fileURLToPath(new URL('../..', import.meta.url));
  if (!/non.?commercial/i.test(readFileSync(join(root, 'data/owner-approvals.json'), 'utf8'))) return t.skip('no non-commercial source is approved: ads allowed');
  const ads = execFileSync('git', ['ls-files', 'site/src', 'site/public', 'ops/deploy', 'ops/proxy'], { cwd: root, encoding: 'utf8' }).split('\n').filter((f) => f && /adsbygoogle|googlesyndication|carbonads|ca-pub-|mediavine|ezoic|adthrive|raptive/i.test(readFileSync(join(root, f), 'utf8')));
  assert.deepStrictEqual(ads, []);
});
test('go live is refused without owner words, date, server and a fresh ChatGPT GO; the workflow asks before anything deploys', () => {
  const d = mkdtempSync(join(tmpdir(), 'gl-'));
  mkdirSync(join(d, 'data')); mkdirSync(join(d, 'docs/chatgpt-prompts'), { recursive: true });
  const put = (g, verdict) => { writeFileSync(join(d, 'data/go-live.json'), typeof g === 'string' ? g : JSON.stringify(g)); writeFileSync(join(d, 'docs/chatgpt-prompts/x.md'), verdict); };
  assert.ok(LAYER_STATE_REGISTRY.length >= 39, 'the whole engine list, not our shorter one');
  mkdirSync(join(d, 'ops')); writeFileSync(join(d, 'ops/upstream-base.txt'), 'abc123  # pin\n');
  const used = { result: 'PASS', seen: 'switched on, tapped one, card opened, switched off' };
  const layers = Object.fromEntries(LAYER_STATE_REGISTRY.map((l) => [l.id, used]));
  const record = (o) => writeFileSync(join(d, 'data/layer-test.json'), JSON.stringify({ pin: 'abc123', layers, ...o }));
  record({});
  const ok = { owner: 'go live', date: new Date().toISOString().slice(0, 10), serverUrl: 'https://s.example', packet: 'docs/chatgpt-prompts/x.md' };
  assert.deepStrictEqual(goLiveProblems(d, ''), []);
  assert.equal(goLiveProblems(d, 'live').length, 1, 'no file');
  put(ok, 'a\nVERDICT: GO\n'); assert.deepStrictEqual(goLiveProblems(d, 'live'), []);
  put(ok, 'VERDICT: NO-GO'); assert.equal(goLiveProblems(d, 'live').length, 1);
  put(ok, 'say VERDICT: GO or VERDICT: NO-GO'); assert.equal(goLiveProblems(d, 'live').length, 1, 'the question is not the answer');
  for (const k of Object.keys(ok)) { put({ ...ok, [k]: '' }, 'VERDICT: GO'); assert.equal(goLiveProblems(d, 'live').length, 1, k); }
  put(ok, 'VERDICT: GO\nVERDICT: NO-GO'); assert.equal(goLiveProblems(d, 'live').length, 1, 'the last verdict counts');
  put({ ...ok, owner: 'do not go live yet' }, 'VERDICT: GO'); assert.equal(goLiveProblems(d, 'live').length, 1);
  put({ ...ok, date: '2020-01-01' }, 'VERDICT: GO'); assert.equal(goLiveProblems(d, 'live').length, 1);
  put('null', ''); assert.ok(goLiveProblems(d, 'live').length); put('{', ''); assert.ok(goLiveProblems(d, 'live').length);
  put(ok, 'VERDICT: GO');
  for (const [why, o] of [['old engine', { pin: 'old' }], ['one layer missing', { layers: { ...layers, cctv: undefined } }], ['an engine layer we have no page for', { layers: { ...layers, directions: undefined } }], ['could not test', { layers: { ...layers, cctv: { ...used, result: 'COULD NOT TEST' } } }], ['no words', { layers: { ...layers, cctv: { result: 'PASS', seen: 'ok' } } }]]) { record(o); assert.equal(goLiveProblems(d, 'live').length, 1, why); }
  record({ pin: 'old', layers: {} }); put({ ...ok, date: '2020-01-01' }, 'VERDICT: GO');
  assert.deepStrictEqual(goLiveProblems(d, 'live', new Date(), true), [], 'once live, an engine update or an old date never refuses a deploy');
  record({}); put(ok, 'VERDICT: GO');
  const y = readFileSync(new URL('../../.github/workflows/production.yml', import.meta.url), 'utf8');
  assert.ok(y.indexOf('deploy-noindex.mjs --go-live') > 0 && y.indexOf('deploy-noindex.mjs --go-live') < y.indexOf('pages deploy'));
});
test('B10 deploy build check: indexable build fails, hidden build passes, only exact "live" skips', () => {
  const d = mkdtempSync(join(tmpdir(), 'nx-'));
  writeFileSync(join(d, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: https://x/sitemap.xml\n');
  writeFileSync(join(d, 'index.html'), '<html><head><title>x</title></head></html>');
  assert.ok(noindexProblems(d, '').length >= 2);
  assert.ok(noindexProblems(d, 'Live').length >= 2, 'Live is not live');
  assert.deepStrictEqual(noindexProblems(d, 'live'), []);
  writeFileSync(join(d, 'robots.txt'), 'User-agent: *\nAllow: /\n');
  writeFileSync(join(d, 'index.html'), '<html><head><meta name="robots" content="noindex,nofollow"></head></html>');
  assert.deepStrictEqual(noindexProblems(d, ''), []);
  assert.ok(noindexProblems(mkdtempSync(join(tmpdir(), 'nx-')), '').length, 'empty build is a failure');
});

// Commit gate for both files (owner 2026-11-29: "a hard rule enforced"). Smaller than the global Stop hook on purpose.
const LIMITS = { 'plan.md': 16384, 'CLAUDE.md': 8192, /* owner global rule: CLAUDE.md 8 KB (was 5 KB, set by Claude 11-29; forced lossy trims 12-17) */ 'SPEC.md': 8192, 'ARCHITECTURE.md': 4096 };
export const trimErrors = (name, text) => {
  const lines = text.split(/\r?\n/), out = [], n = Buffer.byteLength(text.replaceAll('\r\n', '\n'));
  if (n > LIMITS[name]) out.push(name + ' is ' + n + ' bytes, limit ' + LIMITS[name]);
  if (lines.some((l) => l.length > 400)) out.push(name + ' has a line over 400 characters');
  if (name === 'plan.md' && lines.some((l) => /^\s*(\d+[a-z]?\.|[-*])\s+(\[x\]\s*)?[*_~`]*(DONE|LIVE|CLOSED|DECIDED|FIXED|SHIPPED)\b/i.test(l) || /^\s*[-*\d.]+\s+\[x\]/i.test(l) || /^#+ (Done|Finished|Completed)\b/i.test(l))) out.push(name + ' keeps a finished item');
  const long = lines.map((l) => l.trim()).filter((l) => l.length > 40 && !/^\|[-|]+$/.test(l));
  if (new Set(long).size !== long.length) out.push(name + ' repeats a line');
  return out;
};
test('plan.md and CLAUDE.md stay trimmed; too big, long line, finished item, repeated line each fail', () => {
  // ponytail: SPEC.md/ARCHITECTURE.md not written yet; tests/registry/spec-links.test.mjs fails on a missing SPEC.md.
  for (const f of Object.keys(LIMITS)) if (existsSync(new URL('../../' + f, import.meta.url))) assert.deepEqual(trimErrors(f, readFileSync(new URL('../../' + f, import.meta.url), 'utf8')), []);
  for (const bad of ['x\n'.repeat(8300), 'y'.repeat(401), '1. DONE: a', '2. **Fixed** b', '- [x] c', '## Done', ('z'.repeat(50) + '\n').repeat(2)]) assert.equal(trimErrors('plan.md', bad).length, 1, bad.slice(0, 20));
  assert.equal(trimErrors('CLAUDE.md', 'x\n'.repeat(4200)).length, 1);
  assert.deepEqual(trimErrors('plan.md', '1. WAITING deploy: read the page, then mark DONE'), []);
});

// 2026-11-28: the open items sat under '## NOW' while the keep-going Stop hook (~/.claude/hooks/plan-gate.mjs) reads '## Next', so it saw 0 items.
const nextItems = (plan) => {
  const lines = plan.split(/\r?\n/), at = lines.findIndex((l) => /^## Next\b/.test(l)), out = [];
  for (let k = at + 1; at >= 0 && k < lines.length && !lines[k].startsWith('## '); k++) if (/^\d+[a-z]?\.\s/.test(lines[k])) out.push(lines[k]);
  return out;
};
test('plan.md: every numbered task is under the one heading the Stop hook reads; the old layout fails', () => {
  const plan = readFileSync(new URL('../../plan.md', import.meta.url), 'utf8');
  assert.equal((plan.match(/^## Next\b/gm) || []).length, 1);
  assert.ok(nextItems(plan).length > 0);
  assert.doesNotMatch(plan, /^## NOW\b/m);
  assert.equal(nextItems(['## NOW', '1. [ ] a', '## Next (x)', 'older items'].join('\n')).length, 0, 'the old layout shows the hook nothing');
});

// ---- one plan: no new .md files (owner 2026-11-28) ----
test('hook refuses a new .md file, allows plan.md, packets, archive and files outside the project', () => {
  assert.ok(decide('Write', { file_path: 'docs/decisions/new-thing.md' }));
  assert.ok(decide('Write', { file_path: join(process.cwd(), 'docs', 'todo.md') }) || process.cwd().endsWith('site')); // absolute path, any OS
  assert.equal(decide('Write', { file_path: 'plan.md' }), null);
  assert.equal(decide('Write', { file_path: 'docs/chatgpt-prompts/2099-01-01-x.md' }), null);
  assert.equal(decide('Write', { file_path: 'docs/archive/x.md' }), null);
  assert.equal(decide('Write', { file_path: join(tmpdir(), 'note.md') }), null);
});
test('tracked .md files outside packets and archive never grow past 84 (files made by a shell are caught here); they may only shrink', () => {
  const root = new URL('../../', import.meta.url);
  const files = execFileSync('git', ['ls-files', '--', '*.md'], { cwd: fileURLToPath(root), encoding: 'utf8' }).split(/\r?\n/).filter((f) => f && !/^(gev|docs\/archive|docs\/chatgpt-prompts)\//.test(f));
  assert.ok(files.length > 0 && files.length <= 84, files.length + ' .md files: put the text in plan.md instead');
});

// Owner 2026-11-29: 138 failure emails in 2.5 days. No workflow may end "failed"; failures are read by the prompt hook instead.
import { failedJobs, slowJobs, ciLine } from './ci-state.mjs';
import { readdirSync as lsDir } from 'node:fs';
test('no failure emails: every workflow job has continue-on-error, deploys are not skipped past a failed gate, and the prompt hook reports red jobs', () => {
  const dir = new URL('../../.github/workflows/', import.meta.url);
  for (const f of lsDir(dir)) {
    if (f === 'health.yml') { assert.doesNotMatch(readFileSync(new URL(f, dir), 'utf8'), /continue-on-error/, 'health.yml must turn red on a real failure (12-16)'); continue; }
    const y = readFileSync(new URL(f, dir), 'utf8').replaceAll('\r\n', '\n'), jobs = y.slice(y.indexOf('\njobs:'));
    const heads = [...jobs.matchAll(/^  ([\w-]+):\s*$/gm)];
    assert.ok(heads.length, f);
    const red = { 'site.yml': ['site'], 'tests.yml': ['tests'], 'immutability.yml': ['gev-immutable'], 'production.yml': ['configured', 'deploy'] }[f] || []; // must turn red (12-16)
    for (const h of heads) if (red.includes(h[1])) assert.doesNotMatch(jobs.slice(h.index).split('\n')[1], /^    continue-on-error:/, f + ' ' + h[1] + ' must turn red'); else assert.match(jobs.slice(h.index).split('\n')[1], /^    continue-on-error: true/, f + ' ' + h[1]);
  }
  const suite = (w, at, conclusion, min = 5, status = 'COMPLETED') => ({ createdAt: at, status, workflowRun: { workflow: { name: w } }, checkRuns: { nodes: [{ name: 'deploy', conclusion, startedAt: '2026-01-01T00:00:00Z', completedAt: new Date(Date.parse('2026-01-01T00:00:00Z') + min * 60000).toISOString() }] } });
  const ans = (...commits) => ({ data: { repository: { ref: { target: { history: { nodes: commits.map((nodes) => ({ checkSuites: { nodes } })) } } } } } });
  assert.deepEqual(failedJobs(ans([suite('staging', '3', 'SUCCESS'), suite('production', '2', 'FAILURE')])), ['production/deploy'], 'a green staging deploy must not hide a red production deploy');
  assert.deepEqual(failedJobs(ans([suite('tests', '5', 'SUCCESS')], [suite('production', '2', 'FAILURE')])), ['production/deploy'], 'a failure on an older commit still counts after a push');
  assert.deepEqual(failedJobs(ans([suite('p', '3', 'SUCCESS')], [suite('p', '2', 'FAILURE')])), [], 'a later green run clears it');
  assert.deepEqual(failedJobs(ans([suite('p', '3', null, 0, 'IN_PROGRESS')], [suite('p', '2', 'FAILURE')])), ['p/deploy'], 'a run under way does not clear it');
  assert.deepEqual(failedJobs(ans([suite('s', '2', 'CANCELLED', 32)])), ['s/deploy'], 'the time limit counts');
  assert.deepEqual(failedJobs(ans([suite('p', '3', 'CANCELLED', 0)], [suite('p', '2', 'FAILURE')])), ['p/deploy'], 'a replaced run that never started decides nothing');
  const file = join(mkdtempSync(join(tmpdir(), 'ci-')), 'x.json');
  assert.match(ciLine(1e12, () => JSON.stringify(ans([suite('production', '2', 'FAILURE')])), file), /GITHUB RED.*production\/deploy/);
  assert.match(ciLine(1e12 + 1000, () => { throw new Error('must use the cache'); }, file), /deploy/);
  assert.equal(ciLine(1e12 + 9e6, () => { throw new Error('offline'); }, file), '');
  assert.match(readFileSync(new URL('./hook-prompt.mjs', import.meta.url), 'utf8'), /ciLine/);
  // Owner 2026-12-06: a 44-minute green deploy went unmeasured all day; the hook must name it.
  assert.deepEqual(slowJobs(ans([suite('production', '2', 'SUCCESS', 44)])), ['production/deploy 44 min (budget 25)'], 'a slow green deploy is named');
  assert.deepEqual(slowJobs(ans([suite('production', '3', 'SUCCESS', 20)], [suite('production', '2', 'SUCCESS', 44)])), [], 'a later fast run clears it');
  assert.deepEqual(slowJobs(ans([suite('tests', '2', 'SUCCESS', 90)])), [], 'only deploys have a budget');
  const slow = ['production/deploy 44 min (budget 25)'], no = () => false, yes = () => true;
  assert.match(overBudget('Write', { file_path: 'site/src/pages/new-thing/index.astro' }, slow, no), /SLOW DEPLOY/, 'a new page is blocked while a deploy is over budget');
  assert.match(overBudget('Write', { file_path: '.github/workflows/new.yml' }, slow, no), /SLOW DEPLOY/, 'a new workflow is blocked too');
  assert.equal(overBudget('Write', { file_path: 'site/src/pages/map/index.astro' }, slow, yes), null, 'rewriting an existing file (a fix) is allowed');
  assert.equal(overBudget('Write', { file_path: 'ops/harness/x.mjs' }, slow, no), null, 'new harness or deploy-fix files are allowed');
  assert.equal(overBudget('Edit', { file_path: 'site/src/pages/new/index.astro' }, slow, no), null, 'edits are allowed');
  assert.equal(overBudget('Write', { file_path: 'site/src/pages/new/index.astro' }, [], no), null, 'no slow deploy, no block');
  const f2 = join(mkdtempSync(join(tmpdir(), 'ci-')), 'y.json');
  assert.match(ciLine(1e12, () => JSON.stringify(ans([suite('production', '2', 'SUCCESS', 44)])), f2), /SLOW DEPLOY: production\/deploy 44 min/);
});

// bug hunt 2026-11-29
test('link-out gate sees srcset, unquoted and poster addresses, a quoted > and <style> url()', () => {
  const s = readFileSync(new URL('./page-gate.mjs', import.meta.url), 'utf8');
  assert.ok(s.includes('src|srcset|data|poster') && s.includes('<style>'));
});

// every mistake row names its guard (T06 2026-12-12; the 12-08 site.yml row had none)
test('every failures.jsonl row has a guard', () => {
  const rows = readFileSync(new URL('./failures.jsonl', import.meta.url), 'utf8').trim().split('\n').map(l => JSON.parse(l));
  assert.deepStrictEqual(rows.filter(r => !String(r.guard || '').trim()).map(r => r.date), []);
});
