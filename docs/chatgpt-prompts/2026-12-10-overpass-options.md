# Packet 2026-12-10: every legitimate way to get OpenStreetMap trails and power lines, free, without storing the world

## 0. FIRST
Restate in 3 lines what you think I am asking. Say if any option conflicts with a constraint below.

## 1. OWNER SAID (verbatim)
> "Isn't there a VPN service we can use from Cloudflare or Hetzner? We need Overpass. This is going to crush us."
> "We need trails and power lines. We have no choice but to use overpass on my real home address tomorrow. If not, we'll just go back to what we're doing"
> "I really don't want to download the world. I really want to keep my laptop space free as much as possible." / "Kill it." (about a server job that downloaded 521 Geofabrik regions one at a time)
> "We're not spending any more money."
> "Yeah, try it. Gently test it. Explore all options with ChatGPT. If it doesn't work tomorrow, we will need to use my home address."

## 2. GOAL
godsatlas.com (free live-world atlas on a 3D globe, will carry ads later) wants two layers: hiking trails (route=hiking) and power lines (power=line), worldwide, refreshed monthly at most. Visitors read static JSON; no live queries.

## 3. FACTS (checked 2026-12-09/10)
- 2026-12-09 the agent's bulk queries got the owner's home IP permanently banned by the main public Overpass instance (FOSSGIS). Its message: "Your queries are permanently banned ... Please install your own Overpass API or use a commercial service. Do not contact administrators or Fossgis about this ban!"
- Our server: Hetzner, 1 vCPU, 1.9 GB RAM, 29 GB free disk; Hetzner billing page: "Incoming and internal traffic is free". Its IP was not used for the banned queries.
- Tested 2026-12-10: one Geofabrik region (Luxembourg, 48 MB) filtered for hiking routes + power lines with osmium and a disk-backed index: 47 MB RAM, 624 power lines, 11 hiking routes. A job doing all 521 leaf regions one at a time was started and then killed by the owner.
- Streaming the 96 GB planet through osmium (never stored) worked for points (55 MB result); line/route geometry from the planet needed more than 1.7 GB RAM and was killed.
- Second public Overpass operator, Private.coffee (overpass.kumi.systems / overpass.private.coffee), terms read in full 2026-12-10: "Use our endpoints in any project requiring access to OpenStreetMap data, including commercial use." "free and unlimited access ... without any rate limits. We trust our users to share resources fairly." "Notify us in advance of any large operations (e.g., sending over ten requests per second, or running more than ten requests at a time)." "Do not use this service in projects related to warfare, military applications, or any activities that could contribute to conflict or harm." Asks users to reference its privacy policy. One test query 2026-12-10 returned "runtime error: open64: 2 No such file or directory /opt/osm/db//osm3s_osm_base" (their database missing).
- Our site has layers showing military aircraft (public ADS-B) and mapped military installations (OpenStreetMap), plus cameras, weather, quakes, parks, etc.
- Paid option seen by an earlier ChatGPT answer: Overspan, $19/month (not verified by us).

## 4. CONSTRAINTS
- Never evade a ban (no VPN or proxy to reach the instance that banned us). The agent will not send queries to it from any address; the owner may decide what to do on his own home network.
- No new spending. Laptop disk must stay free. Owner does not want "the world" downloaded (even streamed in pieces), though the server's traffic is free.
- Licences: OSM data is ODbL; we already offer ODbL layers as downloads.

## 5. QUESTION
List every legitimate, free option to get worldwide hiking routes and power lines monthly, ranked. Include: other public Overpass instances and their published usage policies (name, URL, commercial use yes/no, limits); whether Private.coffee's "military applications" clause rules us out given our military-aircraft and military-sites layers, and how to ask them (or whether to drop those layers from the Overpass-fed part); pre-made extracts that already contain only power lines or hiking routes (e.g. OpenInfraMap, Waymarked Trails, OSM-derived datasets on HDX, Geofabrik special extracts, Protomaps/OSM-on-cloud datasets queryable with HTTP range requests so only the needed bytes are fetched); Wikidata (power lines and trails as items); anything I have not thought of. For each: licence for commercial use, how much is downloaded per month, RAM/disk needed, and the exact first step.

## 6. WHAT I WANT BACK
A ranked table: option | free? | commercial OK (quote + URL) | monthly download size | fits 1.9 GB RAM / 29 GB disk? | first step. Then one recommendation. Say "could not verify" rather than guess.

## 7. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.
