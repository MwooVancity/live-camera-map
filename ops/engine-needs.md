# Engine changes waiting on us (auto, ops/deploy/gev-needs.mjs)
From 70f06a255 to 8d0bf97de. Rewritten by gev-update on every pin move; open items carry over until our files show them done; plan.md links here.

## Owner (0)
- nothing

## Claude (1)
- Claude: new engine source Natural Earth place names (country and sea names in each UI language, from `NAME_<LANG>`; [details](src/data/local_data/natural_earth/README.md#place-names-nameslocalejson)): licence row in data/source-permissions.json, then show it

## Engine change notes (17)
- 2534-visual-reset: Reset to default** restores the default Visual settings, including the
- 2536-layout-touch-accessibility: Give listed compact tablet controls 24px touch targets, keep text fields at
- 2537-context-replay-time: During Timeline replay with nothing selected, Context's clock and Daylight
- 2538-hide-empty-context-weather: Context hides the point Weather tile and reading card when a local reading
- 2539-satellite-context-count: Keep the full loaded Satellites count (including Starlink) in Context when
- 2641-aircraft-in-area-outline: `aircraft_in_area` counts a country, a state or province, or a named sea or
- 2642-flights-region-count-loaded-subset: While the flights layer is on its regional fallback feed, a flights count in a
- 2646-workflow-reasons: Workflows say why they cannot run. Setup opens on a place the workflow can
- 2648-radius-regional-feed-count: Asking how many aircraft are within a radius while the flights layer is still
- 2649-import-pictures: Applications can take pictures without a place through Import: the new
- 2660-chat-question-reference: Let a host ask typed chat a question together with the data it is about. The
- 2661-run-workflow-params: Stop `run_workflow` saying a live run found nothing. A live run (Recent
- 2662-vessels-in-area-box-wording: `vessels_in_area` says what area its count covers, as `aircraft_in_area`
- 2663-mcp-summary-in-structured-content: MCP: a tool's one-sentence summary now also comes in `structuredContent`, so
- 2664-osm-query-conditions: Let voice and typed chat ask for mapped places by more than their kind.
- 2665-mark-listed-place: Number the places a voice or chat search lists on the map, and let "which one
- 2666-mcp-keyless-english-names: Without a Google key, the local MCP server finds English place names where they
