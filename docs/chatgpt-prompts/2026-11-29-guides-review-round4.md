# Review packet, round 4: full text of 2 guides. Hostile review before publishing.

## 0. Restate in one line what is being asked.
## 1. OWNER SAID (verbatim, 2026-11-29)
> Yeah, they call it not worthy, but we're going to have to publish it anyway… make a gate for it with ChatGPT's opinion… We can't make guides that harm us, mislead us
> Let's delete all the guides first and start over… videos, WebMs…
> Go workflow it end to end, do it all.
## 2. GOAL
godseyeview.ca is an independent site of public traffic cameras (not the official God's Eye View project; name is a known trademark risk the owner accepted). Guides must be the most helpful page for the reader's need and must harm nobody. Nothing is published unless the reviewer would put their name to it. Site is hidden from Google until the owner says go live.
## 3. SITUATION
Every quote below was found again word for word at its source by a script today. Five fresh Claude reviewers already objected; all accepted objections are fixed in this text. Clips are silent recordings of our own program window. Claude wrote this and has been wrong before: assume it is wrong.
## 4. CONSTRAINTS
No "is safe", "is legal", "guaranteed". No link to any APK. No camera pictures. Independence line is under the answer on every page. Sources are shown word for word on the page. Only commands on an exact allow list.
## 5. WHAT I DID
Old guides were published without outside review; one was dangerous; all were deleted. These are new.
## 6. EXACT TEXT
GUIDE is-gods-eye-view-safe | HASH 7a00aef72d8b50a2 | address /guides/is-gods-eye-view-safe/
TITLE: Is God's Eye View safe? What it contacts and costs
READER NEED: Before I run it or paste in a key: what does it connect to, who can reach it, what can cost money, and what is simulated?
ANSWER: We cannot tell you any program is safe. In our browser test with no key it contacted four outside hosts before any click; local server traffic was not recorded. Our laptop refused connections from its network address, and npm flagged eight developer-tool issues. Its makers say it is not a hardened production service.
[shown right under the answer on the page: Independent guide. Not made by, or affiliated with, the makers of God's Eye View or any agency named here. Report a mistake.]

## What it contacted before we clicked anything
[picture: God's Eye View just opened on a laptop, welcome card over the globe, no key added]
Caption: This screen, with no key, is what the list below belongs to.
Credit: Screen: God's Eye View by Bilawal Sidhu and Halfpixel (upstream e94dde4f8), map Esri, Maxar, Earthstar Geographics and the GIS User Community. Recorded by us.
Host | What it is
- services.arcgisonline.com | Esri, the satellite pictures
- terrain.reearth.land | Terrain heights
- fonts.googleapis.com | Google fonts
- fonts.gstatic.com | Google fonts
Note: This is the browser only. Switching on a layer contacts that layer's source, and the local server makes requests of its own that this test did not record.

## Who can reach your copy
On our Windows laptop it listened on this computer only, and a connection to the laptop's own network address was refused. If you start it with --host 0.0.0.0, every device on that network can send requests through your copy and use up your paid quotas; that is not the same as reading the keys kept on the server. Other programs on your own computer can use its tools either way.

## What the security check said
npm flagged 8 issues, 6 moderate and 2 high. Leaving out developer tools it found 0. Quoting only the second number would mislead, because the developer server is what runs on your computer. We did not test whether any of the 8 can be used against you. On Windows npm named three parts that have an install script: esbuild, puppeteer and vue-demi; the lock file also has fsevents, for Macs only.

## Keys: what leaks and what bills
Key | Who can see it | Can it cost you?
- None | Nobody | No. The local setup needs none
- Google Maps | Visible in the browser tools to whoever opens your copy | Yes, metered. Restrict the browser key to the web address you open and to Map Tiles and Maps JavaScript; place search needs a second, server-only key. One shared key cannot be restricted that way
- Cesium ion | Readable in the browser | Free plan for eligible personal, non-commercial use, with quotas
- Mapillary | Readable in the browser; meant for that | A free token
- OpenAI | Stays with your local server | Yes, metered. The program ends one voice session at its own estimate of 5 dollars; the next session starts at zero, and typed chat is not covered
- ChatGPT sign-in | Other programs on your computer can use the session | Experimental. Uses your own account; the program sets no spending cap
- Gemini | Stays with your local server | Typed chat and voice use your key; check your plan
- Launch Library 2 | Stays with your local server | Optional paid token; launches work without it
- Liveuamap | Stays with your local server | Yes, a paid subscription
- AISStream, FIRMS, TomTom, OpenSky, World News | Stays with your local server | Free with a sign-up; each has a limit
Note: Keys you type are saved as plain text on your computer. With Pinokio use the POWER UP panel and never its 8.0.40 Configure form, which writes the keys to a log. Chat and voice send your words to OpenAI or Gemini. Playing a radio station shows that station your internet address.

## What is live and what is not
You see | What it really is
- Cars in the streets | Simulated. Even with a traffic key the single cars are not real
- Where a camera points, rocket paths | Rough estimates
- Aircraft | Real reports, often minutes late, drawn as a smooth curve
Note: The project says its data may be wrong. Never use it for navigation or an emergency.

## Free, official, allowed?
The code is under the MIT licence. That covers the code, not the name or the data, and some data may not be used commercially. The makers say godseyeview.ai is the only official website. This site is not it.

## If you decide to run it
1. Take it only from github.com/bilawalsidhu/gods-eye-view or God's Eye View on Pinokio, the two sources the makers name.
2. Start with no key at all.
3. Keep the normal start command; do not add a host option on a network you share.
4. Before adding a billed key, restrict it and set a hard quota with the company. A budget alert alone does not stop spending.
5. Run npm audit yourself on the day, and read SECURITY.md in the project for how to report a problem.
6. To undo it: stop the program, delete its folder, sign out of Codex if you used the ChatGPT sign-in, and cancel your keys at the companies that gave them.

## What we did
We opened the newest version with no key on five clean machines and a Windows 11 laptop and recorded each http or https host the browser asked in the first 20 to 45 seconds. On the laptop only, we checked what it listened on, tried to connect from the network address, and ran both npm audits. Two of the clean machines ran Node 22, which the project does not support. Machines: Windows 11 laptop, clean Windows, Mac, Ubuntu. Version: Upstream commit e94dde4f8, version 0.3.0. Date 2026-11-29.
What went wrong: npm flagged eight issues in developer tools. On both clean Windows machines the second page load timed out, so their list is from the desktop page only.
Not tested: WebSocket connections, which our recorder did not keep; Whether any flagged issue can be exploited here; What the local server sends out on its own; Every layer's own contacts; Analytics or telemetry: we did not look for it thoroughly enough to say; Pinokio and Docker copies

SOURCES, WORD FOR WORD (shown on the page):
[hosts] "outside hosts before any click: fonts.googleapis.com, fonts.gstatic.com, services.arcgisonline.com, terrain.reearth.land, page errors 0" data/gev-install/summary.txt
[local] "listening only on [::1]:4173, reachable from the network address: false" data/gev-install/summary.txt
[audit] "npm audit "8 vulnerabilities (6 moderate, 2 high)", npm audit --omit=dev "found 0 vulnerabilities"" data/gev-install/summary.txt
[scripts] "packages with install scripts: esbuild, puppeteer, vue-demi" data/gev-install/summary.txt
[hard] "It is built for exploration, demos, and learning — not as a hardened production service." upstream/SECURITY.md
[server] "secret-bearing API keys stay on the server side." upstream/SECURITY.md
[browser] "be visible in browser devtools." upstream/SECURITY.md
[billed] "An unrestricted key in a public deployment can be abused and billed to you." upstream/SECURITY.md
[plain] "These are local plaintext files" upstream/README.md
[lan] "every device on that network can drive the proxies and spend your OpenAI / Google / OpenSky / AISStream / TomTom / FIRMS quota" upstream/SECURITY.md
[mcp] "any program on your machine can use the tools" upstream/SECURITY.md
[radio] "so the broadcaster sees the listener's IP address" upstream/SECURITY.md
[traffic] "individual vehicle positions are not live observations" upstream/README.md
[coarse] "trajectories are coarse estimates." upstream/README.md
[late] "often minutes late" upstream/README.md
[nav] "Data may be delayed, incomplete, modeled, inferred, or wrong. Do not use it" upstream/README.md
[nokey] "Local setup needs no account or API keys." upstream/README.md
[paid] "Of the three 🔴 ones, Google Maps and OpenAI are metered and Liveuamap is a paid subscription" upstream/README.md
[name] "The MIT license covers the code, not the name" https://godseyeview.ai/brand
[off] "is the only official website for God" https://godseyeview.ai/online/
[shared] "but then it cannot carry a referrer restriction at all" upstream/SECURITY.md
[split] "the browser key referrer-restricted to Map Tiles + Maps JavaScript API, the server key IP-restricted" upstream/SECURITY.md
[ion] "The free Community plan is for eligible individual, personal/non-commercial use and has quotas" upstream/README.md
[mapi] "Mapillary, which is free, is lit by default when its token is set" upstream/README.md
[cap5] "**$5 hard cap**. ChatGPT OAuth is an explicit choice in Provider Settings. Its usage is tracked without an API-dollar estimate or spend cap." upstream/README.md
[sess] "Reset for a new session" upstream/src/voice/voiceCost.js
[mint] "on the signed-in ChatGPT account" upstream/SECURITY.md
[chat] "send the conversation to OpenAI Chat Completions or Gemini" upstream/SECURITY.md
[ll2] "Optional paid token for higher limits (🟢 no key needed for public access)" upstream/README.md
[freek] "**$0 with a signup.** AISStream, FIRMS, TomTom, OpenSky, World News API" upstream/README.md
[conf] "layout and logs the submitted values" upstream/SECURITY.md
[fse] ""hasInstallScript": true, "license": "MIT", "optional": true, "os": [ "darwin" ]" upstream/package-lock.json
[alert] "a budget alert alone does not stop spending" upstream/README.md
[srcs] "The official sources are" https://godseyeview.ai/download/
[lic] "Copyright (c) 2026 Bilawal Sidhu" upstream/LICENSE

==========

GUIDE how-to-use-gods-eye-view | HASH 9dec2c84a93d2062 | address /guides/how-to-use-gods-eye-view/
TITLE: How to use God's Eye View: keys, layers, first steps
READER NEED: It is running. What do I press first, what do the keys do, and which layers work without a key?
ANSWER: Press F for layers, Ctrl K to fly to a place, 1 to 6 to change the look, V to hide the panels. With no key at all, earthquakes and satellites loaded and place search worked in our test.
[shown right under the answer on the page: Independent guide. Not made by, or affiliated with, the makers of God's Eye View or any agency named here. Report a mistake.]

## Fly somewhere
[silent clip 20 s: Typing Lake Tahoe in the search bar and flying down to the lake]
Caption: No key. The picture sharpens as it loads.
Credit: Screen: God's Eye View by Bilawal Sidhu and Halfpixel (upstream e94dde4f8), map Esri, Maxar, Earthstar Geographics and the GIS User Community. Recorded by us.
1. Press Ctrl K (Cmd K on a Mac) or the / key.
2. Type a place, or coordinates.
3. Press Enter. The globe button at the top brings back the whole Earth.

## Turn on a layer
[silent clip 14 s: Opening Data Layers and switching on earthquakes and then satellites]
Caption: Earthquakes, then satellites. Counts change with the day.
Credit: Screen: God's Eye View by Bilawal Sidhu and Halfpixel (upstream e94dde4f8), map Esri, Maxar, Earthstar Geographics and the GIS User Community. Recorded by us. Data: USGS, CelesTrak.
1. Press F to open Data Layers.
2. Press ON beside a row. Its count and its source appear.
3. Click an aircraft to follow it. Click a satellite once to select it, then again or press Follow on its card to ride along.

## Change the look
[silent clip 11 s: The globe changing through CRT, night vision, thermal, anime and noir looks]
Caption: Keys 2, 3, 4, 5, 6, then 1. These are filters over the same picture, not sensors.
Credit: Screen: God's Eye View by Bilawal Sidhu and Halfpixel (upstream e94dde4f8), map Esri, Maxar, Earthstar Geographics and the GIS User Community. Recorded by us.
1. Press 2 for CRT, 3 for NVG, 4 for FLIR, 5 for Anime, 6 for Noir.
2. Press 1 to go back to Normal.

## Hide everything
[silent clip 8 s: Pressing V hides the panels; dragging turns the globe; V again brings them back]
Caption: Good for looking. If you publish a picture, keep the map credit in it.
Credit: Screen: God's Eye View by Bilawal Sidhu and Halfpixel (upstream e94dde4f8), map Esri, Maxar, Earthstar Geographics and the GIS User Community. Recorded by us.
1. Press V. Drag to turn the globe.
2. Press V again, or Exit clean view.

## Keys
Key | What it does | Who says so
- 1 to 6 | Normal, CRT, NVG, FLIR, Anime, Noir | We pressed them
- F | Data Layers opens | We pressed it
- V | Clean view on and off | We pressed it
- C | Turns the camera layer on and opens its panel; again turns it off. It is not the cockpit | We pressed it; on and off is from the code
- O | Said Fly to a POI first before we chose a place | We pressed it; we did not go on to orbit
- H, D, the key left of 1, Esc | HUD, detection, frame rate, out | The README
- Ctrl K, Cmd K or / | Search | We pressed Ctrl K; the rest is from the code
- Double-click a followed aircraft | Cockpit | The code; not tested

## Which layers need a key, and what they really show
The project says not to use its data for navigation or emergencies; for a fire or storm use your official alerts. The panel had 38 rows on the day. These are the ones people ask about. If a row that needs a key stays empty, the POWER UP chip at bottom right takes keys; Google Maps and OpenAI ones are metered. Without a key you get satellite pictures over terrain and no 3D cities; those need a Cesium key (its free plan is for personal, non-commercial use) or a metered Google key.
Layer | Key | What it really is
- Earthquakes, Satellites | None | Loaded for us with no key
- Wind, rain radar, clouds, lightning, cyclones | None | Wind is a forecast. Rain radar covers the contiguous United States only; lightning is density over the Americas and Pacific; cyclone tracks include forecasts and do not cover each ocean the same way
- Live flights | None, with limits | Real reports, often minutes late
- Live vessels | A free AISStream key | Ship position reports; cover and delay vary
- Active fires | A free NASA key | Satellite fire points
- Street traffic | None, or TomTom | Simulated cars. A TomTom key adds real flow speeds and colours; single cars are never real
- Cameras | None for public cameras | Pictures from cities; where they point is estimated
- Data centers, dams | None | Fixed lists that come with the program

## First launch
Choose Space Missions, Environmental or Explore Manually. Some older guides speak of a Live Contacts choice; the version we ran did not offer it. Flights are under F.

## Share what you see
The link button copies an address that brings back your view, and it can include what you were following. On your own computer it starts with localhost, so it opens only for someone who runs the program too. Think before you send one that shows your home.

## What we did
We started the newest version with no key on a Windows 11 laptop, pressed the keys marked as pressed, and recorded the program window, never the desktop. Machines: Windows 11 laptop, Intel UHD Graphics, Chrome. Version: Upstream commit e94dde4f8, version 0.3.0. Date 2026-11-29.
What went wrong: Orbit did nothing until a place was chosen. Cameras were left out of the clips because their pictures belong to others.
Not tested: Layers that need a key; Voice, cockpit and ship bridge; Whether every one of the 38 rows loads; A Mac or a phone

SOURCES, WORD FOR WORD (shown on the page):
[screen] "key 1 NORMAL, key 2 CRT, key 3 NVG, key 4 FLIR, key 5 ANIME, key 6 NOIR; key O before choosing a place showed FLY TO A POI FIRST; V hides the panels and shows EXIT CLEAN VIEW; F opens Data Layers; C opens the CCTV panel" data/gev-install/summary.txt
[rows] "38 rows in Data Layers and Utilities; Earthquakes showed 37 and Satellites 1.3K with no key; Lake Tahoe was found and flown to with no key" data/gev-install/summary.txt
[firstr] "Choose **Space Missions**, **Environmental**, or **Explore Manually**" upstream/README.md
[first] ""Where do you want to start?" with SPACE MISSIONS, ENVIRONMENTAL, EXPLORE MANUALLY" data/gev-install/summary.txt
[keyf] "if (key === 'f') actions.toggleLayers();" upstream/src/ui/applicationShortcuts.js
[keys] "`H` HUD · `D` detection · `C` CCTV" upstream/README.md
[esc] "frame rate · `Esc` out." upstream/README.md
[cctv] "Toggles the CCTV layer" upstream/src/ui/applicationShell.js
[nav] "Do not use it" upstream/README.md
[cover] "Rain radar (contiguous US)" upstream/README.md
[light] "Lightning density (Americas and Pacific)" upstream/README.md
[cyc] "Advisory positions, forecast tracks and uncertainty cones" upstream/README.md
[iss] "press **Follow** on its card" upstream/README.md
[power] "click the **POWER UP** chip in the bottom-right corner" upstream/README.md
[ion] "**Google Photorealistic 3D cities** and world terrain" upstream/README.md
[metered] "Of the three 🔴 ones, Google Maps and OpenAI are metered" upstream/README.md
[omni] "from anywhere outside a text input, or ⌘K on a Mac (Ctrl+K elsewhere)," upstream/src/ui/views/panels/Omnibar.vue
[coord] "Type decimal coordinates" upstream/README.md
[track] "Camera locks on, draws a fading trail" upstream/README.md
[cock] "entry is by double-click or the entry buttons." upstream/src/ui/cockpitInput.js
[sim] "With TomTom, live flow speeds drive the simulation and congestion colors below ~8 km; individual vehicle positions are not live observations" upstream/README.md
[late] "Live feeds arrive every 15–30s, often minutes late" upstream/README.md
[pose] "every camera draws its estimated coverage volume" upstream/README.md
[bundle] "**Bundled static infrastructure:** Datacenters (4,352), Dams (706), and Submarine Cables (712)." upstream/README.md
[sharec] "A share link restores a view" upstream/docs/SHARE-LINK-FORMAT.md
[app] "is wherever the app is served" upstream/docs/SHARE-LINK-FORMAT.md
[reset] "Reset camera and return to full globe view" upstream/src/ui/views/panels/GlobeActions.vue
[ships] "**AISStream** | 🚢 Live global ships | [aisstream.io](https://aisstream.io) — free signup" upstream/README.md
[firms] "**NASA FIRMS** | 🔥 Live active fires | [firms.modaps.eosdis.nasa.gov](https://firms.modaps.eosdis.nasa.gov/api/map_key/) — free" upstream/README.md
[anon] "More flight-polling credits (🟢 anonymous works without)" upstream/README.md
[keyless] "Flights, military traffic, satellites, earthquakes, public cameras, radio, and launches are available without keys." upstream/README.md
[nokeys] "No key needed for Wind, Rain radar, Satellite clouds, Lightning density" upstream/README.md
[weather] "GFS or ECMWF forecast wind, replay observed radar" upstream/README.md

## 7. QUESTION
For EACH guide: try to make me not publish it. Could any sentence harm, mislead, cost money, leak a key, look official, or be false or stale? Where does the quote not carry the sentence? What would a better rival page have? My recommendation: publish all.
## 8. ANSWER FORMAT (one block per guide, nothing skipped)
REVIEWER: <chatgpt or gemini> | HASH: <the hash in the guide line> | VERDICT: PUBLISH or FIX or KILL
Objections, worst first, each with the exact sentence and the exact replacement. Give at least the single worst objection even when the verdict is PUBLISH. Say FIX only for something that would harm or mislead a reader; list taste separately as "optional". Keep it under 250 words per guide.
## 9. GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer, ranked. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

## DECISION (2026-11-30, original wording, only safe and how-to)
Fresh Claude: PUBLISH how-to; FIX safe (the OpenAI key also pays for the on-screen summary, with no voice or chat: VERIFIED in README 582 and src/hud.js). Blind: ours first in both. Gemini: FIX both (Pinokio 8.0.40 "not in sources": the version is in SECURITY.md and is now in the quote; entry button; lists). ChatGPT: FIX both (four hosts is not a full network list; hard quota differs by provider; first-run choices: the official page lists Live Contacts, corrected in the draft).
Neither guide passed, so neither is published. Drafts carry the fixes. Round by round the objections got smaller, but each round still found one real money or privacy point in "safe". No further round without the owner.
MISSING: full network capture, real phone, pictures seen by an outside reviewer.
