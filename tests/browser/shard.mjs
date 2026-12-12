// Split the browser-layers work across parallel CI jobs: --shard=2/4 keeps every 4th item starting at index 1.
// Every item lands in exactly one shard (tests/browser/shard.test.mjs).
export function shard(items, spec) {
  if (!spec) return items;
  const m = /^(\d+)\/(\d+)$/.exec(spec);
  if (!m || +m[1] < 1 || +m[1] > +m[2]) throw new Error(`bad --shard=${spec}, want i/n with 1 <= i <= n`);
  return items.filter((_, k) => k % +m[2] === +m[1] - 1);
}
// Merge shard reports into one report.json; refuses a missing or empty shard (a partial merge would look like a clean run).
export function merge(reports, expected) {
  if (reports.length !== expected) throw new Error(`have ${reports.length} shard reports, want ${expected}`);
  if (reports.some((r) => !r?.results?.length)) throw new Error('a shard report has no results');
  return { map: reports[0].map, checkedAt: reports.map((r) => r.checkedAt).sort().at(-1), shards: expected, results: reports.flatMap((r) => r.results) };
}
