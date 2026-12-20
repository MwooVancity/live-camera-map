// ODbL is share-alike: a layer built from an ODbL source must be offered as data under ODbL (site/src/pages/data/odbl/).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PARTS } from '../../ops/importers/layers.mjs';
import { ODBL } from '../../site/src/lib/layer-pages.mjs';

test('every layer with an ODbL source is in the ODbL download list', () => {
  const P = JSON.parse(readFileSync('data/source-permissions.json', 'utf8')).sources;
  const odbl = Object.entries(PARTS).filter(([, p]) => p.perm.some((x) => /odbl|open database|by-sa|share-?alike/i.test((P.find((r) => r.id === x) || {}).licence || ''))).map(([id]) => id).sort();
  assert.deepEqual([...ODBL].sort(), odbl);
});

test('the Sources page links every share-alike download (review 12-20: the page that listed them was deleted)', () => {
  const page = readFileSync('site/src/pages/sources/index.astro', 'utf8');
  assert.match(page, /shareAlike = ODBL\.filter/); assert.match(page, /href=\{`\/data\/odbl\/\$\{id\}\.json`\}/);
});
