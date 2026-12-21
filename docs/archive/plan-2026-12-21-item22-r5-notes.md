# Item 22 notes moved out of plan.md 12-21 (verbatim)

    R5 first run 12-21 (fresh agent, own real Chrome, desktop size 1552 wide, saw no notes): fires WORKED, ships WORKED, trains FAILED: Rail shows 'No feed here yet' at Rotterdam, Stockholm, London and 0 in view at Helsinki, while /layers/ promises trains in Finland, Norway, Spain.
    My own 12-21 walk had trains as working (blue dots): the critic disagrees, so the train page text or my walk is wrong; check Norway, Spain, Australia, fix the page text if empty. Also: 'ship' search finds only Shipwrecks; 'train' finds nothing. Not run: other 23 layers, phone size.
    R5 round 2 12-21 (critic, real Chrome, desktop size, ~01:30 UTC): trains found in Finland, Norway, Boston; NOT in Spain (Madrid, Barcelona), Ireland (Dublin, night), Australia (Sydney: engine says 'No feed here yet'). Round 1 saw 0 at Helsinki, so Finland is flaky or zoom-dependent. No train card shows a destination, which our trains job promises.
    Flights, earthquakes, wind, webcams WORKED. Fixed 12-21 in layers.mjs and layer-jobs.json (page now Finland, Norway, US only); recheck Spain and Ireland by day before adding back. Not run: phone size, 18 layers.
    R5 round 3 12-21 (critic, real Chrome, desktop size): satellites, whales, buses, shipwrecks WORKED; lightning PARTLY (switches on, 'nowCOAST 20m ago', nothing visible); ski pistes FAILED (lines draw, 4 clicks open no card); whales show a 'LOAD FAILED' badge while 31 sightings load and the card has no date; bus popup says 'No recent fix' and 'Reported 1 min ago'.
    Whale and ski names differ between page and map. 14 of 26 layers now seen by a fresh viewer; 12 not (phone size never). Engine behaviours: record only, no workaround (rule 1); the ski line on the page 'Opens at Chamonix' stays unproven.
    R5 round 4 12-21 (critic, real Chrome, desktop): news, rocket launches, world radio WORKED (radio audio not checked); hurricanes PARTLY (0 advisories, empty globe, no on-map message); street photos FAILED (lines after ~20 s, clicks never show a photo); sea marks FAILED (clicks open no card).
    20 of 26 layers now seen by a fresh viewer, all desktop size; fails so far: ski pistes, street photos, sea marks (all draw but open nothing), lightning blank. Fix choice is Mike's: hide those four layers from our pages until the engine fixes them, or keep and say so (rule 11: a control that changes nothing is a bug).
    Engine side-by-side 12-21: godseyeview.ai now puts the globe behind sign-in/waitlist (app.godseyeview.ai), so a critic cannot compare ski pistes, sea marks, street photos, lightning there; not signed in (rule: never log in for Mike). Without it, 'engine fault' vs 'our hosting fault' for those four stays UNPROVEN.
    Options: Mike signs in once and a critic uses that tab, or a local engine run (gev/dist is a built copy, but the server proxies are missing without the Docker route).
    Read all of gev/docs/KNOWN-ISSUES.md 12-21: it documents lightning (an 8 km, 15-minute density grid, Americas and Pacific only, not live strikes: faint dots are by design) and whale grid fallback; it says NOTHING about ski pistes, sea marks or street photos, so those three stay unexplained.
    'Hosted as-is' is NOT literal (read 12-21 in ops/deploy/gev-static.vite.config.mjs, gev-exclusion.env, rebrand-dist.mjs): the live build stubs 3 Nepal flood data modules (non-commercial licence), leaves Military Flights out (Mike 12-20),
    switches 16 CCTV packs and 6 library sources off by env, empties news keys, renames text, hides AI/mic buttons and the Stories popup, uses Esri not Google 3D.
    gev/ itself is the unmodified clone at pin c2f42cc0 (git status clean). A byte match of our bundle to a plain engine build is impossible by design (the stubs change it); a plain local build here also failed until geotiff was installed in a scratch copy. Local engine run: scratchpad copy, dev server 127.0.0.1:4173, used by critic a6bc35ddf28002daa.
    Basemap ladder (gev/README.md 480-486, read 12-21): no key = Esri 2D (ours); free Cesium ion token = Google 3D cities, 'eligible personal, non-commercial use' only (our ads plan likely fails it: UNVERIFIED, read ion terms first); Google key = metered, needs a card (Mike declined). Signing up for ion needs Mike's yes.
    LOCAL ENGINE vs OUR HOST 12-21 (critic a6bc35ddf28002daa, same place and zoom): ski pistes, sea marks, lightning SAME (engine behaviour, no card / nothing drawn on both); trains SAME (Madrid works on both, Dublin and Sydney none on both: Spain works by day, round 2 was night;
    Spain restored on the page). Street photos DIFFERENT but not comparable: live loads Mapillary (2,221 lines, no photo opens), local has no Mapillary token so showed KartaView (791 lines, photo opened); still our token setting or Mapillary, unexplained.
    WHY 12-21: sea marks and ski pistes are picture tiles (OpenSeaMap, OpenSnowMap) in gev/src/data/osmOverlays.js, so no card is by design; lightning is a faint 8 km grid by design; our jobs were wrong and are fixed. Street photos:
    Mapillary Graph image search with the token in our build returns {"data":[]} in 3 busy city boxes (Amsterdam, London, Berlin; 12-21, 4 single requests) while the map draws 2,221 lines, so clicks find no photo;
    cause unknown (token type or scope?), engine asks the Graph directly with that token (source.js:122). Next: read Mapillary's token docs, or try a second token only with Mike's yes.

