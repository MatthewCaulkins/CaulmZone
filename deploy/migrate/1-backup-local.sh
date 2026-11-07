#!/usr/bin/env bash
# Step 1: back up the LOCAL dev database and write a manifest used for verification.
# Output: backups/<timestamp>/{db.dump, db.dump.sha256, counts.tsv, media.tsv}
source "$(dirname "$0")/../config.sh"
cd "$REPO_DIR"

TS="$(date -u +%Y%m%dT%H%M%SZ)"
OUT="backups/$TS"   # relative to repo root: docker.exe on Windows rejects /c/... paths
mkdir -p "$OUT"
PG=(docker compose exec -T postgres)

"${PG[@]}" pg_isready -U postgres -d caulm >/dev/null || die "Local postgres container is not running (docker compose up -d postgres)"

log "Dumping local database (custom format: schema + data, incl. versions/drafts)"
"${PG[@]}" pg_dump -U postgres -d caulm -Fc -f /tmp/caulm.dump
docker compose cp postgres:/tmp/caulm.dump "$OUT/db.dump" >/dev/null
"${PG[@]}" rm -f /tmp/caulm.dump
(cd "$OUT" && sha256sum db.dump > db.dump.sha256)

log "Writing manifest"
"${PG[@]}" psql -U postgres -d caulm -tA -F $'\t' -c "
  select tablename, (xpath('/row/c/text()', query_to_xml(format('select count(*) as c from %I.%I', schemaname, tablename), false, true, '')))[1]::text
  from pg_tables where schemaname = 'public' order by 1" | tr -d '\r' > "$OUT/counts.tsv"
"${PG[@]}" psql -U postgres -d caulm -tA -F $'\t' -c \
  "select filename, coalesce(filesize::text, '') from media where filename is not null order by id" | tr -d '\r' > "$OUT/media.tsv"

log "Checking every media record has a local file"
missing=0
while IFS=$'\t' read -r f _; do [ -f "media/$f" ] || { echo "  missing: media/$f"; missing=1; }; done < "$OUT/media.tsv"
[ "$missing" = "0" ] || die "Some media records have no file on disk (see above)"

log "Backup complete: $OUT"
echo "  tables: $(wc -l < "$OUT/counts.tsv")   rows: $(awk -F'\t' '{s+=$2} END{print s}' "$OUT/counts.tsv")   media: $(wc -l < "$OUT/media.tsv")   dump: $(du -h "$OUT/db.dump" | cut -f1)"
echo "$OUT"
