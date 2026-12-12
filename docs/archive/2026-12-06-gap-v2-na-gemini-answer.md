# Gemini Deep Research answer: v2 USA + Canada (2026-12-06 16:19, chat gemini.google.com/app/b1d5bb5a2c173493)

Read in full by Claude 2026-12-06. Gemini Deep Research limit hit after this; resets 2026-12-06 20:01 local.

## Headline claims (Gemini; verify before use)
- 41 net-new US/Canada sources: 17 with counts totalling 17,249 cameras/sites, 24 confirmed with counts UNVERIFIED.
- Argos 222,324 mixes traffic feeds with global tourist, beach, port and ski webcams (~20,000 live video, rest snapshots) per YouTube/Brickroad reviews. Argos paid plans: OUTPOST EUR 15.99/mo, DISTRICT 56.99, DIVISION 199, AGENCY 4,399 (brickroad.network; UNVERIFIED by us).
- US all-50-state road universe ~46,100 cameras (warner-wvez/Ora repo); LiveTrafficCam tracks 25,255 active in 21 states (88.5% live).
- "Assumption most likely wrong": North American road agencies alone cannot reach 222,324; matching Argos needs global non-road webcam catalogs (Windy ~69,000, FAA WeatherCams 994 sites, tourist/ski/beach cams) or a benchmark limited to official road cameras.

## New sources with a count (counts mostly from livetrafficcam.com or globescope, not seen in agency feeds)
| Source | Count | Feed / key | Licence |
|---|---|---|---|
| Florida FL511 | ~5,000 | ArcGIS FeatureServer services.arcgis.com/3wFbqsFPLeKqOlIK/.../FL511_Traffic_Cameras (key unstated); site uses Arcadis DIVAS token | UNVERIFIED |
| Minnesota 511mn (CARS) | 1,932 | UNVERIFIED | UNVERIFIED |
| Ontario 511 | ~1,700 | 511on.ca/api/v2/get/cameras, key (case by case) | "Open Government Licence - Ontario" (per third party) |
| Colorado COtrip | 1,145 | streams DRM | UNVERIFIED |
| Nebraska 511 | 1,056 | CARS-Hub | UNVERIFIED |
| FAA WeatherCams (US+Canada airports) | 994 sites | weathercams.faa.gov/api/sites (unofficial, Referer) | "FAA supplementary product"; US federal (likely public domain, check) |
| NYC DOT TMC | 991 | webcams.nyctmc.org | data-sharing agreement required (GEV DATA_SOURCES.md): no |
| South Carolina 797, Indiana 754, South Dakota 714, Nevada 538, Montana 426, Kansas 402, Massachusetts 178, Missouri 176, Hawaii 96 | as listed | UNVERIFIED | UNVERIFIED |
| Alberta 511 | ~350 | 511.alberta.ca/api/v2/get/cameras, key | UNVERIFIED |
Count UNVERIFIED: Ottawa (client certificate), Houston TranStar (TxDOT written permission), Virginia 511, DriveNC, 511PA (DIVAS token), 511NJ (WOWZA keys), CTroads, OKTraffic, Illinois, Mississippi, Michigan, MTA B&T, NY Thruway, ALERTWildfire, Santa Clara, Lubbock, Saskatchewan hotline, 511 Nova Scotia, Vancouver open data, Winnipeg open data (OGL-Winnipeg), Edmonton, Halifax, Gatineau, Parks Canada wildlife cams.
Aggregators to mine for original agencies: bzsasson/traffic-camera-sources (CC BY 4.0, 24 agencies), thevibegarage/globescope (74,000 from 13 open sources), warner-wvez/Ora, AidanWelch/OpenTrafficCamMap (7,515), liveroadscanada.com public API.

## Blocked rows
- Alaska: 1,074 cameras tracked by LiveTrafficCam; copying prohibition stands.
- OpenSky: non-commercial (GEV DATA_SOURCES.md); keep adsb.lol.

## Not checked (Gemini)
DC, KY, ME, ND, NH, RI, WV; AL, AR, NM, TN, VT, WY DOT cameras; toll roads; most big-city TMCs; border crossings, bridges, ports.

## Claude's notes
- Biggest US wins by count: FL511 ~5,000, MN 1,932, ON 1,700, CO 1,145, NE 1,056, FAA 994. Next: check each agency's own terms (most are IBI/Castle Rock 511 platforms with the same developer pages we used for Idaho/Utah).
- Gemini's Argos-composition claim changes the target: match Argos on road cameras by agency, and beat it on the non-road layers.
