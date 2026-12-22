// Did our changes really land in the BUILT map? Run by tests.yml after the same build and rebrand steps as ops/deploy/map.Dockerfile,
// so a rule that stopped matching (engine update, minifier) is red on push, not found on the live site. Usage: node check-built-map.mjs <dist>
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const MUST = ['Geomni UK Map data', 'Map news', 'Use search to find places, live flights and ships.', 'Tap or click anything for details.', 'SIMULATED — no live traffic data', '(sel-|view-)?ask', 'Open Waters AIS', 'Boston bike share', 'ga-no-voice', 'ga-first-visit.js', '(max-height: 500px) and (pointer: coarse)', '#first-run-launcher{top:8px', 'id="ga-privacy"', 'Picture%20not%20shown', 'url.startsWith("data:")?"upstream-image"', 'TEMPORARILY UNAVAILABLE'];
// the old name with any apostrophe (plain, escaped, curly, HTML entity), as written or in capitals; ids such as gods-eye-view stay
const OLD_NAME = /(?:God|GOD)(?:'|\\'|’|\\u2019|&(?:#39|#x27|#8217|#x2019|apos|rsquo);)[sS] (?:Eye|EYE)/;
export const MUST_NOT = [OLD_NAME, 'GEV news', 'Press / to search', 'or ask the map', 'Blue Bikes', /["'`]LOAD FAILED["'`]/];

export function problems(dir) {
  const all = readdirSync(dir, { recursive: true }).map(String).filter((f) => /\.(html|js|css|json|webmanifest)$/.test(f) && !/^cesium|LICENSE/i.test(f)).map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');
  return [...MUST.filter((s) => !all.includes(s)).map((s) => `missing from the built map: ${s}`), ...MUST_NOT.filter((s) => (s.test ? s.test(all) : all.includes(s))).map((s) => `still in the built map: ${s}`)];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const bad = problems(process.argv[2]);
  console.log(bad.join('\n') || `built map: all ${MUST.length + MUST_NOT.length} checks pass`);
  process.exitCode = bad.length ? 1 : 0;
}
