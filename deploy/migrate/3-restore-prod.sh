#!/usr/bin/env bash
# Step 3: import the local backup into PRODUCTION. One-time.
# Refuses if production already has content unless you confirm (typed, or
# CONFIRM_OVERWRITE=caulm.zone). Always backs up production to S3 first.
#   usage: deploy/migrate/3-restore-prod.sh backups/<timestamp>
source "$(dirname "$0")/../config.sh"
cd "$REPO_DIR"
OUT="${1:?usage: $0 backups/<timestamp>}"; [ -f "$OUT/db.dump" ] || die "No dump in $OUT"
(cd "$OUT" && sha256sum -c --quiet db.dump.sha256) || die "Checksum mismatch for $OUT/db.dump"
STAMP="$(basename "$OUT")"
PREFIX="backups/local/$STAMP"

log "Uploading dump + manifest to s3://$BUCKET/$PREFIX/ (private)"
for f in db.dump counts.tsv media.tsv; do aws s3 cp "$OUT/$f" "s3://$BUCKET/$PREFIX/$f" --quiet; done
aws s3 cp "$DEPLOY_DIR/server/restore.sh" "s3://$BUCKET/deploy/restore.sh" --quiet

CONFIRM="${CONFIRM_OVERWRITE:-}"
run() {
  ssm_run "BUCKET=$BUCKET DUMP_KEY=$PREFIX/db.dump CONFIRM_OVERWRITE=$CONFIRM \
    bash -c 'aws s3 cp s3://$BUCKET/deploy/restore.sh /opt/caulm/restore.sh --quiet && bash /opt/caulm/restore.sh'" 1800
}

set +e; output="$(run 2>&1)"; rc=$?; set -e
echo "$output"
if [ "$rc" != "0" ]; then
  grep -q "^REFUSING" <<< "$output" || die "Restore failed (see output above). Production backup, if taken, is in s3://$BUCKET/backups/prod/"
  [ -t 0 ] || die "Production already has content. Re-run with CONFIRM_OVERWRITE=caulm.zone to overwrite."
  echo
  echo "Production already contains content. Overwriting replaces ALL production records"
  echo "(a backup of production is taken to S3 first)."
  read -r -p "Type 'caulm.zone' to overwrite production, anything else to abort: " CONFIRM
  [ "$CONFIRM" = "caulm.zone" ] || die "Aborted; production unchanged."
  run
fi
log "Restored. Next: deploy/migrate/4-verify-prod.sh $OUT"
