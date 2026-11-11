#!/usr/bin/env bash
# Build → push → release. Run for every code change. Non-destructive by design:
#   - never touches the Postgres volume, S3 media, or backups
#   - Payload applies only *pending* migrations (forward/up) on boot
source "$(dirname "$0")/config.sh"
cd "$REPO_DIR"

# --- Production env (secrets) --------------------------------------------
if [ ! -f "$LOCAL_ENV_FILE" ]; then
  log "Creating $LOCAL_ENV_FILE with fresh secrets (gitignored; keep it safe)"
  pg_pw="$(openssl rand -hex 24)"
  sed -e "s#^POSTGRES_PASSWORD=.*#POSTGRES_PASSWORD=$pg_pw#" \
      -e "s#^DATABASE_URL=.*#DATABASE_URL=postgres://postgres:$pg_pw@postgres:5432/caulm#" \
      -e "s#^PAYLOAD_SECRET=.*#PAYLOAD_SECRET=$(openssl rand -hex 32)#" \
      -e '/^APP_IMAGE=/d' \
      "$DEPLOY_DIR/server/.env.example" > "$LOCAL_ENV_FILE"
fi
# NOTE: POSTGRES_PASSWORD only takes effect when the DB volume is first created.
# Changing it later requires ALTER USER inside Postgres as well.
aws ssm put-parameter --name "$ENV_PARAM" --type SecureString --overwrite \
  --value "file://$LOCAL_ENV_FILE" >/dev/null
log "Uploaded env to SSM $ENV_PARAM"

# --- Build + push image --------------------------------------------------
TAG="$(git rev-parse --short HEAD)$(git diff --quiet HEAD -- . ':!deploy' || echo -dirty)-$(date +%Y%m%d%H%M%S)"
IMAGE="$ECR_URI:$TAG"
# NEXT_PUBLIC_* values are baked in at build time; read them from the env file.
env_value() {
  grep -E "^$1=" "$LOCAL_ENV_FILE" | tail -n1 | cut -d= -f2- | tr -d '\r' | sed -e 's/^["'\'']//' -e 's/["'\'']$//'
}
NEXT_PUBLIC_GTM_ID="$(env_value NEXT_PUBLIC_GTM_ID)"
[ -n "$NEXT_PUBLIC_GTM_ID" ] || log "WARNING: NEXT_PUBLIC_GTM_ID not set in $LOCAL_ENV_FILE; GTM will be disabled"
log "Building $IMAGE"
docker build --platform linux/amd64 \
  --build-arg NEXT_PUBLIC_GTM_ID="$NEXT_PUBLIC_GTM_ID" \
  -t "$IMAGE" -t "$ECR_URI:latest" .
aws ecr get-login-password | docker login --username AWS --password-stdin "${ECR_URI%%/*}" >/dev/null
docker push "$IMAGE" >/dev/null
docker push "$ECR_URI:latest" >/dev/null
log "Pushed $IMAGE"

# --- Ship server files + release -----------------------------------------
aws s3 sync "$DEPLOY_DIR/server/" "s3://$BUCKET/deploy/" --delete --exclude ".env*" --no-progress >/dev/null
ssm_run "BUCKET=$BUCKET ENV_PARAM=$ENV_PARAM AWS_REGION=$AWS_REGION IMAGE=$IMAGE \
  bash -c 'aws s3 cp s3://$BUCKET/deploy/release.sh /opt/caulm/release.sh --quiet && bash /opt/caulm/release.sh'" 1200
log "Released $TAG"
