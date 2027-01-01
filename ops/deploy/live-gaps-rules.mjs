// The rule that decides what is a surprise. Pure, so tests/registry/live-gaps.test.mjs can prove it fails on a bad case.
// A refusal is expected only if the owner's deny list (data/proxy-allowlist.json) says so or EXPECTED says why. Keep EXPECTED short: every line hides a failure.
export const EXPECTED = [
  [/^\/api\/local-receivers\//, 403, 'owner-run ADS-B receivers, none here'],
  [/^\/api\/overpass\/status/, 403, 'engine capability probe, engine skips when refused'],
  [/^\/api\/air-quality\/field\//, 403, 'model field needs a local folder, engine shows stations only'],
  [/^\/api\/satellites\/classified/, 403, 'SeeSat-L amateur observer files stay off until Mike says post (plan.md item 10)'],
  [/^\/api\/(terrain\/heights|celestrak\/active|fire-perimeters\/inciweb|gnss-integrity)/, 502, 'data source answered badly; engine serves stale or falls back'],
  [/^\/api\/terrain\/heights/, 429, 'the engine\'s own per-visitor limit; one browser with every layer on asks for many heights at once (CI run 50654204624); the engine falls back to its bundled geoid'],
  [/^\/api\/military/, 502, 'adsb.lol does not answer the engine; the local engine shows the same'],
  [/^\/api\/adsbdb\/type\//, 429, 'the engine\'s own per-visitor limit on aircraft type lookups; one browser with every layer on and many planes in view asks for many types at once (deploy run 50839147422: 10 of them, the same route answered 200 right after); a card may lack its type'],
  [/^\/api\/adsbdb\//, 503, 'aircraft type lookup: its source was briefly busy (first CI run 12-20 caught one; the same route answered 200 later)'],
  [/^\/api\/cctv\/frame\//, 503, 'a video camera that is down and has no still picture of its own: we ask for a real picture or none (ga-no-blue-card), the card then says FRAME UNAVAILABLE'],
];
export function isSurprise(status, path, allow) {
  const denied = allow.neverAllowed.some((p) => path.startsWith(p)) || allow.deny.some((d) => new RegExp(d.pattern).test(path));
  return !denied && !EXPECTED.some(([re, st]) => re.test(path) && st === status);
}
