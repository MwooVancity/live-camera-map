# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. Old plans: docs/archive/plan-2026-12-06-before-streamline.md.

## Next (top to bottom; the Stop hook reads this heading)
Source of truth: graphify-out/graph.json + docs/chatgpt-prompts/2026-12-07-gev-feature-list.md. Port rows in order; each = licence row check, globe layer, test, commit.
1. NOW: Tides on globe (NOAA CO-OPS, allowed). Then check Smithsonian GVP terms: tracker quote says non-commercial but row says allowed. Done 12-08: US land+marine alerts, NASA EONET, USGS volcano alerts.
2. OWNER: deploy hold (production.yml off); go-live word; UCDP token; Fuel UK; Roundshot partnership; Sweden login.
3. WAITING 2026-12-09 on: agency replies (log each in data/permission-requests.json). HPWREN = no until their January policy.

## Facts to keep
- PM2.5 globe dots built 12-07; appear on first production run with OPENAQ_API_KEY (held).
- Bike share: AMBici (CC0) not added; nextbike system id unknown (gbfs.nextbike.net list 404 on 12-07).
- ISS pass box on /layers/space/ checked on desktop 12-07 (8 passes, Vancouver); phone width not checked (Chrome would not resize).
- Fire outlines (NIFC) built 12-07; not seen on screen yet: fires part is >24 h old while the deploy hold stops snapshots.
- Never rerun ops/audit/build-inventory.mjs blind: diff by id first. Server (Hetzner) live since 12-06.
- Paid data waits for revenue (Google 3D, TomTom, Liveuamap, World News API, Windy).
