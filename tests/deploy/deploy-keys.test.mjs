// 2026-12-06: OPENAQ_API_KEY was added to the printf arguments but not its format, so every key after it
// shifted by one and FIRMS_MAP_KEY reached the server empty. The export line must name each value it is given.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

export function exportLineProblems(yml) {
  const m = yml.match(/printf 'export ([^']*)\\n' \\\s*\n\s*([^\n]+)/);
  if (!m) return ['no printf export line found'];
  const names = [...m[1].matchAll(/([A-Z_]+)=%q/g)].map((x) => x[1]);
  const args = [...m[2].matchAll(/"\$([A-Z_]+)"/g)].map((x) => x[1]);
  return names.join(' ') === args.join(' ') ? [] : [`format names ${names.join(',')} but arguments ${args.join(',')}`];
}

test('server deploy: every exported key name matches its argument, in order', () => {
  assert.deepEqual(exportLineProblems(readFileSync('.github/workflows/server-deploy.yml', 'utf8').replace(/\r\n/g, '\n')), []);
});

test('FIXTURE: one argument more than the format (the 2026-12-06 bug) FAILS', () => {
  const bad = "printf 'export A=%q B=%q\\n' \\\n  \"$A\" \"$C\" \"$B\"\n";
  assert.equal(exportLineProblems(bad).length, 1);
});
