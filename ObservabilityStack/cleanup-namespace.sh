#!/bin/bash
# Cleanup observability namespace (WARNING: This will delete all data!)

set -e  # Exit on error

NAMESPACE="observability"

echo "=== WARNING ===" 
echo "This script will permanently delete the $NAMESPACE namespace and ALL its resources."
echo "This includes Prometheus, Loki, Tempo, Grafana, OpenTelemetry Collector, and their persistent volumes!"
echo ""
read -p "Are you sure you want to continue? (yes/no): " confirm

if [ "$confirm" != "yes" ]; then
    echo "Operation cancelled."
    exit 0
fi

echo "=== Deleting namespace $NAMESPACE ==="
kubectl delete namespace $NAMESPACE --ignore-not-found=true

# Also clean up any backup directories if they exist
BACKUP_DIR="./backups"
if [ -d "$BACKUP_DIR" ]; then
    echo "=== Cleaning up old backups (older than 7 days) ==="
    find "$BACKUP_DIR" -type d -mtime +7 -exec rm -rf {} \; 2>/dev/null || true
    
    # Remove empty backup directories
    find "$BACKUP_DIR" -mindepth 1 -empty -delete 2>/dev/null || true
fi

echo "=== Cleanup Complete! ===" 
echo ""
echo "The $NAMESPACE namespace has been deleted."
echo "All persistent data in PVCs may still exist but are not accessible without recreating the cluster."
