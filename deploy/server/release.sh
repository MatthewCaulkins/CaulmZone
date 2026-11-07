#!/bin/bash
# Runs ON the server (via SSM) for every deploy. Non-destructive:
# no `down -v`, no volume/database/S3 changes. Payload runs pending migrations on boot.
set -euo pipefail
: "${BUCKET:?}" "${ENV_PARAM:?}" "${AWS_REGION:?}" "${IMAGE:?}"
cd /opt/caulm

aws s3 cp "s3://$BUCKET/deploy/" . --recursive --quiet --exclude "bootstrap.sh"

# Secrets: SSM SecureString -> .env (root-only), plus the image to run.
umask 077
aws ssm get-parameter --region "$AWS_REGION" --name "$ENV_PARAM" --with-decryption \
  --query Parameter.Value --output text | cat > .env.tmp   # snap aws writes nothing when stdout is a file
grep -q '^POSTGRES_PASSWORD=.' .env.tmp || { echo "Env from SSM is empty/incomplete"; exit 1; }
printf '\nAPP_IMAGE=%s\n' "$IMAGE" >> .env.tmp
mv .env.tmp .env

aws ecr get-login-password --region "$AWS_REGION" | docker login --username AWS --password-stdin "${IMAGE%%/*}" >/dev/null

docker compose pull --quiet
docker compose up -d --remove-orphans

# First request initialises Payload, which applies any pending migrations.
for i in $(seq 1 60); do
  code="$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/api/users/me || true)"
  [ "$code" = "200" ] && break
  sleep 3
done
[ "$code" = "200" ] || { docker compose logs --tail 80 app; echo "App did not become healthy"; exit 1; }

echo "Applied migrations:"
docker compose exec -T postgres psql -U postgres -d caulm -tA -c "select name from payload_migrations order by id"
docker compose ps --format '{{.Service}}: {{.Status}}'
docker image prune -f >/dev/null
