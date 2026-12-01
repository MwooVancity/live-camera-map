#!/bin/sh
# Builds the map with GEV's code inside a container: GEV's code can read the repo, write only gev/ and the output folder, and never sees
# the deploy token or the runner. Usage: build-map-sandboxed.sh <folder that will hold map-dist>
set -eu
OUT=$1; mkdir -p "$OUT"
run() { docker run --rm --user "$(id -u):$(id -g)" -e HOME=/tmp -e npm_config_cache=/tmp/npm -e GEV_DIR=/w/gev "$@"; }
MOUNTS="-v $PWD:/w:ro -v $PWD/gev:/w/gev -v $OUT:/out"
# install and engine build: only Mapillary's public client token (it ends up in the browser anyway)
run $MOUNTS -w /w/gev -e MAPILLARY_CLIENT_TOKEN node:24-bookworm sh -c 'npm ci --ignore-scripts --no-audit --no-fund && npx vite build --configLoader native --config /w/ops/deploy/gev-static.vite.config.mjs'
# static folder and saved data: only the two map keys
run $MOUNTS -w /out -e LAUNCH -e MAPILLARY_CLIENT_TOKEN -e FIRMS_MAP_KEY node:24-bookworm node /w/ops/deploy/build-static-map.mjs /w/gev /out/map-dist
