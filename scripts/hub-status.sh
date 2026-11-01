#!/usr/bin/env bash
# Hub dev/preview status and URL.
#
# Usage: ./scripts/hub-status.sh
# Env:   HUB_PORT (default 4322; Makefile run/preview use the same)

set -euo pipefail

HUB_PORT="${HUB_PORT:-4322}"
BASE_URL="http://localhost:${HUB_PORT}/"

http_up() {
	curl -sf --max-time 2 "$1" >/dev/null 2>&1
}

if ! http_up "$BASE_URL"; then
	printf '🔍 Hub: not running (nothing on %s)\n' "$BASE_URL"
	printf '   make run      — Astro dev server\n'
	printf '   make preview  — production build (run make build first)\n'
	exit 0
fi

if http_up "http://localhost:${HUB_PORT}/@vite/client"; then
	LABEL='dev (astro dev)'
else
	LABEL='preview (production build)'
fi

printf '🔍 Hub: running — %s\n' "$LABEL"
printf '   %s\n' "$BASE_URL"
