# Engine changes waiting on us (auto, ops/deploy/gev-needs.mjs)
From d5230ff2f to 5cd23fccb. Rewritten by gev-update on every pin move; open items carry over until our files show them done; plan.md links here.

## Owner (0)
- nothing

## Claude (1)
- Claude: new engine source Natural Earth place names (country and sea names in each UI language, from `NAME_<LANG>`; [details](src/data/local_data/natural_earth/README.md#place-names-nameslocalejson)): licence row in data/source-permissions.json, then show it

## Engine change notes (6)
- 2435-chat-card-place-names: Chat and voice result cards name countries and seas in the UI language
- 2566-fires-ingested-snapshot: Active Fires tells a host the snapshot it ingested
- 2570-news-floor-analyst-caveats: A News marker, an OSM Places point or a cyclone point no longer goes missing,
- 2593-drawn-area: A workflow typed or asked for "from the drawn area", "on the selected area",
- 2594-voice-in-view-live-feed: Voice counts "in view" ask the live feed for the camera's view box when the
- 2595-pass-names: "Next pass of a satellite" is now "Satellite overhead pass", and Imaging
