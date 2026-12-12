# Whole-engine read 12-12 (pass 1: 26 parts; pass 2: 67 parts, 374598 lines)

**Merged findings: engine (gev/) features vs our integration, two read passes**

One pass-1 claim was wrong and is corrected here. Pass 1 said index.astro guesses the map has loaded after a 5 s timer. The file now listens for `gev:ready` (index.astro:78) and only falls back to a timer after 30 s (:79). So R1 is now only about the iframe reloads.

I opened these files this session to check the workarounds: index.astro, build-static-map.mjs, layers.mjs, engine-layers.mjs and gev-snapshots.mjs. I did not open layer-pages.mjs, importers/layers.mjs, [id].geojson.js or gev-static.vite.config.mjs this time. Rows that rest only on those files are marked "unconfirmed".

## (a) REFACTOR: things we rebuilt that the engine already does

| # | Our file:line (checked) | What we rebuilt | Engine feature to use | What to delete | Risk | Effort |
|---|---|---|---|---|---|---|
| R1 | site/src/pages/map/index.astro:84, :86 (`frame.src = …gevHash / layerHash`) | Every place or layer change reloads the whole engine in the iframe | postMessage `gev:view` → `gev:view-applied` (gev/src/app/embed.js:167-266, 408-507; TOOLS.md:182-205) | Both `frame.src` rewrites, after the first load | Low. We already check the origin at :78 | S |
| R2 | ops/deploy/build-static-map.mjs:222 (`rebrand()` over built html/js/json) | Regex rebrand of the built text, English only | `setMessageOverrides` (gev/src/i18n/index.js:255-272) | The text rebrand list (keep the logo swap at :224-225) | Medium. It needs a host entry module and gev/ stays untouched | M |
| R3 | site/src/lib/layers.mjs:36 `layerHash` template | Share hash built by hand: always style=normal, map=osm, one `l=`, no time, no `an=`, `sl=` or `lang` | `viewUrl` / `createView` (gev/src/tools/views.js:16-92) | The template string | Low | S |
| R4 | ops/deploy/engine-layers.mjs:57 `fields: ['time','note','info1','link']` | Pass 1 says the card shows at most 2 fields, so `link` never shows | Put the link in the `website` / `description` properties, which the card renders (entityContextBridge) | `link` from fields | Low | S |
| R5 | engine-layers.mjs:55 `coverage:{global:true}`, :61 `status:'community'` | Every entry is labelled global and community | Real bbox/countries coverage, family `imagery` for tile entries, `verified` where a licence row exists | Nothing to delete; correct the values | Low | S |
| R6 | engine-layers.mjs:54 colour meaning written in the description | A text legend | `display.legend` (≤12 rows; this is the only legend tile layers can have) plus colorBy labels | The colour sentence | Low | S |
| R7 | build-static-map.mjs:89 `sourceKind:'quebec-link-only', browserMediaUrl:''`, comment :78-79 | Every camera gets a link-only card with no picture. This conflicts with the CLAUDE.md Media rule | Real `feedType` plus `url` / `snapshotUrl` / `frameRefreshMs` for hotlinkable stills (cctv/catalog.js:146-276) | The forced quebec-link-only kind, for each source whose licence allows hotlinking | Medium. Needs a licence check per source. Pass 2 also found the quebec overlay is hard-locked to quebec511 media (quebecCctvOverlay.js:14-46), so other sources must use the normal kind | M |
| R8 | build-static-map.mjs:234 `health = {"cameras":[]}` | Every camera's status is "unknown" | Real `/api/cctv/health` rows written by the scheduled job (static is fine) | Nothing; replace the empty file | Low | S |
| R9 | build-static-map.mjs:34, :45 `frame-src 'none'` | Blocks the YouTube players: ISS live, news clips and LIVE streams | Allow `www.youtube-nocookie.com` / `www.youtube.com`; players load only after Play | Change the `'none'` | Low. Add the host to the privacy page | S |

Pass-1 drops still stand: the catalog injection, PHOTO_PATCHES, STATIC_ANSWERS and the RESTRICTED stubs are needed, not duplicates. Pass-2 workarounds I could not confirm in our files were dropped: the milair squawk handling (layer-pages.mjs:148), the GBFS importer lines and the OpenAQ PM2.5-only importer.

## (b) BUILD: unused features, ranked by visitor value

