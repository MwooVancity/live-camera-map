# Master gap hunt: fresh Claude answer (2026-12-06)

Scope honesty: this is a partial pass (about 20 searches and 15 page reads), not the full 195-country enumeration. Section E lists what was not done. "Opened" = page actually read by WebFetch or summarised by WebSearch on 2026-12-06. Licence "unknown" means no terms text was read.

## A. Competitors

| Name | URL | Countries | Cameras (date, source) | Original agencies found |
|---|---|---|---|---|
| Argos Atlas | not browsed (robots.txt) | 81 (owner's figure) | 222,324 (owner's figure; no third-party source found, UNVERIFIED) | not checked |
| Windy Webcams | https://api.windy.com/webcams/docs | worldwide | "around 40K active webcams" (undated Windy staff forum post, https://community.windy.com/topic/16443/list-number-of-webcams-available-through-the-api, via search summary) | mostly private/tourist webcams, not road agencies |
| Road511 (third-party API) | https://dev.to/road511/how-to-get-real-time-traffic-camera-feeds-via-api-39k3 | US + Canada, "40+ states and provinces" | "10,000+" (article, opened 2026-12-06): CA ~1,800, ON ~800, MI ~780, GA ~700, TX ~600+, PA ~500+ | state 511 systems (Caltrans named) |
| OpenTrafficCamMap | https://github.com/AidanWelch/OpenTrafficCamMap | per-country JSON | 7,515 (README, via search summary); MIT; ~36 stars (srclog.com, UNVERIFIED) | crowdsourced from DOTs |

## B. New camera sources (biggest first; counts UNVERIFIED unless stated)

| Country | Publisher | Feed/API | Format | Approx cameras | Key? | Licence quote + URL | Commercial | Evidence |
|---|---|---|---|---|---|---|---|---|
| USA (MI) | MDOT Mi Drive | none public; MDOT RIDE via MiLogin for Business | ? | ~780 (Road511 article) | account | no terms read; https://www.michigan.gov/mdot/travel/safety/efforts/its/its-data | unknown | 2026-12-06 |
| USA (GA) | GDOT 511GA | https://511ga.org/developers/doc (cameras endpoint) | JSON | ~700 (Road511 article) | yes, free account; 10 calls/60 s | page has no licence text; agreement not read | unknown | 2026-12-06 |
| USA (PA) | PennDOT 511PA | request form https://www.pa.gov/services/penndot/request-access-to-transportation-related-data-feeds | feeds + video | ~500+ (Road511 article) | request | "no fee"; video under "Non-Exclusive Video Sharing License Agreement"; must "acknowledge PennDOT as the source" (via search summary) | unknown until agreement read | 2026-12-06 |
| USA (NY state) | NYSDOT 511NY | https://511ny.org/help/endpoint/cameras | JSON/XML | unknown (we only have NYC DOT) | yes | page fetch returned only title; not read | unknown | 2026-12-06 |
| USA (WI) | WisDOT 511WI | https://511wi.gov/developers/doc | JSON | unknown | yes; 10/60 s | links "Developers Access Agreement for 511 API" (text not read) | unknown | 2026-12-06 |
| USA (IA) | Iowa DOT | https://ia.carsprogram.org/hub/data/cctv.xml (request) and ESRI https://data.iowadot.gov/datasets/c4063f200a7b4da5826e2ac86c677cf5_0 | XML / ArcGIS | unknown | ESRI: "do not require credentials" | no licence text on https://iowadot.gov/travel-tools/iowa-511/511-data-feeds | unknown | 2026-12-06 |
| USA (OH) | ODOT OHGO | https://publicapi.ohgo.com/docs/v1/cameras | JSON | unknown | yes | "provided as a free service with some stipulations to prevent abuse" https://publicapi.ohgo.com/docs/terms-of-use | unknown (silent) | 2026-12-06 |
| USA (AK, ID, LA) | 511 platforms | https://511.alaska.gov/help/endpoint/cameras, https://511.idaho.gov/help/endpoint/cameras, https://511la.org/help/endpoint/cameras | JSON | unknown | yes | not read | unknown | search only |
| USA (MD) | MDOT CHART | https://catalog-beta.data.gov/dataset/md-imap-maryland-traffic-cameras-traffic-cameras-chart | ArcGIS | unknown | no | not read | unknown | search only |
| Canada (QC) | MTMD Québec 511 | https://donneesquebec.ca/recherche/dataset/camera-de-circulation | GeoJSON/CSV/WFS | unknown | no | CC BY 4.0 per dataset page; stream URLs' licence not confirmed (https://donneesquebec.ca/fr/licence/) | allowed for metadata; image reuse UNVERIFIED | 2026-12-06 |
| Canada (AB) | Alberta 511 | https://511.alberta.ca/help/endpoint/cameras | JSON | unknown | yes; 10/60 s | no terms on https://511.alberta.ca/developers/doc | unknown | 2026-12-06 |
| Canada (NB, PE, YT) | 511 platforms | https://511.gnb.ca/developers/doc, https://511.gov.pe.ca/help/endpoint/cameras, https://511yukon.ca/developers/doc | JSON | unknown | yes | not read | unknown | search only |
| Australia (QLD) | TMR QLDTraffic | GeoJSON API spec v1.8 https://qldtraffic.qld.gov.au/more/Developers-and-Data/ | GeoJSON | unknown | yes | data.qld.gov.au says CC BY 4.0, data.gov.au "Not Specified"; TMR: display authority "case by case" | unknown (conflict) | 2026-12-06 |

