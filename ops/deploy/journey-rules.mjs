// What a visitor would call broken, judged from the engine's own layer table (owner 12-20, SPEC S43). Pure, so a test can prove it fails.
// Layers are read from the engine, never listed by hand: 50 new layers get the same test.
// A layer that is switched on and reports an error, or says its source is unavailable, is red unless KNOWN says why.
// An empty layer is only a warning: many layers show nothing until the camera is close, or in a quiet season.
export const KNOWN = [
  ['military', 'left out of our build on purpose (issue 2589)'],
  ['gnss-integrity', 'GPS interference feed rides the military source, same reason'],
  ['local-adsb', 'needs a receiver on the visitor\'s own network'],
  ['telegeography-submarine-cables', 'licence: not shipped'],
  ['bhote-koshi-2026', 'licence: not shipped'],
  ['s2-ghostmaps', 'licence: not shipped'],
  ['wildlife-sightings', 'source states no licence yet (EDGE-CASES.md)'],
];
const known = (id) => KNOWN.some(([k]) => k === id);
const text = (v) => (v instanceof Error ? v.message : v && typeof v === 'object' ? JSON.stringify(v) : String(v ?? '')).slice(0, 90);
export function judge(rows, buttons) {
  const red = [], warn = [];
  for (const b of buttons) if (b.width > 0) red.push(`the ${b.id} button is visible (it errors without a paid AI key)`);
  // a layer the engine lists but that would not turn on is invisible to every check below (verifier of fbda5302): say so
  for (const r of rows.filter((x) => !x.en && !known(x.id))) warn.push(`${r.id}: would not turn on`);
  for (const r of rows.filter((x) => x.en)) {
    if (r.unavailable && !known(r.id)) red.push(`${r.id}: source unavailable`);
    else if (r.error && !known(r.id)) red.push(`${r.id}: ${text(r.error)}`);
    else if (!r.count && !known(r.id)) warn.push(`${r.id}: empty`);
  }
  return { red, warn };
}
