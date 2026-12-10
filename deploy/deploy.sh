#!/usr/bin/env bash
# Deploy or update Thumlify on the server: pull the latest code, rebuild the
# images, restart the stack, then wait until https://$DOMAIN/health is OK.
# Run from anywhere:  ./deploy/deploy.sh
set -euo pipefail

cd "$(dirname "$0")/.."

[ -f .env ] || { echo "Missing .env (copy .env.example and set DOMAIN)"; exit 1; }
[ -f server/.env.production ] || { echo "Missing server/.env.production (see server/.env.example)"; exit 1; }

DOMAIN=$(grep -E '^DOMAIN=' .env | cut -d= -f2- | tr -d '[:space:]')

echo "==> Pulling latest code"
git pull --ff-only

echo "==> Building and starting containers"
docker compose up -d --build

echo "==> Waiting for https://${DOMAIN}/health"
for i in $(seq 1 30); do
    if curl -fsS "https://${DOMAIN}/health" >/dev/null 2>&1; then
        echo "Healthy."
        break
    fi
    if [ "$i" -eq 30 ]; then
        echo "Not healthy after 150s. Check: docker compose logs --tail=100 api web"
        exit 1
    fi
    sleep 5
done

# Remove dangling images left behind by the rebuild (frees disk space).
docker image prune -f >/dev/null

docker compose ps
