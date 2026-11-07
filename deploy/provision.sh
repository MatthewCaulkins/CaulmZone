#!/usr/bin/env bash
# One-time (idempotent) AWS setup. Safe to re-run: every step checks before creating.
# Never deletes or replaces anything.
source "$(dirname "$0")/config.sh"

# --- ECR ----------------------------------------------------------------
if ! aws ecr describe-repositories --repository-names "$NAME" >/dev/null 2>&1; then
  log "Creating ECR repo $NAME"
  aws ecr create-repository --repository-name "$NAME" --image-scanning-configuration scanOnPush=false >/dev/null
fi
aws ecr put-lifecycle-policy --repository-name "$NAME" --lifecycle-policy-text '{
  "rules":[{"rulePriority":1,"description":"keep last 5 images","selection":{"tagStatus":"any","countType":"imageCountMoreThan","countNumber":5},"action":{"type":"expire"}}]
}' >/dev/null

# --- S3 bucket (created earlier for email assets) -----------------------
aws s3api head-bucket --bucket "$BUCKET" 2>/dev/null || die "Bucket $BUCKET missing"
aws s3api put-bucket-versioning --bucket "$BUCKET" --versioning-configuration Status=Enabled
# Expire old object versions + old backups so versioning stays cheap.
aws s3api put-bucket-lifecycle-configuration --bucket "$BUCKET" --lifecycle-configuration '{
  "Rules":[
    {"ID":"noncurrent-30d","Status":"Enabled","Filter":{},"NoncurrentVersionExpiration":{"NoncurrentDays":30}},
    {"ID":"backups-90d","Status":"Enabled","Filter":{"Prefix":"backups/"},"Expiration":{"Days":90}}
  ]}'

# --- IAM role for the instance -----------------------------------------
if ! aws iam get-role --role-name "$ROLE" >/dev/null 2>&1; then
  log "Creating IAM role $ROLE"
  aws iam create-role --role-name "$ROLE" --assume-role-policy-document '{
    "Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"ec2.amazonaws.com"},"Action":"sts:AssumeRole"}]}' >/dev/null
