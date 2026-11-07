# Deploying caulm.zone

Single EC2 instance (t3.micro, Ubuntu 24.04) running Docker Compose:
**app** (Next.js + Payload) · **postgres** (named volume on EBS) · **caddy** (HTTPS via Let's Encrypt).
Media in S3, email through SES, images in ECR, secrets in SSM Parameter Store. No SSH. Scripts reach
the server through AWS Systems Manager.

All scripts run from the repo root in **Git Bash** with the `caulm` AWS profile (override with `AWS_PROFILE`).

```
deploy/
  config.sh              shared names + helpers (ssm_run)
  provision.sh           one-time AWS setup (idempotent, never deletes)
  deploy.sh              build → push → release  (every code change)
  migrate/1-4-*.sh       one-time local → production content migration
  server/                files shipped to /opt/caulm on the instance
  iam-deployer-policy.json
```

## Everyday deploys

```bash
deploy/deploy.sh
```

1. Uploads `deploy/.env.production` to SSM as a SecureString. The file is created with random secrets on the first run and is gitignored.
2. Builds the image, tags it `<git-sha>-<timestamp>` plus `latest`, and pushes it to ECR. ECR keeps the last 5 images.
3. On the server, `release.sh` pulls the new image, runs `docker compose up -d` and waits until the app responds.
   Payload applies any **pending** migrations when it boots, in filename (timestamp) order.

**Deploys are non-destructive.** They never run `down -v`, drop the database, restore data or delete media.
The Postgres volume and S3 objects are not touched.

### Schema changes

1. Change a collection, then run `pnpm payload migrate:create <name>` (locally, inside the dev container).
2. **Read the generated file.** Payload writes whatever SQL makes the schema match. A removed or renamed field
   becomes `DROP COLUMN`, which deletes that data in production on the next deploy.
3. Commit the migration and run `deploy/deploy.sh`.

## One-time content migration (local → production)

Run these in order. Each step stops at the first error.

| Step | Command | What it does |
|---|---|---|
| 1 | `deploy/migrate/1-backup-local.sh` | `pg_dump -Fc` of the local DB → `backups/<ts>/db.dump` (+ sha256), and a manifest of row counts per table plus the media list. Fails if any media record has no file. |
| 2 | `deploy/migrate/2-upload-media.sh backups/<ts>` | Copies `media/*` to `s3://caulm-zone-assets/media/`. **Additive only.** Skips identical files and refuses to overwrite a different file. Then checks that every record exists in S3 with the right size. |
| 3 | `deploy/migrate/3-restore-prod.sh backups/<ts>` | Imports into production (details below). |
| 4 | `deploy/migrate/4-verify-prod.sh backups/<ts> [--public]` | Read-only checks: row counts match the manifest, every media file is served by Payload from S3 at the right size, the home page and every published project page return 200, every media URL those pages reference loads, and every foreign key resolves. |

### What the restore does (`server/restore.sh`)

1. **Guard.** If production has any content rows, or a previous restore marker exists, it refuses unless
   you type `caulm.zone` at the prompt (or pass `CONFIRM_OVERWRITE=caulm.zone`).
2. **Backup.** It always runs `pg_dump` on production first and saves it to `s3://caulm-zone-assets/backups/prod/`.
3. **Schema from migrations.** It resets the schema, then starts the app so Payload applies every committed migration
   in order. The schema is never copied from the dev database, which was built by Payload's dev-mode push.
4. **Data only.** It loads the local dump's data with `pg_restore --data-only --single-transaction`. If anything
   fails, the whole import rolls back. Production keeps its own `payload_migrations` rows. This import covers
   every collection, relationship (`*_rels`), draft and version (`_projects_v*`), media metadata row, global
   and user.
5. Clears stale admin edit locks, restarts the app and writes `/opt/caulm/.content-restored`.

Media keys: existing records get `prefix = 'media'`, so each file lives at `s3://caulm-zone-assets/media/<filename>`
and is served through Payload at `/api/media/file/<filename>`. That's the same URL as locally, so content needs no rewriting.

## Where things are kept (never in Git or the image)

| What | Where |
|---|---|
| DB dumps + manifests | `backups/` (gitignored, dockerignored) and `s3://caulm-zone-assets/backups/` (private, deleted after 90 days) |
| Uploaded media | local `media/` (gitignored, dockerignored) and `s3://caulm-zone-assets/media/` (private, versioned) |
| Production secrets | `deploy/.env.production` (gitignored) → SSM `/caulm/prod/env` (SecureString) → `/opt/caulm/.env` (root-only, mode 600) |
| AWS credentials | Your `caulm` profile locally. On the server, the instance role `caulm-ec2-role` (no keys stored) |

`.dockerignore` excludes `.env*`, `media/`, `backups/`, `*.dump` and `deploy/`.

## Operations

```bash
source deploy/config.sh
ssm_run 'cd /opt/caulm && docker compose ps && docker compose logs --tail 50 app'

# Manual production backup
ssm_run 'cd /opt/caulm && docker compose exec -T postgres pg_dump -U postgres -d caulm -Fc -f /tmp/p.dump \
  && docker compose cp postgres:/tmp/p.dump backups/manual.dump \
  && aws s3 cp backups/manual.dump s3://caulm-zone-assets/backups/prod/manual-$(date -u +%Y%m%dT%H%M%SZ).dump'
```

Interactive shell: `aws ssm start-session --target <instance-id>`. This needs the Session Manager plugin.

## DNS (Squarespace → caulm.zone → DNS)

| Type | Host | Data |
|---|---|---|
| A | `@` | Elastic IP printed by `provision.sh` |
| CNAME | `www` | `caulm.zone` |

Keep the SES DKIM CNAMEs and the `_dmarc` TXT record. Caddy gets the certificates on its own once DNS resolves.
