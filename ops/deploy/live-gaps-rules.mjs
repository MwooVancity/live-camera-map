// The rule that decides what is a surprise. Pure, so tests/registry/live-gaps.test.mjs can prove it fails on a bad case.
// A refusal is expected only if the owner's deny list (data/proxy-allowlist.json) says so or EXPECTED says why. Keep EXPECTED short: every line hides a failure.
export const EXPECTED = [
  [/^\/assets\/(cable-geo|landing-point-geo)-/, 403, 'TeleGeography cables, licence says do not ship'],
  [/^\/api\/local-receivers\//, 403, 'owner-run ADS-B receivers, none here'],
  [/^\/api\/overpass\/status/, 403, 'engine capability probe, engine skips when refused'],
  [/^\/api\/air-quality\/field\//, 403, 'model field needs a local folder, engine shows stations only'],
  [/^\/api\/satellites\/classified/, 403, 'SeeSat-L amateur observer files stay off until Mike says post (plan.md item 11)'],
  [/^\/api\/(terrain\/heights|celestrak\/active|fire-perimeters\/inciweb|gnss-integrity)/, 502, 'data source answered badly; engine serves stale or falls back'],
  [/^\/api\/terrain\/heights/, 429, 'the engine\'s own per-visitor limit; one browser with every layer on asks for many heights at once (CI run 50654204624); the engine falls back to its bundled geoid'],
  [/^\/api\/adsbdb\//, 503, 'aircraft type lookup: its source was briefly busy (first CI run 12-20 caught one; the same route answered 200 later)'],
];
export function isSurprise(status, path, allow) {
  const denied = allow.neverAllowed.some((p) => path.startsWith(p)) || allow.deny.some((d) => new RegExp(d.pattern).test(path));
  return !denied && !EXPECTED.some(([re, st]) => re.test(path) && st === status);
}
