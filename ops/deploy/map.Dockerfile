# syntax=docker/dockerfile:1
# The live map image: the pinned engine image (gev-pinned, built from ./gev unchanged) plus our finished build.
# Built BEFORE anything is replaced (server-setup.sh, gev-update.yml): if the build or the restricted-data check fails,
# no container is recreated and the running map keeps serving (12-17, Google-style: never swap in a bad build).
# Context = this repo; map.Dockerfile.dockerignore keeps it to ops/deploy and our logo.
ARG BASE=gev-pinned:current
FROM ${BASE}
COPY --chown=node:node ops/deploy /ga/ops/deploy
COPY --chown=node:node site/public/logo.svg /ga/site/public/logo.svg
# Our vite config adds our Data Library layers and stubs restricted data; rebrand-dist renames to God's Atlas, removes
# restricted files and exits 1 if restricted data is still in the output, which fails this image build.
RUN GEV_DIR=/app NODE_OPTIONS=--max-old-space-size=1536 ./node_modules/.bin/vite build --configLoader native --config /ga/ops/deploy/gev-static.vite.config.mjs \
 && node /ga/ops/deploy/rebrand-dist.mjs /app/dist
