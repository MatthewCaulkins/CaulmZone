# Shared settings + helpers for the deploy scripts. Sourced, not executed.
# shellcheck shell=bash
set -euo pipefail

export AWS_PROFILE="${AWS_PROFILE:-caulm}"
export AWS_REGION="${AWS_REGION:-us-east-1}"
export AWS_DEFAULT_REGION="$AWS_REGION"
export AWS_PAGER=""
export PYTHONIOENCODING=utf-8 PYTHONUTF8=1 # Windows aws.exe: print non-ASCII output
export MSYS_NO_PATHCONV=1 # stop Git Bash rewriting /caulm/... into Windows paths

# The Windows aws.exe can't read Git Bash paths (/c/Users/...); convert local
# path arguments (and file:// params) to C:/... form. No-op on Linux/macOS.
if command -v cygpath >/dev/null 2>&1; then
  aws() {
    local args=() a
    for a in "$@"; do
      case "$a" in
        file:///?/*) a="file://$(cygpath -m "${a#file://}")" ;;
        /?/*) a="$(cygpath -m "$a")" ;;
      esac
      args+=("$a")
    done
    command aws "${args[@]}"
  }
fi

DEPLOY_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(cd "$DEPLOY_DIR/.." && pwd)"

DOMAIN="caulm.zone"
NAME="caulm-zone"                 # instance Name tag, ECR repo
BUCKET="caulm-zone-assets"        # media/ (private, via Payload), email/ (public), deploy/ + backups/ (private)
ROLE="caulm-ec2-role"
SG_NAME="caulm-web"
INSTANCE_TYPE="t3.micro"
ENV_PARAM="/caulm/prod/env"       # SSM SecureString holding the server .env
LOCAL_ENV_FILE="$DEPLOY_DIR/.env.production"   # gitignored source of ENV_PARAM
BACKUP_DIR="$REPO_DIR/backups"                  # gitignored + dockerignored

ACCOUNT_ID="$(aws sts get-caller-identity --query Account --output text)"
ECR_URI="$ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$NAME"

log() { printf '\033[1;35m==>\033[0m %s\n' "$*" >&2; }
die() { printf '\033[1;31mERROR:\033[0m %s\n' "$*" >&2; exit 1; }

instance_id() {
  aws ec2 describe-instances \
    --filters "Name=tag:Name,Values=$NAME" "Name=instance-state-name,Values=pending,running,stopping,stopped" \
    --query 'Reservations[].Instances[0].InstanceId' --output text | awk '{print $1}' | sed 's/None//'
}

# ssm_run <script-file-or-string> [timeout-seconds]
# Runs a bash script on the instance as root via SSM and streams back its output.
# Exit status mirrors the remote script.
ssm_run() {
  local script="$1" timeout="${2:-1800}" iid cmd_id status b64
  iid="$(instance_id)"; [ -n "$iid" ] || die "No $NAME instance found"
  if [ -f "$script" ]; then b64="$(base64 -w0 < "$script")"; else b64="$(printf '%s' "$script" | base64 -w0)"; fi
  cmd_id="$(aws ssm send-command --instance-ids "$iid" --document-name AWS-RunShellScript \
    --timeout-seconds 60 \
    --parameters "{\"commands\":[\"echo $b64 | base64 -d > /tmp/caulm-ssm.sh && bash /tmp/caulm-ssm.sh\"],\"executionTimeout\":[\"$timeout\"]}" \
    --query Command.CommandId --output text)"
  while :; do
    sleep 3
    status="$(aws ssm get-command-invocation --command-id "$cmd_id" --instance-id "$iid" \
      --query Status --output text 2>/dev/null || echo Pending)"
    case "$status" in Pending|InProgress|Delayed) ;; *) break ;; esac
  done
  aws ssm get-command-invocation --command-id "$cmd_id" --instance-id "$iid" \
    --query '[StandardOutputContent,StandardErrorContent]' --output text
  [ "$status" = "Success" ] || { log "Remote command finished with status: $status"; return 1; }
}
