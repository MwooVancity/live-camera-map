# Verification bbfede9 (taiwanwra optional) - 2026-12-16

Verdict: PASS (not hiding a fixable bug), with 3 problems to track.

## Evidence (this session)
- `node --test tests/registry/run-all.test.mjs`: 8 pass, 0 fail.
- Run 49979459001 log: `taiwanwra: NOT WRITTEN: robots.txt unreadable: fetch failed`, exit 1, 3 runs in a row.
- Same run, same importer: DATASET_API_URL and TERMS_URL on data.gov.tw were fetched and passed the licence checks (taiwanwra.mjs:32-37 run before robots at :38). So other .gov.tw hosts are reachable from GitHub; only opendata.wra.gov.tw fails.
- URL is right: lib/taiwanwra.mjs:14 `https://opendata.wra.gov.tw/robots.txt`. readRobots (lib/runner.mjs:23) only rethrows non-HTTP errors; "fetch failed" is a network-level error, not a 4xx our code mishandles.
- From this laptop now: node fetch -> `fetch failed ECONNRESET`; curl -> `(56) Connection was reset`. The host resets connections from here too, so it is not our code and not GitHub-only.

## Problems
1. The commit and run-all.json `why` say "unreachable from GitHub runners". Wrong scope: it also resets from this laptop (non-Taiwan network). Likely the host is down or blocks non-Taiwan IPs (guess). Fix the wording.
2. Error text drops `e.cause` (ECONNRESET), so the log says only "fetch failed". Logging the cause would have shown this at once.
3. No end date: optional + "re-check from another network" has no test or date that forces the re-check; last committed rows can go stale indefinitely. Needs a dated re-check item / max-age check.

Not hidden: it still logs a warning annotation every run, and the plan.md line records it.
