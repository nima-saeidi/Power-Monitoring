#!/bin/sh
set -e
envsubst '${API_BASE_URL} ${WS_URL} ${TILE_URL}' < /etc/frontend/config.js.template > /usr/share/nginx/html/config.js
echo "frontend config.js: API_BASE_URL=${API_BASE_URL}"
