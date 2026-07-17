# Observability Stack (LGTM + OTel Collector)

This folder deploys the **LGTM stack** on Kubernetes:

- **Loki** – logs
- **Grafana** – visualization
- **Tempo** – traces
- **Prometheus** – metrics
- **OpenTelemetry Collector** – single OTLP ingestion point
- **Alertmanager** – alert routing

Applications send metrics, logs, and traces via OTLP to the OpenTelemetry Collector, which routes them to the appropriate backend. Grafana is pre-provisioned with Prometheus, Loki, and Tempo data sources.

---

## Architecture

```mermaid
graph TD
    App[Instrumented App] -- OTLP gRPC/HTTP --> OTel[OTel Collector]
    OTel -- Prometheus Remote Write --> Prom[(Prometheus)]
    OTel -- OTLP/HTTP --> Loki[(Loki)]
    OTel -- OTLP/HTTP --> Tempo[(Tempo)]
    Prom --> AM[Alertmanager]
    Grafana --> Prom
    Grafana --> Loki
    Grafana --> Tempo
    Dashboards[Dashboard ConfigMaps\n*.json] -- sidecar auto-import --> Grafana
    OTel -- hostmetrics/kubeletstats\nk8s_cluster/prometheus/self --> Prom
```

---

## Quick Start

Run the single deployment script from the repository root:

```bash
bash ObservabilityStack/deploy-all.sh
```

This will:

1. Add the required Helm repositories.
2. Create the `observability` namespace.
3. Apply the `standard-storage-class` StorageClass.
4. Deploy Prometheus, Alertmanager, Loki, Tempo, Grafana, and the OpenTelemetry Collector using the values files in this folder.
5. Deploy pre-configured Grafana dashboards for OpenTelemetry metrics via ConfigMaps.

All persistent volumes are sized at **2Gi** by default and use `standard-storage-class`.

---

## Manual / Step-by-Step Deployment

If you prefer to deploy manually, the equivalent commands are:

```bash
# Add Helm repos
helm repo add grafana https://grafana.github.io/helm-charts
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo add open-telemetry https://open-telemetry.github.io/opentelemetry-helm-charts
helm repo update

# Namespace and storage
kubectl apply -f ObservabilityStack/namespace.yaml
kubectl apply -f ObservabilityStack/storageclass.yaml

# Backends
helm upgrade --install prometheus prometheus-community/prometheus \
  --namespace observability \
  -f ObservabilityStack/prometheus-helm-values.yaml \
  --set server.extraFlags="{enable-feature=remote-write-receiver}"

helm upgrade --install alertmanager prometheus-community/alertmanager \
  --namespace observability \
  -f ObservabilityStack/alertmanager-helm-values.yaml

helm upgrade --install loki grafana/loki \
  --namespace observability \
  -f ObservabilityStack/loki-helm-values.yaml

helm upgrade --install tempo grafana/tempo \
  --namespace observability \
  -f ObservabilityStack/tempo-helm-values.yaml

helm upgrade --install grafana grafana/grafana \
  --namespace observability \
  -f ObservabilityStack/grafana-helm-values.yaml

# OpenTelemetry Collector
helm upgrade --install otel-collector open-telemetry/opentelemetry-collector \
  --namespace observability \
  -f ObservabilityStack/otel-collector-values.yaml

# Deploy pre-configured OTel dashboards as ConfigMaps (Grafana sidecar auto-imports them)
for f in ObservabilityStack/observability/grafana/provisioning/dashboards/*.json; do
  name=$(basename "$f" .json)
  kubectl create configmap "grafana-dashboard-${name}" -n observability \
    --from-file="$f" --dry-run=client -o yaml | kubectl apply -f -
  kubectl label configmap "grafana-dashboard-${name}" -n observability \
    grafana_dashboard=1 --overwrite
done
```

---

## Accessing Grafana

Port-forward to your local machine:

```bash
kubectl port-forward svc/grafana -n observability 3000:80
```

