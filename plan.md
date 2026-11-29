# Plan: God's Eye View (godseyeview.ca)

Older detail: docs/archive/plan-2026-11-28-sweep.md (SWEEP), plan-2026-11-28-full.md.

## Next (top to bottom; the Stop hook reads this heading)
2. WAITING search data: guides 11 to 26 (docs/decisions/2026-11-28-guides-to-be-number-one.md).
4. WAITING server: 813 parity gaps, Data Library hosts, Directions.
6. WAITING feed: Estonia road page is an old cached copy on the live site (its feed times out; search-blocked). Never merge the 558 views; tfl and taiwanwra keep their last good rows.
3. NOW, go-live gate from the fresh review: check 50 random cameras per source (right place, opens); indexable URL list for 3 to 5 first pages; show the new pages with screenshots to a fresh ChatGPT (upload limit resets 2026-11-30).
7. NOW, licence row first: Finland icy-road forecast and signs, I-10 truck parking, Orange County times, Hong Kong journey times, London disruptions; then reliability history, refresh interval, incident to camera.
8. WAITING search data: border, agency, ferry, hazard pages, Photon, Queensland, Kentucky, Spanish.
9. WAITING go-live: HSTS, real phone, mobile speed, Rich Results Test, licence expiry 2027-05-21.
10. WAITING go-live: free listings (awesome-lists, OSM wiki), owner posts; Gemini info-gain run when its limit resets.
12. WAITING server or keys: Ontario, WSDOT, BK-1, BD-1, CCTV-NOSWITCH, /api/route throttle, proxy CSP, rehearsals, then live layers. SWEEP 12.

## 1. OWNER ONLY
- Ask 5 people to find a named camera on their phone (4 must do it in 20 s).
- "Go live" is the LAST step (owner 2026-11-29): server bought and running, then a fresh ChatGPT review says GO, then Mike. Gate: data/go-live.json. Buy the server before it. Roll the Cloudflare token pasted in chat earlier, if not done.
- Keys by `gh secret set NAME --repo MwooVancity/live-camera-map` (Ontario 511, WSDOT). Sign-ups: Georgia, Utah, Alaska, Wisconsin, Sweden, Oregon TTIP, 511NY, Arizona, Ohio, AFDC.
- Email forwarding for contact@godseyeview.ca. Iowa DOT indemnity clause. Stop the staging schedule?
- Before ads: licence rows, Cesium credit, Esri imagery, OSM tiles. Optional: OpenSky, docs/argos-hands-on-checklist.md.

## 2. STATUS
- Site: godseyeview.ca, live, noindex; worldtrafficcameras.com dropped, still attached in Cloudflare. Google and Bing verified.
- Counts: `node ops/status-counts.mjs`.
- Georgia page, simulated phone 2026-11-29: 91 to 99, LCP 1.9 to 2.9 s (Lighthouse, 3 runs).
- Map: 7.5 MB; splash still up at 10 s on this laptop once. Phone not tested.

- After go-live measure US ranking (.ca is a Canada signal). Open-Meteo is restricted.

## 9. DEBATE LOG (ChatGPT every plan-changing round; Gemini when available; older rows in SWEEP and the archive)
| Date | Asked | Outcome (file) |
|---|---|---|
| 2026-11-28 | Beautiful design, SEO, helpfulness (ChatGPT and Gemini, 3 rounds, both "nothing new") | PROMPT: docs/chatgpt-prompts/2026-11-28-beautiful-design-seo-helpfulness.md. MISSING: phone, speed, demand UNKNOWN. |
| 2026-11-29 | Info-gain round 3 (ChatGPT 4 replies, last "nothing new"; signed-in temporary chat; Gemini limit) | PROMPT: docs/chatgpt-prompts/2026-11-29-info-gain-round3.md (decision at end). MISSING: demand, phone, road joins UNKNOWN. |
| 2026-11-29 | Ready to go live? Fresh ChatGPT: NO-GO | PROMPT: docs/chatgpt-prompts/2026-11-29-go-live-readiness.md (decision at end). MISSING: rights, 50-camera sample, demand, phone, testers UNKNOWN. |
