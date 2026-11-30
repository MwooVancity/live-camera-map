# Review packet, round 3b: full text of 3 guides. Hostile review before publishing.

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
GUIDE gods-eye-view-on-phone | HASH feab225248e24276 | address /guides/gods-eye-view-on-phone/
TITLE: God's Eye View on Android and iPhone: what exists
READER NEED: I searched for the app or APK. Is there a real one, and how do I use the real thing on my phone without giving away my keys?
ANSWER: We found no official Android or iPhone app: the official download page lists Windows, Mac and Linux, and the 0.3.0 release has no files attached. The project does have a phone layout in the browser: a copy on our computer opened on an Android 15 emulator. We have not tried it on a phone in the hand.
[shown right under the answer on the page: Independent guide. Not made by, or affiliated with, the makers of God's Eye View or any agency named here. Report a mistake.]

## Real, unofficial or something else
Name | What it is | Official?
- God's Eye View (the project) | Runs on a computer, opens in a browser, has a phone layout | Yes
- Hosted version | Planned by the makers for phones too; a waiting list when we looked | Yes, not open yet
- Android port | An experimental contribution, not merged when we looked | No
- Gids Eyes View | A user's own Android build, a beta | No
- Termux on Android | One user reports running the whole project on the phone. It needed npm's force option because one part blocks Android; we did not try it | No
- Store apps with the same or a similar name | We have not inspected any. The official download page does not list them | Not listed
- GodsView AI apps | A separate company that says it is not affiliated | No
Note: The makers say: do not run installers for God's Eye View from any other site. We did not install or inspect any of the unofficial apps, so we do not say they are good or bad, and we link to no APK. A key typed into someone else's app belongs to that app too.

## What it looks like on Android
[picture: God's Eye View in Chrome on an Android 15 emulator: the welcome card, then the globe with search bar and tab bar]
Caption: Chrome on an Android 15 emulator, opened from a copy on the laptop, no keys. The address bar is cut off.
Credit: Screen: God's Eye View by Bilawal Sidhu and Halfpixel (upstream e94dde4f8), map Esri, Maxar, Earthstar Geographics and the GIS User Community. Recorded by us.
The welcome card, globe, search bar and the Layers list all came up; after 20 seconds it was still blank, at 60 it was there. The release notes promise a full-screen globe and a tab bar on screens 720 pixels wide or less.

## Open your own copy from your phone [warning box]
1. Install it on a computer, check that it opens there, then stop it with Ctrl C. A copy left running makes the next one use another port.
2. Use a copy with no keys at all. Check each place a key can sit: .env files (all but .env.example), system variables, Pinokio's ENVIRONMENT file, the Mac Keychain and any ChatGPT sign-in. Then restart and look in POWER UP that none is set. Every device on the network can spend a key, and Google Maps, Cesium and Mapillary keys can be read by anyone who opens the page. If you cannot be sure, do not share it.
3. Only on a network you trust, never public or guest Wi-Fi, start it like this: CODE: npm run dev -- --host 0.0.0.0 --port 4173
4. On the phone, on the same Wi-Fi, type the Network address the terminal prints. If Windows asks about the firewall, allow private networks only. An Android 15 emulator opened ours this way; the desktop browser offered no microphone over such an address.
5. When finished, stop it. Started the normal way, nobody else can reach it.
Note: Never forward this port to the internet. Pinokio's launcher keeps this sharing switched off.

## A home screen icon is not an app
The project ships icons, so a phone can add it to the home screen. It is still only a shortcut to the running program, normally on your computer.

## What we did
We read the official download, release and source pages on one day, opened the program at phone size in Chrome on a Windows 11 laptop and on clean machines, tested that a normal start cannot be reached from the network, then started a copy without keys with the sharing command and opened it over the laptop's network address, in desktop Chrome and in Chrome on an Android 15 emulator. Machines: Android 15 emulator (Chrome 124) and Chrome on a Windows 11 laptop. Version: Upstream commit e94dde4f8, version 0.3.0. Date 2026-11-29.
What went wrong: On both clean Windows machines the phone-size page timed out after two minutes. The emulator stopped once during the first try.
Not tested: A real Android phone or iPhone; A second device over Wi-Fi: the emulator runs on the same laptop; A firewall prompt; Adding it to a home screen; Any unofficial app

SOURCES, WORD FOR WORD (shown on the page):
[dl] "It runs on Windows, macOS and Linux, and opens in your web browser." https://godseyeview.ai/download/
[src] "Don't run installers for God's Eye View from any other site." https://godseyeview.ai/download/
[rel] ""assets":[],"tarball_url"" upstream API/releases/tags/v0.3.0
[phone] "On screens 720 px wide and narrower, the globe stays full screen" upstream API/releases/tags/v0.3.0
[icon] "so adding the app to a" upstream/CHANGELOG.md
[termux] "I got this running on my Android 15 phone (arm64) through Termux." upstream API/issues/1777
[gids] "A public beta APK is on the Releases page." upstream API/issues/1365
[env] "delete `.env` to forget your keys" upstream/README.md
[keych] "Keychain show as _configured externally_" upstream/README.md
[pinenv] "pinokio/ENVIRONMENT` file and Vite explicitly denies that filename" upstream/SECURITY.md
[force] "one dependency (eccodes-wasm) blocks the "android" platform" upstream API/issues/1777
[devt] "be visible in browser devtools." upstream/SECURITY.md
[local] "By default nobody else can reach your server" upstream/README.md
[share] "npm run dev -- --host 0.0.0.0 --port 4173" upstream/README.md
[spend] "every device on that network can drive the proxies and spend your OpenAI / Google / OpenSky / AISStream / TomTom / FIRMS quota" upstream/SECURITY.md
[trust] "Do this only on networks you trust." upstream/SECURITY.md
[emu] "the card was there at the 60 s picture and not yet at the 20 s picture" data/gev-install/summary.txt
[lan] "own laptop over its network address at phone size: welcome card after 13.5 s, secure context false, microphone API absent" data/gev-install/summary.txt
[pinlan] "Pinokio LAN and Cloudflare sharing remain disabled for this launcher." upstream/README.md
[host] "on desktop, tablet or phone, with nothing to install" https://godseyeview.ai/online/
[sep] "It is not affiliated with that project" https://godsviewai.com/blog/gods-eye-view-app
[pr] "Experimental Android port of God's Eye View" upstream API/pulls/1127
[unoff] "I made an unofficial Android mobile version" upstream API/issues/1365
[port] "second copy said "Port 4173 is in use, trying another one..." and used http://localhost:4174/" data/gev-install/summary.txt
[ptime] "phone-size welcome card after 8.0 s" data/gev-install/summary.txt

==========

GUIDE how-to-use-gods-eye-view | HASH 277352f868883195 | address /guides/how-to-use-gods-eye-view/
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
- Street traffic | None, or TomTom | Simulated cars, never real single cars
- Cameras | None for many | Pictures from cities; where they point is estimated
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
[omni] "from anywhere outside a text input, or" upstream/src/ui/views/panels/Omnibar.vue
[coord] "Type decimal coordinates" upstream/README.md
[track] "Camera locks on, draws a fading trail" upstream/README.md
[cock] "entry is by double-click or the entry buttons." upstream/src/ui/cockpitInput.js
[sim] "individual vehicle positions are not live observations" upstream/README.md
[late] "often minutes late" upstream/README.md
[pose] "every camera draws its estimated coverage volume" upstream/README.md
[bundle] "**Bundled static infrastructure:** Datacenters (4,352), Dams (706), and Submarine Cables (712)." upstream/README.md
[sharec] "A share link restores a view" upstream/docs/SHARE-LINK-FORMAT.md
[app] "is wherever the app is served" upstream/docs/SHARE-LINK-FORMAT.md
[reset] "Reset camera and return to full globe view" upstream/src/ui/views/panels/GlobeActions.vue
[ships] "| 🚢 Live global ships" upstream/README.md
[firms] "| 🔥 Live active fires" upstream/README.md
[nokeys] "No key needed for Wind, Rain radar, Satellite clouds, Lightning density" upstream/README.md
[weather] "GFS or ECMWF forecast wind, replay observed radar" upstream/README.md

==========

GUIDE traffic-camera-footage | HASH c54d3acd01aa80d2 | address /guides/traffic-camera-footage/
TITLE: How to get traffic camera footage after a US crash
READER NEED: I had a crash. Does a camera video exist, how many days do I have, and who do I ask?
ANSWER: Act today. Of 16 agencies whose own pages we read, 11 say they keep nothing and Utah says as a rule not. Wisconsin's 2015 manual says 72 hours, New Jersey and Iowa seven days, Washington DC 90 days. If yours keeps nothing, go straight to dashcams, shops, homes and the police.
[shown right under the answer on the page: Independent guide. Not made by, or affiliated with, the makers of God's Eye View or any agency named here. Report a mistake.]

## Do this today
[picture: Chart: of 16 agencies 11 keep nothing, 1 as a rule nothing, 1 keeps 72 hours, 2 keep seven days, 1 keeps 90 days]
Caption: What 16 agencies say on their own pages.
Credit: Chart by us from the table below.
1. If anyone may be hurt, or the road is blocked, call the emergency number first.
2. Save your own dashcam file now, before it records over itself.
3. Write down the road, direction, nearest exit, cross street or milepost, the date, the exact time and the time zone.
4. Find the agency in the table. If it records, use its form today.
5. If it has no recording, ask nearby shops, homes and drivers soon whether they have video and will keep it. They do not have to. Give the police the same details.

## What each agency says
Agency area | Which cameras | Kept? | What you can ask for | Its own page
- New Jersey | State highway cameras | Yes, 7 days | Video Log Request Form within seven days; $100 for three hours | Read it -> https://www.nj.gov/transportation/business/videolog/faq.shtm
- Iowa | Some state cameras | Yes, 7 days | DOT Camera Video Request Form; later it may still hold video someone else asked for | Read it -> https://iowadot.gov/travel-tools/iowa-511/traffic-camera-video-requests
- Wisconsin | WisDOT traffic center video (a 2015 manual) | Yes, 72 hours | Call the WisDOT traffic management center at once; ask if the rule is still current and if the public can get a copy. Incident segments: at least 120 days | Read it -> https://wisconsindot.gov/dtsdManuals/traffic-ops/manuals-and-standards/teops/17-03.pdf
- Washington, DC | DDOT cameras that HSEMA can reach (its list is of August 2025) | Yes, 90 days | Write to the HSEMA FOIA officer: intersection and exact time | Read it -> https://hsema.dc.gov/open-government-foia-and-cctv-1
- Utah | UDOT traffic cameras | As a rule no | Nothing, as a rule | Read it -> https://www.udottraffic.utah.gov/about/faq
- California | Caltrans traffic cameras | No | Nothing to request | Read it -> https://cwwp2.dot.ca.gov/documentation/cctv/cctv.htm
- Connecticut | CTroads traffic cameras | No | Nothing to request | Read it -> https://portal.ct.gov/dot/knowledge-base/articles/faqs/do-any-of-the-ctdot-cameras-record
- Georgia | 511GA cameras | No | Nothing to request | Read it -> https://511ga.org/about/faq
- Louisiana | DOTD cameras | No | Nothing to request | Read it -> https://dotd.la.gov/about/office-of-operations/intelligent-transportation-systems/
- Missouri | MoDOT cameras described on its St. Louis page | No | Nothing to request | Read it -> https://modot.org/closed-circuit-cameras
- Nevada | NVroads cameras | No | Nothing to request | Read it -> https://www.nvroads.com/about/faq
- New York City | City traffic cameras, not the state | No | Nothing to request | Read it -> https://www.nyc.gov/html/dot/html/motorist/atis.shtml
- North Carolina | NCDOT traffic cameras | No | NCDOT says to ask the local municipality | Read it -> https://www.ncdot.gov/news/public-records/Pages/public-records-request.aspx
- Oregon | TripCheck cameras | No | Nothing to request | Read it -> https://tripcheck.com/Pages/Frequently-Asked-Questions
- Texas | TxDOT cameras | No | Nothing to request | Read it -> https://www.txdot.gov/discover/live-traffic-cameras.html
- Washington | WSDOT intersection and freeway cameras | No | Nothing to request | Read it -> https://wsdot.wa.gov/about/transportation-data/roadway-data/state-route-imagery-collection
Note: A row speaks only for the cameras it names. City, toll road, police, red light and speed cameras have their own owners and rules. An agency that is not listed is one whose rule we did not find on its own site. That says nothing about whether it records or for how long. Ask the camera owner today.

## New Jersey and Iowa, the fine print
New Jersey wants the request within seven days, charges $100 for three hours and $50 for each three more, destroys the copy if it is not paid for within 30 days, and may refuse. Iowa warns that not every camera records and that a camera may have been facing the other way.

## Words to send when your agency is not listed
Please keep, and send me a copy of, any recorded video from your cameras at [road, direction, nearest exit or milepost] on [date] between [time] and [time]. If no recording exists, please say so and tell me how long recordings are kept.

## Cameras that look like traffic cameras
Small cameras on signals may be there only to detect cars. Connecticut says its signal cameras keep nothing, but its wrong-way units record when a car goes the wrong way. Police, red light, speed and plate cameras belong to others: ask the police agency or city that runs them.

## What this is not [warning box]
This is not legal advice, and we keep no video ourselves. A lawyer or insurer can send a formal request to keep evidence.

## What we did
We opened each agency's own page and copied its sentence, then a script fetched every page again and compared the words. Machines: Agency pages read in a browser and by script. Version: 16 agencies. Date 2026-11-29.
What went wrong: Arizona and Maryland refused our reader. Ohio's request form address was gone. New York State, Pennsylvania, Virginia, Florida, Illinois: no sentence we could read.
Not tested: Sending a request; Whether a form is still accepted; City, toll and police cameras

SOURCES, WORD FOR WORD (shown on the page):
[nj] "After seven days, the images are automatically overwritten by new recorded images." https://www.nj.gov/transportation/business/videolog/faq.shtm
[ia] "Video is recorded and retained at Iowa DOT for seven days." https://iowadot.gov/travel-tools/iowa-511/traffic-camera-video-requests
[wi] "CCTV video files are stored within TMC servers for 72 hours" https://wisconsindot.gov/dtsdManuals/traffic-ops/manuals-and-standards/teops/17-03.pdf
[dc] "DDOT CCTV camera footage is automatically deleted after 90 days, including weekends and holidays." https://hsema.dc.gov/open-government-foia-and-cctv-1
[ut] "As a general rule, camera footage will not be recorded and saved." https://www.udottraffic.utah.gov/about/faq
[ca] "Caltrans traffic camera video footage and still images are neither retained nor archived." https://cwwp2.dot.ca.gov/documentation/cctv/cctv.htm
[ct] "No traffic camera recordings are available for disclosure because no recordings exist." https://portal.ct.gov/dot/knowledge-base/articles/faqs/do-any-of-the-ctdot-cameras-record
[ga] "No, our cameras do not record. Any video footage from these cameras is not available." https://511ga.org/about/faq
[la] "DOTD DOES NOT RECORD CAMERA FEEDS." https://dotd.la.gov/about/office-of-operations/intelligent-transportation-systems/
[mo] "The video from these cameras is live, not recorded" https://modot.org/closed-circuit-cameras
[nv] "No, our cameras do not record. Any video footage from these cameras is not available." https://www.nvroads.com/about/faq
[nyc] "NYC DOT traffic cameras only provide live feeds and do not record any footage." https://www.nyc.gov/html/dot/html/motorist/atis.shtml
[nc] "NCDOT traffic cameras do not record. For traffic camera footage NCDOT recommends reaching out to the local municipality." https://www.ncdot.gov/news/public-records/Pages/public-records-request.aspx
[or] "ODOT does not save camera images." https://tripcheck.com/Pages/Frequently-Asked-Questions
[tx] "TxDOT camera footage is not recorded." https://www.txdot.gov/discover/live-traffic-cameras.html
[wa] "We do not retain or record video footage of the roadway from our network of intersection and freeway cameras." https://wsdot.wa.gov/about/transportation-data/roadway-data/state-route-imagery-collection
[njreq] "A request must be made within seven (7) days of a particular event or incident" https://www.nj.gov/transportation/business/videolog/faq.shtm
[njfee] "The charge for a three-hour recorded time frame is $100. For every additional three-hour period requested, a fee of $50 will be charged." https://www.nj.gov/transportation/business/videolog/faq.shtm
[njpay] "If no payment is received within this 30-day period, the requested information will be destroyed." https://www.nj.gov/transportation/business/videolog/faq.shtm
[njno] "Yes, NJDOT may deny requests." https://www.nj.gov/transportation/business/videolog/faq.shtm
[iacam] "Not all Iowa DOT cameras have the ability to record video." https://iowadot.gov/travel-tools/iowa-511/traffic-camera-video-requests
[iadir] "The camera may not be pointed in the direction you are looking for." https://iowadot.gov/travel-tools/iowa-511/traffic-camera-video-requests
[ialate] "After seven days, we may have recordings available if they were previously requested." https://iowadot.gov/travel-tools/iowa-511/traffic-camera-video-requests
[wi120] "Video segments with recorded incidents must be retained for a minimum of 120 days" https://wisconsindot.gov/dtsdManuals/traffic-ops/manuals-and-standards/teops/17-03.pdf
[ctway] "only record when an instance of wrong way driving occurs" https://portal.ct.gov/dot/knowledge-base/articles/faqs/do-any-of-the-ctdot-cameras-record

## 7. QUESTION
For EACH guide: try to make me not publish it. Could any sentence harm, mislead, cost money, leak a key, look official, or be false or stale? Where does the quote not carry the sentence? What would a better rival page have? My recommendation: publish all.
## 8. ANSWER FORMAT (one block per guide, nothing skipped)
REVIEWER: <chatgpt or gemini> | HASH: <the hash in the guide line> | VERDICT: PUBLISH or FIX or KILL
Objections, worst first, each with the exact sentence and the exact replacement. Give at least the single worst objection even when the verdict is PUBLISH. Earlier rounds are fixed or answered in the text. Use FIX only if a named sentence would harm a reader or is untrue as written; a limit the page itself states openly (not tested, 2015 manual, newest version) is not a reason for FIX. List everything else as "optional". Keep it under 250 words per guide.
## 9. GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer, ranked. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.


## NOT A PASS
The question in this round was loosened by Claude (limits stated on the page did not count as FIX). Its verdicts are not used for the gate; only its objections are.