| Rank | Feature | Visitor value | Needs | Effort |
|---|---|---|---|---|
| 1 | Camera pictures on cards and globe thumbnails (R7), plus the frame time where the source sends it | Core product | static (licence per source); frame time needs a header = server | M |
| 2 | `gev:view` driving from our page buttons (R1) | Instant fly-to and layer switching | static | S |
| 3 | `an=` pins in deep links, `sl=` street photos (KartaView/Panoramax keyless) | Page and globe agree; ground photo at each camera | static (Panoramax host in CSP) | S |
| 4 | Place search through Photon | Main way visitors move around a globe. Today only coordinates and a few cities work (index.astro:42) | static: photon.komoot.io in CSP plus a licence row | S |
| 5 | Planespotters photos on flight cards, Open Vessel Photos on ship cards | Real photo of the plane or ship clicked | static: CSP plus licence rows | S |
| 6 | Satellite pass prediction (`getNextIssPass`) and `lo=` follow-ISS links | "When can I see the ISS" pages | static (TLE already snapshotted, gev-snapshots.mjs:31) | M |
| 7 | World clock: feed our 7-day snapshots as `timeline` coverage, plus worldTime in links | The "time card" rule: scrub back through days | static | M-L |
| 8 | View-bounded GeoParquet / `source.view` | Full detail when zoomed in instead of 20k sampled points | static (R2 with CORS) | L |
| 9 | Native air-quality layer via `createAirQualitySnapshotSource({keyed:false})` plus a CAMS forecast field (.u16 grids) | AQI words, 6 pollutants, a forecast to play through | static (CAMS is CC BY, needs a free account to download) | M-L |
| 10 | Weather nowCOAST radar, lightning and clouds as xyz entries or snapshots | Radar is missing today: gev-snapshots.mjs has no /api/weather | static if NOAA allows CORS | M |
| 11 | Wind IFS, temperature and pressure | More wind products | Comment at gev-snapshots.mjs:19-20 says the engine checks that the answer echoes its query, so these cannot be served as plain files. Would need its own mechanism | M |
| 12 | Rail and transit packs: ~30 rail and ~50 transit keyless feeds | Live trains and buses worldwide, next stop and delay | server, or a snapshot job per feed (licence rows) | L |
| 13 | Stories built from our own scene JSON (data packs, interactions) | Guided event tours | static | M |
| 14 | `?lang=` / locale (14 languages) | Non-English UI | static | S |
| 15 | Geo file import, Draw/measure, Recent Imagery A/B links | Free tools | static (already ship; check they are not hidden in embed) | none |
| 16 | Live AIS, TomTom traffic, GNSS jamming, regional brief, routing, voice/AI | Live movement and context | server + key | L |

Rows to check, not features:
- **UCS satellites.** Its README quotes "free … unrestricted", so the OFF in RESTRICTED_SOURCES (build-static-map.mjs:21) may be removable. It needs a source-permissions row first.
- **Licence credits.** WOF neighbourhood pack credits (CC BY parts) and the engine's built-in OpenSky/TeleGeography credit lines and shipped story credits may still show. Not checked.
- **App icons.** The engine's PNG app icons still ship (comment at build-static-map.mjs:223).

## (c) Coverage

- **Pass 1:** about 370k lines.
- **Pass 2:** 67 parts, about 375k lines. This is my sum estimate; the parts average about 5.6k lines.
- **Both passes:** about 640k–745k lines read, with large overlap, against 638,364. Pass 2 covers almost the whole repo on its own, so only the gaps below remain unread.

Still not read:
- DATA_SOURCES.md lines 151-852
- About 12 changelog fragment lines cut at 200-260 characters, and 1 line each of dev/conformance/main.js and TESTING.md
- scripts/fixtures/voice/full-globe-turn-on-radio.wav (binary)
- dams.geojsonl lines 4-707
- datacenters.geojsonl lines 4-4353
- The middle ~700 lines of wikidata_places/files.js
- 28 airQuality fixture .u16 grids (binary)
- Pass-1 note: parts 3, 8 and 23 (CSS) were grep-only there; pass 2 parts 8-11 and 63-67 now cover them.

Files:
- Pass-1 synthesis: C:/Users/mwoo7/AppData/Local/Temp/claude/f84783da78ce1d4f/7ae50d99-7ca6-447b-9c21-96953177c165/scratchpad/synth.md
- Checked: C:/Users/mwoo7/Desktop/live-camera-map/site/src/pages/map/index.astro, C:/Users/mwoo7/Desktop/live-camera-map/ops/deploy/build-static-map.mjs, C:/Users/mwoo7/Desktop/live-camera-map/ops/deploy/engine-layers.mjs, C:/Users/mwoo7/Desktop/live-camera-map/site/src/lib/layers.mjs, C:/Users/mwoo7/Desktop/live-camera-map/ops/deploy/gev-snapshots.mjs
