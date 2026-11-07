#!/bin/bash
# Runs ON the server (via SSM) from deploy/migrate/3-restore-prod.sh. ONE-TIME content import.
#
# Order of operations:
#   1. Refuse if production already has content, unless CONFIRM_OVERWRITE=caulm.zone
#   2. Back up the current production DB to S3 (always, even if empty)
#   3. Recreate an empty schema and let Payload build it from the committed migrations
#   4. Load the local dump DATA ONLY (schema comes from migrations) in a single transaction
#   5. Restart the app and record a marker
set -euo pipefail
: "${BUCKET:?}" "${DUMP_KEY:?}"
CONFIRM_OVERWRITE="${CONFIRM_OVERWRITE:-}"
cd /opt/caulm
PSQL=(docker compose exec -T postgres psql -U postgres -d caulm -v ON_ERROR_STOP=1 -tA)
TS="$(date -u +%Y%m%dT%H%M%SZ)"

wait_for_app() {
  for _ in $(seq 1 60); do
    [ "$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/api/users/me || true)" = "200" ] && return 0
    sleep 3
  done
  docker compose logs --tail 80 app; return 1
}

# --- 1. Guard ------------------------------------------------------------
content_rows="$("${PSQL[@]}" -c "
  select coalesce(sum((xpath('/row/c/text()', query_to_xml(format('select count(*) as c from %I.%I', schemaname, tablename), false, true, '')))[1]::text::bigint), 0)
  from pg_tables where schemaname = 'public' and tablename <> 'payload_migrations'")"
echo "Production content rows: $content_rows"
if [ "$content_rows" != "0" ] || [ -f .content-restored ]; then
  [ -f .content-restored ] && echo "Previous restore marker: $(cat .content-restored)"
  if [ "$CONFIRM_OVERWRITE" != "caulm.zone" ]; then
    echo "REFUSING: production already has content. Re-run with explicit confirmation to overwrite."
    exit 3
  fi
  echo "Overwrite explicitly confirmed."
fi

# --- 2. Safety backup of production --------------------------------------
docker compose exec -T postgres pg_dump -U postgres -d caulm -Fc -f /tmp/prod.dump
docker compose cp postgres:/tmp/prod.dump "backups/pre-restore-$TS.dump"
aws s3 cp "backups/pre-restore-$TS.dump" "s3://$BUCKET/backups/prod/pre-restore-$TS.dump" --quiet
echo "Production backed up to s3://$BUCKET/backups/prod/pre-restore-$TS.dump"

# --- 3. Fresh schema from migrations -------------------------------------
docker compose stop app
"${PSQL[@]}" -c "drop schema public cascade; create schema public;"
docker compose start app
wait_for_app
echo "Migrations applied:"; "${PSQL[@]}" -c "select name from payload_migrations order by id"
docker compose stop app   # no writes while importing

# --- 4. Data-only import --------------------------------------------------
aws s3 cp "s3://$BUCKET/$DUMP_KEY" /tmp/local.dump --quiet
docker compose cp /tmp/local.dump postgres:/tmp/local.dump
# Keep production's own migration bookkeeping; import everything else.
docker compose exec -T postgres sh -c '
  pg_restore -l /tmp/local.dump | grep -v "payload_migrations" > /tmp/restore.list
  pg_restore -U postgres -d caulm --data-only --disable-triggers --single-transaction \
    --exit-on-error -L /tmp/restore.list /tmp/local.dump'
# Clear editor locks carried over from local admin sessions.
"${PSQL[@]}" -c "delete from payload_locked_documents_rels; delete from payload_locked_documents;" >/dev/null
rm -f /tmp/local.dump

# --- 5. Back online ----------------------------------------------------------
docker compose start app
wait_for_app
echo "$TS from $DUMP_KEY" > .content-restored
echo "Restore complete."
