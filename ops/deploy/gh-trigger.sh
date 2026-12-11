#!/bin/sh
# GitHub drops most scheduled runs for this repo (2026-12-10: health 2 of 48, map-freshness 1 of 24, production 1 of 8),
# so our own server starts them instead. Usage: gh-trigger.sh <workflow file>, from cron on 2.29.115.21:
#   47 */3 * * *  /root/gh-trigger.sh production.yml
#   17,47 * * * * /root/gh-trigger.sh health.yml
#   17 * * * *    /root/gh-trigger.sh map-freshness.yml
# Needs /root/.gh-dispatch-token: a fine-grained GitHub token, this repo only, permission "Actions: Read and write".
# The owner creates it (a credential); without it the script does nothing. One request per run, no retries.
set -u
WF="$1"; TOKEN_FILE=/root/.gh-dispatch-token
[ -s "$TOKEN_FILE" ] || { echo "$(date -u +%FT%TZ) no token, $WF not started" >> /root/gh-trigger.log; exit 0; }
code=$(curl -s -o /root/gh-trigger.last -w '%{http_code}' -X POST \
  -H "Authorization: Bearer $(cat "$TOKEN_FILE")" -H "Accept: application/vnd.github+json" \
  -H "User-Agent: godsatlas-trigger" \
  "https://api.github.com/repos/MwooVancity/live-camera-map/actions/workflows/$WF/dispatches" -d '{"ref":"main"}')
echo "$(date -u +%FT%TZ) $WF HTTP $code" >> /root/gh-trigger.log
