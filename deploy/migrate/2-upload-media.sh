#!/usr/bin/env bash
# Step 2: copy local uploads to S3 (s3://caulm-zone-assets/media/<filename>).
# Additive only: never deletes or overwrites objects that already exist in S3.
#   usage: deploy/migrate/2-upload-media.sh backups/<timestamp>
source "$(dirname "$0")/../config.sh"
cd "$REPO_DIR"
OUT="${1:?usage: $0 backups/<timestamp>}"; [ -f "$OUT/media.tsv" ] || die "No manifest in $OUT"

log "Listing existing media in s3://$BUCKET/media/"
aws s3api list-objects-v2 --bucket "$BUCKET" --prefix media/ \
  --query 'Contents[].[Key,Size]' --output text 2>/dev/null | tr -d '\r' | sed 's#^media/##' | grep -v '^None$' > "$OUT/s3-before.tsv" || true

uploaded=0 skipped=0 conflicts=0
while IFS=$'\t' read -r f size; do
  existing="$(awk -F'\t' -v k="$f" '$1==k{print $2}' "$OUT/s3-before.tsv")"
  if [ -z "$existing" ]; then
    aws s3 cp "media/$f" "s3://$BUCKET/media/$f" --quiet; uploaded=$((uploaded + 1))
  elif [ "$existing" = "$(stat -c %s "media/$f")" ]; then
    skipped=$((skipped + 1))
  else
    echo "  CONFLICT (left untouched): media/$f differs from S3 copy"; conflicts=$((conflicts + 1))
  fi
done < "$OUT/media.tsv"
log "Uploaded $uploaded, already present $skipped, conflicts $conflicts"
[ "$conflicts" = "0" ] || die "Resolve conflicts manually before continuing"

log "Verifying every media record exists in S3 with the right size"
aws s3api list-objects-v2 --bucket "$BUCKET" --prefix media/ --query 'Contents[].[Key,Size]' --output text \
  | tr -d '\r' | sed 's#^media/##' > "$OUT/s3-after.tsv"
bad=0
while IFS=$'\t' read -r f _; do
  [ "$(awk -F'\t' -v k="$f" '$1==k{print $2}' "$OUT/s3-after.tsv")" = "$(stat -c %s "media/$f")" ] \
    || { echo "  missing/mismatch: $f"; bad=1; }
done < "$OUT/media.tsv"
[ "$bad" = "0" ] || die "S3 media verification failed"
log "All $(wc -l < "$OUT/media.tsv") media files present in S3"
