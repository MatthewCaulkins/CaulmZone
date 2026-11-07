#!/usr/bin/env bash
# Step 4: verify production against the backup manifest. Read-only; safe to re-run.
#   usage: deploy/migrate/4-verify-prod.sh backups/<timestamp> [--public]
#   --public  also checks https://caulm.zone from this machine (after DNS is pointed)
source "$(dirname "$0")/../config.sh"
cd "$REPO_DIR"
OUT="${1:?usage: $0 backups/<timestamp> [--public]}"
PREFIX="backups/local/$(basename "$OUT")"

aws s3 cp "$DEPLOY_DIR/server/verify.sh" "s3://$BUCKET/deploy/verify.sh" --quiet
log "Verifying on the server (row counts, every media file, pages, foreign keys)"
ssm_run "BUCKET=$BUCKET MANIFEST_PREFIX=$PREFIX \
  bash -c 'aws s3 cp s3://$BUCKET/deploy/verify.sh /opt/caulm/verify.sh --quiet && bash /opt/caulm/verify.sh'" 900

if [ "${2:-}" = "--public" ]; then
  log "Public checks against https://$DOMAIN"
  f="$(head -1 "$OUT/media.tsv" | cut -f1)"
  for url in "https://$DOMAIN/" "https://www.$DOMAIN/" "https://$DOMAIN/admin" "https://$DOMAIN/api/media/file/$f"; do
    printf '  %-60s %s\n' "$url" "$(curl -s -o /dev/null -L -w '%{http_code} (%{ssl_verify_result}=tls ok if 0)' "$url")"
  done
fi
