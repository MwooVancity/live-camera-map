# Engine changes waiting on us (auto, ops/deploy/gev-needs.mjs)
From adced13be to 3e632c19a. Rewritten by gev-update on every pin move; open items carry over until our files show them done; plan.md links here.

## Owner (0)
- nothing

## Claude (8)
- Claude: new engine setting GEV_RATELIMIT_ADSBDB_PER_MIN: decide value in ops/deploy/docker-compose.yml
- Claude: new engine source Wikimedia Commons, found through Wikidata (`www.wikidata.org/w/api.php`, `commons.wikimedia.org/w/api.php`): licence row in data/source-permissions.json, then show it
- Claude: new engine source Amateur Optical Tracking (SeeSat-L) (`www.mmccants.org/tles/classfd.zip`, `www.mmccants.org/tles/inttles.zip`): licence row in data/source-permissions.json, then show it
- Claude: new engine source Open-Meteo Air Quality API, CAMS global model (`air-quality-api.open-meteo.com/v1/air-quality?domains=cams_global` via `/api/air-quality/model`): licence row in data/source-permissions.json, then show it
- Claude: new engine source Element 84 Earth Search (STAC API `earth-search.aws.element84.com/v1`, collection `sentinel-2-l2a`) and the Sentinel-2 L2A COGs (`sentinel-cogs` bucket, AWS Open Data): licence row in data/source-permissions.json, then show it
- Claude: new engine source SEPTA trolleys and Norristown line (www3.septa.org): licence row in data/source-permissions.json, then show it
- Claude: new engine source Cincinnati Connector (tmgtfsprd.sorttrpcloud.com): licence row in data/source-permissions.json, then show it
- Claude: new engine source LYNX Blue Line and Gold Line (gtfsrealtime.ridetransit.org): licence row in data/source-permissions.json, then show it

## Engine change notes (0)

