# Beautiful design, SEO and helpfulness: buildable spec (2026-11-28)

Owner: "I want beautiful web design debated with Gemini and chatgpt for seo optimization and helpfulness". Name stays God's Eye View (owner decision).
Packet (with round 2): docs/chatgpt-prompts/2026-11-28-beautiful-design-seo-helpfulness.md. No site code changed.

## How the debate ran (limits stated)
- ChatGPT: temporary chat 6b0b8507 rounds 1-2, both read to the last line. Round 3 in a new temporary chat 6b0b8611: I had overwritten the first chat's page to read it, which broke it. Round 3 got a typed summary, not the packet; reply "nothing new".
- Gemini: temporary chat, 3 rounds read whole; round 3 "nothing new". "Deeper analysis" showed a lock, so Auto mode.
- Both browsers were already signed in to the owner's accounts (not guest). Temporary chats, no login done. ChatGPT says temporary chats can use account memory, so it was told to ignore it: not a fully independent reviewer.
- Both got 4 real screenshots (home, Seattle rows, I-5 list, three 390 px frames) and both said they could see them. Map, guides and top-of-page Seattle/I-5 desktop shots were NOT attached: judged from words.
- My round 3 text to ChatGPT said "agreed by two reviewers" for the whole list. Too strong: Open Graph tags and the folded dot map were my additions, and WebSite was raised by ChatGPT only.
- Screenshots: godseyeview.ca, deploy run 46210592211 (commit fa692c3; run succeeded but logged taiwanwra and tfl import failures). Desktop 1536x695.
- Phone: 390 px same-origin iframe in desktop Chrome, 375 px content. NOT a real phone.

## Build order
Every item: `npm test` in site/ and `node ops/harness/page-gate.mjs` pass; screenshots at desktop and 390 px looked at.

### 1. Field borders and tokens (site/src/layouts/Base.astro)
- Add `--field:#66788a; --warn:#f5b942; --bad:#ff7777; --shell:64rem; --read:44rem`.
- `.search input`, `button`, `select`, `.filters input`: `border:1px solid var(--field)`. `--line` stays for panels and dividers. `::placeholder{color:var(--mut);opacity:1}`.
- `header,main,footer{max-width:var(--shell)}`; `main p{max-width:var(--read)}`; padding 16px, 24px from 700px.
- Type: 14/16/18/22/28/40; h1 `clamp(1.75rem,5vw,2.5rem)/1.15 600`; h2 `1.375rem/1.3 600`, margin-top 32px; h3 `1.125rem`; meta 14px/1.45. Spacing 4/8/12/16/24/32/48. Radius 8 panel, 6 control.
- Links: underlined in running text and camera rows; no underline in header nav, chips, buttons. Underline on hover and focus. Visited: no change (cyan token is test-locked).
- `.cta`: drop the glow. Focus outline stays 2px cyan, offset 2px. Error text `--bad` with words.
- Check: design.test.mjs gains border >= 3:1 against bg and panel. Must fail with #1f2a33 (1.35 and 1.26).
- Beats Argos by: fields everyone can see.

### 2. Header and one search on home (Base.astro, pages/index.astro)
- 390 px: brand plus 3 links on one or two rows, search last; nav letter-spacing .04em, gap 12px. Header <= 112 px (now 157). Gemini's 88 px is not possible with 44 px links plus a 44 px search on two rows and 8 px gap and padding.
- Home only: no header search. Pass a `noSearch` prop. `aria-current="page"` on the active link.
- Check: header height <= 112 at 390 px; exactly one visible search on home; no sideways scroll at 320 px.
- Beats Argos by: search is the first thing, no sign-in.

### 3. Camera row (pages/cameras/[country]/[region]/[city].astro, pages/roads/[road].astro, components/CameraListTools.astro)
- Keep the markup and words the tests read (`data-status`, "Status: reachable.", `data-camera`). Restyle only: `li{display:grid;grid-template-columns:1fr auto;gap:2px 12px;padding:10px 0;border-bottom:1px solid var(--line);list-style:none}`; name 16px/600 on line 1; meta 14px, road and direction in mono, on line 2; Save at right, 44 px. Numbers stay on the road `ol` (order is meaningful).
- Not reachable: `[data-status]:not([data-status=reachable])` gets `--warn` or `--bad` plus the word. Never colour or shape alone.
- If every row shares one check time, print it once in the list header and omit it per row (Seattle: 258 the same). Otherwise keep it per row (I-5: 459 / 207 / 136).
- Check: one time line on Seattle, 802 on I-5; test with mixed times fails if collapsed.
- Beats Argos by: each camera's link state in words.

