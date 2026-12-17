// CLAUDE.md rule 11 / DESIGN.md section 0: page colours come from the engine, never invented (owner 12-16).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const INVENTED = ['#11151b', '#f5f7fa', '#42d9f5', '#090b0f', '#29313c', '#7be8fa', '#a5afbd', '#737f8e']; // DESIGN v2 hexes not in the engine
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);

test('no invented (non-engine) colours in site source or DESIGN.md', () => {
  const files = [...walk('src').filter((f) => /\.(astro|css|mjs)$/.test(f)), '../DESIGN.md'];
  for (const f of files) { const s = readFileSync(f, 'utf8').toLowerCase(); for (const h of INVENTED) assert.ok(!s.includes(h), `${f} uses ${h}`); }
});

test('engine accent, background and text still match gev foundation.css', { skip: !existsSync('../gev/src/ui/styles/foundation.css') && 'gev/ not here' }, () => {
  const f = readFileSync('../gev/src/ui/styles/foundation.css', 'utf8'), d = readFileSync('../DESIGN.md', 'utf8').toLowerCase();
  for (const v of ['--accent', '--bg-dark', '--text-primary']) { const hex = f.match(new RegExp(`${v}:\\s*(#[0-9a-f]{6})`, 'i'))[1].toLowerCase(); assert.ok(d.includes(hex), `DESIGN.md lacks engine ${v} ${hex}`); }
});

test('every hex colour in site source exists in the engine styles (DESIGN.md 2)', { skip: !existsSync('../gev/src/ui/styles') && 'gev/ not here' }, () => {
  const eng = new Set([...walk('../gev/src/ui/styles'), '../gev/src/layers/earthquakes/model.js'].flatMap(/* r5: quake depth-band label colours live in the layer model */(f) => (readFileSync(f, 'utf8').match(/#[0-9a-f]{6}\b/gi) || []).map((h) => h.toLowerCase())));
  const bad = walk('src').filter((f) => /\.(astro|css)$/.test(f)).flatMap((f) => (readFileSync(f, 'utf8').match(/#[0-9a-f]{6}\b/gi) || []).filter((h) => !eng.has(h.toLowerCase())).map((h) => `${f} ${h}`));
  assert.deepEqual(bad, [], 'colour not in the engine: copy an engine token or add a measured row to DESIGN.md 2b');
});
