# Engine changes waiting on us (auto, ops/deploy/gev-needs.mjs)
From 8d0bf97de to a2f92f5cd. Rewritten by gev-update on every pin move; open items carry over until our files show them done; plan.md links here.

## Owner (0)
- nothing

## Claude (1)
- Claude: new engine source Natural Earth place names (country and sea names in each UI language, from `NAME_<LANG>`; [details](src/data/local_data/natural_earth/README.md#place-names-nameslocalejson)): licence row in data/source-permissions.json, then show it

## Engine change notes (11)
- 2647-tools-sections: Group TOOLS by what a tool looks at: Map tools, Satellites & imagery, Ships &
- 2667-highlight-green: Draw what voice and chat point at in the same green as a Spotlight match,
- 2669-answer-bubble: The one thing a voice or chat answer points at speaks in a bubble with its
- 2671-workflow-shape-cameras: Live cameras on a drawn shape lists the cameras inside it, not those in the
- 2672-pass-stretch: A satellite pass's track has a point at its exact rise and set, so its stretch
- 2673-directions-follow-ups: Directions switched on with no route to hold it goes off again, and voice
- 2674-imagery-followups: Recent imagery stays off when it is removed while still coming on, and asks
- 2676-line-runs-one-copy: A solid line in runs drawn over the surface (`clampTo: 'overlay'` with
- 2679-find-imagery-kind-show: Voice and typed chat can switch Recent Imagery to another registered kind or
- 2680-workflow-own-places: A host's analysis workflow can read a `run_workflow` request itself
- 2681-flight-time-area: Ask for "within a 1 hour flight of" a place, "2 hours by helicopter from" it,
