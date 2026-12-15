#!/usr/bin/env bash
set -euo pipefail

app_user="playeble_deploy"
app_dir="/opt/playable-publisher"
web_root="/var/www/playeble"
env_file="/etc/playable-publisher.env"
service_file="/etc/systemd/system/playable-publisher.service"
nginx_file="/etc/nginx/conf.d/playable-publisher.conf"

if [[ "${EUID}" -ne 0 ]]; then
  echo "Run this installer as root." >&2
  exit 1
fi

if [[ "${1:-}" == "--server-only" ]]; then
  source_file="${2:?Pass the staged server.py path.}"
  backup="$(mktemp "${app_dir}/server.previous.XXXXXXXX")"
  release="$(mktemp "${app_dir}/server.next.XXXXXXXX")"
  cp -p "${app_dir}/server.py" "${backup}"
  install -m 755 "${source_file}" "${release}"
  mv -T "${release}" "${app_dir}/server.py"
  if systemctl restart playable-publisher.service; then
    for attempt in 1 2 3 4 5; do
      if curl --fail --silent http://127.0.0.1:8787/health | grep -q '"scenarioRename": true'; then
        echo "Publisher rename API is active."
        exit 0
      fi
      sleep 1
    done
  fi
  mv -T "${backup}" "${app_dir}/server.py"
  systemctl restart playable-publisher.service
  echo "Publisher update failed. Previous version restored." >&2
  exit 1
fi

id "${app_user}" >/dev/null
install -d -m 755 "${app_dir}"
install -m 755 /tmp/playable-publisher-server.py "${app_dir}/server.py"
install -d -o "${app_user}" -g "${app_user}" -m 755 "${web_root}/scenarios"

if [[ ! -s "${env_file}" ]]; then
  publish_key="$(openssl rand -hex 18)"
  cat >"${env_file}" <<EOF
PUBLISH_KEY=${publish_key}
PUBLISH_ROOT=${web_root}/scenarios
PUBLISH_PUBLIC_PATH=/scenarios
PUBLISH_HOST=127.0.0.1
PUBLISH_PORT=8787
PUBLISH_MAX_BYTES=104857600
EOF
  chmod 600 "${env_file}"
fi

cat >"${service_file}" <<EOF
[Unit]
Description=Playable scenario publishing API
After=network.target

[Service]
Type=simple
User=${app_user}
Group=${app_user}
EnvironmentFile=${env_file}
ExecStart=/usr/bin/python3 ${app_dir}/server.py
Restart=on-failure
RestartSec=2
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=${web_root}/scenarios

[Install]
WantedBy=multi-user.target
EOF

cat >"${nginx_file}" <<'EOF'
server {
    listen 80;
    server_name 132.243.19.25 vm4436712.firstbyte.club;
    root /var/www/playeble;

    location ^~ /global_constructor/api/ {
        client_max_body_size 100m;
        proxy_pass http://127.0.0.1:8787/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 120s;
    }

    location ~ /scenarios/[^/]+/\.publisher\.json$ {
        deny all;
    }

    location / {
        try_files $uri $uri/ =404;
    }
}
EOF

systemctl daemon-reload
systemctl enable playable-publisher.service
systemctl restart playable-publisher.service
nginx -t
systemctl reload nginx

sleep 1
curl --fail --silent http://127.0.0.1:8787/health >/dev/null

echo
echo "Playable publisher installed successfully."
echo "Publication key (save it):"
sed -n 's/^PUBLISH_KEY=//p' "${env_file}"
