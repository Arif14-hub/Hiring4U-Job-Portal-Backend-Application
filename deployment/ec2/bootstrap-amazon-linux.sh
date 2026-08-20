#!/usr/bin/env bash
set -euo pipefail

sudo dnf update -y
sudo dnf install -y docker git
sudo systemctl enable --now docker
sudo usermod -aG docker ec2-user

sudo mkdir -p /opt/hiring4u
sudo chown ec2-user:ec2-user /opt/hiring4u

echo "Docker is installed. Sign out and back in, then clone the repository into /opt/hiring4u."
