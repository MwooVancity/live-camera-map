#!/bin/sh
# Monthly OpenStreetMap points pass on our own server (owner 2026-12-10: no public Overpass, no new disk, no new spend).
# Streams the planet file once (never stored), keeps only the filtered points (~55 MB). Installed by cron on 2.29.115.21:
#   0 3 2 * * /root/osm/osm-monthly.sh
# Guards: one copy at a time (flock), refuses to start under 10 GB free, aborts if free space drops under 8 GB,
# lowest CPU and disk priority (the live map wins), memory capped at 600 MB (the kernel kills this job, not the map),
# one download per month from planet.openstreetmap.org, no retries.
set -u
DIR=/root/osm
exec 9>"$DIR/.lock"; flock -n 9 || { echo "already running"; exit 0; }
free_gb() { df -BG --output=avail / | tail -1 | tr -dc 0-9; }
[ "$(free_gb)" -ge 10 ] || { echo "refused: under 10 GB free" > "$DIR/status"; exit 1; }
cd "$DIR" || exit 1
( while sleep 60; do [ "$(free_gb)" -ge 8 ] || { pkill -f "osmium tags-filter -F pbf"; echo "aborted: disk under 8 GB" > "$DIR/status"; exit; }; done ) &
WATCH=$!
systemd-run --scope -q -p MemoryMax=600M nice -n 19 ionice -c3 sh -c \
  "curl -sfL --limit-rate 40M https://planet.openstreetmap.org/pbf/planet-latest.osm.pbf | osmium tags-filter -F pbf -R - n/tourism=viewpoint n/natural=peak,volcano n/man_made=mast,communications_tower -o points.new.osm.pbf --overwrite"
RC=$?
kill $WATCH 2>/dev/null
# publish only a plausible result: never replace good data with empty or partial data
SIZE=$(stat -c%s points.new.osm.pbf 2>/dev/null || echo 0)
if [ $RC -eq 0 ] && [ "$SIZE" -gt 40000000 ]; then
  mv points.new.osm.pbf points.osm.pbf
  osmium tags-filter points.osm.pbf n/tourism=viewpoint -o vp.osm.pbf --overwrite && osmium export vp.osm.pbf -f geojsonseq --add-unique-id=type_id -o vp.geojsonseq --overwrite && gzip -f vp.geojsonseq && rm -f vp.osm.pbf
  echo "done $(date -u +%FT%TZ) $SIZE" > status
else
  rm -f points.new.osm.pbf; echo "failed rc=$RC size=$SIZE, old file kept" >> status # >>: keeps a watchdog "aborted" line
fi
