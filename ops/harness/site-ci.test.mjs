// failures.jsonl 2026-12-08: site.yml lacked the upstream map clone, every build failed, but job-level continue-on-error
// showed the run green and the deploy gate read the run, not the job. Guard: site.yml clones the pinned map before the
// build and no step swallows failure; production.yml's gate reads jobs[0].conclusion and requires success.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../../.github/workflows/${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n'); // Windows checkouts are CRLF
// split a workflow into steps (text from one "      - " to the next)
const steps = (yml) => yml.slice(yml.indexOf('\n    steps:')).split(/\n(?=      - )/).slice(1);

export function siteProblems(yml) {
  const s = steps(yml), at = (re) => s.findIndex((t) => re.test(t));
  const p = [];
  const clone = at(/git clone https:\/\/github\.com\/bilawalsidhu\/gods-eye-view gev/), pin = at(/git -C gev checkout .*ops\/upstream-base\.txt/), build = at(/npm run build/);
  if (clone < 0) p.push('no upstream map clone');
  if (pin < 0) p.push('no checkout of the pinned upstream commit');
  if (build < 0) p.push('no build step');
  if (clone >= 0 && build >= 0 && (clone > build || pin > build)) p.push('clone/pin after build');
  if (s.some((t) => /^ *continue-on-error:/m.test(t))) p.push('a step has continue-on-error');
  return p;
}
export function gateProblems(yml) {
  const g = steps(yml).find((t) => /--workflow site\.yml/.test(t));
  if (!g) return ['no site.yml gate step'];
  const p = [];
  if (!/--json jobs -q '\.jobs\[0\]\.conclusion'/.test(g)) p.push('gate does not read jobs[0].conclusion');
  if (!/test "\$c" = success/.test(g)) p.push('gate does not require success');
  if (/^ *continue-on-error:/m.test(g)) p.push('gate has continue-on-error');
  return p;
}

test('site.yml clones the pinned map before building; no step hides failure', () => assert.deepEqual(siteProblems(read('site.yml')), []));
test('production deploy gate reads the site.yml JOB conclusion', () => assert.deepEqual(gateProblems(read('production.yml')), []));

test('guards fail on the reverted ymls', () => {
  const site = read('site.yml'), prod = read('production.yml');
  const noClone = site.split('\n').filter((l) => !/gods-eye-view gev|git -C gev/.test(l)).join('\n');
  assert.ok(siteProblems(noClone).includes('no upstream map clone'));
  assert.ok(siteProblems(site.replace('      - run: npm run build', '      - run: npm run build\n        continue-on-error: true')).includes('a step has continue-on-error'));
  const moved = site.replace(/      - run: git clone[^\n]*\n/, '') + '      - run: git clone https://github.com/bilawalsidhu/gods-eye-view gev\n';
  assert.ok(siteProblems(moved).includes('clone/pin after build'));
  assert.ok(gateProblems(prod.replace("--json jobs -q '.jobs[0].conclusion'", "--json conclusion -q '.conclusion'")).includes('gate does not read jobs[0].conclusion'));
  assert.ok(gateProblems(prod.replace('test "$c" = success', 'true')).includes('gate does not require success'));
});

// Verifier 2026-12-20: pushes made by a workflow start no other workflow. A file our own jobs commit must not count as "untested",
// or the daily deploy refuses to ship until a person pushes (it would have happened after the next engine update).
test('deploy gate and site.yml watch the same files, and none that our own jobs commit', () => {
  const rd = (f) => readFileSync(new URL('../../.github/workflows/' + f, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
  const gate = /git diff --name-only "\$sha" "\$GITHUB_SHA" -- ([^)]*)\)/.exec(rd('production.yml'))[1];
  const out = [...gate.matchAll(/':!([^']+)'/g)].map((m) => m[1]).sort(), skip = [...rd('site.yml').matchAll(/- '!([^']+)'/g)].map((m) => m[1]).sort();
  assert.deepEqual(out, skip);
  for (const f of ['gev-update.yml', 'osm-lines.yml', 'browser-layers.yml']) for (const [, a] of rd(f).matchAll(/git add (?:-A )?(\S+)/g)) assert.ok(out.includes(a), f + ' commits ' + a);
  assert.ok(out.includes('ops/upstream-base.txt'), 'gev-update commits the pin with git commit -a');
});
