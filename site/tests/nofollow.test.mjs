// Owner 2026-12-07: every outside link is nofollow. Run `npm run build` first.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { nofollowHtml, isExternal } from '../src/lib/nofollow.mjs';

const DIST = resolve('dist');
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });

test('the rewrite: outside links get nofollow, own links and other rel words are kept', () => {
  assert.equal(nofollowHtml('<a href="https://usgs.gov/x">a</a>'), '<a href="https://usgs.gov/x" rel="nofollow noopener">a</a>');
  assert.equal(nofollowHtml('<a rel="noopener" href="https://usgs.gov/x">a</a>'), '<a rel="noopener nofollow" href="https://usgs.gov/x">a</a>');
  assert.equal(nofollowHtml('<a href="/cameras/">a</a>'), '<a href="/cameras/">a</a>');
  assert.equal(nofollowHtml('<a href="https://live.godsatlas.com/">a</a>'), '<a href="https://live.godsatlas.com/">a</a>');
  assert.ok(isExternal('//example.org/') && !isExternal('#top') && !isExternal('mailto:a@b.c'));
});

test('every outside link in the built site is nofollow', () => {
  const bad = [];
  for (const f of walk(DIST).filter((x) => x.endsWith('.html'))) {
    for (const m of readFileSync(f, 'utf8').matchAll(/<a\b[^>]*\bhref=(["'])([^"']*)\1[^>]*>/gi)) {
      if (isExternal(m[2]) && !/\brel=(["'])[^"']*\bnofollow\b[^"']*\1/i.test(m[0])) bad.push(`${f.slice(DIST.length)}: ${m[2]}`);
    }
  }
  assert.deepEqual(bad.slice(0, 10), []);
});

test('links our scripts make on the page are nofollow too', () => {
  const src = resolve('src');
  for (const f of walk(src).filter((x) => /\.(astro|mjs|ts)$/.test(x))) {
    const t = readFileSync(f, 'utf8');
    assert.ok(!/\.rel\s*=\s*'noopener'/.test(t), `${f}: a script-made link without nofollow`);
  }
});
