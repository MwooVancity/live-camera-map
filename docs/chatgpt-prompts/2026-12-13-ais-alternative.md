# Research packet: replacement for AISStream (live ship positions), 2026-12-13

## Owner said (verbatim)
"AIS's stream is shutting down December 31st. Find an alternative ... ask Gemini deep research to find it, and then maybe you and ChatGPT can double check."

## Goal
godsatlas.com is a free public 3D globe (open-source God's Eye View engine) with a live ships layer. Its worldwide feed, AISStream.io, closes. Read 2026-12-13 at https://aisstream.io/documentation: "aisstream.io will be deprecated and shut down on December 31, 2026 (UTC)." and "The API will be inaccessible." New sign-ups are disabled.
We need a replacement source of LIVE ship positions (AIS), ideally worldwide, that a commercial website (ads planned) may legally show to the public.

## Facts
- Today we also show Finland/Baltic ships from Digitraffic (Fintraffic), CC BY 4.0, 274 moving ships.
- The engine expects a server-side feed of vessel positions (MMSI, name, lat, lon, speed, course, type, time).
- Our server is one small Hetzner VM; a websocket or polling REST API both work. Budget: free first; name prices if not free.

## Rules that apply (verbatim from the project)
- "Licences: every source has a row quoting its terms" — we need the exact terms sentence that allows public display on a commercial website.
- "Never retry a 429/403" — we respect rate limits.
- Facts and prices come from a primary source with evidence, never from memory.

## Question
List every realistic replacement for live AIS ship positions as of December 2026. For each: name, URL, coverage (worldwide / which seas / terrestrial or satellite), how to get data (API type, key needed, sign-up open?), update rate, rate limits, PRICE (free tier limits), and LICENCE: quote the exact terms sentence on public display and commercial use, with the URL of that terms page. Include government open-data feeds (e.g. Norway BarentsWatch, Denmark, US MarineCadastre, Digitraffic), community networks (AISHub, etc.), and commercial APIs (MarineTraffic/Kpler, VesselFinder, Spire, Datalastic, MyShipTracking, etc.).
Then recommend the best 1-3 for a free public website, with reasons.

## Answer format
A table (name | coverage | access | price | licence quote + URL | public commercial display allowed: yes/no/unclear), then the recommendation. Mark anything you could not confirm on the source's own page as UNVERIFIED.

GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.