fi
aws iam attach-role-policy --role-name "$ROLE" --policy-arn arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore
aws iam put-role-policy --role-name "$ROLE" --policy-name caulm-app --policy-document "{
  \"Version\":\"2012-10-17\",\"Statement\":[
    {\"Effect\":\"Allow\",\"Action\":[\"s3:GetObject\",\"s3:PutObject\",\"s3:DeleteObject\"],\"Resource\":\"arn:aws:s3:::$BUCKET/*\"},
    {\"Effect\":\"Allow\",\"Action\":\"s3:ListBucket\",\"Resource\":\"arn:aws:s3:::$BUCKET\"},
    {\"Effect\":\"Allow\",\"Action\":[\"ses:SendEmail\",\"ses:SendRawEmail\"],\"Resource\":\"*\"},
    {\"Effect\":\"Allow\",\"Action\":\"ecr:GetAuthorizationToken\",\"Resource\":\"*\"},
    {\"Effect\":\"Allow\",\"Action\":[\"ecr:BatchGetImage\",\"ecr:GetDownloadUrlForLayer\",\"ecr:BatchCheckLayerAvailability\"],\"Resource\":\"arn:aws:ecr:$AWS_REGION:$ACCOUNT_ID:repository/$NAME\"},
    {\"Effect\":\"Allow\",\"Action\":\"ssm:GetParameter\",\"Resource\":\"arn:aws:ssm:$AWS_REGION:$ACCOUNT_ID:parameter/caulm/*\"}
  ]}"
if ! aws iam get-instance-profile --instance-profile-name "$ROLE" >/dev/null 2>&1; then
  aws iam create-instance-profile --instance-profile-name "$ROLE" >/dev/null
  aws iam add-role-to-instance-profile --instance-profile-name "$ROLE" --role-name "$ROLE"
  log "Waiting for instance profile to propagate"; sleep 15
fi

# --- Security group: 80/443 only, no SSH (SSM is used instead) ----------
VPC_ID="$(aws ec2 describe-vpcs --filters Name=isDefault,Values=true --query 'Vpcs[0].VpcId' --output text)"
SG_ID="$(aws ec2 describe-security-groups --filters "Name=group-name,Values=$SG_NAME" "Name=vpc-id,Values=$VPC_ID" --query 'SecurityGroups[0].GroupId' --output text)"
if [ "$SG_ID" = "None" ]; then
  log "Creating security group $SG_NAME"
  SG_ID="$(aws ec2 create-security-group --group-name "$SG_NAME" --description "caulm.zone web (80/443)" --vpc-id "$VPC_ID" --query GroupId --output text)"
  for p in 80 443; do
    aws ec2 authorize-security-group-ingress --group-id "$SG_ID" --ip-permissions \
      "IpProtocol=tcp,FromPort=$p,ToPort=$p,IpRanges=[{CidrIp=0.0.0.0/0}],Ipv6Ranges=[{CidrIpv6=::/0}]" >/dev/null
  done
fi

# --- Instance -----------------------------------------------------------
IID="$(instance_id)"
if [ -z "$IID" ]; then
  AMI="$(aws ec2 describe-images --owners 099720109477 \
    --filters "Name=name,Values=ubuntu/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*" \
    --query 'sort_by(Images,&CreationDate)[-1].ImageId' --output text)"
  log "Launching $INSTANCE_TYPE ($AMI)"
  IID="$(aws ec2 run-instances --image-id "$AMI" --instance-type "$INSTANCE_TYPE" \
    --iam-instance-profile "Name=$ROLE" --security-group-ids "$SG_ID" \
    --block-device-mappings 'DeviceName=/dev/sda1,Ebs={VolumeSize=20,VolumeType=gp3,DeleteOnTermination=false,Encrypted=true}' \
    --metadata-options HttpTokens=required,HttpPutResponseHopLimit=2 \
    --credit-specification CpuCredits=standard \
    --user-data "file://$DEPLOY_DIR/server/bootstrap.sh" \
    --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=$NAME}]" "ResourceType=volume,Tags=[{Key=Name,Value=$NAME-root}]" \
    --query 'Instances[0].InstanceId' --output text)"
  aws ec2 wait instance-running --instance-ids "$IID"
fi
log "Instance: $IID"

# --- Elastic IP ---------------------------------------------------------
EIP_ALLOC="$(aws ec2 describe-addresses --filters "Name=tag:Name,Values=$NAME" --query 'Addresses[0].AllocationId' --output text)"
if [ "$EIP_ALLOC" = "None" ]; then
  EIP_ALLOC="$(aws ec2 allocate-address --domain vpc --tag-specifications "ResourceType=elastic-ip,Tags=[{Key=Name,Value=$NAME}]" --query AllocationId --output text)"
fi
aws ec2 associate-address --instance-id "$IID" --allocation-id "$EIP_ALLOC" >/dev/null
EIP="$(aws ec2 describe-addresses --allocation-ids "$EIP_ALLOC" --query 'Addresses[0].PublicIp' --output text)"

# --- Budget alert -------------------------------------------------------
if ! aws budgets describe-budget --account-id "$ACCOUNT_ID" --budget-name caulm-monthly >/dev/null 2>&1; then
  ALERT_EMAIL="${ALERT_EMAIL:-$(grep -E '^CONTACT_TO_EMAIL=' "$LOCAL_ENV_FILE" 2>/dev/null | cut -d= -f2-)}"
  [ -n "$ALERT_EMAIL" ] && aws budgets create-budget --account-id "$ACCOUNT_ID" \
    --budget '{"BudgetName":"caulm-monthly","BudgetLimit":{"Amount":"20","Unit":"USD"},"TimeUnit":"MONTHLY","BudgetType":"COST"}' \
    --notifications-with-subscribers "[{\"Notification\":{\"NotificationType\":\"ACTUAL\",\"ComparisonOperator\":\"GREATER_THAN\",\"Threshold\":80,\"ThresholdType\":\"PERCENTAGE\"},\"Subscribers\":[{\"SubscriptionType\":\"EMAIL\",\"Address\":\"$ALERT_EMAIL\"}]},{\"Notification\":{\"NotificationType\":\"FORECASTED\",\"ComparisonOperator\":\"GREATER_THAN\",\"Threshold\":100,\"ThresholdType\":\"PERCENTAGE\"},\"Subscribers\":[{\"SubscriptionType\":\"EMAIL\",\"Address\":\"$ALERT_EMAIL\"}]}]" \
    && log "Budget alert created (\$20/mo → $ALERT_EMAIL)"
fi

# --- Wait for SSM + bootstrap -------------------------------------------
log "Waiting for the instance to register with SSM"
for _ in $(seq 1 60); do
  [ "$(aws ssm describe-instance-information --filters "Key=InstanceIds,Values=$IID" --query 'length(InstanceInformationList)' --output text)" = "1" ] && break
  sleep 10
done
ssm_run 'cloud-init status --wait >/dev/null; test -f /opt/caulm/.bootstrapped && docker --version && docker compose version && aws --version && free -h | grep -i swap' 900

log "Provisioned. Elastic IP: $EIP"
echo "$EIP"
