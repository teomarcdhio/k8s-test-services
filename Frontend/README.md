# Frontend

A React + TypeScript + Vite frontend for the k8s-test-services backend demo. It provides a simple menu to interact with the three backend services:

- **Time Service** – fetch the current date/time
- **Random Post Service** – fetch a random post
- **Message Service** – create, fetch, and list messages

## Development

### Prerequisites

- Node.js 20+
- npm

### Install dependencies

```bash
npm install
```

### Run locally

```bash
npm run dev
```

The app will be available at `http://localhost:5173` by default.

### Build

```bash
npm run build
```

## Backend URLs

By default the frontend expects the backend services on:

| Service | Default URL |
|---------|-------------|
| Time Service | `http://localhost:8001` |
| Random Post Service | `http://localhost:8002` |
| Message Service | `http://localhost:8003` |

When running in a container, override these at runtime with the environment variables below.

## Docker

### Build the image

```bash
docker build -t k8s-test-services-frontend .
```

### Run the container

```bash
docker run -d \
  --name frontend \
  -p 8080:80 \
  -e TIME_SERVICE_URL=http://localhost:8001 \
  -e RANDOM_POST_SERVICE_URL=http://localhost:8002 \
  -e MESSAGE_SERVICE_URL=http://localhost:8003 \
  -e OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318 \
  -e SERVICE_NAME=frontend \
  k8s-test-services-frontend
```

The app will be available at `http://localhost:8080`.

### Using Docker Compose

```bash
docker compose up -d
```

This starts the frontend on `http://localhost:8080` with the default backend URLs.

### Runtime environment variables

| Variable | Description | Default |
|----------|-------------|---------|
| `TIME_SERVICE_URL` | URL of the Time Service | `http://localhost:8001` |
| `RANDOM_POST_SERVICE_URL` | URL of the Random Post Service | `http://localhost:8002` |
| `MESSAGE_SERVICE_URL` | URL of the Message Service | `http://localhost:8003` |

## Observability

The frontend is instrumented with OpenTelemetry to emit **traces**, **metrics**, and **logs** over OTLP/HTTP.

### Instrumented signals

| Signal | Library | Notes |
|--------|---------|-------|
| Traces | `@opentelemetry/sdk-trace-web` | Document load and fetch auto-instrumentation |
| Metrics | `@opentelemetry/sdk-metrics` | Exported every 15s over OTLP/HTTP |
| Logs | `@opentelemetry/sdk-logs` | Application logs emitted via `window.otelLog` |

### Configuration

| Variable | Description | Default |
|----------|-------------|---------|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | Base URL of the OTLP/HTTP collector (e.g. `http://localhost:4318`) | `http://localhost:4318` |
| `SERVICE_NAME` | Service name attached to telemetry | `frontend` |

### CORS

Because the frontend runs in a browser, the OpenTelemetry collector must allow cross-origin requests. Make sure your collector config includes CORS headers on the HTTP receiver:

```yaml
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318
        cors:
          allowed_origins: ["*"]
          allowed_headers: ["*"]
```

### Application logging

Use the global helper to emit structured logs that are sent to the collector:

```ts
window.otelLog?.('User clicked fetch time', 'INFO', { service: 'time' });
```

## Project structure

```
Frontend/
├── Dockerfile
├── docker-compose.yml
├── docker-entrypoint.sh
├── index.html
├── package.json
├── postcss.config.js
├── public/
│   └── env-config.js
├── src/
│   ├── api/
│   │   └── client.ts
│   ├── components/
│   │   ├── layout/
│   │   │   └── MenuNavList.tsx
│   │   └── pages/
│   │       ├── MessagePage.tsx
│   │       ├── RandomPostPage.tsx
│   │       └── TimePage.tsx
│   ├── observability/
│   │   └── instrumentation.ts
│   ├── App.tsx
│   ├── main.jsx
│   └── types/
│       └── api.d.ts
├── tailwind.config.js
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

## Notes

- The frontend is built as a static site and served by Nginx.
- Backend URLs are injected at runtime via `public/env-config.js`, so you do not need to rebuild the image to point the frontend at different backend URLs.
