# Backend Services

This directory contains three small FastAPI microservices built with Python and managed with [uv](https://docs.astral.sh/uv/). Each service is containerised with Docker and can be run independently.

## Services

| Service | Port | Description |
|---------|------|-------------|
| [TimeService](./TimeService) | `8001` | Returns the current date and time. |
| [RandomPostService](./RandomPostService) | `8002` | Returns a random post from [JSONPlaceholder](https://jsonplaceholder.typicode.com/). |
| [MessageService](./MessageService) | `8003` | Stores and retrieves messages from a PostgreSQL database. |

## Endpoints

### TimeService
- `GET /time` — Returns the current system time.

### RandomPostService
- `GET /randomPost` — Returns a random post from JSONPlaceholder (post IDs 1–50).

### MessageService
- `POST /message` — Stores a string in PostgreSQL.
- `GET /message/{id}` — Retrieves a message by ID.
- `GET /messages` — Retrieves all stored messages.

## Quick Start

Each service has its own `Dockerfile`. The MessageService also includes a `docker-compose.yml` that starts a PostgreSQL database alongside the app.

### Build and run with Docker

```bash
# TimeService
cd TimeService
docker build -t time-service .
docker run -d -p 8001:8001 time-service
curl http://localhost:8001/time

# RandomPostService
cd RandomPostService
docker build -t random-post-service .
docker run -d -p 8002:8002 random-post-service
curl http://localhost:8002/randomPost

# MessageService (uses Docker Compose for the database)
cd MessageService
docker compose up -d --build
curl -X POST http://localhost:8003/message \
  -H "Content-Type: application/json" \
  -d '{"content":"Hello, world!"}'
curl http://localhost:8003/messages
```

## Local Development

Make sure [uv](https://docs.astral.sh/uv/) is installed, then run a service directly:

```bash
cd <ServiceName>
uv run main.py
```

> **Note:** The MessageService requires a running PostgreSQL instance and the `DATABASE_URL` environment variable. See the [MessageService README](./MessageService/README.md) for details.