Sweden (Trafikverket, CC0) is already known; blocked only on Mike's free sign-up (world-coverage.json), so not new.

## C. New layers

| Layer | Source | API | Licence quote | Commercial | Why users care |
|---|---|---|---|---|---|
| Air quality | OpenAQ | https://docs.openaq.org | "Attribution to OpenAQ ... is also required"; must not "substantially duplicate or directly compete" (https://docs.openaq.org/about/terms) | allowed with attribution, but per-provider terms apply; UNVERIFIED per provider | smoke/pollution next to wildfires |
| EV chargers | Open Charge Map | https://openchargemap.org/site/develop/api | user data "CC BY 4.0"; imported data "copyright the original Data Provider" (https://openchargemap.org/site/about/terms) | partial: CC BY rows yes, imported rows unknown | road-trip planning on camera routes |
| Border wait times | US CBP | https://bwt.cbp.gov/ | page read returned no terms | unknown (US federal works usually public domain, UNVERIFIED) | pairs with border-crossing cameras |
| Volcanoes | Smithsonian GVP | https://volcano.si.edu | 403 on fetch; stopped | unknown | natural hazard layer |

Not checked: power outages, tides, snow depth, avalanche, fuel prices, buses (partly have), billionaire jets, conflict maps.

## D. Blocked rows with new evidence
None verified. Germany note says Autobahn API returned 0 cameras (2026-11-23); autobahn.api.bund.dev page read returned only its title, so no new evidence.

## E. Not checked and why
- The per-country 195-row publisher checklist: not done (time budget). Biggest unchecked: Japan, Germany states, Netherlands NDW, Poland, Korea, Brazil states, Mexico, India cities.
- US states not checked: VA, MN, NC, SC, TN, KY, CO, UT, AZ, NV, OR, MO, KS, NE, IN, IL, NJ, MA, CT, etc.
- The licence text behind every 511 "Developers Access Agreement" (one shared vendor platform; reading one likely answers ~15 states/provinces).
- Argos image URLs/credits (robots.txt).
- Windy commercial terms (account.windy.com page not opened).

## GAP CHECK
1. Biggest: the 511 vendor agreement text. If it permits commercial display, ~15 US states + 5 provinces open at once. Check: read the "Developers Access Agreement" link on 511wi.gov/developers/doc after sign-up.
2. Whether "image_display allowed" needs explicit terms or silence = OFF. Your rules say unknown = OFF, so most of table B stays OFF until terms are read. Check: owner-approvals.json policy.
3. Argos's 222,324 count: no third-party source found. If it includes Windy-style tourist webcams, the gap to close with road agencies is smaller than it looks. Check: a third-party review or a dated Argos press page.
4. Which US states we already cover beyond CA/WA/TX/FL/DE/NYC: the counts (USA 5,456) suggest many states missing; a per-state list in world-coverage.json would make this hunt exact.
5. Assumption most likely wrong: that a fresh search finds what Argos has. Argos likely uses the same 511 vendor feeds; the bottleneck is licence reading and sign-ups, not discovery.
