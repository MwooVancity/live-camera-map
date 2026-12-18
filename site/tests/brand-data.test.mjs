// HARD RULE 9: no served file under dist/ (pages, JSON, CSV, GeoJSON, KML) contains "God's Eye" (owner 12-16; verifier 3ae6926 found dist/data/odbl/viewpoints.json).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { BRAND } from '../src/lib/layer-pages.mjs';

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
test('the brand scrub catches every spelling', () => { for (const s of ["God's eye", 'GODS EYE', 'god’s-eye', 'Gods Eye', 'God Eye']) assert.match(s, new RegExp(BRAND.source, 'i')); });
test('no served data or page file contains the banned brand', () => {
  assert.ok(existsSync('dist/index.html'), 'site not built: run npm run build first');
  const text = (f) => readFileSync(f, 'utf8').replace(/https?:\/\/[^\s"'<>)]+/g, ''); // credit links to the upstream repo URL are allowed; text is not
  const bad = walk('dist').filter((f) => /\.(html|json|csv|geojson|kml|txt|xml)$/.test(f) && statSync(f).size < 60e6 && new RegExp(BRAND.source, 'i').test(text(f)));
  assert.deepEqual(bad, []);
});
