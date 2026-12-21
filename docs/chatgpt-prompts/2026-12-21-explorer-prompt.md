# Packet: master prompt for a fresh explorer (12-21). Owner asked for minimal information.

## The owner's words
"I just want to make sure that the fresh spawn literally uses as much of our functions and features on every layer like a real user. We're not checking to see if it works. We're checking like how a real desperate user or an interested user wants to use it for everything that we offer."

## Ask (sent to ChatGPT)
I own a website that hosts an open-source live world map with 26 data layers (live flights, ships, trains, earthquakes, fires, weather, webcams, satellites and more) plus one short page per layer. I will give a fresh AI browser agent a master prompt and run it once per layer. Write that master prompt. The agent should behave like a real, interested or desperate visitor who wants to get everything out of each layer: try every control, filter, search, card, detail, share and view option a visitor could find, in the order a curious person would, and report what it was able to do and what it could not find or understand. It is not checking whether things work. Keep the prompt under 350 words and make it reusable for any layer.

## Answer format
The master prompt only, then one line on what you would change if the agent kept stopping early.

GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

# ANSWER (ChatGPT temporary chat, read to the last line 12-21)
It wrote a reusable master prompt: a genuinely interested visitor who explores one layer in a natural order (layer page, then the map; buttons, icons, menus, panels, legends, filters, search, view controls; select objects and open cards; filters and regions; sharing, fullscreen, layer switching; hidden controls), never a tester, no developer tools, no invented features, no retrying the unavailable, no passwords or payments, and a first-person report that separates what was used, what was noticed but not understood, and what was not found. If the agent stops early: "Do not conclude until you have exhausted every discoverable visitor-facing interaction." Our workflow script used it with a first-timer part A, the job as part B, exploration as part C, every control as part D.
GAP CHECK (its list, ranked): 1 layer page versus map relationship; 2 browser-agent abilities (WebGL, dropdowns, share dialogs); 3 exact layer inventory; 4 session limits; 5 device coverage (mobile emulation and touch); 6 session length. Most doubtful assumption it named: that a curious visitor discovers everything worth discovering.

## Labels (Claude, 12-21)
- 1 VERIFIED: the layer page embeds the engine (iframe embed=1); the page's globe button opens the full map.
- 2 VERIFIED by the run: the agents used WebGL, dropdowns, sliders, docking and Fly To in real Chrome.
- 3 VERIFIED: 26 slugs from site/src/lib/layers.mjs, all covered.
- 5 NOT POSSIBLE here: real Chrome cannot be resized below 1552 px and cannot do touch; stays the real-phone test (plan items 8 and 22).
- Result: seven reports in docs/archive/explorer-reports-2026-12-21.md.
