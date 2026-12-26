import test from 'node:test';
import assert from 'node:assert/strict';
import { pageProblems, siteProblems, frontDoorProblems, FRONT_DOOR } from '../../ops/deploy/live-check.mjs';

const hidden = (body) => `<html><head><meta name="robots" content="noindex,nofollow" /><title>God's Atlas</title></head><body>${body}</body></html>`;
test('a clean hidden page passes', () => assert.deepEqual(pageProblems('/', 200, hidden('<p>map</p>'), undefined), []));
test('brand in an iframe title fails', () => assert.ok(pageProblems('/map/', 200, hidden('<iframe title="God\'s Eye View map" src="x"></iframe>'), undefined).some((x) => /brand/.test(x))));
test('brand variants fail', () => { for (const s of ['GODS EYE', 'God’s Eye', 'godseye']) assert.ok(pageProblems('/', 200, hidden(s), undefined).length, s); });
test('missing noindex while hidden fails; noindex while live fails', () => {
  assert.ok(pageProblems('/', 200, '<html><head></head></html>', undefined).some((x) => /no noindex/.test(x)));
  assert.ok(pageProblems('/', 200, hidden(''), 'live').some((x) => /while LAUNCH is live/.test(x)));
});
test('non-200 page fails', () => assert.ok(pageProblems('/layers/', 500, hidden(''), undefined).length));
const empty = '<urlset></urlset>', full = '<urlset><url><loc>https://godsatlas.com/</loc></url></urlset>';
test('site state: hidden', () => {
  assert.deepEqual(siteProblems('User-agent: *\nAllow: /\n', empty, 404, undefined), []);
  assert.ok(siteProblems('User-agent: *\nAllow: /\n', full, 404, undefined).length, 'sitemap with pages while hidden');
  assert.ok(siteProblems('Sitemap: https://x/sitemap.xml', empty, 404, undefined).length);
  assert.ok(siteProblems('', empty, 200, undefined).some((x) => /404/.test(x)), 'soft 404 fails');
});
test('site state: live', () => {
  assert.deepEqual(siteProblems('User-agent: *\nAllow: /\n', full, 404, 'live'), []);
  assert.ok(siteProblems('User-agent: *\nDisallow: /\n', full, 404, 'live').length);
  assert.ok(siteProblems('', empty, 404, 'live').length);
});
test('the front door must forward to the engine', () => {
  assert.deepEqual(frontDoorProblems(301, FRONT_DOOR), []);
  assert.ok(frontDoorProblems(200, null).length);
  assert.ok(frontDoorProblems(301, 'https://example.org/').length);
});
test('the Iceland page is a problem when its function did not run, not when the road agency is down', () => {
  assert.equal(pageProblems('/iceland-ring-road/', 200, '<style>#board:not([data-live="yes"]){}</style><div id="board">', 'live').length, 1);
  for (const v of ['yes', 'no']) assert.deepEqual(pageProblems('/iceland-ring-road/', 200, `<div id="board" data-live="${v}">`, 'live'), []);
});
