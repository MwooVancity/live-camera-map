You are reviewing a test method. Be blunt.

OWNER'S WORDS: "screenshot as much as possible. I want you to thoroughly use it end to end of every layer. Nothing missed." and "If it isn't literally pretty much the same, then... you fucked it all up again. Test it, screenshot it, debate it with ChatGPT."

GOAL: our website hosts an open-source 3D globe (the "engine", about 39 data layers) unchanged except for licence, safety, brand and missing keys. Prove the hosted copy matches the same code run locally.

WHAT WE DID
1. For every layer in the engine's own layer list: screenshot hosted and local engine, desktop 1280x800 and phone 390x844, after 18 seconds, in CI with software WebGL. 78 pairs, no failed pages.
2. A fresh reviewer (an AI given no conclusions) opened all 78. Desktop: 22 match, 5 differ, 12 unclear. Phone: 26 match, 3 differ, 10 unclear.
3. Differences: air quality (ours 64 stations, local 4); ships (ours shows ships, local says unavailable); CCTV in Hong Kong (ours 1,012 in view, local 411, but our world total is lower, 6,284 vs 7,350 because licensed feeds are blocked); news (local globe plain white); rocket launches desktop (local has thick orbit rings, ours faint dashes).
4. Unclear: layer still loading, nothing drawn at the default view, layer needs zoom or a route, or an upstream HTTP 502.
5. A second script, unfinished: same clicks on both sides (layer on, every control, first list item, go to a city, layer off). First run on flights: clicks time out on BOTH sides and it flags 403/429 answers, so we treat the script as not yet trustworthy.
6. After each daily engine update: new layers get the full click-through; changed or differing layers get pictures read; unchanged ones get a machine check (on, has data, no error).

QUESTION: What did we miss, and what is the cheapest fix for the 12 unclear layers and for the click script? Our plan: (a) per-layer camera position where data exists, wait for the engine's loading screen to go and for a non-zero count before the screenshot; (b) click script opens panels the way a visitor does; (c) retake only unclear layers. Say what to drop.

ANSWER FORMAT: ranked list, max 10 items, each with how to check it.

GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.