### 4. City order
- H1, one sentence with count, driving notice, conditions, road chips, filter, list, then Greater area, health, coverage. Definition: one visible line "Reachable means the official link answered with a picture; it does not say the picture is recent", full text in `<details>` before the first row (health.test.mjs needs "Reachable means" before the first marker).
- Chips: road plus count, 44 px. Link to the road page where one exists (7 of Seattle's 12), else `?road=` filter link, which works with the existing form.
- DELETE above the list: the "(no direction recorded)" list.
- Check: first row <= 1,500 px down at 390 px when no conditions are active (now 4,486); every chip href resolves.
- Beats Argos by: road to camera in one tap.

### 5. Road order and filter
- Reuse CameraListTools. Its script reads one `[data-camera-list] > li` and takes the road from `.meta`; extend it to several lists and to direction, do not write a second one. Add a Reset button and an empty state: "No camera matches these filters" is different from "Link unavailable".
- Closures, chain controls, alerts, fires stay open. Weather stations go into `<details>` with count, latest read time and the "*" note. All stay ABOVE the list (page-gate.mjs:154).
- The two definition paragraphs go into `<details>`; one visible line remains.
- Check: list heading <= 1,800 px at 390 px with the same conditions (now 4,188); all 802 rows in HTML with JS off; counts 147/116/534/5.
- Beats Argos by: direction filter on a driving-order list.

### 6. Speed of long lists
- `[data-camera-list]` groups: `content-visibility:auto; contain-intrinsic-size:auto calc(var(--n)*64px)`, `--n` from row count.
- Check: jump links land on the right group, find-in-page and filters work; if any fails, remove it.

### 7. Guides and structured data
- pages/guides/index.astro: groups by task, one-line description each. [slug].astro: crumb Home / Guides / title.
- Base.astro: BreadcrumbList stays. index.astro: WebSite (`name`, `url`). pages/data/index.astro: Dataset with DataDownload CSV; leave `license` out unless one licence covers the whole file. Check: Rich Results Test at go-live (the site is noindex now).
- Titles: home "Free Official Traffic Camera Directory | God's Eye View"; city unchanged; road "I-5 Traffic Cameras in Driving Order: California, Oregon, Washington | God's Eye View". "Live" is dropped on home because most links are still pictures. Open Graph title/description/url, no image.
- Beats Argos by: files anyone can download, described honestly.

### 8. City dot map, then /map/ full height
- Dot map: build-time inline SVG from registry lat/lon, no tiles, `role="img"` with a text label, in `<details>` on phones. Prototype on Seattle; ship only if it helps tell areas apart in a screenshot.
- /map/: `height:calc(100dvh - header)`, link lists moved to /cameras/ only if the silo gate still passes. First find where the open Georgia popup comes from. Our share hash selects no camera, and gev/ cannot be edited.

## Per page: what the visitor decides
Home: where to look. City: which road, then which camera. Road: is there a hazard, then which camera. Map: where is coverage. Guides hub: which question. Guide: what a status or code means.

## Do NOT build
Light theme, illustrations, HUD skin, glow, camera pictures, "best camera" list, shape-only status, conditions hidden when active, ItemList/FAQ/HowTo/LocalBusiness/Product markup, pagination that hides rows, new mass pages, edits in gev/.

## Disagreements
- Home search: Gemini deleted the hero box; after cross-feed it agreed to hide the header one.
- Width: ChatGPT 72rem for lists, Gemini one 60 or 64rem. Settled 64rem, both agreed.
- Definitions: Gemini at the bottom, ChatGPT a short line above. ChatGPT wins (a test requires it). Gemini's "details would fail the test" is wrong: the test reads source order (health.test.mjs:70).
- Counts in titles: ChatGPT against, Gemini for on cities. Kept on cities only; ChatGPT's condition is that they are reliably rebuilt.
- Glow: Gemini keep, ChatGPT reduce. Claude: remove (taste, no evidence).
- Conditions: both reversed my closed-by-default proposal. They were right for hazards.

## Claims checked
- Input border 3:1 (WCAG 1.4.11 AA): VERIFIED(w3.org). Our 1.35:1: VERIFIED(computed). Neither reviewer saw it; ChatGPT's own #26313b is 1.49:1.
- Links by colour alone need 3:1 against text (G183); ours 1.47:1: VERIFIED(w3.org, computed).
- Target size 24 px AA: VERIFIED(w3.org). 44 px is our own rule.
- Lighthouse 800 warn / 1,400 fail nodes, content-visibility: VERIFIED(web.dev). It is guidance, not a ranking rule.
- Dataset in Google's gallery; carousel only with recipe, course, restaurant, movie; HowTo and FAQ not listed: VERIFIED(Search Central via a fetch summary).
- WebSite is the strongest site-name signal: VERIFIED(Search Central). Title advice (concise, not boilerplate): VERIFIED. "Changing counts hurt titles": UNKNOWN (no source).
- Core Web Vitals thresholds: VERIFIED earlier. "Reflow at 320 px": UNKNOWN (not opened).
- ChatGPT wrong: claimed a map screenshot showed the popup (none attached; it conceded); "all 12 Seattle roads link" (only 7 have pages).
- Design makes rankings better: UNKNOWN. Both reviewers say it is the weakest assumption; no search data exists.
- My own errors, corrected: ChatGPT chats were called guest (signed in); attachments were called disabled (they work); starred weather values were called a bug (deliberate); font licence UNVERIFIED (Base.astro comments say OFL; no licence file found in site/public, the text itself not opened).

## Still unverified
Real phone; mobile LCP/INP/CLS; keyboard and screen reader; dot-map value; popup origin; search demand.
