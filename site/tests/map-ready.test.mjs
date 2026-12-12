// 12-12 engine-first (whole-engine read, refactor R1): /map/ hid its loading cover after a guessed 5 s. The engine posts
// 'gev:ready' to its framing page (gev/src/app/embed.js EMBED_READY_MESSAGE; seen live from live.godsatlas.com 12-12).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const s = readFileSync(new URL('../src/pages/map/index.astro', import.meta.url), 'utf8');
test('the cover waits for the engine ready message from our own frame, not a guessed timer', () => {
  assert.match(s, /e\.data\?\.type === 'gev:ready'/);
  assert.match(s, /e\.source === frame\.contentWindow && e\.origin === origin/);
  assert.doesNotMatch(s, /setTimeout\(\(\) => cover\.remove\(\), 5000\)/);
});
