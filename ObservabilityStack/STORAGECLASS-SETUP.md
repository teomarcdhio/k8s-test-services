# StorageClass Setup Guide for Observability Stack

## Overview
This document explains how to configure StorageClasses for your LGTM stack deployment.

## Prerequisites
- Kubernetes cluster with at least 1 node (for local-path provisioner) or external storage backend
- rbac.authorization.k8s.io/v1 API group available

## Option 1: Local Path Provisioning (Development/Testing)

### Deploy the StorageClass for Local Volumes
```bash
kubectl apply -f ObservabilityStack/storageclass.yaml
```

This creates three storage classes:
- `standard-storage-class` - Default local path provisioning
- `rwm-storage-class` - ReadWriteMany volumes  
- `ro-storage-class` - ReadOnly volumes

## Option 2: Production Storage Backends

### For AWS EBS (Elastic Block Store)
```yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: aws-ebs-sc
provisioner: efs.csi.aws.com
parameters:
  provisioningMode: efs-ap
  directoryPerms: "700"
reclaimPolicy: Delete
volumeBindingMode: WaitForFirstConsumer
```

### For AWS EFS (Elastic File System) - Recommended for Production
```yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: aws-efs-sc
provisioner: efs.csi.aws.com
parameters:
  provisioningMode: efs-ap
reclaimPolicy: Delete
volumeBindingMode: WaitForFirstConsumer
```

### For MinIO (S3-Compatible Object Storage) - Recommended for Production Logs/Traces
Install the minio-csi driver first, then create storage class.

## Option 3: Local Path Provisioner Setup

For local development with persistent volumes:

1. Install local-path-provisioner Helm chart:
```bash
helm repo add local-path https://charts.local-path.io
helm install local-path local-path/local-path \
  --namespace local-path-system \
  --create-namespace \
  --set persistence.enabled=true
```

2. Apply storage classes after installation:
```bash
kubectl apply -f ObservabilityStack/storageclass.yaml
```

## Storage Class Recommendations by Component

### Prometheus (Metrics)
- **StorageClass**: `standard-storage-class` or production backend
- **PVC Size**: 10GB+ depending on retention period
- **Access Mode**: ReadWriteOnce per pod

### Loki (Logs)  
- **StorageClass**: Production object storage recommended (S3, GCS, MinIO)
- **PVC Size**: Depends on log volume and retention policy
- **Note**: For production, use Object Storage instead of PVCs

### Tempo (Traces)
- **StorageClass**: `standard-storage-class` or production backend  
- **PVC Size**: 5GB+ depending on trace retention
- **Access Mode**: ReadWriteOnce per pod

### Grafana
- **StorageClass**: Any available storage class
- **PVC Size**: 10GB for plugins and dashboards
- **Note**: Can use ephemeral storage if not needed to persist data between restarts

## Applying Storage Classes

```bash
# Apply all storage classes in this folder
kubectl apply -f ObservabilityStack/storageclass.yaml

# Verify they were created successfully
kubectl get sc

# Check which nodes have local paths available (for local-path provisioner)
local-path-provisioner list-paths  # if installed
```

## Testing Storage Classes

Create a test PVC to verify storage class works:

```bash
cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: observability-test-claim
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 5Gi
  storageClassName: standard-storage-class
EOF

# Check PVC status
kubectl get pvc observability-test-claim -n observability
```

## Cleanup Storage Classes (Optional)

If you want to remove custom storage classes before deleting namespace:

```bash
kubectl delete sc standard-storage-class rwm-storage-class ro-storage-class --ignore-not-found=true
```

