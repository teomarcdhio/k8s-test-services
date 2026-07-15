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
helm install prometheus prometheus-community/prometheus \
  --namespace observability \
  -f ObservabilityStack/prometheus-helm-values.yaml \
  --set server.extraFlags="{enable-feature=remote-write-receiver}"

helm install alertmanager prometheus-community/alertmanager \
  --namespace observability \
  -f ObservabilityStack/alertmanager-helm-values.yaml

helm install loki grafana/loki \
  --namespace observability \
  -f ObservabilityStack/loki-helm-values.yaml

helm install tempo grafana/tempo \
  --namespace observability \
  -f ObservabilityStack/tempo-helm-values.yaml

helm install grafana grafana/grafana \
  --namespace observability \
  -f ObservabilityStack/grafana-helm-values.yaml

# OpenTelemetry Collector
helm install otel-collector open-telemetry/opentelemetry-collector \
  --namespace observability \
  -f ObservabilityStack/otel-collector-values.yaml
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
| `observability/grafana/provisioning/...` | Provisioned datasources and dashboard providers |