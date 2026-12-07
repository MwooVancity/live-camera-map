# Gap hunt v3, PART 3 (sky + space): fresh Claude answer, 2026-12-06

Scope note: about 35 pages and 7 live API calls were opened, not the 60+ that was asked for. Several sites returned 403 or 404 and the run stopped there (listed in E). Argos Atlas was not browsed, and one web search found no third-party review listing its sky layers. Every "Argos has it?" cell is therefore UNKNOWN.

Already shown (excluded): satellites (CelesTrak), rocket launches (Launch Library 2 v2.3), ISS model and telemetry, weather satellite.

## A. Competitors and their sky/space layers

| Product | Layers we lack | Original publisher | Evidence |
|---|---|---|---|
| satellitemap.space | Starlink growth, decays, re-entries, ground stations, close approaches, SatNOGS radio, transit finder | TLE (Space-Track/CelesTrak); no source credited on the page | https://satellitemap.space/ |
| lightpollutionmap.info | VIIRS night lights 2012-2025, sky brightness, Dark Sky Places, observatories, SQM readings, aurora, clouds | NASA Black Marble, Falchi 2016, Spinner 2024, MPC, NOAA | https://www.lightpollutionmap.info/help.html |
| Heavens-Above | Pass predictions, Starlink passes per launch, comets | Own predictions | https://www.heavens-above.com/ |
| SpaceWeatherLive | Kp forecast, flare playback, auroral oval map | NOAA SWPC, GOES | https://www.spaceweatherlive.com/en/auroral-activity/aurora-forecast.html |
| Aurorasaurus | Citizen aurora sightings map (45,197 reports seen), oval, updated every 30 min | Own users + model | https://www.aurorasaurus.org/ |
| N2YO | Live positions and passes | Own API, key required | https://www.n2yo.com/api/ |

## B. New sources ranked by user value

