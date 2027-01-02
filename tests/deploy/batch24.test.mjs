// Batch 24 (01-02): the library's search and the supplier's column names. Runs the engine's own search as built on 01-02, over the engine's own list.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { rebrand, plainFields } from '../../ops/deploy/rebrand-dist.mjs';
const dir = new URL('../../gev/src/library/entries/', import.meta.url);
const all = readdirSync(dir).filter((f) => f.endsWith('.json')).flatMap((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8')));
const SEARCH = 'function eir(e,{query:t,family:n,availableOnly:r}){var i;let{entry:a}=e;if(a.status===`archived`&&!e.added||n&&a.family!==n||r&&!e.available)return!1;let o=String(t||``).trim().toLocaleLowerCase();return!o||[a.title,a.provider,a.description,a.id,(i=a.imagery)==null?void 0:i.resolution,...a.coverage.countries||[]].join(` `).toLocaleLowerCase().includes(o)}';
const engine = new Function(SEARCH + 'return eir')(), ours = new Function(rebrand(SEARCH) + 'return eir')();
const found = (search, query, lang) => { globalThis.document = lang && { documentElement: { lang } }; try { return all.filter((entry) => search({ entry, available: true }, { query })).map((e) => e.id); } finally { delete globalThis.document; } };
const from = (code) => all.filter((e) => e.coverage?.countries?.includes(code)).map((e) => e.id);

test('the library search finds a country by its name, in English and in the language of the page', () => {
  assert.deepEqual(found(engine, 'sweden'), [], 'the engine');
  for (const [typed, code, lang] of [['sweden', 'SE'], ['Netherlands', 'NL'], ['united kingdom', 'GB'], ['uk', 'GB'], ['usa', 'US'], ['germany', 'DE'], ['Allemagne', 'DE', 'fr'], ['Niederlande', 'NL', 'de'], ['הולנד', 'NL', 'he'], ['germany', 'DE', 'fr']]) {
    const ids = found(ours, typed, lang); assert.ok(from(code).length, code); for (const id of from(code)) if (found(ours, '', lang).includes(id)) assert.ok(ids.includes(id), `${typed}: ${id}`);
  }
});
test('every typed word has to be there, in any order; what was found before is still found, nonsense finds nothing', () => {
  assert.deepEqual([found(engine, 'norway dams'), found(ours, 'norway dams')], [[], ['nve-norway-dams']]); assert.deepEqual(found(ours, 'dams  norway'), ['nve-norway-dams']);
  assert.deepEqual(found(ours, 'radiation'), ['bfs-gamma-dose-rate']); assert.deepEqual([found(ours, 'zzzz'), found(ours, 'norway zzzz')], [[], []]);
  for (const q of ['', 'volcan', 'eia', 'power plants', 'us']) { const now = found(ours, q); for (const id of found(engine, q)) assert.ok(now.includes(id), `${q}: ${id}`); }
});
test('no label of a library set shows a raw column name', () => {
  for (const e of all) for (const path of e.display?.fields ?? []) {
    const field = path.split('.').pop();
    for (const line of plainFields([`${field}: 5`], {})) { assert.doesNotMatch(line, /_|^[a-z]|damkategori|idrift|[a-z][A-Z]/, `${e.id}: ${line}`); assert.match(line, /5/); }
  }
  const say = (...lines) => plainFields(lines, {});
  assert.deepEqual(say('damkategori: 2', 'idriftsattaar: 1962'), ['In use since: 1962']); assert.deepEqual(say('capacity_mw: 12', 'wind_speed_kt: 8'), ['Capacity: 12 MW', 'Wind speed: 8 kn']);
  assert.deepEqual(say('vessel_count_total: 19787'), ['Ships a year: 19787']); assert.match(all.find((e) => e.id === 'imf-portwatch-chokepoints').description, /annual vessel transits/i, 'not ships there now');
  assert.deepEqual(say('temp_c: 4', 'FATALS: 2'), ['Temperature: 4 °C', 'Deaths: 2']);
  assert.deepEqual(say('YEAR_BUILT_027: 1931', 'city_name: NEWARK'), ['Year built: 1931', 'City: NEWARK']); assert.deepEqual(say('Water level: 4.18 ft', 'No reading now: ice'), ['Water level: 4.18 ft', 'No reading now: ice'], 'words stay as they are');
});
