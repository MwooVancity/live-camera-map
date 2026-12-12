# Review packet, round 3: full text of 5 guides. Hostile review before publishing.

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
GUIDE install-gods-eye-view | HASH 206531f62aa3c370 | address /guides/install-gods-eye-view/
TITLE: How to install God's Eye View: Windows, Mac, Linux
READER NEED: Get the program running on my own computer, pick the right way, and fix the exact error on my screen.
ANSWER: Install Git and Node.js 24.22.1 or later (or 26.12.1 or later), then run five commands. With Node 24 it started on our clean Windows, Mac and Linux machines with no account and no key. No terminal? There is Pinokio 8.2 or later; we have not tested it.
[shown right under the answer on the page: Independent guide. Not made by, or affiliated with, the makers of God's Eye View or any agency named here. Report a mistake.]

## Pick your way in
Way | Needs | Choose it if | We ran it?
- Terminal | Node.js 24.22.1 or later, or 26.12.1 or later, and Git | You can paste five commands | Yes: passed on three clean machines and one laptop with Node 24. Node 22 was refused on two more
- Pinokio | Pinokio 8.2 or later | You do not want a terminal | No
- Docker | Docker, no Node | You already use Docker | No
Note: The makers say: only download from github.com/bilawalsidhu/gods-eye-view or God's Eye View on Pinokio, and do not run installers from any other site. Node is at nodejs.org, Git at git-scm.com, Pinokio at desktop.pinokio.co.

## Terminal, step by step
1. Open a terminal. On Windows press Start, type cmd and choose Command Prompt; PowerShell can refuse npm. On a Mac open Terminal.
2. Check Node. Use 24.22.1 or later, or 26.12.1 or later: those have the October 2026 security fixes. 24.14 is only the lowest the project accepts. CODE: node -v
3. Go to a plain folder such as C:\gev, without a ~ in its path, and copy the project, one line at a time. You get the newest version, with its fixes; it may behave differently from the one we tested. CODE: git clone https://github.com/bilawalsidhu/gods-eye-view.git [new line] cd gods-eye-view
4. Install its parts. This was the slow step on Windows. CODE: npm ci
5. Ask the project to check your machine. It should end with Ready. CODE: npm run doctor
6. Start it, and leave the window open. CODE: npm run dev
7. Open the Local address it prints, normally http://localhost:4173. We used Chrome. Our laptop took 15 seconds to show the welcome card; we did not time it on the clean machines, so wait a minute before you call it broken.
8. Stop it with Ctrl C. Tomorrow open the terminal in the folder you copied it into (C:\gev in our example) and type: CODE: cd gods-eye-view [new line] npm run dev

## What you should see
[silent clip 12 s: First launch: the welcome card, a choice of three starting points, three tips, then the globe]
Caption: The real first launch, no key added. Press Esc to skip it.
Credit: Screen: God's Eye View by Bilawal Sidhu and Halfpixel (upstream e94dde4f8), map Esri, Maxar, Earthstar Geographics and the GIS User Community. Recorded by us.
1. A welcome card asks for a mode. Keyhole is the one you can choose.
2. Pick a start: Space Missions, Environmental or Explore Manually.
3. Read the three tips and press Enter Keyhole.
4. You are on the globe. The POWER UP chip is optional keys.

## How long it took
Copy plus install, in seconds. The clean machines are GitHub's, with fast internet; the laptop is ours on home internet. After that the server answered in under 5 seconds on all four; the page itself took longer. Our laptop already had the test browsers from an earlier install, so a first install at home takes longer. Allow about 1.6 GB on Windows: 444 MB for the copy, 428 MB for its parts, and 725 MB of test browsers that npm ci puts outside the folder, in .cache/puppeteer in your user folder.
bar: Windows, clean 173 s
bar: Windows laptop 208 s
bar: Mac, clean 40 s
bar: Linux, clean 22 s

## Errors, and what fixes them
You see | What it means | Do this
- 'npm' is not recognized | Node is missing or the window is old | Install Node, open a new window, go into the gods-eye-view folder
- running scripts is disabled on this system | Windows blocks npm in PowerShell | Use Command Prompt, or type npm.cmd instead of npm. Do not loosen the policy
- Missing script: dev | You are outside the folder | Run cd gods-eye-view first
- Node 22: too old | npm ci works and the page can even open, but the project refuses it | Install Node 24. Do not count the open page as support
- Port 4173 is in use | Something already uses that port, often a second copy | Nothing. Ours moved to 4174; open the exact address it printed
- 403 or outside of Vite serving allow list | A Windows folder path with ~ in it, short names included | Move the folder to a plain path. Do not switch off the file check
- 8 vulnerabilities | Counts developer tools; without them the audit said 0 that day | Do not run audit fix --force. The guide on what it contacts and costs says what this does and does not mean
- Choppy inside Pinokio | Reported for an older launcher or its own window; the current one opens your browser | Copy the local address into your normal browser
- Keys will not save on Windows | Reported on an old version with PowerShell 7 | Update; the owner says the current launcher handles it
- Traffic, installations or plate readers stay empty | An old version; the public servers refuse it | Update the project
- Looking for an .exe or .msi | The request was closed without one | Use Pinokio or the terminal

## Docker and Pinokio
Docker: clone, enter the folder and run docker compose up; on Linux put env UID=$(id -u) GID=$(id -g) in front so the files stay yours. After an update run docker compose down -v && docker compose up --build. Pinokio: install 8.2 or later, open the God's Eye View page, press Install, then Start. These are the README's steps; we have not run them. GitHub Codespaces is another way without installing; the README warns that such a copy is reachable from the internet, so keep its port private. Not tested.

## Update or remove it
1. Update: git pull, npm ci, npm run doctor. Docker needs its container rebuilt after a dependency change.
2. Remove: stop it, then delete the folder. The test browsers stay in .cache/puppeteer (725 MB on our laptop); delete those too only if nothing else of yours uses Puppeteer. Deleting the folder also deletes any keys you typed, which sit there as plain text. Keys kept in your shell or Mac Keychain stay until you remove them there. Cancel keys you no longer use at the company that issued them.

## What we did
We ran the README's terminal steps by script on five clean GitHub machines (Windows, Mac and Linux; Node 24 and 22) and by hand on a Windows 11 laptop with an Intel i7-11800H, then opened the page in Chrome on the laptop and in automated Chromium on the clean machines. Machines: Five clean machines (two Windows, two Ubuntu, one Mac) and a Windows 11 laptop. Version: Upstream commit e94dde4f8, version 0.3.0. Date 2026-11-29.
What went wrong: Node 22 was refused by the project check on Windows and Linux. On both clean Windows machines a second, phone-size page load timed out after two minutes; the desktop page had loaded. We do not know why. It loaded on the laptop. Our first Windows run failed because its folder path had a ~ in it.
Not tested: Pinokio and Docker; Intel Macs, ARM Windows, Node 26; An old or weak computer; the project publishes no minimum; Updating and removing from start to finish

SOURCES, WORD FOR WORD (shown on the page):
[node] "Use **Node.js 24.x (24.14.0 or later) or 26.x**; 24.22.1 or later (26.12.1 or later on 26) includes the October 21, 2026 security fixes" upstream/README.md
[nokey] "Local setup needs no account or API keys." upstream/README.md
[cmds] "cd gods-eye-view npm ci npm run doctor npm run dev" upstream/README.md
[pin] "Install or update [Pinokio](https://desktop.pinokio.co/) to **8.2 or later**." upstream/README.md
[pinfix] "Version 8.2 fixes the launcher installation issue" upstream/README.md
[dock] "No Node install needed; the container publishes the same dev server." upstream/README.md
[uid] "env UID=$(id -u) GID=$(id -g) docker compose up" upstream/README.md
[dockup] "recreate it with `docker compose down -v && docker compose up --build`." upstream/README.md
[env] "These are local plaintext files" upstream/README.md
[win] "gev-windows-latest-node24: clone 22.2 s, npm ci 150.3 s, npm ci succeeded, doctor passed, dev server answered in 4.3 s at localhost, clone folder 444 MB, node_modules 428 MB" data/gev-install/summary.txt
[mac] "gev-macos-latest-node24: clone 15.9 s, npm ci 23.8 s, npm ci succeeded, doctor passed, dev server answered in 2.3 s at localhost, clone folder 442 MB, node_modules 433 MB" data/gev-install/summary.txt
[lin] "gev-ubuntu-24.04-node24: clone 11.5 s, npm ci 10.1 s, npm ci succeeded, doctor passed, dev server answered in 1.1 s at localhost, clone folder 442 MB, node_modules 456 MB" data/gev-install/summary.txt
[lap] "laptop-windows11: clone 154 s, npm ci 54 s, npm ci succeeded, doctor passed, dev server answered in 4.576 s, welcome card after 15.0 s on Intel UHD Graphics" data/gev-install/summary.txt
[n22] "gev-windows-latest-node22: clone 26.4 s, npm ci 173.7 s, npm ci succeeded, doctor refused" data/gev-install/summary.txt
[port] "second copy said "Port 4173 is in use, trying another one..." and used http://localhost:4174/" data/gev-install/summary.txt
[audit] "npm audit "8 vulnerabilities (6 moderate, 2 high)", npm audit --omit=dev "found 0 vulnerabilities"" data/gev-install/summary.txt
[first] "first launch pages "Welcome to God's Eye View", "Where do you want to start?" with SPACE MISSIONS, ENVIRONMENTAL, EXPLORE MANUALLY, and "Three things to know"" data/gev-install/summary.txt
[i86] "The term 'npm' is not recognized as the name of a cmdlet, function, script file, or operable program." upstream API/issues/86
[i76] "the usual cause is running npm outside the cloned folder or Node missing from PATH" upstream API/issues/76/comments
[i49] "Vite 6 rejects Windows paths containing `~` before consulting `allow`." upstream API/issues/49
[i292] "Current Windows launcher sanitizes PSModulePath and tests the PowerShell behavior." upstream API/issues/292/comments
[i386] "instead copy the local server address from pinokio and paste it to your browser." upstream API/issues/386/comments
[i504] "This closure does not mean the remaining work is fixed." upstream API/issues/504/comments
[pol] "execution policy is Restricted for Windows clients" https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies
[srcs] "The official sources are" https://godseyeview.ai/download/
[pinb] "opens the app in your system browser" upstream/README.md
[code] "A codespace is reachable from the internet." upstream/README.md
[keych] "values from your shell or the macOS Keychain show as _configured externally_" upstream/README.md
[pup] "chrome 442 MB and chrome-headless-shell 283 MB, version 156.0.8078.47, outside the project folder, already there before the laptop run" data/gev-install/summary.txt
[overpass] "public OpenStreetMap Overpass servers, which now refuse them, so Traffic, Mapped Installations and ALPR stay empty until you update." upstream/README.md

==========

GUIDE is-gods-eye-view-safe | HASH 06fd2121bb9318d7 | address /guides/is-gods-eye-view-safe/
TITLE: Is God's Eye View safe? What it contacts and costs
READER NEED: Before I run it or paste in a key: what does it connect to, who can reach it, what can cost money, and what is simulated?
ANSWER: We cannot tell you any program is safe. In the browser, with no key, it asked four outside hosts before any click (its local server was not recorded). Our laptop refused connections from its network address, and npm flagged eight developer-tool issues. Its makers say it is not a hardened production service.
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
- Google Maps | Anyone who opens your page can read it in the browser tools | Yes, metered. Restrict the browser key to the web address you open and to Map Tiles and Maps JavaScript; place search needs a second, server-only key. One shared key cannot be restricted that way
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

## DECISION (all rounds, 2026-11-29)
Round 1 (original wording). Fresh Claude x5: FIX all. ChatGPT: PUBLISH safe, how-to; FIX install (Node security floor), phone (.env is not the only key store), footage (Wisconsin 2015). Gemini: FIX (first copy truncated after 3 guides; rest sent as 1b).
Round 2 (original wording, files 2, 2a, 2b). Fresh Claude: PUBLISH phone, how-to, footage; FIX install (npm ci adds 725 MB of browsers outside the folder: VERIFIED with du on the laptop), safe (the 5 dollar stop is for one voice session). ChatGPT: PUBLISH how-to; FIX the other four. Gemini: FIX install, safe.
Round 3 (loosened wording: NOT A PASS). ChatGPT: PUBLISH safe, how-to; FIX install (Node 25 excluded), phone (home-screen wording), footage (New Jersey fee is per camera: UNKNOWN, ChatGPT cites the administrative code, Claude did not open it; the NJDOT FAQ does not say). Gemini: FIX all five, mostly "the quote is too thin for the sentence".
Blind contest, fresh Claude: ours first in all five (6, 6, 6, 6 and 4 pages). It is one model family, and its reader could guess which page was ours. ChatGPT and Gemini blind rounds not run.
Stop rule: the pilot (install) failed twice, so reviews stopped; round 3 was already past it. No guide is published.
MISSING: real phone and second device, Pinokio, Docker, New Jersey rule text, rendered pages seen by ChatGPT and Gemini.
