// Critic round 5 (12-17): tab labels on screen, one set of section names, full breadcrumb, picture panel, quake bars.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const base = read('../src/layouts/Base.astro'), css = read('../src/styles/terminal.css');
const layer = read('../src/pages/layers/[silo]/[layer].astro'), globe = read('../src/components/LayerGlobe.astro');
const names = (html) => [...html.matchAll(/(?:>|\/>)([A-Z][a-z]+)<\/a>/g)].map((m) => m[1]);

test('#1 related buttons cannot widen the phone page (that pushed the tab labels off screen)', () => {
  assert.match(layer, /flex-wrap: nowrap; \} \.related li \{ min-width: 0; \} \.related \.act \{ display: block;/);
  assert.match(css, /#tabs \{[^}]*height: calc\(58px \+ env\(safe-area-inset-bottom, 0px\)\);/);
});
test('#2 header and tab bar use the same section names: Globe, Cameras, Layers, Sources', () => {
  const dock = base.slice(base.indexOf('<div class="dock">'), base.indexOf('</header>'));
  const tabs = base.slice(base.indexOf('<nav id="tabs"'), base.indexOf('<footer>'));
  assert.deepEqual(names(dock).filter((n) => n !== 'God'), ['Globe', 'Cameras', 'Layers', 'Sources']);
  assert.deepEqual(names(tabs), ['Globe', 'Cameras', 'Layers', 'Sources']);
});
test('#3 breadcrumb keeps every crumb on phones and ends in an ellipsis', () => {
  assert.doesNotMatch(css, /\.here \{ display: none/);
  assert.match(css, /nav\.crumbs:not\(#x\) \{[^}]*white-space: nowrap; overflow: hidden; text-overflow: ellipsis; \}/);
});
test('#4 caption sits directly under the picture, before the button bar', () => {
  assert.ok(globe.indexOf('<figcaption>') < globe.indexOf('<div class="lg-bar">'));
});
test('#5 quake cards carry the engine depth-band colours', () => {
  for (const c of ['#ff4d5e', '#ffa033', '#ffd84a', 'rgb(176,176,176)']) assert.ok(layer.includes(`'${c}'`), c);
  assert.match(layer, /<i class="mag" style=/);
});
test('#6 picture frame is as wide as the still (verifier 84bae21: full width left wide black bands); the live globe resets it', () => {
  assert.match(globe, /max-width:\$\{still\.w\}px/);
  assert.match(globe, /f\.style\.maxWidth = ''/);
  assert.match(globe, /\.lg img \{[^}]*object-fit: contain;/);
});
