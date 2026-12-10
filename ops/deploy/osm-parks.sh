#!/bin/sh
# Named parks, national parks and power plants (outlines) from OpenStreetMap, on our own server, without storing the planet (owner 2026-12-10).
# Pass 1 streams the planet and keeps the park ways/relations (no node locations). Pass 2 streams it again and keeps
# only the nodes those parks use. Then osmium builds the outlines and we keep one centre point per park.
# Same guards as osm-monthly.sh: one copy (shared lock), 10 GB floor to start, 8 GB abort, lowest priority, memory cap.
# cron on the server: 0 3 3 * * /root/osm/osm-parks.sh (the day after osm-monthly.sh; they share one lock)
set -u
DIR=/root/osm; cd "$DIR" || exit 1
exec 9>"$DIR/.lock"; flock -n 9 || { echo "already running"; exit 0; }
free_gb() { df -BG --output=avail / | tail -1 | tr -dc 0-9; }
[ "$(free_gb)" -ge 10 ] || { echo "parks refused: under 10 GB free" > parks.status; exit 1; }
( while sleep 60; do [ "$(free_gb)" -ge 8 ] || { pkill -f "osmium (tags-filter|getid) -F pbf"; echo "parks aborted: disk under 8 GB" > parks.status; exit; }; done ) &
WATCH=$!
PLANET=https://planet.openstreetmap.org/pbf/planet-latest.osm.pbf
RUN="systemd-run --scope -q -p MemoryMax=900M nice -n 19 ionice -c3 sh -c"
$RUN "curl -sfL --limit-rate 40M $PLANET | osmium tags-filter -F pbf -R - w/leisure=park w/boundary=national_park w/power=plant r/leisure=park r/boundary=national_park r/power=plant -o parks-ways.osm.pbf --overwrite" || { kill $WATCH; echo "parks pass 1 failed" > parks.status; exit 1; }
# node ids used by the park ways (relations' member ways are kept by pass 1 only when they carry the tag themselves)
osmium cat parks-ways.osm.pbf -t way -f opl | sed -n 's/.* N\(.*\)$/\1/p' | tr ',' '\n' | sed 's/^n/n/' | sort -u > parks-nodes.txt
$RUN "curl -sfL --limit-rate 40M $PLANET | osmium getid -F pbf - -i parks-nodes.txt -o parks-nodes.osm.pbf --overwrite" || { kill $WATCH; echo "parks pass 2 failed" > parks.status; exit 1; }
kill $WATCH 2>/dev/null
osmium merge parks-ways.osm.pbf parks-nodes.osm.pbf -o parks-all.osm.pbf --overwrite \
  && osmium tags-filter parks-all.osm.pbf name -o parks-named.osm.pbf --overwrite -R \
  && osmium merge parks-named.osm.pbf parks-nodes.osm.pbf -o parks-in.osm.pbf --overwrite \
  && osmium export parks-in.osm.pbf -f geojsonseq --add-unique-id=type_id --geometry-types=polygon -o parks.geojsonseq --overwrite \
  && gzip -f parks.geojsonseq && rm -f parks-all.osm.pbf parks-named.osm.pbf parks-in.osm.pbf parks-nodes.txt \
  && echo "done $(date -u +%FT%TZ)" > parks.status || echo "parks export failed" > parks.status
