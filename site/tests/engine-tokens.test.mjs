// page colours come from the engine, never invented (owner 12-16).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const INVENTED = ['#11151b', '#f5f7fa', '#42d9f5', '#090b0f', '#29313c', '#7be8fa', '#a5afbd', '#737f8e']; // old design hexes not in the engine
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);

test('no invented (non-engine) colours in site source', () => {
  for (const f of walk('src').filter((f) => /\.(astro|css|mjs)$/.test(f))) { const s = readFileSync(f, 'utf8').toLowerCase(); for (const h of INVENTED) assert.ok(!s.includes(h), `${f} uses ${h}`); }
});

test('every hex colour in site source exists in the engine styles', { skip: !existsSync('../gev/src/ui/styles') && 'gev/ not here' }, () => {
  const eng = new Set([...walk('../gev/src/ui/styles'), '../gev/src/layers/earthquakes/model.js'].flatMap(/* r5: quake depth-band label colours live in the layer model */(f) => { const css = readFileSync(f, 'utf8').split(/^:root\[data-theme/m)[0]; // the default look only, not the engine's other colour themes
    // since 2026-12-31 the engine writes its palette as number triples (tokens.css: --color-accent-rgb: 0 212 255)
    return [...(css.match(/#[0-9a-f]{6}\b/gi) || []).map((h) => h.toLowerCase()), ...[...css.matchAll(/--[\w-]+-rgb: (\d+) (\d+) (\d+);/g)].map(([, ...c]) => '#' + c.map((v) => Number(v).toString(16).padStart(2, '0')).join(''))]; }));
  const bad = walk('src').filter((f) => /\.(astro|css)$/.test(f)).flatMap((f) => (readFileSync(f, 'utf8').match(/#[0-9a-f]{6}\b/gi) || []).filter((h) => !eng.has(h.toLowerCase())).map((h) => `${f} ${h}`));
  assert.deepEqual(bad, [], 'colour not in the engine: copy an engine token');
});
