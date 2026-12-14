// 12-14: the German charging register is UTF-8; read as latin1 every umlaut broke ("OberallgÃ¤u" on the live card).
import test from 'node:test';
import assert from 'node:assert/strict';
import { csvText } from '../../ops/importers/layers.mjs';

test('a UTF-8 file keeps its umlauts', () => {
  assert.equal(csvText(new TextEncoder().encode('Oberallgäu;Düsseldorf;Bergstraße').buffer), 'Oberallgäu;Düsseldorf;Bergstraße');
});
test('an old latin1 file still reads', () => {
  assert.equal(csvText(Uint8Array.from([0x4f, 0x62, 0x65, 0x72, 0x61, 0x6c, 0x6c, 0x67, 0xe4, 0x75]).buffer), 'Oberallgäu');
});
