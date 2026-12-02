#!/usr/bin/env bash
# Hadith refresh: take the official sunnah.com snapshot, rebuild the local
# database, re-validate every curated reference and rewrite data/*.json.
#
#   pipeline/refresh.sh <file>   use a snapshot downloaded in a browser
#   pipeline/refresh.sh          download it (sunnah.com currently blocks
#                                automated downloads with HTTP 403)
#
# Any failure exits non-zero. A failed check before sync leaves data/ untouched.
set -euo pipefail

LOCAL_SNAPSHOT="${1:-}"

cd "$(dirname "$0")/.."

URL="https://sunnah.com/HadithTable.sql.gz"
SNAPSHOT=".data/HadithTable.sql.gz"
MIN_BYTES=$((10 * 1024 * 1024))
MIN_ROWS=40000

mkdir -p .data
tmp="$(mktemp .data/snapshot.XXXXXX)"
trap 'rm -f "$tmp"' EXIT

if [ -n "$LOCAL_SNAPSHOT" ]; then
  echo "Using $LOCAL_SNAPSHOT"
  cp "$LOCAL_SNAPSHOT" "$tmp"
else
  echo "Downloading $URL"
  curl --fail --silent --show-error --location --retry 3 --output "$tmp" "$URL"
fi

bytes=$(wc -c < "$tmp" | tr -d ' ')
if [ "$bytes" -lt "$MIN_BYTES" ]; then
  echo "Snapshot is only $bytes bytes (expected at least $MIN_BYTES); refusing to continue." >&2
  exit 1
fi
if ! gzip -t "$tmp" 2>/dev/null; then
  echo "Snapshot is not a valid gzip file; refusing to continue." >&2
  exit 1
fi
mv "$tmp" "$SNAPSHOT"

out="$(pnpm --silent pipeline build-db "$SNAPSHOT")"
echo "$out"
rows="${out%% *}"
if ! [[ "$rows" =~ ^[0-9]+$ ]] || [ "$rows" -lt "$MIN_ROWS" ]; then
  echo "Snapshot has $rows rows (expected at least $MIN_ROWS); refusing to continue." >&2
  exit 1
fi

pnpm --silent pipeline sync
pnpm test
