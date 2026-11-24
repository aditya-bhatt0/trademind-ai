#!/usr/bin/env bash
# TradeMind Showcase EC2 systemd Service Installer
# Run on Amazon Linux 2023 EC2 instance (i-0f0fa9fde93af8628)

set -e

echo "[TradeMind] Installing trademind-showcase.service..."

# Copy service unit to systemd directory
sudo cp /home/ec2-user/TradeMind-Showcase/trademind-showcase.service /etc/systemd/system/trademind-showcase.service 2>/dev/null || \
sudo cp ./trademind-showcase.service /etc/systemd/system/trademind-showcase.service

# Ensure permissions
sudo chmod 644 /etc/systemd/system/trademind-showcase.service

# Ensure log file exists and has correct ownership
touch /home/ec2-user/TradeMind-Showcase/algo.log
chown ec2-user:ec2-user /home/ec2-user/TradeMind-Showcase/algo.log
chmod 664 /home/ec2-user/TradeMind-Showcase/algo.log

# Reload systemd daemon
sudo systemctl daemon-reload

# Enable service for startup if desired (or keep manual trigger from website)
sudo systemctl enable trademind-showcase.service

echo "[TradeMind] Service successfully installed and registered!"
echo "[TradeMind] Current status:"
systemctl status trademind-showcase.service --no-pager || true
