#!/bin/bash
# Runs ON the server (via SSM) from deploy/migrate/4-verify-prod.sh. Read-only.
# Compares production against the manifest written by 1-backup-local.sh and
# checks that media files and pages actually serve.
set -uo pipefail
: "${BUCKET:?}" "${MANIFEST_PREFIX:?}"
cd /opt/caulm
BASE="http://127.0.0.1:3000"
PSQL=(docker compose exec -T postgres psql -U postgres -d caulm -tA -F $'\t')
fail=0
pass() { echo "  ok   $*"; }
bad()  { echo "  FAIL $*"; fail=1; }

aws s3 cp "s3://$BUCKET/$MANIFEST_PREFIX/counts.tsv" /tmp/counts.tsv --quiet
aws s3 cp "s3://$BUCKET/$MANIFEST_PREFIX/media.tsv" /tmp/media.tsv --quiet

echo "== Row counts (local manifest vs production)"
"${PSQL[@]}" -c "
  select tablename, (xpath('/row/c/text()', query_to_xml(format('select count(*) as c from %I.%I', schemaname, tablename), false, true, '')))[1]::text
  from pg_tables where schemaname = 'public' order by 1" > /tmp/prod_counts.tsv
while IFS=$'\t' read -r table expected; do
  case "$table" in payload_migrations|payload_locked_documents*) continue ;; esac
  actual="$(awk -F'\t' -v t="$table" '$1==t{print $2}' /tmp/prod_counts.tsv)"
  [ "$actual" = "$expected" ] && pass "$table: $actual" || bad "$table: expected $expected, got ${actual:-missing}"
done < /tmp/counts.tsv

echo "== Media files (served through Payload from S3)"
while IFS=$'\t' read -r filename size; do
  enc="$(python3 -c 'import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1]))' "$filename")"
  read -r code len < <(curl -s -o /dev/null -w '%{http_code} %{size_download}\n' "$BASE/api/media/file/$enc")
  if [ "$code" = "200" ] && { [ -z "$size" ] || [ "$len" = "$size" ]; }; then pass "$filename ($len bytes)"
  else bad "$filename: HTTP $code, $len bytes (expected $size)"; fi
done < /tmp/media.tsv

echo "== Pages + media referenced by them"
pages=("/")
while read -r slug; do [ -n "$slug" ] && pages+=("/work/$slug"); done < <(
  "${PSQL[@]}" -c "select slug from projects where _status = 'published' order by id")
declare -A seen=()
for page in "${pages[@]}"; do
  html="$(curl -s -w '\n%{http_code}' "$BASE$page")"; code="${html##*$'\n'}"
  [ "$code" = "200" ] && pass "GET $page" || bad "GET $page -> $code"
  while read -r ref; do
    [ -n "$ref" ] && [ -z "${seen[$ref]:-}" ] || continue; seen[$ref]=1
    c="$(curl -s -o /dev/null -w '%{http_code}' "$BASE$ref")"
    [ "$c" = "200" ] && pass "  -> $ref" || bad "  -> $ref -> $c"
  done < <(printf '%s' "$html" | sed 's/%2F/\//g' | grep -oE '/api/media/file/[^"&?) ,\\]+' | sort -u)
done

echo "== Relationships: every foreign key resolves"
# The data-only import used --disable-triggers (FKs not enforced during load),
# so check every FK in the schema explicitly.
fk_report="$("${PSQL[@]}" -c "
  select format('%s.%s -> %s', con.conrelid::regclass, a.attname, con.confrelid::regclass),
         (xpath('/row/c/text()', query_to_xml(format(
            'select count(*) as c from %s ch where ch.%I is not null and not exists (select 1 from %s p where p.%I = ch.%I)',
            con.conrelid::regclass, a.attname, con.confrelid::regclass, af.attname, a.attname), false, true, '')))[1]::text
  from pg_constraint con
  join pg_attribute a  on a.attrelid  = con.conrelid  and a.attnum  = con.conkey[1]
  join pg_attribute af on af.attrelid = con.confrelid and af.attnum = con.confkey[1]
  where con.contype = 'f' and con.connamespace = 'public'::regnamespace and array_length(con.conkey, 1) = 1")"
fk_total=0
while IFS=$'\t' read -r fk n; do
  [ -n "$fk" ] || continue; fk_total=$((fk_total + 1))
  [ "$n" = "0" ] || bad "$fk: $n dangling"
done <<< "$fk_report"
[ "$fail" = "0" ] && pass "$fk_total foreign keys, 0 dangling references"

echo
[ "$fail" = "0" ] && echo "VERIFY: ALL CHECKS PASSED" || { echo "VERIFY: FAILURES ABOVE"; exit 1; }
