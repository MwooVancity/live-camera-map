# Engine changes waiting on us (auto, ops/deploy/gev-needs.mjs)
From 9b80995a5 to d5230ff2f. Rewritten by gev-update on every pin move; open items carry over until our files show them done; plan.md links here.

## Owner (0)
- nothing

## Claude (14)
- Claude: new engine setting CCTV_ILLINOIS_ENABLED: decide value in ops/deploy/docker-compose.yml
- Claude: new engine setting CCTV_ILLINOIS_MAX_SOURCES: decide value in ops/deploy/docker-compose.yml
- Claude: new engine setting CCTV_LUXEMBOURG_ENABLED: decide value in ops/deploy/docker-compose.yml
- Claude: new engine setting CCTV_LUXEMBOURG_MAX_SOURCES: decide value in ops/deploy/docker-compose.yml
- Claude: new engine setting CCTV_SINGAPORE_ENABLED: decide value in ops/deploy/docker-compose.yml
- Claude: new engine setting CCTV_SINGAPORE_MAX_SOURCES: decide value in ops/deploy/docker-compose.yml
- Claude: new engine setting CCTV_SPAIN_ENABLED: decide value in ops/deploy/docker-compose.yml
- Claude: new engine setting CCTV_SPAIN_MAX_SOURCES: decide value in ops/deploy/docker-compose.yml
- Claude: new engine setting CCTV_SPAIN_URL: decide value in ops/deploy/docker-compose.yml
- Claude: new engine setting CCTV_USGS_HIVIS_ENABLED: decide value in ops/deploy/docker-compose.yml
- Claude: new engine setting CCTV_USGS_HIVIS_MAX_SOURCES: decide value in ops/deploy/docker-compose.yml
- Claude: new engine source CITA, Administration des ponts et chaussées (Luxembourg): licence row in data/source-permissions.json, then show it
- Claude: new engine source Illinois DOT, Gateway Traveler Information System (Travel Midwest): licence row in data/source-permissions.json, then show it
- Claude: new engine source U.S. Geological Survey, HIVIS (catalog `api.waterdata.usgs.gov/nims/v0/cameras`, frames `usgs-nims-images.s3.amazonaws.com/720/`): licence row in data/source-permissions.json, then show it

## Engine change notes (4)
- 1316-usgs-water-library: Add four Data Library entries for live USGS water gauges: river and stream
- 2504-news-list-area: The News list can keep to an area: an application sets `filters.area`
- 2584-video-quad-uploads: A video quad, such as a CCTV projection plane, uploads its video to the GPU
- 2585-world-timeline-controls: A host that draws its own world-time controls over the world timeline's bar
