// Layer page template (DESIGN.md 5, plan 12-16): globe frame first, no-WebGL fallback, wildfire coverage, template intros noindex.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const page = readFileSync(new URL('../src/pages/layers/[silo]/[layer].astro', import.meta.url), 'utf8');
const globe = readFileSync(new URL('../src/components/LayerGlobe.astro', import.meta.url), 'utf8');

test('globe frame comes before the list, data time and source line links licences', () => {
  const body = page.split('---').slice(2).join('---');
  assert.ok(body.indexOf('<LayerGlobe') > 0 && body.indexOf('<LayerGlobe') < body.indexOf('<ol class="items"'), 'frame before list');
  assert.match(body, /\{meta\} <a href="\/sources\/">Licences and terms<\/a>/);
  assert.match(page, />Open on the 3D globe</, 'S8 guard text kept');
});

test('no WebGL: button hidden, fallback text + link shown, engine never framed', () => {
  assert.match(globe, /getContext\('webgl'\)/);
  assert.match(globe, /if \(!ok\) \{ btn\.hidden = true; f\.querySelector<HTMLElement>\('\.lg-nogl'\)!\.hidden = false; continue; \}/);
  assert.match(globe, /class="lg-nogl" hidden>[^<]*WebGL[\s\S]*?<a href=\{href\}>/);
  assert.doesNotMatch(globe, /<iframe/, 'no iframe in the static HTML: the engine loads only on tap');
});

test('earthquake page has its real still; no other layer gets a picture box', () => {
  const stills = page.match(/const STILLS = \{(.*)\};/)[1];
  assert.deepEqual([...stills.matchAll(/(\w+): shot && \{ src/g)].map((m) => m[1]), ['quakes']);
  assert.match(globe, /\{still && <a class=\"lg-still\" href=\{href\}><img/);
});

test('wildfire page says it covers the United States only', () => {
  assert.match(page, /p\.id === 'fires' && <p class="notice">Coverage: United States only/);
});

test('template-intro (auto) pages: the sentence and description come from the data, not the template', async () => {
  assert.match(page, /description=\{lead\}/);
  assert.match(page, /<p>\{lead\}\{key/);
  const { LAYER_PAGES } = await import('../src/lib/layer-single.mjs');
  assert.ok(LAYER_PAGES.filter((p) => p.auto).length > 10, 'auto pages exist');
});

// critic REJECT 12-16 (docs/screens-2026-12-16): each fix below fails without its change.
const css = readFileSync(new URL('../src/styles/terminal.css', import.meta.url), 'utf8');
const engineBlock = css; // 12-18: terminal.css is one engine layer (the stacked rounds were deleted)
const mapPage = readFileSync(new URL('../src/pages/map/index.astro', import.meta.url), 'utf8');
const design = readFileSync(new URL('../../DESIGN.md', import.meta.url), 'utf8');

test('#1 #12 the still is the newest engine capture, captioned with its capture date; globe-shot can capture the engine itself', () => {
  assert.doesNotMatch(page, /quakes-2026-12-1\d\.webp/, 'no hard-coded still');
  assert.match(page, /newestShot\(readdirSync\('public\/globe-shots'\)\)/);
  assert.match(page, /captured \$\{shot\.date\}\. Map © OpenStreetMap contributors; night lights NASA Earth Observatory \/ GIBS \(VIIRS Black Marble\)\. The list below is the latest data\./);
  const shot = readFileSync(new URL('../../ops/reports/globe-shot.mjs', import.meta.url), 'utf8');
  assert.match(shot, /mode === '--live'/); assert.match(shot, /https:\/\/live\.godsatlas\.com\/\?embed=1/); assert.match(shot, /deviceScaleFactor: 2/);
});

test('#3 phone tab bar copies mobile-shell.css: 58 px, rgba(8,14,22,0.94), blur 18; page padding clears it', () => {
  assert.match(engineBlock, /#tabs \{[^}]*height: calc\(58px \+ env\(safe-area-inset-bottom, 0px\)\);[^}]*background: rgba\(8, 14, 22, 0\.94\);[^}]*backdrop-filter: blur\(18px\)/);
  const pad = engineBlock.match(/body \{ padding-bottom: calc\((\d+)px/); assert.ok(pad && +pad[1] >= 58 + 16, 'bottom padding over the bar height');
  assert.match(design, /\| Phone tab bar items \|/, 'DESIGN 2b row for our tab items');
});

test('#4 main button has no glow (action-button.css has no shadow)', () => {
  assert.match(engineBlock, /main \.cta \{[^}]*box-shadow: none;/);
});

test('#5 related: 3 at most, as action buttons, not chips', () => {
  assert.match(page, /siblings\.slice\(0, 2\)/); assert.match(page, /<a class="act"/); assert.doesNotMatch(page, /road-chips/);
});

test('#6 rows are entity cards (entity-card.css:4-11), facts in JetBrains Mono', () => {
  assert.match(page, /\.items \.card \{[^}]*background: rgba\(40, 44, 52, 0\.55\); border: 1px solid rgba\(255, 255, 255, 0\.09\); border-radius: 10px;/);
  assert.match(page, /\.items span \{[^}]*var\(--font-mono\)/);
});

test('#7 #10 status badge with ok dot and the key number in the answer', () => {
  assert.match(page, /<p class="badge"><i><\/i>\{MAX_AGE_H\[p\.id\] \? 'LIVE · ' : ''\}UPDATED/);
  assert.match(engineBlock, /main \.badge i, main \[data-status\]::before \{[^}]*background: var\(--ok\)/); assert.match(engineBlock, /--ok: #4be3a0;/);
  assert.match(page, /<p>\{lead\}\{key && <> <b class="key">\{key\}<\/b><\/>\}<\/p>/);
  assert.doesNotMatch(page, /Data time \$\{dataTime\}/);
});

test('#11 every row reachable: a search box filters the whole list', () => {
  assert.match(page, /data-find/); assert.match(page, /li\.hidden = q \? !li\.textContent/);
});

test('#13 say only what is shown: USGS only, no empty felt line', async () => {
  const { LAYER_PAGES } = await import('../src/lib/layer-single.mjs');
  assert.doesNotMatch(LAYER_PAGES.find((x) => x.id === 'quakes').lead, /EMSC/);
  assert.match(page, /f !== 'No felt reports yet'/);
});

test('#8 /map/: atlas H1, globe frame before the one main action, real stage bar', () => {
  assert.doesNotMatch(mapPage, /Traffic camera map/);
  assert.ok(mapPage.indexOf('<iframe') < mapPage.indexOf('class="cta"'), 'frame first');
  assert.equal((mapPage.match(/class="cta"/g) || []).length, 1, 'one main action');
  assert.match(mapPage, /\.map-stages \{[^}]*border:1px solid rgba\(0, 212, 255, 0\.24\)/); // engine status pill (status.css:155)
});

test('#9 #14 warning callout = engine status text; breadcrumb has its 2b row', () => {
  assert.match(engineBlock, /\.notice(?::not\(#x\))? \{[^}]*border: 1px solid rgba\(255, 212, 136, 0\.55\)[^}]*color: var\(--warn-text\)/); assert.match(engineBlock, /--warn-text: #ffd488;/);
  assert.match(design, /\| Breadcrumb \|/);
});
