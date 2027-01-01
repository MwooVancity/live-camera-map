// 12-16 root cause: site.yml failed for days but job-level continue-on-error showed it green, and production skipped
// and said success. Guard: these jobs carry no continue-on-error, and missing secrets fail the run instead of skipping.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../../.github/workflows/${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

function hiddenJobs(yml, names) {
  const jobs = yml.slice(yml.indexOf('jobs:'));
  return names.filter((n) => { const m = new RegExp(`^  ${n}:\\n([\\s\\S]*?)(?=^  [\\w-]+:\\s*$|(?![\\s\\S]))`, 'm').exec(jobs); return !m || /^    continue-on-error:/m.test(m[1]); });
}

test('site.yml and production configured/deploy turn the run red on failure', () => {
  assert.deepEqual(hiddenJobs(read('site.yml'), ['site']), []);
  assert.deepEqual(hiddenJobs(read('production.yml'), ['configured', 'deploy']), []);
});

test('missing Cloudflare secrets fail production instead of skipping it', () => {
  const cfg = /  configured:[\s\S]*?\n  deploy:/.exec(read('production.yml'))[0];
  assert.match(cfg, /ok=false[^\n]*exit 1/);
});

// from gate-steps.test.mjs (12-12): licence, noindex and brand gates stand before or right after a deploy; none may be dropped or fail quietly
test('every deploy gate is in production, and no step of the deploy job hides a failure', () => {
  const deploy = /\n  deploy:\n[\s\S]*?(?=\n  [\w-]+:\n)/.exec(read('production.yml'))[0].replace(/^\s*#.*$/gm, '');
  // each gate is a step's whole command: nothing before it (echo, exit 0) and nothing after it (|| true)
  const runs = [...deploy.matchAll(/^( *)(?:- )?run: (?:\|\n((?:\1  .*\n|\n)+)|(.*))/gm)].map((m) => (m[2] ?? m[3]).split('\n').map((l) => l.trim()).filter(Boolean).join('\n'));
  for (const g of [
    'node tests/immutability/check.mjs\nnode --test tests/licensing/licensing.test.mjs\nnode ops/lint/preflight.mjs',
    'node ops/harness/page-gate.mjs site/dist',
    'node ops/harness/deploy-noindex.mjs site/dist-deploy "$LAUNCH"',
    'for U in https://godsatlas.com/ https://www.godsatlas.com/; do\ncurl -sSf --retry 5 --retry-delay 20 --retry-all-errors --max-time 30 -o /dev/null "$U"\necho "OK $U"\ndone',
    'node --test tests/deploy/live-check.test.mjs && node ops/deploy/live-check.mjs https://godsatlas.com',
  ]) assert.ok(runs.includes(g), g);
  assert.doesNotMatch(deploy, /^ {6,}(- )?(if|shell):/m, 'no gate is switched off or run in a shell that carries on');
  assert.doesNotMatch(deploy, /continue-on-error/);
});

// 12-31: each of these could be switched off or made to carry on with every test green, so a broken or empty map could go out unseen
const steps = (job) => job.replace(/^\s*#.*\n/gm, '').split(/^ {6}- /m).slice(1);
const commands = (step) => step.split('        run: |\n')[1]?.split('\n').map((l) => l.trim()).filter(Boolean) ?? [];

test('server-deploy: the health check, the camera count and the browser check run on every deploy and can turn it red', async () => {
  const yml = read('server-deploy.yml'), all = steps(/\n  deploy:\n[\s\S]*?(?=\n  [\w-]+:\n)/.exec(yml)[0]);
  assert.doesNotMatch(yml, /^\s*(- )?(shell|defaults):/m, 'a shell of our own could carry on after a failure');
  const [health, cameras, browser] = ['Public health check', 'Camera count', 'Open the live map in a browser'].map((name) => {
    const step = all.find((s) => s.startsWith(`name: ${name}\n`)) ?? '';
    assert.deepEqual(step.match(/^ {8}if:.*/gm), ["        if: steps.gate.outputs.go == '1'"], name);
    assert.doesNotMatch(step, /continue-on-error/, name);
    return commands(step);
  });
  assert.deepEqual(health, ['for i in 1 2 3 4 5 6; do node ops/monitoring/healthcheck.mjs "https://$MAP_HOST" && exit 0; sleep 20; done', 'exit 1']);
  assert.equal(browser.at(-1), 'node "$GITHUB_WORKSPACE/ops/deploy/map-smoke.mjs" "https://$MAP_HOST"');
  assert.doesNotMatch(browser.join('\n'), /\bexit\b|set \+|\btrap\b/);
  assert.deepEqual([cameras[0], cameras.at(-1)], ["node --input-type=module <<'EOF'", 'EOF']);
  // the count itself, run on made-up answers
  const script = new (async () => {}).constructor('fetch', 'process', 'setTimeout', 'console', cameras.slice(1, -1).join('\n'));
  const exit = async (...answers) => { const codes = []; await script(async () => ({ json: async () => answers.shift() }), { env: {}, exit: (c) => codes.push(c) }, (go) => go(), { log() {} }); return codes[0]; };
  const has = (count, warming = []) => ({ counts: [{ layerId: 'cctv', count }], warming });
  assert.deepEqual([await exit(has(9000)), await exit(has(1)), await exit({ counts: [] }), await exit(has(1, ['cctv']), has(9000)), await exit(has(1, ['cctv']), has(1))], [0, 1, 1, 0, 1]);
});

test('production: no step of the daily feeds check is switched off', () => {
  const feeds = steps(/\n  feeds:\n(?:(?: {4}.*)?\n)+/.exec(read('production.yml'))[0]);
  assert.ok(feeds.some((s) => s.includes('live-feeds.mjs')));
  for (const s of feeds) assert.doesNotMatch(s, /^(?: {8})?(if|shell):/m);
});
