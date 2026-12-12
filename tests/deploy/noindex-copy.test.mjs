import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { hidePage, noindexCopy } from '../../ops/deploy/noindex-copy.mjs';
import { noindexProblems } from '../../ops/harness/deploy-noindex.mjs';

test('a page with its own noindex,follow tag ends with exactly one noindex,nofollow tag', () => {
  const h = hidePage('<html><head><title>x</title><meta name="robots" content="noindex,follow" /></head></html>');
  assert.equal((h.match(/name="robots"/g) || []).length, 1);
  assert.match(h, /noindex,nofollow/);
});
test('a page with no head is refused, never shipped indexable', () => {
  assert.throws(() => hidePage('<p>no head</p>'));
});
test('the hidden copy passes the deploy check; the indexable source would not; live copies unchanged', () => {
  const d = mkdtempSync(join(tmpdir(), 'nic-'));
  try {
    const src = join(d, 'dist');
    mkdirSync(join(src, 'a'), { recursive: true });
    writeFileSync(join(src, 'index.html'), '<html><head></head><body>home</body></html>');
    writeFileSync(join(src, 'a', 'index.html'), '<html><head><meta name="robots" content="noindex,follow"></head></html>');
    writeFileSync(join(src, 'robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: https://godsatlas.com/sitemap.xml\n');
    writeFileSync(join(src, 'sitemap.xml'), '<urlset><url><loc>https://godsatlas.com/</loc></url></urlset>');
    assert.ok(noindexProblems(src, '').length > 0);
    assert.equal(noindexCopy(src, join(d, 'out'), ''), 2);
    assert.deepEqual(noindexProblems(join(d, 'out'), ''), []);
    assert.doesNotMatch(readFileSync(join(d, 'out', 'sitemap.xml'), 'utf8'), /<loc>/);
    assert.equal(noindexCopy(src, join(d, 'live'), 'live'), 0);
    assert.equal(readFileSync(join(d, 'live', 'index.html'), 'utf8'), '<html><head></head><body>home</body></html>');
  } finally { rmSync(d, { recursive: true, force: true }); }
});
