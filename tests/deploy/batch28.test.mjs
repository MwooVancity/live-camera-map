// Batch 28 (01-02): closing a rocket's card leaves the map where it is.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rebrand } from '../../ops/deploy/rebrand-dist.mjs';
const gev = (p) => readFileSync(new URL('../../gev/src/' + p, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
// both functions as built on 01-02; flown collects the rows the map would fly to
const SELECT = 'function pick(t,r){e._selectedLaunchId=t,e._explicitSelection=!!(t&&r)}';
const HOVER = 'function v(n){let r=e._launches[n];r&&!e._selectedLaunchId&&e._enabled&&(e._missionRosterHoverTimer&&clearTimeout(e._missionRosterHoverTimer),e._hoveredRosterLaunchId=r.id,flown.push(r.id))}';
const map = (code) => { const e = { _launches: [{ id: 'A' }, { id: 'B' }], _enabled: true, _selectedLaunchId: null }, flown = [], clock = { now: 1e9 }; return { ...new Function('e', 'flown', 'Date', `${code};return{pick,v}`)(e, flown, clock.date = { now: () => clock.now }), flown, clock }; };

test('a list that comes back under a resting mouse flies nowhere; pointing at a row later does', () => {
  const engine = map(SELECT + HOVER); engine.pick('A', true); engine.pick(null, true); engine.v(1); assert.deepEqual(engine.flown, ['B'], 'the engine flies off');
  const ours = map(rebrand(SELECT + HOVER)); ours.v(0); assert.deepEqual(ours.flown, ['A'], 'before any card was open the list works as ever');
  ours.pick('A', true); ours.v(1); ours.pick(null, true); ours.v(1); assert.deepEqual(ours.flown, ['A']);
  ours.clock.now += 700; ours.v(1); assert.deepEqual(ours.flown, ['A']); ours.clock.now += 200; ours.v(1); assert.deepEqual(ours.flown, ['A', 'B']);
});
test('the engine still closes a card in one place and lets a row fly the map in one', () => {
  assert.equal(gev('layers/launches/selection.js').match(/layerState\._selectedLaunchId = launchId;\n\s+layerState\._explicitSelection = /g).length, 1);
  assert.match(gev('layers/launches/panel.js'), /if \(!launch \|\| layerState\._selectedLaunchId \|\| !layerState\._enabled\) return;/);
});
