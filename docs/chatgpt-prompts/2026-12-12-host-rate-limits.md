# ChatGPT packet 2026-12-12: published rate limit per upstream host (P9, task T15)

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking and what outcome I want. If ambiguous, say what you would ask the owner.

## 1. OWNER SAID (verbatim)
> "Okay, do it." (2026-12-12, approving the backlog incl. P9)
> Master prompt 9 (2026-12-10): "For every external host, read the operator's own usage terms and identify: ... published request limits ... Do not use public Overpass. Do not retry HTTP 429 or 403."

## 2. GOAL AND WHO IT SERVES
God's Atlas (free live-world atlas, static site) pulls open data on a schedule (GitHub Actions, a few runs per day) into static JSON. Visitors never hit upstream. We must never get banned again (public Overpass banned our IP 2026-12-09; adsb.lol answered 429 on 2026-12-08 after repeated hand runs).

## 3. SITUATION
- Hosts below = every https host in ops/importers/*.mjs (grep, 2026-12-12), minus licence/doc links.
- Current guard: 1 request at a time per host, 1 fetch per URL, any 429/403 stops that host for the run (tests/conditions/layers-polite.test.mjs). Hand runs need "RATE-OK: <limit + URL>" in the command (ops/harness/hook-pretool.mjs).
- Unknown: each host's own published limit.

## 4. CONSTRAINTS (verbatim CLAUDE.md)
- "loops/hand-run importers only with RATE-OK (source's published limit) in the command; never retry 429/403."
- "Every fact names its proof (URL, file or command read THIS session). No proof = not said as fact."

## 6. EXACT EVIDENCE: hosts
511.alaska.gov 511.gnb.ca 511.idaho.gov 511ga.org 511wi.gov acartia.io api.adsb.lol api.data.gov.sg api.eia.gov api.gbif.org api.inaturalist.org api.open511.gov.bc.ca api.openaq.org api.openchargemap.io api.tfl.gov.uk api.tidesandcurrents.noaa.gov api.v2.sondehub.org api.waterdata.usgs.gov api.weather.gc.ca api.weather.gov az511.com barcelona.publicbikesystem.net bwt.cbp.gov cadataapi.state.gov catalogue.data.gov.bc.ca cctv-maintain.thb.gov.tw cdn.mbta.com ckan0.cf.opendata.inter.prod-toronto.ca coralreefwatch.noaa.gov cwwp2.dot.ca.gov data.austintexas.gov data.brla.gov data.bts.gov data.calgary.ca data.economie.gouv.fr data.gov.hk data.gov.sg data.gov.tw data.livetraffic.com data.norge.no data.public.lu data-argo.ifremer.fr data-nifc.opendata.arcgis.com datos.madrid.es deldot.gov developer.nps.gov earthquake.usgs.gov en.vedur.is energy.usgs.gov environment.data.gov.uk eonet.gsfc.nasa.gov epic.gsfc.nasa.gov gagnaveita.vegagerdin.is gbfs.urbansharing.com gibs.earthdata.nasa.gov globalmeteornetwork.org inciweb.wildfire.gov informo.madrid.es iowadot.gov its.txdot.gov madrid.publicbikesystem.net maps.dwd.de mapservices.weather.noaa.gov mct.gencat.cat meri.digitraffic.fi mesonet.agron.iastate.edu mn.carsprogram.org nasstatus.faa.gov neo-bolide.ndc.nasa.gov onemotoring.lta.gov.sg open.toronto.ca opendata.maryland.gov opendata.toronto.ca opendata.transport.nsw.gov.au opendata.wra.gov.tw phenocam.nau.edu publicapi.ohgo.com query.wikidata.org rata.digitraffic.fi sdo.gsfc.nasa.gov services.arcgis.com services.swpc.noaa.gov services1.arcgis.com services3.arcgis.com severeweather.wmo.int static.data.gouv.fr static.data.gov.hk tarktee.transpordiamet.ee tfl.gov.uk thbapp.thb.gov.tw tie.digitraffic.fi tourism.opendatahub.com travel.state.gov tripcheck.com tt.safecast.org udottraffic.utah.gov usdmdataservices.unl.edu volcanoes.usgs.gov weathercam.digitraffic.fi webservices.volcano.si.edu worldtrafficcameras-map.pages.dev ws.mapserver.transports.gouv.qc.ca www.arcgis.com www.bundesnetzagentur.de www.cita.lu www.data.gouv.fr www.data.jma.go.jp www.digitraffic.fi www.donneesquebec.ca www.jma.go.jp www.manitoba511.ca www.medellin.gov.co www.ndbc.noaa.gov www.nohrsc.noaa.gov www.pegelonline.wsv.de www.quebec511.info www.seismicportal.eu www.tsunami.gov www.udottraffic.utah.gov www.vegagerdin.is www2.gov.bc.ca www3.septa.org

## 7. MY QUESTION
For each host: does the operator PUBLISH a request rate limit (per second/minute/day) or a User-Agent / key requirement? Give the exact limit and the exact URL of the page stating it. My recommendation: where nothing is published, keep our default (1 request at a time, one try, stop on 429/403). Attack this if 1-at-a-time with no delay is still too aggressive for any host.

## 8. WHAT I WANT BACK
Table: host | published limit (short verbatim quote) | UA/key rule | source URL | confidence. Only hosts where you found a published limit; then one line listing the rest as "none found". Say "could not verify" instead of guessing.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

# ANSWER (ChatGPT temporary chat 6b1cf1cc, 2026-12-12; read in full. It did NOT include the requested GAP CHECK section.)
Summary of its claims, each labelled after my own check on the operator page this run:
- api.openaq.org 60/min, 2,000/hour: VERIFIED https://docs.openaq.org/using-the-api/rate-limits
- query.wikidata.org 60 s processing per 60 s, 30 error queries/min, 5 parallel/IP, good UA: VERIFIED https://www.mediawiki.org/wiki/Wikidata_Query_Service/User_Manual
- api.tfl.gov.uk 500/min product: VERIFIED https://api-portal.tfl.gov.uk/faq ; "anonymous 50/min": UNKNOWN (not on that page)
- 511 family "Ten calls every 60 seconds": VERIFIED on 511ga.org/developers/doc and 511.alaska.gov/developers/doc; other 511 hosts UNKNOWN (not opened). Our ibi511 importer makes one call per state per run.
- digitraffic 60/min/IP without Digitraffic-User, gzip mandatory: VERIFIED https://www.digitraffic.fi/en/support/instructions/ (claim not from ChatGPT; I read it)
- api.weather.gov limit "not public information", UA required: VERIFIED https://www.weather.gov/documentation/services-web-api ; alerts "no more than every 30 seconds": UNKNOWN (not opened)
- api.inaturalist.org ~1/s, 10k/day: UNKNOWN (recommended-practices page answered 403 to our fetch; not retried)
- api.adsb.lol 500/day/IP: UNKNOWN (api.adsb.lol/docs showed no limit text)
- api.eia.gov ~9,000/hour, <5/s: UNKNOWN (faq URL 404)
- MBTA v3 20/1,000 per min: NOT MATERIAL (applies to api-v3.mbta.com; we read cdn.mbta.com static file; mbta.com/developers/v3-api states 1,000/min with key only)
- api.waterdata.usgs.gov: page gives only an example header X-RateLimit-Limit: 1000, no period: NOT MATERIAL as a number
- api.data.gov 1,000/hour per key, DEMO_KEY 30/hour 50/day: VERIFIED https://api.data.gov/docs/developer-manual/ ; which of our hosts sit behind it: UNKNOWN
- Its main point, accepted: one request at a time is not a rate; sequential requests can burst. Built: per-host spacing from data/host-limits.json in ops/importers/layers.mjs.
- Proposed 5 s default for unlisted hosts and a persisted cross-run scheduler: not built (each URL is fetched once per run on a schedule of a few runs a day; revisit if any 429 appears).
