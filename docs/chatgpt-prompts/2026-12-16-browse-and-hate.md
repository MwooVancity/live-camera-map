Owner (12-16): "you didn't catch that, and ChatGPT wouldn't have caught it unless you told it, because ChatGPT can't look through our shit. Let it look through our shit. Tell it to use our website and really hate on it brutally on everything possible."

PROMPT SENT:
You are a brutal hater reviewing a website you must USE yourself, not hear about. Browse it now: https://godsatlas.com (home), https://godsatlas.com/map/ (3D globe; time how long until you can use it), https://godsatlas.com/layers/ , a few layer pages, camera pages (e.g. https://godsatlas.com/cameras/ and drill into a country, region, city, road), /sources/, /privacy/, /status/ if present. Also read the public code: https://github.com/MwooVancity/live-camera-map (plan.md, SPEC.md, DESIGN.md, EDGE-CASES.md, site/src/pages). Context: free site, not launched (noindex), solo non-coder owner, Claude builds everything; the globe is an open-source engine we host at live.godsatlas.com and cannot edit. Already known (do not repeat unless worse than stated): home is ~13 phone screens with empty grey boxes; a new 5-block home is designed but not built; globe had no loading screen; ship coverage limited. Hate on EVERYTHING you find: first impression, speed, loading/blank states, broken links/404s, errors, empty or fake-looking data, confusing wording, mobile layout, search, trust/licence text, SEO readiness for launch, what a visitor would never come back for, what the code/plan shows we are doing wrong or wasting time on. For each finding: what you saw, exact URL or file, why a visitor or Google punishes it, the fix. Worst first, max 30. Say plainly which URLs you could NOT open. Then: the single biggest reason this site would fail. GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

ANSWER: (appended below when read)

## Answer (read 12-16, 25 findings) with Claude checks
- 1 camera count mismatch (29,301 vs 23,367): WRONG, stale cache. Live 12-16 curl: home 30,485; /cameras/ 29,301 traffic + 1,184 river = 30,485.
- 2 status "90% of checked links work" while only 15,097 of 30,485 checked: NOT MATERIAL to verify by curl; presentation fix stands (show share of whole catalogue).
- 3 "95 map layers" (home) vs "78 live layers" (/layers/): VERIFIED home text 95 (curl). Needs one definition shown everywhere.
- 4/5 ships say three different things across /layers/ships/, /map/, /globe/: UNKNOWN (not curled), plausible; one source of truth.
- 6 raw AIS destinations / 52 kn cargo ships: UNKNOWN, data-quality pass.
- 8 MLIT river cameras licence row mixes ODOT TripCheck text + Oregon attribution: VERIFIED data/source-permissions.json:7655-7667.
- 9 commercial-use gate before ads (OpenSky, Open-Meteo, Acartia, 54 unanswered emails): VERIFIED as plan policy gap.
- 10-11 globe: no real stage progress; 22-86 s on no-GPU runner: VERIFIED (plan + map/index.astro).
- 12 broken engine cards shown as working (LOAD FAILED, ghost cards): from EDGE-CASES; turn off or label.
- 14 two search systems on /map/: VERIFIED (same as attacker 14).
- 15 wildfire page: 10 fires all Wisconsin, no coverage explanation: UNKNOWN, check.
- 17-18 privacy reviewed 12-03, needs re-audit before ads.
- 19-20, 23 thin pages, no real phone, no visitor walkthroughs: already in plan.
- 22 too many layers for one owner: focus on quakes, fires, weather, flights, cameras.
- Good: Highway 1 corridor page, earthquake page, sources transparency.
- Biggest reason it fails (ChatGPT): "impressive inventory, not yet a consistently useful product"; 12 excellent layers beat 95 uneven ones. Assumption most likely wrong: a layer in the catalogue = a useful live layer.
- ChatGPT could NOT run the globe (no timing, no console, no touch) and missed the live "God's Eye View" text on /map/ that the fresh agent found. So browsing AIs need the live text checks too.
- Its order: P0 one truthful dataset (counts, freshness, coverage everywhere), P0 commercial licence gate, P0 usable globe (real stages + failure state); P1 home, best journeys, real Android, 10 walkthroughs; P2 SEO audit then noindex off.
