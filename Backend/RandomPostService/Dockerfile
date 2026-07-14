# Use a python base image
FROM python:3.12-slim

# Install uv
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /usr/local/bin/

# Set working directory
WORKDIR /app

# Copy project files to install dependencies
# We use the pyproject.toml and any other necessary files first
COPY pyproject.toml .
COPY .python-version .
COPY uv.lock .

# Install dependencies using uv
RUN uv sync --frozen

# Copy the application code
COPY . .

# Set the environment variables
ENV PATH="/app/.venv/bin:$PATH"
ENV PYTHONUNBUFFERED=1

# Expose the port (adjust as needed for each service)
EXPOSE 8002

# Command to run the app
CMD ["uv", "run", "main.py"]
