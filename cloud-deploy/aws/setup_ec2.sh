#!/usr/bin/env bash
set -euo pipefail

# Setup script for Ubuntu 24.04 EC2 (t3.large, 8 GB RAM, 30 GB EBS)
# Runs the AI Forensics backend container on boot and auto-stops EC2 after 15 min idle.

REPO_URL="https://github.com/rahakartik83-dotcom/ai-forensics-assistant.git"
APP_DIR="/opt/ai-forensics-assistant"
IDLE_MINUTES="${IDLE_MINUTES:-15}"

sudo apt-get update
sudo apt-get install -y ca-certificates curl git docker.io debian-keyring debian-archive-keyring apt-transport-https

sudo systemctl enable --now docker

if [ ! -d "$APP_DIR" ]; then
  sudo git clone "$REPO_URL" "$APP_DIR"
else
  sudo git -C "$APP_DIR" pull --ff-only
fi

if [ ! -f /etc/forensics.env ]; then
  cat <<'EOF' | sudo tee /etc/forensics.env >/dev/null
PORT=8080
FRONTEND_ORIGINS=https://frontend-nu-three-17.vercel.app
HF_CUSTOM_MODELS_REPO=bomba221/ai-forensics-custom-models
HF_TOKEN=REPLACE_WITH_HF_READ_TOKEN
EOF
  echo "Created /etc/forensics.env — edit HF_TOKEN before starting forensics-api."
fi

sudo docker build -t forensics-api "$APP_DIR/cloud-deploy"

# 1. Start container automatically on EC2 boot
sudo mkdir -p /opt/forensics-data
sudo chmod 777 /opt/forensics-data
cat <<'EOF' | sudo tee /etc/systemd/system/forensics-api.service >/dev/null
[Unit]
Description=AI Forensics Assistant API Container
After=docker.service
Requires=docker.service

[Service]
Restart=always
RestartSec=5
ExecStartPre=-/usr/bin/docker rm -f forensics-api
ExecStart=/usr/bin/docker run --name forensics-api --rm --env-file /etc/forensics.env -v /opt/forensics-data:/data -p 127.0.0.1:8080:8080 forensics-api
ExecStop=/usr/bin/docker stop forensics-api

[Install]
WantedBy=multi-user.target
EOF

# 2. Track last HTTP activity via Caddy access log and auto-stop EC2 when idle
sudo apt-get install -y caddy || true
cat <<'EOF' | sudo tee /usr/local/bin/forensics-idle-stop.sh >/dev/null
#!/usr/bin/env bash
set -euo pipefail
IDLE_SECONDS=$((15 * 60))
BOOT_GRACE_SECONDS=$((10 * 60))
ACCESS_LOG="/var/log/caddy/forensics-access.log"

uptime_sec=$(awk '{print int($1)}' /proc/uptime)
if [ "$uptime_sec" -lt "$BOOT_GRACE_SECONDS" ]; then
  exit 0
fi

now=$(date +%s)
if [ -f "$ACCESS_LOG" ]; then
  last_mod=$(stat -c %Y "$ACCESS_LOG")
else
  last_mod=$((now - uptime_sec))
fi

idle=$((now - last_mod))
if [ "$idle" -ge "$IDLE_SECONDS" ]; then
  logger "forensics-idle-stop: idle for ${idle}s (>= ${IDLE_SECONDS}s), stopping instance."
  /sbin/shutdown -h now
fi
EOF
sudo chmod +x /usr/local/bin/forensics-idle-stop.sh

cat <<'EOF' | sudo tee /etc/systemd/system/forensics-idle-stop.service >/dev/null
[Unit]
Description=Stop EC2 instance after idle timeout

[Service]
Type=oneshot
ExecStart=/usr/local/bin/forensics-idle-stop.sh
EOF

cat <<'EOF' | sudo tee /etc/systemd/system/forensics-idle-stop.timer >/dev/null
[Unit]
Description=Check API idleness every minute

[Timer]
OnBootSec=5min
OnUnitActiveSec=1min

[Install]
WantedBy=timers.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable --now forensics-api.service
sudo systemctl enable --now forensics-idle-stop.timer

echo "Setup complete. Configure Caddyfile (HTTPS domain or sslip.io) to proxy to 127.0.0.1:8080 with access log at /var/log/caddy/forensics-access.log."
