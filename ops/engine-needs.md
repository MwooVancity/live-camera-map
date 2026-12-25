# Engine changes waiting on us (auto, ops/deploy/gev-needs.mjs)
From 5cd23fccb to 5ee1ea5ac. Rewritten by gev-update on every pin move; open items carry over until our files show them done; plan.md links here.

## Owner (0)
- nothing

## Claude (1)
- Claude: new engine source Natural Earth place names (country and sea names in each UI language, from `NAME_<LANG>`; [details](src/data/local_data/natural_earth/README.md#place-names-nameslocalejson)): licence row in data/source-permissions.json, then show it

## Engine change notes (10)
- 2189-shapefile-import: Import ESRI Shapefiles. UTILITIES ▸ Import now reads a zipped Shapefile, a
- 2491-named-straits: Named straits resolve to an area for counts and `resolve_area`. Strait
- 2596-voice-tool-answers: Voice answers say "still loading" instead of a count of 0 for a layer that
- 2600-answer-hooks: An application can give Ask GEV answers its own result cards, card bodies
- 2601-card-3d-route-no-ghost: Switching a context card's preview to 3D or Route no longer shows the
- 2610-run-workflow-satellite: Ask for a pass by satellite: run_workflow takes an optional `satellite`, so
- 2613-imagery-view-area-day: The view and link that come with a recent satellite image in a conversation
- 2614-count-selected-shape: Counts and other questions about "the drawn area", "my area" or "the
- 2616-recent-imagery-colour-key: Recent Imagery: a display preset an app registers can carry a short colour
- 2617-chat-attach-hook: An application can put its own button at the head of the items an opened
