// 5-step "delete/accelerate" on results (owner 12-12): the deploy built the whole site twice for weeks (23 of ~34 min)
// while a printed "SLOW DEPLOY" nag was ignored. This fails if the production deploy builds the site more than once.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

export const siteBuilds = (yml) => (yml.match(/^\s*(?:-\s*)?(?:run:\s*)?npm run build\b/gm) || []).length;
test('production deploy builds the site exactly once', () => {
  assert.equal(siteBuilds(readFileSync(new URL('../../.github/workflows/production.yml', import.meta.url), 'utf8')), 1);
});
test('the counter sees a second build (the 12-12 shape)', () => {
  assert.equal(siteBuilds('      - run: npm run build\n          npm run build -- --outDir dist-deploy\n'), 2);
});
