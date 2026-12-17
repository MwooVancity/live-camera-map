# Verification aabd624 (2026-12-17): PASS
- Diff read in full (git show aabd624): MAP and wildfire ENGINE_URL move to live.godsatlas.com/api/; new test bans the retired static URL.
- node --test tests/deploy/static-map.test.mjs tests/conditions/stations-omm.test.mjs: 21/21 pass. site tests hazards-hub, privacy, spec-guards, empty-layers: pass.
- Live: each of the 12 MAP paths fetched once and parsed by PARTS[x].read(): all HTTP 200. Rows: wind 1, fires 38, heat 3, launches 30, stations 17, airspace 14, wrecks 7978, cyclones 0, news 18, whales 97, radio 60, milair 109. No 429/403.
- Not checked: wildfire.mjs ENGINE_URL fetch path live; cyclones 0 rows not compared with the source; launches/radio asof null.
