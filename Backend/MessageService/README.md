# Message Service

A FastAPI service for storing and retrieving messages in a PostgreSQL database.

## Features

- `POST /message` — Stores a string in PostgreSQL.
- `GET /message/{id}` — Retrieves a message by ID.
- `GET /messages` — Retrieves all stored messages.
- OpenTelemetry instrumentation for traces, metrics, and logs (including SQLAlchemy database query spans).

## Requirements

- Python 3.10+
- [uv](https://docs.astral.sh/uv/)
- PostgreSQL
- Docker and Docker Compose (optional)

## Project Structure

```
MessageService/
├── docker-compose.yml
├── Dockerfile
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

## Configuration

The service reads the database connection string from the `DATABASE_URL` environment variable.

```bash
DATABASE_URL=postgresql://user:password@localhost:5432/dbname
```

## Running with Docker Compose

The included `docker-compose.yml` starts PostgreSQL, the MessageService, and a full observability stack:

- **MessageService** — the API on port `8003`
- **PostgreSQL** — database on port `5432`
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
curl -X POST http://localhost:8003/message \
  -H "Content-Type: application/json" \
  -d '{"content":"Hello from telemetry test"}'

curl http://localhost:8003/messages
curl http://localhost:8003/message/1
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

## Running Locally

Start a PostgreSQL instance and set `DATABASE_URL`, then run:

```bash
export DATABASE_URL=postgresql://user:password@localhost:5432/dbname
uv run main.py
```

The server starts on `http://0.0.0.0:8003`.

## Testing

Create a message:

```bash
curl -X POST http://localhost:8003/message \
  -H "Content-Type: application/json" \
  -d '{"content":"Hello from Docker test"}'
```

List all messages:

```bash
curl http://localhost:8003/messages
```

Get a message by ID:

```bash
curl http://localhost:8003/message/1
```

Example responses:

```json
{"id":1,"content":"Hello from Docker test"}
```

```json
[{"id":1,"content":"Hello from Docker test"}]
```
