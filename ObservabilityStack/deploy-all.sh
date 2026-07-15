#!/bin/bash
# Deploy all observability components using Helm

set -e  # Exit on error

NAMESPACE="observability"
VALUES_DIR="ObservabilityStack"

echo "=== Adding Helm Repositories ==="
helm repo add grafana https://grafana.github.io/helm-charts
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo add open-telemetry https://open-telemetry.github.io/opentelemetry-helm-charts
helm repo update

echo "=== Creating Namespace ==="
kubectl apply -f "${VALUES_DIR}/namespace.yaml"

echo "=== Applying Storage Classes ==="
kubectl apply -f "${VALUES_DIR}/storageclass.yaml"

echo "=== Deploying Prometheus ==="
helm install prometheus prometheus-community/prometheus \
  --namespace ${NAMESPACE} \
  -f "${VALUES_DIR}/prometheus-helm-values.yaml" \
  --set server.extraFlags="{enable-feature=remote-write-receiver}"

echo "=== Deploying Alertmanager ==="
helm install alertmanager prometheus-community/alertmanager \
  --namespace ${NAMESPACE} \
  -f "${VALUES_DIR}/alertmanager-helm-values.yaml"

echo "=== Deploying Loki ==="
helm install loki grafana/loki \
  --namespace ${NAMESPACE} \
  -f "${VALUES_DIR}/loki-helm-values.yaml"

echo "=== Deploying Tempo ==="
helm install tempo grafana/tempo \
  --namespace ${NAMESPACE} \
  -f "${VALUES_DIR}/tempo-helm-values.yaml"

echo "=== Deploying Grafana ==="
helm install grafana grafana/grafana \
  --namespace ${NAMESPACE} \
  -f "${VALUES_DIR}/grafana-helm-values.yaml"

echo "=== Deploying OpenTelemetry Collector ==="
helm install otel-collector open-telemetry/opentelemetry-collector \
  --namespace ${NAMESPACE} \
  -f "${VALUES_DIR}/otel-collector-values.yaml"

echo "=== Deployment Complete! ==="
echo ""
echo "Access Grafana at: http://localhost:3000 (port-forward with kubectl port-forward svc/grafana -n observability 3000:80)"
echo "Login credentials: admin / admin"