## Per-layer record, all 26 slugs of site/src/lib/layers.mjs (from the five critic reports; agent-written, desktop Chrome, not machine evidence)

| slug | round | critic result |
|---|---|---|
| active-fires | 1 | worked: card NASA FIRMS 12 MW, NOMINAL unexplained |
| ships | 1 | worked: tug card (type, speed); course 344 vs heading 57 unexplained |
| trains | 1, 2, local run | Finland, Norway, Boston, Madrid found; Dublin, Sydney none; no destination on cards |
| earthquakes | 2 | worked: M4.0 Alaska card, USGS source |
| flights | 2 | worked: altitude and speed on cards |
| wind | 2 | worked: streamlines, no legend, first click missed |
| traffic-cameras | 2 | worked: picture shown, SNAPSHOT OK |
| satellites | 3 | worked: GPS BIII-8 card, 20,173 km |
| lightning | 3, local run | draws faint grid by design; nothing visible; same on engine |
| ski-pistes | 3, local run | picture tiles, no card by design; same on engine |
| whales | 3 | worked: Gray Whale card; LOAD FAILED badge, no date |
| buses-and-trams | 3 | worked: Prague route 901 popup; No recent fix vs Reported 1 min ago |
| shipwrecks | 3 | worked: H. L. Hunley card, era Undated |
| hurricanes | 4 | partly: 0 advisories, empty globe, no on-map message |
| news | 4 | worked: GDELT story card |
| street-photos | 4, local run | failed on live (Mapillary returns no photos); local engine opened a KartaView photo; fix in repo |
| sea-marks | 4, local run | picture tiles, no card by design; same on engine |
| rocket-launches | 4 | worked: LONG MARCH 8A card |
| radio | 4 | worked: station list, now-playing bar; audio not checked |
| wildfire-outlines | 5 | worked: Willow, Colorado, 7,359 ac, 100% contained |
| rain-radar | 5 | worked: faint echoes, scale 10-80 dBZ without plain words |
| satellite-clouds | 5 | worked: cloud over north-west and Great Lakes, no legend |
| restricted-airspace | 5 | worked: R-4806W card, floor, ceiling, Informational only |
| military-bases | 5 | worked: Nellis AFB card, thin (no operator) |
| data-centers | 5 | worked: Meta card; Local unexplained, name repeated as operator |
| dams | 5 | partly: Lockhart Dam card has output and year, NO height |
