# Time Service

A FastAPI service that returns the current date and time.

## Features

- `GET /time` — Returns the current system time in `YYYY-MM-DD HH:MM:SS` format.
- OpenTelemetry instrumentation for traces, metrics, and logs.

## Requirements

- Python 3.10+
- [uv](https://docs.astral.sh/uv/)
- Docker and Docker Compose (optional)

## Project Structure

```
TimeService/
├── Dockerfile
├── docker-compose.yml
├── grafana/
│   └── provisioning/
│       └── datasources/
│           └── datasources.yml
├── main.py
├── otel-collector-config.yml
├── prometheus.yml
├── pyproject.toml
├── uv.lock
└── README.md
```

## Running Locally

```bash
uv run main.py
```

The server starts on `http://0.0.0.0:8001`.

## Running with Docker

```bash
docker build -t time-service .
docker run -d -p 8001:8001 time-service
```

## Running with the Telemetry Stack

A full observability stack is included via Docker Compose:

- **TimeService** — the API on port `8001`
- **OpenTelemetry Collector** — receives OTLP data on port `14317`
- **Jaeger** — trace UI on port `16686`
- **Prometheus** — metrics UI on port `9090`
- **Grafana** — dashboards on port `13000` (login: `admin` / `admin`)

Start everything:

```bash
docker compose up -d --build
```

Generate some traffic:

```bash
for i in {1..10}; do curl http://localhost:8001/time; done
```

Open the observability UIs:

- Jaeger: http://localhost:16686
- Prometheus: http://localhost:9090
- Grafana: http://localhost:13000

View exported logs:

```bash
docker compose logs otel-collector
```

Stop the stack:

```bash
docker compose down
```

## Testing

```bash
curl http://localhost:8001/time
```

Example response:

```json
{"time":"2026-07-13 09:28:43"}
```
