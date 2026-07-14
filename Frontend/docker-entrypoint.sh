#!/bin/sh
set -e

# Generate valid nginx.conf for serving Vite frontend and health checks
cat > /etc/nginx/conf.d/default.conf << 'NGINXCONFIG'
server {
    listen 80;

    # Health check endpoint (for Kubernetes liveness/readiness probes)
    location = /health {
        access_log off;
        add_header Content-Type text/plain always;
        return 200 "OK";
    }${TIME_SERVICE_URL:+}location /timeseries/ { proxy_pass http://${TIME_SERVICE_HOST:-localhost}:${TIME_SERVICE_PORT:-9012}; }}

NGINXCONFIG