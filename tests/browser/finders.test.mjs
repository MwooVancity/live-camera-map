// The browser test's finders must point at ids the engine really renders. Needs gev/ (or GEV_DIR); fails, never skips, without it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SEARCH_BOX, LAYERS_PHONE, LAYERS_DESKTOP } from './finders.mjs';

const gev = process.env.GEV_DIR || join(import.meta.dirname, '../../gev');
const src = (p) => readFileSync(join(gev, 'src', p), 'utf8');

test('search box id is the engine Omnibar input', () => {
  assert.equal(SEARCH_BOX, '#gev-omnibar-input');
  assert.match(src('ui/views/panels/Omnibar.vue'), /id="gev-omnibar-input"/);
});
test('phone Layers tab exists in the engine', () => {
  assert.match(src('ui/views/panels/PhoneTabBar.vue'), /id="mobile-tab-bar"[\s\S]*:data-mobile-sheet="tab.sheet"/);
  assert.match(src('ui/mobileShell.js'), /sheet: 'layers'/);
  assert.ok(LAYERS_PHONE.includes('data-mobile-sheet="layers"'));
});
test('desktop Data Layers header exists in the engine', () => {
  assert.match(src('ui/views/LayerPanelsView.vue'), /RailPanel id="data-panel"/);
  assert.match(src('ui/kit/UiPanel.vue'), /panel-header/);
  assert.ok(LAYERS_DESKTOP.startsWith('#data-panel'));
});
test('browser test uses these finders', () => {
  const t = readFileSync(join(import.meta.dirname, 'engine-layers.browser.test.mjs'), 'utf8');
  for (const n of ['SEARCH_BOX', 'LAYERS_PHONE', 'LAYERS_DESKTOP']) assert.match(t, new RegExp(`locator\\(${n}\\)`));
});
