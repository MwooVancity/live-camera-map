# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. Old plans: docs/archive/plan-2026-12-06-before-streamline.md.

## Next (top to bottom; the Stop hook reads this heading)
Source of truth: graphify-out/graph.json + docs/chatgpt-prompts/2026-12-07-gev-feature-list.md. Port rows in order; each = licence row check, globe layer, test, commit.
1. NOW: Fire perimeters (NIFC): licence quoted 12-07 (disclaimer only, US federal); build outline layer.
2. Satellite passes (CelesTrak): "next ISS pass over you" on /layers/space/.
3. Launch landings (Launch Library): add to /layers/space/.
4. Rail beyond Finland: MBTA, SEPTA (owner-approved rows only).
5. Transit vehicles: licensed GTFS-RT feeds only, one row each.
6. Bike share: only feeds whose own licence allows commercial reuse (MobilityData 12-07).
7. Air quality on globe (OpenAQ yes 12-07): needs OPENAQ_API_KEY in CI; provider + licence on every station.
8. Data Library layers (NWS alerts, tides, EONET, volcanoes) as globe layers.
9. OWNER: deploy hold (production.yml off); go-live word; UCDP token; Fuel UK; Roundshot partnership; Sweden login.
10. WAITING 2026-12-09 on: agency replies (log each in data/permission-requests.json). HPWREN = no until their January policy.

## Facts to keep
- Never rerun ops/audit/build-inventory.mjs blind: diff by id first. Server (Hetzner) live since 12-06.
- Paid data waits for revenue (Google 3D, TomTom, Liveuamap, World News API, Windy).