| # | Layer | Source / feed | Live? update | Coverage seen | Key | Licence / terms (quote + URL) | Commercial | Effort |
|---|---|---|---|---|---|---|---|---|
| 1 | Aurora forecast oval (30-90 min) | https://services.swpc.noaa.gov/json/ovation_aurora_latest.json | Live; obs time 2026-12-06T22:57Z seen | Global 1-degree grid, [lon, lat, aurora], 920 KB | No | NWS pages: "in the public domain... may be used without charge for any lawful purpose" https://www.weather.gov/disclaimer (SWPC is part of NWS; SWPC's own disclaimer URL returned 404, so this is INFERRED) | Likely yes | Low |
| 2 | Day/night terminator + sun/moon position, moon phase | Computed in the browser (astronomy maths, no feed) | Live | Global | No | No data licence needed | Yes | Low |
| 3 | Fireballs (bolides) with energy and altitude | https://ssd-api.jpl.nasa.gov/fireball.api | Not real time (CNEOS note) | 1,074 events, 888 with location (API count, 2026-12-06) | No | No terms on the API doc. NASA media: "generally are not subject to copyright in the United States" https://www.nasa.gov/nasa-brand-center/images-and-media/ ; CNEOS: use "with appropriate caution" https://cneos.jpl.nasa.gov/fireballs/ | Likely yes, no endorsement | Low |
| 4 | Next eclipse paths (2 Aug 2027 total: Europe, N Africa, SW Asia) | NASA SVS shapefiles/KML for 2023/2024 https://svs.gsfc.nasa.gov/5073 ; 2027 path data NOT found (eclipse.gsfc page threw a PHP error) | Static | Dates list: https://www.timeanddate.com/eclipse/list.html (dates only, not reusable data) | No | SVS asks for credit "NASA's Scientific Visualization Studio" | Likely yes | Medium (2027 path must be computed from Besselian elements) |
| 5 | Light pollution / dark-sky finder | NASA Black Marble VNP46A4/VJ146A4 yearly; lightpollutionmap says the NASA .h5 files are "under CC0 license" | Yearly | Global | Earthdata login for download (UNVERIFIED) | CC0 claim per https://www.lightpollutionmap.info/help.html (secondary source; check the NASA LAADS page) | Yes if CC0 holds | Medium (tile it ourselves). Do NOT use lightpollutionmap.info tiles: contact the author, key by email |
| 6 | Meteors seen by camera network (trajectories, radiants) + station field-of-view KML | Global Meteor Network https://globalmeteornetwork.org/data/ | Every 6 h | Global stations (count not stated) | No | "The data are released under the CC BY 4.0 license." | Yes, with attribution | Medium |
| 7 | Asteroid close approaches (next 60 days) | https://ssd-api.jpl.nasa.gov/cad.api | Daily | 42 objects within 0.05 au in the next 60 days (live call) | No | No terms on the doc (see NASA rule above) | Likely yes | Low; not a map item (show it as a list or sky track) |
| 8 | Re-entry predictions (TIP / decay) | Space-Track decay/TIP | Hourly limit | Global | Free account | "express blanket approval for transfer/redistribution of basic SSA data", including decay/reentry data, with citation; the general agreement still says "not to transfer" https://www.space-track.org/documentation#/user_agree | Unclear; ask a lawyer or skip | Medium. Aerospace.org returned 403; ESA re-entry needs an account |
| 9 | Rocket landing sites / booster landings | LL2 /landings (1,807 records, live call) https://ll.thespacedevs.com/2.3.0/landings/ | Live | Global | No (15 req/h) | No licence stated https://thespacedevs.com/llapi ; same terms status as our existing LL2 row | Same as existing row | Low |
| 10 | HF radio blackout map (D-RAP) | https://services.swpc.noaa.gov/text/drap_global_frequencies.txt | Updated each minute | Global 5x15-degree grid | No | NWS public domain (as #1) | Likely yes | Low |
| 11 | Sunspot regions / flare probabilities / Kp | SWPC JSON: solar_regions, solar_probabilities, planetary_k_index_1m, icao-space-weather-advisories | Live | Sun / global | No | As #1 | Likely yes | Low (a panel, not a map layer) |
| 12 | Satellite close approaches (conjunctions) | CelesTrak SOCRATES https://celestrak.org/SOCRATES/ | 3 times a day | Payloads, 7 days ahead | No | No terms stated; webmaster page has none https://celestrak.org/webmaster.php | Unknown | Medium |
| 13 | SatNOGS ground stations | https://network.satnogs.org/api/ | Live | Global | API showed auth for stations (UNVERIFIED) | Wiki content is CC BY-SA 3.0; network data licence NOT found | Unknown | Medium |
| 14 | Whole-Earth daily photo (DSCOVR EPIC) | https://epic.gsfc.nasa.gov/about/api | Daily+ | Sunlit disk | Not stated | No terms on page; NASA media rule | Likely yes | Low |
| 15 | Observatories / radio telescopes | MPC observatory codes (403 to our fetch); Wikidata (not checked) | Static | - | - | UNVERIFIED | Unknown | Medium |
| 16 | Citizen aurora sightings | Aurorasaurus | 30 min | Global | No API found | Terms not read | Unknown, OFF | - |
| 17 | Meteor shower calendar / radiant | IMO calendar (live ZHR tools offline per IMO) https://www.imo.net/members/imo_live_shower | Yearly | Sky | - | "Using IMO data" page 404 | Unknown, OFF | - |
| 18 | GLM bolides (satellite-detected) | https://neo-bolide.ndc.nasa.gov/ (JavaScript page, nothing readable) | - | - | - | UNVERIFIED | Likely NASA terms | Medium |
| 19 | Visible-pass predictions for the visitor's spot | Computed in the browser from our CelesTrak TLEs (no new source) | Live | Global | No | Existing CelesTrak row | As existing | Medium |
| 20 | AMS fireball witness reports | https://www.amsmeteors.org/fireballs/viewer/ | - | - | - | Terms not found | Unknown, OFF | - |

## C. Where Argos is better than us now
UNKNOWN. We did not browse Argos, and no third-party review found lists its sky layers (search: "Argos Atlas" map layers satellites aurora review).

## D. New evidence on blocked rows
None for DGT, Alaska, OpenSky or TeleGeography (not in PART 3 scope).

## E. Not checked and why
- 403: aerospace.org/reentries, darksky.org place finder, MPC ObsCodes, services.swpc.noaa.gov/json/ index (WebFetch got 403; curl read the index).
- 404 or empty: SWPC disclaimer, IMO "using data", api.nasa.gov (JavaScript form), GLM bolides page.
- Not reached: Stellarium/sky charts (not a map), radio-astronomy facility lists, Starlink "trains" and flare predictions, light-pollution terms on NASA LAADS, ESA NEOCC, the IAU MPC comet list, the 2027 eclipse Besselian elements source, and a star-ranked GitHub sweep (`gh api`).

## GAP CHECK
1. Argos's actual sky layers are unknown, so the whole "lacks" premise is unverified for this part. Check with a ChatGPT or Gemini packet that reads third-party reviews.
2. Whether GEV already ships an aurora or day/night layer. Check by grepping gev/src for "ovation" and "terminator". This could remove rows 1 and 2.
3. Commercial terms for NOAA SWPC, JPL SSD and LL2 are not stated on the pages themselves. Check with written terms or a USA.gov/NASA policy page.
4. User demand: aurora and eclipse traffic spike with events. Check with Search Console or keyword volume.
5. Most likely wrong assumption: that "more layers" equals user value. In sky/space, only aurora, day/night, eclipse, fireballs and visible passes are things a casual visitor would open.
