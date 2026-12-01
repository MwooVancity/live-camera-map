# Plan: God's Eye View (godseyeview.ca)

Older: docs/archive/plan-2026-11-28-sweep.md (SWEEP), plan-2026-11-28-full.md.

## Next (top to bottom; the Stop hook reads this heading)
1. WAITING search data: local time; road pages up to 15 phone screens with closures. Near, layers, home checked live 2026-11-30.
2. WAITING Mike: uses film failed review twice; not posted. Open: rights (California, NASA GIBS), phone overlays, post text, takedown plan. Packet: 2026-11-30-video-end-to-end.md.
3. WAITING owner: 0 of 5 guides pass guide-gate; first pass needs its PAGES.md line.
4. WAITING iPhone: map service worker (ops/deploy/map-sw) runs radar, clouds, lightning, bikes, some transit and rail; not seen on an iPhone.
5. WAITING server: 813 parity gaps (old pin); adsb.lol 500 a day. NO SPEND (Mike 12-01): no voice, Google 3D. Free keys: OpenAQ, AISStream, TomTom. iNaturalist terms unread. Cables: open data. Directions off at high traffic.
6. WAITING feed: Estonia road page is an old cached copy (feed times out). Never merge the 558 views; tfl and taiwanwra keep their last good rows.
1. WAITING next staging run (75 min limit).
3. WAITING ChatGPT upload limit: same screens to a fresh ChatGPT. First pages to index: /, /roads/i-5/, /cameras/finland/finland/, /cameras/united-kingdom/london/, /cameras/united-states/california/los-angeles/. Positions: docs/chatgpt-prompts/2026-11-29-go-live-readiness.md.
7. WAITING search data (minute-fresh; few places): I-10 truck parking (6 sites), Hong Kong journey times. WAITING go-live: reliability history, refresh interval, incident to camera.
8. WAITING search data: border, agency, ferry, hazard pages, Photon, Queensland, Kentucky, Spanish.
9. WAITING go-live: HSTS, real phone, mobile speed, Rich Results Test, licence expiry 2027-05-21.
10. WAITING go-live: free listings (awesome-lists, OSM wiki), owner posts;
12. WAITING server or keys: Ontario, WSDOT, BK-1, BD-1, CCTV-NOSWITCH, /api/route throttle, proxy CSP, rehearsals, then live layers; /api/firms and /api/mapillary/status in the proxy. SWEEP 12.

## 1. OWNER ONLY
- NAME: owner 2026-11-29 "Keep the name change it later if googlr penalty". Trademark (godseyeview.ai/brand); rename on a complaint or penalty.
- Ask 5 people to find a named camera on their phone (4 must do it in 20 s).
- DECIDE: drop server-first? "Go live" is the LAST step (owner 2026-11-29): server bought and running, then a fresh ChatGPT review says GO, then Mike.  Buy the server before it. OpenSky not bought until we have traffic (owner 2026-11-30). Roll the Cloudflare token pasted in chat earlier, if not done.
- Keys by `gh secret set NAME --repo MwooVancity/live-camera-map` (Ontario 511, WSDOT). Sign-ups: Georgia, Utah, Alaska, Wisconsin, Sweden, Oregon TTIP, 511NY, Arizona, Ohio, AFDC.
- Social: no account yet. Mike: email, password, birthday, codes, terms. Post nothing before go-live.
- Email forwarding for contact@godseyeview.ca. Iowa DOT indemnity clause. Stop the staging schedule?
- Before ads: licence rows, Cesium credit, Esri imagery, OSM tiles. Optional: OpenSky.

## 2. STATUS
- Site: godseyeview.ca, live, noindex; worldtrafficcameras.com dropped, still attached in Cloudflare. Google and Bing verified.
- Counts: `node ops/status-counts.mjs`.

- After go-live measure US ranking (.ca is a Canada signal). Open-Meteo is restricted.

## 9. DEBATE LOG (older rows: archive)
| Date | Asked | Outcome (file) |
|---|---|---|
| 2026-11-29 | Ready to go live? Fresh ChatGPT: NO-GO | PROMPT: docs/chatgpt-prompts/2026-11-29-go-live-readiness.md (decision at end). MISSING: rights, 50-camera sample, demand, phone, testers UNKNOWN. |
| 2026-11-30 | Hosting design: GEV server, river, browser or current? (ChatGPT x2): keep current | PROMPT: docs/chatgpt-prompts/2026-11-30-hosting-design.md (decision at end). MISSING: Safari iframe, server load, Argos internals UNKNOWN. |
| 2026-12-01 | Free server, massive traffic? Fresh ChatGPT: launch with no server | PROMPT: docs/chatgpt-prompts/2026-12-01-free-server-traffic.md (decision at end). MISSING: requests per visitor, Oracle terms UNKNOWN. |
