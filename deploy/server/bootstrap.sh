#!/bin/bash
# EC2 user-data: runs once on first boot. Installs Docker + AWS CLI, adds swap.
set -euxo pipefail

if [ ! -f /swapfile ]; then
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
  sysctl -w vm.swappiness=10 && echo 'vm.swappiness=10' > /etc/sysctl.d/99-swap.conf
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y docker.io docker-compose-v2 unattended-upgrades
systemctl enable --now docker
snap install aws-cli --classic

# Keep container logs from filling the disk.
cat > /etc/docker/daemon.json <<'EOF'
{ "log-driver": "json-file", "log-opts": { "max-size": "10m", "max-file": "3" } }
EOF
systemctl restart docker

mkdir -p /opt/caulm/backups
chmod 700 /opt/caulm
touch /opt/caulm/.bootstrapped
