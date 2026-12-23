// R6 (12-21): the deploy records which commit and which engine bundle are live. A record only: it must never hold a deploy.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bundleOf, pinOf, line } from '../../ops/deploy/identity.mjs';

test('the engine bundle is read from the page, and a page without one says so', () => {
  assert.equal(bundleOf('<script type="module" crossorigin src="/assets/index-AbC123_x.js"></script>'), '/assets/index-AbC123_x.js');
  assert.equal(bundleOf('<html>no script</html>'), null);
  assert.equal(bundleOf(undefined), null);
});

test('the pin is the 40-character commit at the start of ops/upstream-base.txt', () => {
  assert.equal(pinOf('c2f42cc0b9ae962f40697d13f87994a324975b75  # bilawalsidhu/gods-eye-view'), 'c2f42cc0b9ae962f40697d13f87994a324975b75');
  assert.equal(pinOf('not a sha'), null);
  assert.match(pinOf(readFileSync(new URL('../../ops/upstream-base.txt', import.meta.url), 'utf8')), /^[0-9a-f]{40}$/, 'the real pin file parses');
});

test('the record line names all three facts and never leaves one out silently', () => {
  assert.equal(line({ sha: '0123456789abcdef', pin: 'c2f42cc0b9ae962f', bundle: '/assets/i-1.js' }), 'site=01234567 pinned-engine=c2f42cc0 served-bundle=/assets/i-1.js');
  assert.match(line({}), /site=unknown pinned-engine=unknown served-bundle=NOT FOUND/);
});

test('the deploy runs the record as a step that cannot fail the deploy', () => {
  const yml = readFileSync(new URL('../../.github/workflows/server-deploy.yml', import.meta.url), 'utf8');
  const step = yml.split(/\n {6}- /).find((s) => s.startsWith('name: Deploy identity record'));
  assert.ok(step, 'step exists');
  assert.match(step, /continue-on-error: true/);
  assert.match(step, /ops\/deploy\/identity\.mjs/);
  assert.ok(!/\bexit [1-9]/.test(step), 'no exit code in the step');
});

test('a deploy fails when the live map has far too few cameras', () => {
  const yml = readFileSync(new URL('../../.github/workflows/server-deploy.yml', import.meta.url), 'utf8');
  assert.ok(yml.includes('- name: Camera count') && yml.includes('/api/layer-counts') && yml.includes('count >= 5000 ? 0 : 1'));
});
