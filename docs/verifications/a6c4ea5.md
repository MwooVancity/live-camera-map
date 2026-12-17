# Verification a6c4ea5 (2026-12-17): PASS

- tests/conditions/*.test.mjs: 134 pass, 0 fail.
- New test fails on parent code (parent layers.mjs copied, same test file: 1 pass, 1 fail).
- Importing site/src/lib/layer-pages.mjs: no circular import (it imports geo, map-params, layers, layer-registry only), no import-time side effects beyond constants (loadLayers is lazy), loads in 0.17 s.
- Rule matches freshPart (same MAX_AGE_H, same asof); null-limit and asof-null parts stay fresh; an unreadable asof gives NaN and stays fresh (same as before).
- Notes, not blockers: a quiet but working event-dated feed (eonet, caalerts, trains newest row time) now logs "not fresh", log only, pages already treat it the same. If every part is old, `if (!fresh)` skips writing, so newer-but-still-old rows are not saved.
