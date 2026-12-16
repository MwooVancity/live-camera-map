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
