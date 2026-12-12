# Free server or none, and massive traffic

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking. If the goal conflicts with a constraint, say so.

## 1. OWNER SAID (verbatim, typos kept)
> "im not spending any money i dont need to. def not for voice etc lol"
> "the users are going to make me money, not the other way around"
> "link me to the server and what to buy"
> "what chatgpt say. spawn a fresh brain. free would be good. but im worried if we get massive traffic later like every other godseyebview clone"
Earlier (2026-11-29): "Go live" is the last step: server bought and running, then a fresh ChatGPT review says GO, then the owner.

## 2. GOAL AND WHO IT SERVES
https://godseyeview.ca: free directory of 24,562 official traffic camera links plus a 3D globe built from the open-source God's Eye View (GEV, github.com/bilawalsidhu/gods-eye-view, MIT; 67,741 stars today). Money later from ads. Solo non-coder owner, no budget. Hidden from Google (noindex) today, almost no traffic.

## 3. SITUATION
- Site and globe are static files on Cloudflare Pages Free, rebuilt every 3 h by GitHub Actions (public repo). No Functions, no Workers, so no request quota is used. `/api/...` answers that change slowly are files saved at build time.
- A service worker in each visitor's browser runs GEV's own handlers and asks the sources directly: NOAA radar, clouds, lightning; bike share; 11 transit and 7 rail operators; FOSSGIS directions (its terms: not a main part of a commercial site, not a high-traffic site, 1 request a second). So load on sources grows with visitors; load on us does not.
- Map camera list: one JSON, 15.2 MB unpacked, 1.45 MB sent (brotli, measured today).
- Needs a server: worldwide ships (AISStream websocket, free key), military aircraft and GNSS (adsb.lol: 500 requests a day per IP keyless), most other transit, air quality (OpenAQ free key), more rail. Full flights are not possible even with a server (OpenSky needs a paid commercial licence).
- Server design already written, never run on a real server: Ubuntu + Docker, GEV container (private) + nginx allowlist proxy + Cloudflare Tunnel, SSH only. nginx config today has no cache and no rate limit; compose has no memory limit. GEV caches its upstream answers in memory. GEV's RAM use is not measured.
- Checked 2026-12-01: Hetzner CX23 4 GB EUR 5.99/mo "not available"; OVH VPS-1 4 GB from $6.20/mo "currently unavailable"; OVH VPS-2 8 GB from $11.64/mo (12-month rate), Sydney and Singapore in stock, North America not opened. Oracle Always Free per its doc page: Arm A1, 1,500 OCPU hours + 9,000 GB hours a month = 2 OCPU and 12 GB, 200 GB disk, 10 TB outbound; idle instances may be reclaimed (7 days, 95th percentile CPU < 20%, network < 20%, memory < 20%); "out of host capacity" possible. Commercial-use terms of Always Free: not read. Our stack on Arm: not tested.

## 4. CONSTRAINTS (verbatim)
- "Link-out only. No image embed, proxy or cache unless sources.json permission is allowed."
- "gev/ is immutable."
- "No database, backend server for the site, or mass page generation."
- "Noindex stays until server runs, fresh ChatGPT says GO, and Mike says go live in chat."
- Spend nothing that is not needed.

## 5. WHAT I ALREADY DID, DECIDED AND WHY
Moved 8 layers into the visitor's browser instead of buying a server. Told the owner: go live without a server, buy when ads pay. Offered Oracle Always Free as the $0 option, size 2 OCPU / 6 GB, Phoenix (a guess). Owner worries that success breaks a free setup.

## 6. EXACT EVIDENCE
Live header of the camera list: `Content-Length: 15230368`, `Cache-Control: public, max-age=0, must-revalidate`. Oracle text: "Idle Always Free compute instances may be reclaimed by Oracle."

## 7. MY QUESTION
(a) Pick one: A no server at launch; B Oracle Always Free now; C paid small VPS now; D Cloudflare Workers Free/Paid as a thin cached layer; E other free. Consider commercial-use terms, reliability, effort.
(b) Massive traffic (100k visits in a day from one viral post; 500k a month; 5M a month): for each, what breaks first in our CURRENT design and what does it cost? Cloudflare Pages Free limits and terms (is there a bandwidth or non-HTML clause that bites for a 15 MB JSON?), upstream sources asked by every visitor (NOAA, OSM tiles, FOSSGIS, GBFS, transit), GitHub Actions.
(c) With a server: what is the cheapest design where load does not grow with visitors (Cloudflare edge cache in front of the API, short TTL, server asks each source once), and what traffic can a 2-core box then take? What must we add (cache rules, rate limit, kill switch, spending cap) before it is public?
(d) What should be fixed BEFORE launch because it breaks under load, ranked, with the smallest change?
(e) Must the owner's "server first" rule be dropped?
My recommendation: A at launch, plus fix the things in (d); B only as an optional extra that the site never depends on.

## 8. WHAT I WANT BACK
Verdict line; table for (b); ranked list for (d), max 8; (c) and (e) short. Max 900 words. Link a primary source for every limit, price or term. "Could not verify" instead of guessing.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

# DECISION (2026-12-01, not part of the prompt)
Fresh ChatGPT temporary chat, Think on, told to ignore memory, searched the web; whole reply read. VERDICT: A, launch without a server; Oracle only as a test; Workers the best later upgrade; drop "server first" (owner's call).
- VERIFIED: Cloudflare's own pages say requests to static assets are "free and unlimited" on free plans; 20,000 files and 25 MiB a file; the camera list answers 304 with 0 bytes on a repeat visit (measured).
- WRONG in its ranking: OpenAQ and adsb.lol are not used at all today, so its fixes 2 and 3 do not apply. The eight builds a day are direct uploads by GitHub Actions, not Pages builds.
- RIGHT: the browser design moves load to the sources; FOSSGIS directions are the weakest (off at high traffic). OSM's tile policy says access may be blocked without notice.
- UNKNOWN (not checked by Claude): Cloudflare Free cache TTL minimum, Workers Paid price, Oracle commercial use.
MISSING: requests per visitor per source, server memory, real server load, Oracle terms UNKNOWN.
