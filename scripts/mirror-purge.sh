#!/usr/bin/env bash
# Purges the CDN cache in front of the mirror (Selectel CDN API, S3-6 site side).
#
# Requires MIRROR_CDN_AUTH_JSON:
#   {"token": "<project-scoped IAM token>", "endpoint": "https://api.selectel.ru",
#    "domain": "<cdn or cname domain>", "authHeader": "optional override"}
#
# Confirmed against docs.selectel.ru in this iteration: cache purge is
# POST {endpoint}/cdn/v3/cache/tasks with
#   {"action":"delete","action_type":"single","domain":"...","paths":["/..."]}
# The exact auth header for project-scoped IAM tokens could not be confirmed
# from the public docs; it defaults to "Authorization: Bearer <token>" and is
# overridable through the authHeader field. Verified against a stub curl only.
#
# Without the secret nothing runs and nothing fails: one log line, exit 0.
set -euo pipefail

log() { echo "mirror-purge: $*"; }

if [ -z "${MIRROR_CDN_AUTH_JSON:-}" ]; then
  log "MIRROR_CDN_AUTH_JSON not set — CDN purge disabled, skipping"
  exit 0
fi

if ! command -v python3 >/dev/null 2>&1 || ! command -v curl >/dev/null 2>&1; then
  log "python3/curl not found — skipping"
  exit 0
fi

SOURCE_DIR="${1:-dist}"
AUTH_JSON="$MIRROR_CDN_AUTH_JSON"

TOKEN="$(printf '%s' "$AUTH_JSON" | python3 -c 'import json,sys; print(json.load(sys.stdin)["token"])')"
ENDPOINT="$(printf '%s' "$AUTH_JSON" | python3 -c 'import json,sys; print(json.load(sys.stdin).get("endpoint", "https://api.selectel.ru").rstrip("/"))')"
DOMAIN="$(printf '%s' "$AUTH_JSON" | python3 -c 'import json,sys; print(json.load(sys.stdin)["domain"])')"
AUTH_HEADER="$(printf '%s' "$AUTH_JSON" | python3 -c 'import json,sys; print(json.load(sys.stdin).get("authHeader", "Authorization"))')"

# Purge every file of the built site, as a path under the CDN domain.
PATHS="$(cd "$SOURCE_DIR" && find . -type f | sed 's|^\./|/|' | python3 -c 'import json,sys; print(json.dumps([l.rstrip() for l in sys.stdin if l.strip()]))')"
BODY="$(printf '%s' "$PATHS" | python3 -c 'import json,sys; print(json.dumps({"action":"delete","action_type":"single","domain":sys.argv[1],"paths":json.loads(sys.stdin.read())}))' "$DOMAIN")"

if [ "$(printf '%s' "$BODY" | python3 -c 'import json,sys; print(len(json.load(sys.stdin)["paths"]))')" -eq 0 ]; then
  log "nothing to purge (empty source dir)"
  exit 0
fi

log "purging $(printf '%s' "$BODY" | python3 -c 'import json,sys; print(len(json.load(sys.stdin)["paths"]))') path(s) on domain $DOMAIN via $ENDPOINT"
set +e
RESPONSE="$(curl -sS --max-time 60 -X POST "$ENDPOINT/cdn/v3/cache/tasks" \
  -H "$AUTH_HEADER: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d "$BODY")"
STATUS=$?
set -e

if [ $STATUS -ne 0 ]; then
  log "purge request failed (curl exit $STATUS)"
  exit 1
fi

log "API response: $RESPONSE"
printf '%s' "$RESPONSE" | python3 -c 'import json,sys; d=json.load(sys.stdin); assert d.get("task_id"), "no task_id in response"' \
  || { log "purge rejected by the API"; exit 1; }
log "purge task accepted"
