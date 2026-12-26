# Engine changes waiting on us (auto, ops/deploy/gev-needs.mjs)
From 5ee1ea5ac to 70f06a255. Rewritten by gev-update on every pin move; open items carry over until our files show them done; plan.md links here.

## Owner (0)
- nothing

## Claude (1)
- Claude: new engine source Natural Earth place names (country and sea names in each UI language, from `NAME_<LANG>`; [details](src/data/local_data/natural_earth/README.md#place-names-nameslocalejson)): licence row in data/source-permissions.json, then show it

## Engine change notes (13)
- 2535-cockpit-receiver-status: With Contacts already on, entering an aircraft Cockpit makes the ridden
- 2540-vessels-cap-hint: When a vessel feed reaches its row limit and reports its total, Data Layers shows how many of those ships are loaded and shown after filters, and keeps that cou
- 2598-chat-turn-ends: Typed chat answers from what it already did when a turn reaches its call or
- 2602-aircraft-in-area-counted-over: `aircraft_in_area` says what area its count covers: a place name is counted
- 2603-cleared-start-layers-stay-off: With Smart Layers switched off, start layers you clear stay off the next time
- 2611-voice-live-feed-box-wording: Voice's live feed count for a named area says it covers "a box around
- 2612-chat-list-rows-fit: A list over typed chat's 12,000-byte result limit reaches the model with the
- 2619-installation-name-after-select: A military site selected before the bundled names have loaded takes its name,
- 2628-phone-tap-sheet-weather: On a phone, a sheet opened by a tap on the map stays open, and a place's
- 2629-phone-touch-layout: On a phone, open Tools no longer runs under Authoring in the Layers sheet, the
- 2630-card-head-identity: Name what an aircraft or a vessel is at the top of its card. An aircraft
- 2632-follow-above-sheet: On a phone, what Follow tracks stays in the middle of the map above the open
- 2639-context-card-head-section: An application can place its own section of an item's Context card under the
