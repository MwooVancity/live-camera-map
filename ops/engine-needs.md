# Engine changes waiting on us (auto, ops/deploy/gev-needs.mjs)
From a2f92f5cd to efff97853. Rewritten by gev-update on every pin move; open items carry over until our files show them done; plan.md links here.

## Owner (0)
- nothing

## Claude (2)
- Claude: new engine source Natural Earth place names (country and sea names in each UI language, from `NAME_<LANG>`; [details](src/data/local_data/natural_earth/README.md#place-names-nameslocalejson)): licence row in data/source-permissions.json, then show it
- Claude: new engine source FAA Temporary Flight Restrictions (`tfr.faa.gov`: `tfrapi/exportTfrList`, GeoServer WFS layer `TFR:V_TFR_LOC`, `download/detail_<notice>.xml`): licence row in data/source-permissions.json, then show it

## Engine change notes (10)
- 2683-orbit-list-errors: Satellite passes, the next pass and Satellites overhead say the satellite list
- 2684-layers-many-at-once: Ask voice or typed chat to "turn everything off" and it happens in one step:
- 2685-chat-short-screens: Keep the chat's text box and Send in view on a phone held sideways or with
- 2686-keep-flight-time-switch: Keep a renamed flight-time area's new aircraft over a reload (Denis Groshev,
- 2687-phone-notices: On a phone, a chat error no longer covers the chat's text box, and a notice
- 2688-workflow-needs: A workflow definition can say what kind of place it needs (`needs`), shown in
- 2689-rail-name-card-alignment: With no panel open, the side rails' name cards line up with their icons at
- 2690-offline-edge-cases: Place searches count every place inside an area whatever the list limit, buffers on very detailed outlines finish or say why not, areas of over 100,000 points r
- 2691-named-places-right: Named places resolve to the place asked for: straits that were only a sliver on the map (Gibraltar, Bab el Mandeb and others) use an approximate area, "Soho Lon
- 2692-us-tfr-layer: Add a Temporary Flight Restrictions (US) layer, off by default, from the FAA's
