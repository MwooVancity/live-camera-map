# Packet: fresh go-live review (12-21). Sent to ChatGPT as one paragraph in a temporary chat.

## The owner's words (exact)
"we are not going live until we are sure we have nothing left to do. That our site is literally like an engine" and "only I can say the site is now due index or live index." (12-18). "We are literally just hosting the engine and making sure we don't fuck it up." (12-21). "don't worry about the thin pages of the words. Each layer gets ranked by the layer, not by the content of words or text." (12-21)

## Goal
Decide whether godsatlas.com is ready for the owner to say "go live" (remove noindex). The site is the open-source God's Eye View engine, hosted unchanged except for licence and rename steps, plus one short static page per layer. Money plan: traffic first, ads only after hundreds of thousands of visits.

## Facts (each read this session)
1. The engine folder gev/ is a clean clone of github.com/bilawalsidhu/gods-eye-view at pinned commit c2f42cc0b9ae962f40697d13f87994a324975b75; git status there is empty.
2. The hosted map differs from the engine only on purpose (ops/deploy/gev-static.vite.config.mjs, gev-exclusion.env, rebrand-dist.mjs): three Nepal flood data modules stubbed (non-commercial licence), Military Flights left out (adsb.lol never answers the engine; owner yes 12-20), 16 camera packs and 6 library sources switched off, news keys empty, text renamed to God's Atlas, AI and mic buttons and the Map Stories popup hidden, Esri satellite basemap instead of Google 3D (owner declined a billing card 12-20).
3. Deploys 12-21: map deploy run 50730517242 green on b1ba011e; site deploy (Cloudflare Pages) run 50731535088 green on 01cffbc1. Live gap check in the map deploy: 38 of 41 layers on, 17 refused (all explained), 0 unexplained, 0 lost, 0 page errors; visitor journey check 0 red, 10 empty warnings.
4. Five fresh critic agents, each with its own real Chrome, used all 26 layers at desktop size (agent reports saved in docs/archive/plan-2026-12-21-item22-r5-notes.md; not machine evidence). Results: worked or worked partly on every layer. Engine behaviour that is the same on the engine run locally: ski pistes and sea marks are picture tiles (no card), lightning is a faint grid, hurricanes empty when no storm, no trains in Dublin or Sydney.
5. Our own faults found and fixed this session: the Mapillary token in our build made the engine start on Mapillary, whose photo search returned an empty list for our token (4 requests, 3 cities and the docs' sample box), so no street photo opened; the build now omits the token and the engine starts on keyless KartaView; a live recheck opened a KartaView photo at about 500 m. Trains page text now matches the map (Finland, Norway, Spain, US). /sources/ licence column was 52 px wide at 320 px, now 258 px (measured live).
6. Pages are noindex: LAUNCH repository variable is not set; robots meta reads noindex,nofollow on the live home page.
7. godseyeview.ai's own globe now needs an invite: the owner's Google account signed in but is not invited; the waitlist was not joined. So no side-by-side with the engine's hosted site; the local engine run (scratch copy, no keys) was the reference.
8. Licences: data/source-permissions.json row per source. KartaView row: CC BY-SA 4.0, no token, but imagePermission "unverified" and needsHumanReview true. Provider replies (read 12-21): Datalastic, AISHub, VesselFinder gave no free route for ship positions; OpenSky wants a $99/month commercial licence for an ad-supported map (non-commercial request still unanswered). Ships currently come from Open Waters AIS under written personal permission while the site stays free and ad-free.
9. Free Cesium ion cannot supply Google 3D for a public site: its free tier is "Personal and non-commercial use", 1,000 root tiles a month (cesium.com pricing page and terms, read 12-21).
10. Not done: real Android and iPhone test, real-GPU screenshots, Search Console sign-in, any phone-size critic run.

## Rules that bind us (verbatim from CLAUDE.md)
1. "HARD RULE: host the engine as-is. No copy of its data, no importer, no layer, list, API or service worker of our own." Engine faults are recorded, not patched.
5. "Noindex until a fresh ChatGPT GO and Mike says 'go live'."
10. "anything that doesn't look like the engine is most likely wrong."
11. "'ready', 'done' or 'live' means a person did the visitor's JOB on the live site and it worked and looked right."
12. "Visitor evidence comes from the browser, not from Claude... A missing, unsupported or incomplete check is never a pass."
Go-live order (plan.md): 1 the list; 2 bug review clean; 3 ChatGPT says GO; 4 Mike says go live. The last ChatGPT review (12-20) said NO-GO for Google and approved the hosting.

## What I did
Listed above in Facts 3 to 8, with a fresh verifier agent per code commit (all PASS) and the evidence files named.

## My question
Given only the evidence above, is godsatlas.com ready for the owner to say "go live"? Options: (A) GO now; (B) GO after the owner's own steps (real-phone test, KartaView licence read, Search Console sign-in); (C) NO-GO, name what blocks. My recommendation: B. Separately: is there anything an expert reviewer would check that we have not, given that we only host an engine?

## Answer format
Start with one word: GO, GO-AFTER, or NO-GO. Then a numbered list of blockers (if any) each with how I can check it, then what is safe to ignore. Keep it under 400 words.

GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

# ANSWER (ChatGPT temporary chat, read to the last line 12-21)
Verdict: GO-AFTER (option B). "Hosting architecture approved. Indexing not yet approved. Do not rebuild. Do not add more layers. Do not introduce APIs or importers. Close the licensing issue, complete real-device testing and obtain the remaining evidence. Then I would issue GO."
Blockers it named: 1 KartaView image permission (obtain written or authoritative terms; or switch KartaView off); 2 real Android and iPhone test; 3 real GPU screenshots; 4 phone-size independent review of the 26 layers; 5 Search Console access and sitemap and robots check; 6 engine fidelity comparison against a reproducible reference (godseyeview.ai is inaccessible).
Safe to ignore, it said: empty hurricanes, no Dublin or Sydney trains, faint lightning, picture-tile ski pistes and sea marks, missing news keys, Military Flights exclusion, Nepal modules, Esri instead of Google 3D, no ads at launch, thin layer text if accurate.
Its gap list (ranked): KartaView image rights; active-source licence audit against production; mobile browser compatibility; GPU rendering; mobile layer functionality; upstream fidelity; domain security and HTTP behaviour (HTTPS, redirects, canonicals, console errors); recovery (rollback drill, health monitoring). Most doubtful assumption it named: "We're literally just hosting the engine".

## Labels (Claude, 12-21)
- KartaView image rights: VERIFIED as a real open row (source-permissions.json imagePermission unverified); owner or Claude read of KartaView's terms still to do.
- Real phone, real GPU, phone-size review, Search Console: VERIFIED as not done; owner-only except the phone-size run, which is never a substitute for a real phone (CLAUDE.md).
- Engine fidelity: UNKNOWN whether a "reproducible reference" is needed; we used the engine run locally with no keys. Hosted engine needs an invite.
- Active-source licence audit against production: UNKNOWN if the tests read production config; the deploy's gap check read 0 unexplained.
- Domain security and recovery: NOT MATERIAL until checked; rollback-drill.yml and headers tests exist (to read).
- "Not literally just hosting": VERIFIED true and already written (plan.md item 22 lists every difference).
