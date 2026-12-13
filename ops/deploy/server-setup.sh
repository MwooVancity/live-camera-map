#!/usr/bin/env bash
# One command to turn a fresh Ubuntu server (or the CI runner) into the map engine host:
#   sudo bash ops/deploy/server-setup.sh <public hostname> <site origin>
# Run from a clone of this repo. Safe to run again (update = git pull, then this). Never edits gev/, never takes a key.
# The result listens on 127.0.0.1:8080 only; connecting a tunnel to it is a separate step (docs/deploy/runbook.md).
set -euo pipefail
host="${1:?usage: server-setup.sh <public hostname> <site origin, e.g. https://godsatlas.com>}"
origin="${2:?usage: server-setup.sh <public hostname> <site origin>}"
[[ "$host" =~ ^[A-Za-z0-9.-]+$ ]] || { echo "bad hostname: $host" >&2; exit 2; }
[[ "$origin" =~ ^https://[A-Za-z0-9.-]+$ ]] || { echo "site origin must be https://name, no path: $origin" >&2; exit 2; }
cd "$(dirname "$0")/../.."

if ! docker compose version >/dev/null 2>&1; then
  apt-get update
  DEBIAN_FRONTEND=noninteractive apt-get install -y docker.io docker-compose-v2 git
fi

# Nothing piles up on a 40 GB disk: container logs capped at 3 x 10 MB each, unused images pruned weekly,
# and 2 GB of swap so a memory spike slows the box instead of killing it (4 GB RAM, no measured GEV figure yet).
# Host tuning only on a real server run as root (the CI runner is neither).
if [ "$(id -u)" = 0 ] && [ -z "${CI:-}" ]; then
if [ ! -f /etc/docker/daemon.json ] && [ -d /etc/docker ]; then
  printf '{"log-driver":"json-file","log-opts":{"max-size":"10m","max-file":"3"}}\n' > /etc/docker/daemon.json
  systemctl restart docker || true
fi
if [ -d /etc/cron.weekly ] && [ ! -f /etc/cron.weekly/wtc-docker-prune ]; then
  printf '#!/bin/sh\ndocker image prune -f --filter until=168h >/dev/null 2>&1\ndocker builder prune -af --filter until=168h >/dev/null 2>&1\n' > /etc/cron.weekly/wtc-docker-prune
  chmod +x /etc/cron.weekly/wtc-docker-prune
fi
# Firewall: only SSH comes in (the tunnel dials out; 8080 is loopback-only). Docker's loopback publish is not affected.
if command -v ufw >/dev/null && [ -z "${CI:-}" ]; then
  ufw default deny incoming >/dev/null && ufw default allow outgoing >/dev/null && ufw allow OpenSSH >/dev/null && ufw --force enable >/dev/null
fi
if [ ! -f /swapfile ] && [ -z "${CI:-}" ]; then
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile && echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi
fi

base="$(cut -d' ' -f1 ops/upstream-base.txt)"
[ -d gev/.git ] || git clone https://github.com/bilawalsidhu/gods-eye-view gev
git -C gev cat-file -e "$base^{commit}" 2>/dev/null || git -C gev fetch origin
git -C gev checkout --quiet "$base"
[ -z "$(git -C gev status --porcelain)" ] || { echo "gev/ has local changes: refusing to build" >&2; exit 1; }

printf 'GEV_ALLOWED_HOSTS=%s\nGEV_EMBED_FRAME_ANCESTORS=%s\nGEV_IMAGE_TAG=current\n' "$host" "$origin" > ops/deploy/.env

# Keep the running image for rollback (runbook "Rollback").
old="$(docker image inspect gev-pinned:current --format '{{.Id}}' 2>/dev/null || true)"
# Tag it now: once the rebuild moves :current, an untagged old image can be removed before we tag it (deploy 2026-12-06 failed so).
[ -n "$old" ] && docker tag "$old" gev-pinned:pending-rollback
# Free keys (AISSTREAM_API_KEY, FIRMS_MAP_KEY, MAPILLARY_CLIENT_TOKEN, OPENAQ_API_KEY) and TUNNEL_TOKEN arrive as environment variables
# from the deploy workflow (`sudo -E`); compose reads them from the environment, so they are never written to disk here.
profile=""; [ -n "${TUNNEL_TOKEN:-}" ] && profile="--profile tunnel"
# Finished build with our layers and God's Atlas name, not the Vite dev server (owner 2026-12-11 kept the server; SPEC S16).
files="-f ops/deploy/docker-compose.yml -f ops/deploy/docker-compose.preview.yml"
docker compose $files $profile up -d --build --wait --wait-timeout 900
# The proxy rules are a mounted file: a running nginx keeps the old ones (and gev's old address) until it is recreated.
docker compose $files $profile up -d --no-deps --force-recreate --wait --wait-timeout 120 proxy
# Only a healthy deploy of a NEW image moves the rollback copy; a re-run of the same image must not overwrite it.
new="$(docker image inspect gev-pinned:current --format '{{.Id}}')"
if [ -n "$old" ] && [ "$old" != "$new" ]; then docker tag gev-pinned:pending-rollback gev-pinned:previous; fi
[ -n "$old" ] && docker rmi gev-pinned:pending-rollback >/dev/null 2>&1 || true
echo "UP: http://127.0.0.1:8080 serves $host"
docker stats --no-stream --format '{{.Name}} {{.MemUsage}} {{.CPUPerc}}' || true
df -h / | tail -1

# Site rebuild timer (plan 15, 12-13): GitHub's own schedule fired ~1x/day (health.yml: 2 of 48 runs), so 28 layers with a
# 3-12 h freshness limit sat empty. This server asks GitHub to run production.yml every 3 h. Needs GH_DISPATCH_TOKEN
# (fine-grained token: this repo only, Actions read+write); without it nothing is installed. Token file is root-only.
if [ -n "${GH_DISPATCH_TOKEN:-}" ]; then
  install -m 700 -d /etc/godsatlas && (umask 077 && printf '%s' "$GH_DISPATCH_TOKEN" > /etc/godsatlas/gh-dispatch-token)
  cat > /etc/systemd/system/godsatlas-rebuild.service <<'UNIT'
[Unit]
Description=Ask GitHub to rebuild godsatlas.com (production.yml)
[Service]
Type=oneshot
ExecStart=/bin/sh -c 'curl -fsS -X POST -H "Authorization: Bearer $(cat /etc/godsatlas/gh-dispatch-token)" -H "Accept: application/vnd.github+json" https://api.github.com/repos/MwooVancity/live-camera-map/actions/workflows/production.yml/dispatches -d "{\"ref\":\"main\"}"'
UNIT
  cat > /etc/systemd/system/godsatlas-rebuild.timer <<'UNIT'
[Unit]
Description=Rebuild godsatlas.com every 3 hours
[Timer]
OnCalendar=*-*-* 00/3:47:00
Persistent=true
[Install]
WantedBy=timers.target
UNIT
  systemctl daemon-reload && systemctl enable --now godsatlas-rebuild.timer && echo "rebuild timer on: $(systemctl show -p NextElapseUSecRealtime --value godsatlas-rebuild.timer)"
fi
