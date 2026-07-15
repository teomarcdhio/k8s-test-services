#!/bin/bash
# Backup all observability configurations to a timestamped directory

set -e  # Exit on error

NAMESPACE="observability"
BACKUP_DIR="./backups/$(date +%Y%m%d_%H%M%S)"

echo "=== Creating backup directory ==="
mkdir -p $BACKUP_DIR

echo "=== Exporting Prometheus configuration ==="
helm get values prometheus -n $NAMESPACE > "$BACKUP_DIR/prometheus-values.yaml" 2>/dev/null || echo "Prometheus not installed or no config found"

echo "=== Exporting Loki configuration ==="
helm get values loki -n $NAMESPACE > "$BACKUP_DIR/loki-values.yaml" 2>/dev/null || echo "Loki not installed or no config found"

echo "=== Exporting Tempo configuration ==="
helm get values tempo -n $NAMESPACE > "$BACKUP_DIR/tempo-values.yaml" 2>/dev/null || echo "Tempo not installed or no config found"

echo "=== Exporting Grafana configuration ==="
helm get values grafana -n $NAMESPACE > "$BACKUP_DIR/grafana-values.yaml" 2>/dev/null || echo "Grafana not installed or no config found"

echo "=== Exporting OpenTelemetry Collector configuration ==="
helm get values otel-collector -n $NAMESPACE > "$BACKUP_DIR/otel-collector-values.yaml" 2>/dev/null || echo "OTel Collector not installed or no config found"

# Backup custom provisioning files if they exist
if [ -d "./observability/grafana/provisioning/datasources" ]; then
    cp -r ./observability/grafana/provisioning/datasources/* "$BACKUP_DIR/" 2>/dev/null || true
fi

if [ -d "./observability/grafana/provisioning/dashboards" ]; then
    cp -r ./observability/grafana/provisioning/dashboards/* "$BACKUP_DIR/" 2>/dev/null || true
fi

echo "=== Backup Complete! ==="
echo ""
echo "Backup saved to: $BACKUP_DIR"
ls -la "$BACKUP_DIR"
