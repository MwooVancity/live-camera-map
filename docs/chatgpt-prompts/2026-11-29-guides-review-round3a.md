# Review packet, round 3a: full text of 2 guides. Hostile review before publishing.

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

## 7. QUESTION
For EACH guide: try to make me not publish it. Could any sentence harm, mislead, cost money, leak a key, look official, or be false or stale? Where does the quote not carry the sentence? What would a better rival page have? My recommendation: publish all.
## 8. ANSWER FORMAT (one block per guide, nothing skipped)
REVIEWER: <chatgpt or gemini> | HASH: <the hash in the guide line> | VERDICT: PUBLISH or FIX or KILL
Objections, worst first, each with the exact sentence and the exact replacement. Give at least the single worst objection even when the verdict is PUBLISH. Earlier rounds are fixed or answered in the text. Use FIX only if a named sentence would harm a reader or is untrue as written; a limit the page itself states openly (not tested, 2015 manual, newest version) is not a reason for FIX. List everything else as "optional". Keep it under 250 words per guide.
## 9. GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer, ranked. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.


## NOT A PASS
The question in this round was loosened by Claude (limits stated on the page did not count as FIX). Its verdicts are not used for the gate; only its objections are.
