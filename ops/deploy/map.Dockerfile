# syntax=docker/dockerfile:1
# The live map image: the pinned engine image (gev-pinned, built from ./gev unchanged) plus our finished build.
# Built BEFORE anything is replaced (server-setup.sh, gev-update.yml): if the build or the restricted-data check fails,
# no container is recreated and the running map keeps serving (12-17, Google-style: never swap in a bad build).
# Context = this repo; map.Dockerfile.dockerignore keeps it to ops/deploy and our logo.
ARG BASE=gev-pinned:current
FROM ${BASE}
# Settings the engine writes into the page at BUILD time (gev/build/vite.js:269-280, embed-framing.js:39; verifier c36b50d):
# without them the built map has no Mapillary layer and no framing rule. All public by design (gev/SECURITY.md); no secrets here.
ARG MAPILLARY_CLIENT_TOKEN=
ARG GEV_EMBED_FRAME_ANCESTORS=
# Mount points of the named volumes (docker-compose.yml): a new volume copies their owner, so node can write.
RUN mkdir -p /app/.gev-cache /app/.gev-logs
COPY --chown=node:node ops/deploy /ga/ops/deploy
COPY --chown=node:node site/public/logo.svg /ga/site/public/logo.svg
# rebrand-dist renames to God's Atlas, removes
# restricted files and exits 1 if restricted data is still in the output, which fails this image build.
RUN MAPILLARY_CLIENT_TOKEN="$MAPILLARY_CLIENT_TOKEN" GEV_EMBED_FRAME_ANCESTORS="$GEV_EMBED_FRAME_ANCESTORS" GEV_DIR=/app NODE_OPTIONS=--max-old-space-size=1536 ./node_modules/.bin/vite build --configLoader native --config /ga/ops/deploy/gev-static.vite.config.mjs \
 && node /ga/ops/deploy/rebrand-dist.mjs /app/dist \
 && node /ga/ops/deploy/packed-files.mjs /app/dist
# Camera ground heights, made from Google's 3D map, are switched off (data/exclusion-map.json, bundled-unknown). Left out of the page above, but the engine's server read this copy and sent them
# with the camera list until 01-01. After the page, whose check compares with this file; no -f: should the engine move it, the build stops.
RUN rm /app/src/data/local_data/cctv_ground_heights/cctv_ground_heights.json
# each visitor gets an allowance of their own (the engine counted them all as our nginx)
RUN node /ga/ops/deploy/visitor-limit.mjs /app
# GA_BUILD changes with every commit, so the city camera list is read again instead of coming from a cached (or failed) layer.
ARG GA_BUILD=unknown
RUN node /ga/ops/deploy/austin-cameras.mjs /app
