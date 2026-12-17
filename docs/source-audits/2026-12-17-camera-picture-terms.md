# Camera picture terms, top 6 road sources (2026-12-17)

Verdict: none clearly allows showing pictures. All stay link-only (913c818).

| Source | Finding | Next |
|---|---|---|
| caltrans | UNCLEAR: "There is no charge for the use of this data"; conditions page HTTP 500 | recheck page |
| wsdot | terms URL 404 | find new terms page |
| iowa | page is a JS shell, terms not readable | read in browser |
| odot-tripcheck | "All Rights Reserved" | email tripcheck.support@odot.state.or.us (owner go) |
| digitraffic | CC BY 4.0 likely, images not named | email digitraffic@fintraffic.fi (owner go) |
| georgia | terms URL 404 | find new terms page |

Also found:
- The 5 "allowed" rows (nps-webcams-api, usgs-hivis, imo-iceland-webcams, ndbc-buoycams, phenocam) have 0 cameras in data/camera-registry/cameras.json.
- Id mismatch: page-gate matches only id or id+"-cameras". caltrans row is `caltrans-cwwp2-dot-ca-gov`; digitraffic rows are `digitraffic-weathercam` / `fintraffic-digitraffic-weathercams`; wsdot and odot have no row. Fix before any picture is restored.
