// Batch 25 (01-02): a clear sky is not the button that empties something.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { rebrand, rebrandTranslations, SMALL_SLIPS } from '../../ops/deploy/rebrand-dist.mjs';
const dir = new URL('../../gev/src/i18n/locales/', import.meta.url);

test('the weather asks for its own words, buttons keep theirs', () => {
  assert.equal(rebrand('t===0?{label:W(`Clear`),icon:`sunny`}:{label:W(`Clear`),icon:`close`}'), 't===0?{label:W(`Clear sky`),icon:`sunny`}:{label:W(`Clear`),icon:`close`}');
  assert.match(readFileSync(new URL('../../gev/src/ui/spotConditions.js', import.meta.url), 'utf8'), /if \(value === 0\) return \{ label: msg\('Clear'\), icon: 'sunny' \};/);
  assert.match(readFileSync(new URL('../../gev/src/data/regionalModel.js', import.meta.url), 'utf8'), /if \(value === 0\) return 'CLEAR';/, 'the engine means the sky by CLEAR');
});
test('every language has a word for a clear sky, and it is not the word for erase', () => {
  const files = readdirSync(dir).filter((f) => f.endsWith('.json')); assert.ok(files.length >= 13);
  for (const f of files) {
    const all = JSON.parse(readFileSync(new URL(f, dir), 'utf8')); if (!all.CLEAR) continue;
    // as the build writes it: a word of its own, or a name when it stands there twice
    for (const code of [`({CLEAR:${JSON.stringify(all.CLEAR)},"Clear":${JSON.stringify(all.Clear)}})`, `(()=>{let nt=${JSON.stringify(all.CLEAR)};return{CLEAR:nt,"Clear":\`x\`}})()`]) {
      const now = new Function('return' + rebrandTranslations(code, f.slice(0, -5)))();
      assert.equal(now['Clear sky'].toLowerCase(), all.CLEAR.toLowerCase(), f); assert.notEqual(now['Clear sky'], all.Clear); assert.equal(now.CLEAR, all.CLEAR);
      if (f === 'es.json') assert.equal(now['Clear sky'], 'Despejado'); if (f === 'pt.json') assert.equal(now['Clear sky'], 'Céu limpo');
    }
  }
});
test('the wind in the weather box takes a second line instead of losing its direction', () => {
  assert.ok(SMALL_SLIPS.includes('.view-context__weather .spot-conditions__weather-facts dd{white-space:normal!important}'));
  assert.match(readFileSync(new URL('../../gev/src/ui/styles/entity-card.css', import.meta.url), 'utf8').replaceAll('\r', ''), /weather-facts :is\(dt, dd\) \{\n  white-space: nowrap;/, 'the engine cuts it');
});