Open [http://localhost:3000](http://localhost:3000) and log in with:

- **User:** `admin`
- **Password:** `admin`

Data sources for Prometheus, Loki, and Tempo are provisioned automatically.

---

## Pre-Configured OTel Dashboards

Grafana comes with three community dashboards built specifically for OpenTelemetry metrics, provisioned automatically via the sidecar:

| Dashboard | Grafana ID | What it monitors | Required OTel Receiver |
|-----------|-----------|-----------------|----------------------|
| **Host Metrics** | 24638 | CPU, memory, disk I/O, filesystem, network per node | `hostmetrics` |
| **Otel - kubeletstats** | 18681 | Pod CPU/memory usage, container restarts, network IO, filesystem | `kubeletstats` + `k8s_cluster` |
| **OpenTelemetry Collector** | 12553 | Collector pipeline health (accepted vs dropped, queue depths, latency) | `prometheus` scraping `:8888/metrics` |

### How they work

The OTel Collector (`otel-collector-values.yaml`) is configured with:

- **`hostmetrics` receiver** — scrapes host-level CPU, memory, disk, network, and filesystem metrics from each node (DaemonSet mode)
- **`kubeletstats` receiver** — queries the kubelet API for per-pod CPU, memory, and network metrics
- **`k8s_cluster` receiver** — queries the Kubernetes API server for cluster-level resource metadata (pods, namespaces, deployments, etc.)
- **`prometheus/self` receiver** — scrapes the collector's own `/metrics` endpoint on port `8888` for self-monitoring
- **`resource_to_telemetry_conversion`** enabled on the Prometheus Remote Write exporter — converts OTel resource attributes (like `k8s.node.name`, `service.name`) to Prometheus labels, which is critical for community OTel dashboards to work

### Required RBAC

The `k8s_cluster` and `kubeletstats` receivers need permissions to read cluster resources. These are defined in the `clusterRole` section of `otel-collector-values.yaml`.

### Deploying dashboards

The `deploy-all.sh` script automatically creates ConfigMaps from the dashboard JSON files and labels them with `grafana_dashboard=1`. The Grafana sidecar detects these and provisions them into Grafana within ~30 seconds.

To update dashboards after initial deployment:

```bash
helm upgrade grafana grafana/grafana \
  -n observability -f ObservabilityStack/grafana-helm-values.yaml

for f in ObservabilityStack/observability/grafana/provisioning/dashboards/*.json; do
  name=$(basename "$f" .json)
  kubectl create configmap "grafana-dashboard-${name}" -n observability \
    --from-file="$f" --dry-run=client -o yaml | kubectl apply -f -
  kubectl label configmap "grafana-dashboard-${name}" -n observability \
    grafana_dashboard=1 --overwrite
done
```

---

## Application Instrumentation

Point your application's OpenTelemetry SDK to the collector:

| Protocol | Endpoint |
|----------|----------|
| OTLP gRPC | `http://otel-collector.observability.svc.cluster.local:4317` |
| OTLP HTTP | `http://otel-collector.observability.svc.cluster.local:4318` |

Example Kubernetes env:

```yaml
env:
  - name: OTEL_EXPORTER_OTLP_ENDPOINT
    value: "http://otel-collector.observability.svc.cluster.local:4317"
  - name: OTEL_SERVICE_NAME
    value: "my-backend-service"
```

---

## Storage

The default setup uses the `standard-storage-class` StorageClass defined in `storageclass.yaml`, backed by the local-path provisioner (`rancher.io/local-path`) with `WaitForFirstConsumer`. Persistent volumes are stored on the node at `/opt/storage/`.

If your cluster has no dynamic provisioner, deploy the bundled local-path provisioner **before** applying the storage classes:

```bash
kubectl apply -f ObservabilityStack/local-path-provisioner.yaml
kubectl apply -f ObservabilityStack/storageclass.yaml
```

> **Production note:** Loki and Tempo should use object storage (S3, GCS, MinIO) instead of PVCs. Update the corresponding values files before deploying to production.

---

## Optional Extras

### Expose services externally

If your cluster has a LoadBalancer implementation (Cilium, MetalLB, cloud provider):

```bash
kubectl apply -f ObservabilityStack/loadbalancer-services.yaml
```

For local testing, change `type: LoadBalancer` to `type: NodePort` in that file.

### Alerting rules

`prometheus-rules-alerts.yml` contains example Prometheus alerting rules. Load them into Prometheus via your preferred method (e.g. PrometheusRule CRDs with kube-prometheus-stack, or mounting the file).

### Cleanup

To remove the entire stack:

```bash
bash ObservabilityStack/cleanup-namespace.sh
```

---

## File Reference

| File | Purpose |
|------|---------|
| `deploy-all.sh` | One-command deployment of the full stack |
| `namespace.yaml` | Creates the `observability` namespace |
| `storageclass.yaml` | StorageClass definitions |
| `prometheus-helm-values.yaml` | Prometheus chart values (2Gi PVC) |
| `alertmanager-helm-values.yaml` | Alertmanager chart values (2Gi PVC) |
| `loki-helm-values.yaml` | Loki chart values (2Gi PVC) |
| `tempo-helm-values.yaml` | Tempo chart values (2Gi PVC) |
| `grafana-helm-values.yaml` | Grafana chart values (2Gi PVC) |
| `otel-collector-values.yaml` | OTel Collector configuration |
| `loadbalancer-services.yaml` | Optional LoadBalancer services |
| `local-path-provisioner.yaml` | Optional local-path provisioner |
| `prometheus-rules-alerts.yml` | Example alerting rules |
| `observability/grafana/provisioning/dashboards/host-metrics-otel.json` | OTel Host Metrics dashboard (ID 24638) |
| `observability/grafana/provisioning/dashboards/kubeletstats-otel.json` | OTel kubeletstats dashboard (ID 18681) |
| `observability/grafana/provisioning/dashboards/collector-self-monitoring.json` | OTel Collector self-monitoring dashboard (ID 12553) |
| `observability/grafana/provisioning/...` | Provisioned datasources and dashboard providers |