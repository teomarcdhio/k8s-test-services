# Random Post Service

A FastAPI service that returns a random post from [JSONPlaceholder](https://jsonplaceholder.typicode.com/).

## Features

- `GET /randomPost` — Fetches and returns a random post (ID 1–50) from JSONPlaceholder.
- OpenTelemetry instrumentation for traces, metrics, and logs.

## Requirements

- Python 3.10+
- [uv](https://docs.astral.sh/uv/)
- Docker and Docker Compose (optional)

## Project Structure

```
RandomPostService/
├── Dockerfile
├── docker-compose.yml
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

The server starts on `http://0.0.0.0:8002`.

## Running with Docker

```bash
docker build -t random-post-service .
docker run -d -p 8002:8002 random-post-service
```

## Running with the Telemetry Stack

A full observability stack is included via Docker Compose:

- **RandomPostService** — the API on port `8002`
- **OpenTelemetry Collector** — receives OTLP data on port `4317`
- **Jaeger** — trace UI on port `16686`
- **Prometheus** — metrics UI on port `9090`
- **Grafana** — dashboards on port `3000` (login: `admin` / `admin`)

Start everything:

```bash
docker compose up -d --build
```

Generate some traffic:

```bash
for i in {1..10}; do curl http://localhost:8002/randomPost; done
```

Open the observability UIs:

- Jaeger: http://localhost:16686
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3000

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
curl http://localhost:8002/randomPost
```

Example response:

```json
{
  "userId": 5,
  "id": 47,
  "title": "quibusdam cumque rem aut deserunt",
  "body": "voluptatem assumenda ut qui ut cupiditate aut impedit veniam..."
}
```
