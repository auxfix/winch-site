#!/usr/bin/env bash
# Syncs the built site to the S3 mirror (S3-1..S3-6, site side).
#
# Secrets (same names in both repos):
#   MIRROR_S3_ENDPOINT, MIRROR_S3_BUCKET, MIRROR_S3_ACCESS_KEY_ID,
#   MIRROR_S3_SECRET_ACCESS_KEY, MIRROR_PUBLIC_BASE_URL (smoke check only).
#
# Without the secrets nothing runs and nothing fails: the script prints one
# line and exits 0. With them it syncs dist/ (or $1) in two passes — hashed
# non-HTML assets immutable, HTML no-cache — and smoke-checks the public URL.
set -euo pipefail

log() { echo "mirror-sync: $*"; }

if [ -z "${MIRROR_S3_ENDPOINT:-}" ] || [ -z "${MIRROR_S3_BUCKET:-}" ]; then
  log "MIRROR_S3_ENDPOINT/MIRROR_S3_BUCKET not set — mirror disabled, skipping"
  exit 0
fi

if ! command -v aws >/dev/null 2>&1; then
  log "aws CLI not found — skipping"
  exit 0
fi

SOURCE_DIR="${1:-dist}"
if [ ! -d "$SOURCE_DIR" ]; then
  log "source directory '$SOURCE_DIR' missing — skipping"
  exit 1
fi

# Standard AWS credential names, so the AWS CLI picks them up.
export AWS_ACCESS_KEY_ID="${AWS_ACCESS_KEY_ID:-${MIRROR_S3_ACCESS_KEY_ID:-}}"
export AWS_SECRET_ACCESS_KEY="${AWS_SECRET_ACCESS_KEY:-${MIRROR_S3_SECRET_ACCESS_KEY:-}}"
if [ -z "$AWS_ACCESS_KEY_ID" ] || [ -z "$AWS_SECRET_ACCESS_KEY" ]; then
  log "S3 credentials not set — skipping"
  exit 0
fi

DEST="s3://${MIRROR_S3_BUCKET}/"
log "syncing $SOURCE_DIR/ to $DEST (endpoint $MIRROR_S3_ENDPOINT)"

# Pass 1: everything except HTML — cache forever, hashed file names make it safe.
aws s3 sync "$SOURCE_DIR/" "$DEST" \
  --endpoint-url "$MIRROR_S3_ENDPOINT" \
  --delete \
  --exclude "*.html" \
  --cache-control "public, max-age=31536000, immutable"

# Pass 2: HTML only — always revalidate.
aws s3 sync "$SOURCE_DIR/" "$DEST" \
  --endpoint-url "$MIRROR_S3_ENDPOINT" \
  --delete \
  --exclude "*" \
  --include "*.html" \
  --cache-control "public, max-age=0, must-revalidate"

log "sync complete"

if [ -n "${MIRROR_PUBLIC_BASE_URL:-}" ]; then
  code="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 30 "$MIRROR_PUBLIC_BASE_URL" || true)"
  case "$code" in
    2*|3*) log "public URL answered $code" ;;
    *) log "warning: public URL returned '$code' (content may need CDN propagation)" ;;
  esac
fi
