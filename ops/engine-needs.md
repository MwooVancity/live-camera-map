# Engine changes waiting on us (auto, ops/deploy/gev-needs.mjs)
From 0c50de84d to c2f42cc0b. Rewritten by gev-update on every pin move; open items carry over until our files show them done; plan.md links here.

## Owner (0)
- nothing

## Claude (2)
- Claude: new engine source Amateur Optical Tracking (SeeSat-L) (`www.mmccants.org/tles/classfd.zip`, `www.mmccants.org/tles/inttles.zip`): licence row in data/source-permissions.json, then show it
- Claude: new engine source BA Ecobici (`buenosaires.publicbikesystem.net`, Buenos Aires): licence row in data/source-permissions.json, then show it

## Engine change notes (7)
- 2316-render-failed-worker-build: A failed Cesium geometry build no longer stops the globe. The failed shape
- 2496-counted-messages-plurals: Counted messages now take the plural of their count in all twelve languages:
- 2500-detection-place-record: Place a detection row's record number by number rather than through a typed
- 2502-area-layer-detail: An area's What's inside now counts News (each report once, even when it is
- 2508-area-field-start: An application's split of an area's opened layer row can name the field the
- 2514-ci-split-node-24: Support Node 24 only: `engines` is `>=24.14.0 <25`, and the setup doctor
- 2524-display-rate-scene: The map draws at the Display panel's Frame rate whenever it draws
